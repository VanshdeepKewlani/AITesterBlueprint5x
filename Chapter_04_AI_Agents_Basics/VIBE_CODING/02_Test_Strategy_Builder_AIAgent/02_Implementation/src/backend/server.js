// API for three generators: /api/strategy/generate, /api/generate (Test Plan), /api/cases/generate.
import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import express from 'express';
import { APP_DIR, PLAN_TEMPLATE_PATH, STRATEGY_TEMPLATE_PATH, publicDefaults, resolveSettings } from './config.js';
import { HttpError } from './errors.js';
import { fetchIssue, testJira } from './jira.js';
import { chat, testLlm } from './llm.js';
import { buildMessages, checkSections, cleanOutput } from './strategyPrompt.js';
import { buildMessages as buildPlanMessages, checkSections as checkPlanSections } from './planPrompt.js';
import { buildMessages as buildCasesMessages, checkSections as checkCasesSections, syncCaseSummary } from './casesPrompt.js';

// The Test Cases template lives in the sibling chapter folder; fall back to the bundled copy.
const SOURCE_CASES = path.resolve(APP_DIR, '../../03_Test_Case_Creation_AIAgent/01_plan/test-cases-template.md');
const CASES_TEMPLATE_PATH = process.env.CASES_TEMPLATE_PATH || (existsSync(SOURCE_CASES) ? SOURCE_CASES : path.join(APP_DIR, 'src/backend/test-cases-template.md'));

const route = (fn) => async (req, res, next) => {
  try { res.json(await fn(req)); } catch (e) { next(e); }
};

const readTemplate = async (p, label) => {
  try { return await fs.readFile(p, 'utf8'); } catch {
    throw new HttpError(500, `${label} template not found on the server.`);
  }
};

export function createApp() {
  const app = express();
  app.use(express.json({ limit: '50kb' }));

  app.get('/api/settings', route(async () => publicDefaults()));

  app.post('/api/test/jira', route(async (req) => ({ message: await testJira(resolveSettings(req.body?.config)) })));

  app.post('/api/test/llm', route(async (req) => {
    const target = req.body?.target === 'ollama' ? 'ollama' : 'groq';
    return { message: await testLlm(resolveSettings(req.body?.config), target) };
  }));

  // Test Strategy
  app.post('/api/strategy/generate', route(async (req) => {
    const s = resolveSettings(req.body?.config);
    const issue = await fetchIssue(s, req.body?.issueKey);
    const template = await readTemplate(STRATEGY_TEMPLATE_PATH, 'Test strategy');
    const { text, model } = await chat(s, buildMessages(template, issue));
    const strategy = cleanOutput(text);
    return {
      strategy,
      fileName: `TestStrategy_${issue.key}.md`,
      warnings: checkSections(template, strategy).map((h) => `Section missing or out of order: ${h}`),
      source: { key: issue.key, url: issue.url, summary: issue.summary, status: issue.status, issueType: issue.issueType },
      provider: s.provider,
      model,
      generatedAt: new Date().toISOString(),
    };
  }));

  // Test Plan
  app.post('/api/generate', route(async (req) => {
    const s = resolveSettings(req.body?.config);
    const issue = await fetchIssue(s, req.body?.issueKey);
    const template = await readTemplate(PLAN_TEMPLATE_PATH, 'Test plan');
    const { text, model } = await chat(s, buildPlanMessages(template, issue));
    const plan = cleanOutput(text);
    return {
      plan,
      warnings: checkPlanSections(template, plan).map((h) => `Section missing or out of order: ${h}`),
      source: { key: issue.key, url: issue.url, summary: issue.summary, status: issue.status, issueType: issue.issueType },
      provider: s.provider,
      model,
      generatedAt: new Date().toISOString(),
    };
  }));

  // Test Cases
  app.post('/api/cases/generate', route(async (req) => {
    const s = resolveSettings(req.body?.config);
    const issue = await fetchIssue(s, req.body?.issueKey);
    const template = await readTemplate(CASES_TEMPLATE_PATH, 'Test cases');
    const { text, model } = await chat(s, buildCasesMessages(template, issue));
    const cases = syncCaseSummary(cleanOutput(text));
    return {
      cases,
      fileName: `TestCases_${issue.key}.md`,
      warnings: checkCasesSections(template, cases).map((h) => `Section missing or out of order: ${h}`),
      source: { key: issue.key, url: issue.url, summary: issue.summary, status: issue.status, issueType: issue.issueType },
      provider: s.provider,
      model,
      generatedAt: new Date().toISOString(),
    };
  }));

  app.use('/api', (_req, _res, next) => next(new HttpError(404, 'Unknown API route.')));
  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    const known = err instanceof HttpError || err.type === 'entity.parse.failed';
    if (!known) console.error('Unexpected error:', err.message);
    res.status(err.status || 500).json({ error: known ? err.message : 'Unexpected server error.' });
  });
  return app;
}
