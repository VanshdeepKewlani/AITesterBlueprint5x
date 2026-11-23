// Copies the authoritative templates (../01_plan) next to the backend so they ship with the Vercel deploy.
import fs from 'node:fs';
import path from 'node:path';

const app = path.resolve(import.meta.dirname, '..');
const files = ['TestPlan_Template.md', 'Test_Strategy_Template.md', 'test-cases-template.md'];

for (const name of files) {
  const src = path.resolve(app, '../01_plan', name);
  const dest = path.resolve(app, 'src/backend', name);
  if (!fs.existsSync(src)) {
    console.log(`Source ${name} not found; keeping bundled copy.`);
  } else {
    fs.copyFileSync(src, dest);
    console.log(`Template synced to src/backend/${name}`);
  }
}
