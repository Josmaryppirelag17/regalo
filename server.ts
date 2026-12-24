import path from 'node:path';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import sendEmailHandler from './api/send-email.js';
import playlistHandler from './api/playlist.js';

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '1mb' }));

// Email reply handler (also works on Vercel via /api/send-email.js)
app.post('/api/send-email', async (req, res) => {
  await sendEmailHandler(req, res);
});

// Public read-only playlist handler (also works on Vercel via /api/playlist.js)
app.get('/api/playlist', async (req, res) => {
  await playlistHandler(req, res);
});

async function startServer() {
  const port = Number(process.env['PORT'] || 3000);
  if (process.env['NODE_ENV'] !== 'production') {
    const vite = await createViteServer({ server: { middlewareMode: true }, appType: 'spa' });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve('dist');
    app.use(express.static(distPath));
    app.get(/.*/, (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
