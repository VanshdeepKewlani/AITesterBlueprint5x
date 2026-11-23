// Local run: API + React (Vite middleware) on one port.
import path from 'node:path';
import { createServer } from 'vite';
import { APP_DIR, ENV_FILE, TEMPLATE_PATH } from './config.js';
import { createApp } from './server.js';

const port = Number(process.env.PORT) || 3000;

const app = createApp();
const vite = await createServer({
  configFile: path.join(APP_DIR, 'vite.config.js'),
  // hmr needs its own port: Vite's default (24678) is shared, and a second app
  // colliding on it makes the browser reload in a loop and lose typed input.
  server: { middlewareMode: true, hmr: { port: port + 1 } },
  appType: 'spa',
  logLevel: 'warn',
});
app.use(vite.middlewares);

app.listen(port, () => {
  console.log(`Config: ${ENV_FILE ? 'loaded .env (values hidden)' : 'no .env found, enter values in Settings'}`);
  console.log(`Template: ${TEMPLATE_PATH}`);
  console.log(`App running at http://localhost:${port}`);
});
