# Jira Test Strategy Generator

Enter a Jira issue ID, the backend reads the issue from Jira (read-only), an LLM fills in the Test Strategy template, and the strategy is shown in the browser.

This is the standalone Test Strategy app. It was extracted from `../01_Intelligent_Test_Planning_AIAgent/02_Implementation`, which keeps the Test Plan app.

```
02_Implementation/
├── api/index.js            Vercel serverless entry (wraps the Express app)
├── src/
│   ├── backend/            Express API: config, Jira client, LLM client, strategy prompt, tests
│   │   └── Test_Strategy_Template.md   bundled copy of ../01_plan template (for Vercel)
│   └── frontend/           React UI (Main page + Settings)
├── scripts/sync-template.js
├── vite.config.js
├── vercel.json
├── package.json
├── .env.example
└── README.md
```

## Prerequisites

- Node.js 22+
- A Jira Cloud site (`*.atlassian.net`) and API token
- An LLM: a Groq API key, or Ollama (local runs only, or a public Ollama URL)

## Run locally

```bash
cd 02_Implementation
npm install
npm start          # http://localhost:3000 (set PORT to change)
npm test           # mocked backend tests (no real credentials loaded)
```

`npm test` loads `src/backend/test-setup.js`, which sets `ENV_FILE=none` so no `.env` is read.

## Configuration

Settings come from two places, per request:

1. **Server defaults.** Locally: the nearest `.env` walking up from `02_Implementation` (the repo-root `.env`), or `ENV_FILE=/path`. On Vercel: project environment variables.
2. **User settings in the browser.** Settings page fields, or **Load from .env file** (paste or choose a file). The file is parsed in the browser, held in memory for that tab only (never in browser storage), and sent with each request. Blank fields use the server defaults.

| Variable | Default |
|---|---|
| `JIRA_BASE_URL`, `JIRA_EMAIL`, `JIRA_TOKEN` | none |
| `GROQ_API_KEY` | none |
| `GROQ_MODEL` | `openai/gpt-oss-120b` |
| `OLLAMA_URL` / `OLLAMA_MODEL` | `http://localhost:11434` / `llama3.1` |
| `LLM_PROVIDER` | `groq` if a Groq key is set, else `ollama` |

The API never returns secrets; `/api/settings` shows only masked hints and whether a token is set.

## Usage

Everything runs on one port (http://localhost:3000) — no extra servers needed:

- **Test Strategy** tab (default): type a Jira issue ID (e.g. `KAN-2`) and press **Generate**. Shows all 13 strategy sections plus a **Download TestStrategy_&lt;KEY&gt;.md** button.
- **Test Plan** tab: same input, generates the Test Plan from `../01_plan/TestPlan_Template.md`.
- **Test Cases** tab: same input, generates the executable test cases document (9 sections, TC-001.. blocks) from `../../03_Test_Case_Creation_AIAgent/01_plan/test-cases-template.md`, plus **Download TestCases_&lt;KEY&gt;.md**.
- **Settings** tab (optional): load a `.env` or fill the fields, then **Test Connection** / **Test Groq.com** / **Test Local LLM**.

Each tab keeps its own input and result when you switch between them.

Templates are read from the sibling `01_plan/` folders when present (local), otherwise from the bundled copies in `src/backend/` (Vercel). Run `npm run sync-template` after changing any template.

## Deploy (Vercel)

Target domain: `testai5x-testaiagent.vercel.app`.

```bash
npm run sync-template      # bundle all three templates into src/backend
npx vercel link --project testai5x-testaiagent
npx vercel deploy --prod
```

Then set the production environment variables (server defaults, so the Settings page can stay blank):

```bash
npx vercel env add JIRA_BASE_URL production
npx vercel env add JIRA_EMAIL production
npx vercel env add JIRA_TOKEN production
npx vercel env add GROQ_API_KEY production
```

Notes:

- Organise the project under the Vercel scope that owns `ai-5-x3`; a personal-scope project will not serve that domain.
- `/api/cases/generate` needs `CSRF`-free POST access; it is a normal same-origin call, no extra config.
- `maxDuration` is 60s (Hobby limit). The Groq model failover usually answers well within that; a document that exhausts all three models returns a clear 429 instead of hanging.

### Groq free tier

The key here allows **8000 tokens/minute per model**, and each document can use most of that. Because Groq's quota is per model, the app automatically falls over to the next model (`gpt-oss-20b`, then `gpt-oss-safeguard-20b`) when one is rate limited — a retry then usually completes in seconds instead of failing. If all three models are exhausted it waits once for the window and reports:

> Groq.com token limit reached for every available model (tried …). Groq allows 8000 tokens per minute per model.

For uninterrupted use, pause between documents, switch to a paid Groq tier, or use Ollama in Settings.

## How generation works

- Jira: `GET /rest/api/3/issue/{key}?expand=names`. Extracts summary, type, status, priority, labels, components, versions, parent, sprint, story points, due date, sub-tasks, links, environment, description and any "Acceptance Criteria" field. Nothing is written to Jira.
- Template: `../01_plan/Test_Strategy_Template.md` (13 sections plus the Review Checklist).
- LLM rules: keep the template's exact sections and tables, use only Jira facts, write `TBD` for gaps, keep the DRAFT status, never invent owners or dates, treat Jira text as data.
- The backend checks every `##` template heading appears in order. `temperature: 0`, `seed: 42`.
- Groq's free tier allows ~8000 tokens/minute. A 429 is retried once after Groq's `retry-after` before it is reported.

## Deploy (Vercel)

```bash
npm run sync-template   # copies ../01_plan template into src/backend
vercel deploy --prod
```

Set `JIRA_BASE_URL`, `JIRA_EMAIL`, `JIRA_TOKEN`, `GROQ_API_KEY` as project environment variables.

## Known limitations

- Output wording varies between runs even at temperature 0; section structure stays stable.
- A single Jira issue cannot define an application-wide strategy. `TBD` marks everything the issue does not support.
- Jira Cloud only. Settings entered in the browser reset on page refresh.
- Comments and attachments on the Jira issue are not read.
- If `../01_plan/Test_Strategy_Template.md` changes, run `npm run sync-template` (the test suite fails until you do).
