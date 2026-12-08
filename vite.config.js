import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { handleWrapped } from './server/handler.js';

// Serves /api/wrapped during local dev, the same way the Vercel function does in production.
function wrappedApi() {
  return {
    name: 'wrapped-api',
    configureServer(server) {
      server.middlewares.use('/api/wrapped', (req, res) => handleWrapped(req, res));
    },
    configurePreviewServer(server) {
      server.middlewares.use('/api/wrapped', (req, res) => handleWrapped(req, res));
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  if (env.GITHUB_TOKEN && !process.env.GITHUB_TOKEN) process.env.GITHUB_TOKEN = env.GITHUB_TOKEN;
  return { plugins: [react(), wrappedApi()] };
});
