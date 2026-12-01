import fs from 'fs';
import path from 'path';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import express, { NextFunction, Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { initDatabase, isMongoConnected } from './server/db.ts';
import { verifyCsrfIfCookieAuth } from './server/middleware/auth.ts';
import adminRoutes from './server/routes/admin.ts';
import authRoutes from './server/routes/auth.ts';
import bookingRoutes from './server/routes/bookings.ts';
import paymentRoutes, { stripeWebhookHandler } from './server/routes/payments.ts';
import serviceRoutes from './server/routes/services.ts';
import uploadRoutes, { serveUploadedFile } from './server/routes/upload.ts';
import userRoutes from './server/routes/users.ts';
import { runSeed } from './server/seed.ts';

dotenv.config();

async function startServer() {
  await initDatabase();
  await runSeed();

  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.set('trust proxy', 1);

  // Strict CORS allowlist (no wildcard on authenticated endpoints)
  const allowedOrigins = new Set(
    [
      process.env.CLIENT_URL?.trim(),
      process.env.APP_URL?.trim(),
      'http://localhost:3000',
      'http://127.0.0.1:3000',
    ].filter(Boolean) as string[]
  );

  app.use((req: Request, res: Response, next: NextFunction) => {
    const origin = req.headers.origin;
    if (origin && (allowedOrigins.has(origin) || origin.endsWith('.run.app'))) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,PUT,DELETE,OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization,X-Requested-With');
    }
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  // Stripe webhook requires raw Buffer body before express.json()
  app.post(
    '/api/payments/webhook',
    express.raw({ type: 'application/json' }),
    stripeWebhookHandler
  );

  app.use(cookieParser());
  app.use(express.json({ limit: '8mb' }));
  app.use('/api', verifyCsrfIfCookieAuth);

  // Health check
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      database: isMongoConnected() ? 'mongodb' : 'local',
      stripeMode: process.env.STRIPE_SECRET_KEY ? 'stripe_test' : 'preview_test',
    });
  });

  // API routes
  app.use('/api/auth', authRoutes);
  app.use('/api/services', serviceRoutes);
  app.use('/api/bookings', bookingRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/payments', paymentRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/upload', uploadRoutes);
  app.get('/api/uploads/:filename', serveUploadedFile);

  // Unknown API 404 handler
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Centralized error handler
  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    console.error('[FixMate Server Error]', err);
    if (err?.code === 11000) {
      res.status(409).json({ error: 'Duplicate record conflict.' });
      return;
    }
    const status = typeof err?.status === 'number' ? err.status : 500;
    res.status(status).json({
      error: status < 500 ? err.message : 'An unexpected server error occurred.',
    });
  });

  // Vite dev middleware or production static serving
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[FixMate] Server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('[FixMate] Fatal startup error:', err);
  process.exit(1);
});
