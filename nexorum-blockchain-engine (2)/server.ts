/**
 * NEXORUM OS — Express + Vite Hybrid Server
 * Binds to 0.0.0.0:3000 and serves both REST API and Vite UI Frontend
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { handleApiRequest } from './src/api/router';
import { NEXORUMEngine } from './src/core/managers/BlockchainManager';

async function startServer() {
  const app = express();
  const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

  // Boot Blockchain Core
  try {
    await NEXORUMEngine.bootEngine();
    console.log('[NEXORUM] ✓ Blockchain Engine booted successfully');
  } catch (err: any) {
    console.error('[NEXORUM] ✗ Engine boot failed:', err.message);
  }

  // ─── DEVELOPMENT: Vite middleware MUST come FIRST ───
  // It handles /src/*, /@vite/*, HMR websocket, and static assets.
  // If placed after API routes, .tsx files get empty MIME type.
  let vite: any = null;
  if (process.env.NODE_ENV !== 'production') {
    vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  // ─── CORS ───
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    if (req.method === 'OPTIONS') {
      res.sendStatus(204);
      return;
    }
    next();
  });

  // ─── API: express.json() ONLY for API routes ───
  // Do NOT use global express.json() — it breaks Vite's raw body handling.
  const apiRouter = express.Router();
  apiRouter.use(express.json({ limit: '10mb' }));
  apiRouter.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Health check (Express native)
  apiRouter.get('/health', (_req, res) => {
    res.json({ status: 'ok', engine: 'NEXORUM OS', timestamp: new Date().toISOString() });
  });

  // Web Standard API Bridge Handler
  apiRouter.all('/*', async (req, res) => {
    try {
      const fullUrl = `${req.protocol}://${req.get('host')}${req.originalUrl}`;
      const webReq = new Request(fullUrl, {
        method: req.method,
        headers: req.headers as any,
        body: ['GET', 'HEAD'].includes(req.method) ? undefined : JSON.stringify(req.body),
      });

      const webRes = await handleApiRequest(webReq);
      res.status(webRes.status);
      webRes.headers.forEach((val, key) => res.setHeader(key, val));
      const bodyText = await webRes.text();
      res.send(bodyText);
    } catch (err: any) {
      console.error('[NEXORUM] API Error:', err.message);
      res.status(500).json({ success: false, error: err.message || 'API Proxy Error', timestamp: new Date().toISOString() });
    }
  });

  app.use('/api/v1', apiRouter);

  // ─── PRODUCTION: static files + SPA fallback ───
  if (process.env.NODE_ENV === 'production') {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[NEXORUM OS] 🚀 Blockchain Engine running on http://0.0.0.0:${PORT}`);
    console.log(`[NEXORUM OS] 📡 API endpoints available at /api/v1/*`);
  });
}

startServer().catch((err) => {
  console.error('[NEXORUM OS] Fatal server error:', err);
  process.exit(1);
});
