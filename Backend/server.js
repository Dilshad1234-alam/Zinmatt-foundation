import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';

import { connectDB, ensureDbConnected } from './config/db.js';
import adminRoutes from './routes/adminRoutes.js';
import publicRoutes from './routes/publicRoutes.js';

const app = express();
const PORT = process.env.PORT || 5000;

/**
 * Build allowed CORS origins from FRONTEND_URL, CLIENT_URL, and ALLOWED_ORIGINS,
 * expanding both bare apex and www. HTTPS variants alongside local dev ports.
 */
const buildAllowedOrigins = () => {
  const origins = new Set([
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:3000',
  ]);

  const rawEntries = [
    process.env.FRONTEND_URL,
    process.env.CLIENT_URL,
    ...(process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : []),
  ]
    .map((entry) => (typeof entry === 'string' ? entry.trim().replace(/\/+$/, '') : ''))
    .filter(Boolean);

  rawEntries.forEach((entry) => {
    origins.add(entry);
    try {
      const normalized = /^https?:\/\//i.test(entry) ? entry : `https://${entry}`;
      const parsed = new URL(normalized);
      origins.add(parsed.origin);

      const host = parsed.hostname;
      if (host && host !== 'localhost' && host !== '127.0.0.1') {
        const bareHost = host.replace(/^www\./i, '');
        const portSuffix = parsed.port ? `:${parsed.port}` : '';
        origins.add(`https://${bareHost}${portSuffix}`);
        origins.add(`https://www.${bareHost}${portSuffix}`);
      }
    } catch {
      // Ignore malformed origin string
    }
  });

  return origins;
};

const allowedOrigins = buildAllowedOrigins();

const corsOptions = {
  origin: (origin, callback) => {
    // Allow non-browser requests (mobile apps, curl, Postman, server-to-server)
    if (!origin) return callback(null, true);
    const normalizedOrigin = origin.replace(/\/+$/, '');
    if (allowedOrigins.has(normalizedOrigin)) {
      return callback(null, true);
    }
    return callback(new Error(`CORS policy blocked origin: ${origin}`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

// 1. Security & Logging Middlewares
app.use(
  helmet({
    contentSecurityPolicy: false, // Allows cross-origin preview images from Unsplash
    crossOriginEmbedderPolicy: false,
  })
);

app.use(morgan('dev'));

// 2. CORS configuration (permits credentials from local & Hostinger client origins)
app.use(cors(corsOptions));

// 3. Body & Cookie Parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Database readiness guard for all incoming API routes
app.use(async (req, res, next) => {
  // Allow static frontend, SPA routes, and health checks without DB blocking
  if (!req.path.startsWith('/api') || req.path === '/api/health') {
    return next();
  }

  try {
    await ensureDbConnected(7000);
    return next();
  } catch (err) {
    console.error(`[DB Guard Error] ${req.method} ${req.originalUrl}:`, err.message);
    return res.status(503).json({
      success: false,
      message: 'Database is connecting or temporarily unreachable. Please retry shortly.',
      error: err.message,
    });
  }
});

// 4. API Endpoints
app.use('/api/admin', adminRoutes);
app.use('/api', publicRoutes);

// Health Check
app.get('/api/health', (req, res) => {
  return res.status(200).json({
    status: 'healthy',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  });
});

// 5. Serve Built React Frontend (frontend/dist) & SPA Fallback
const frontendDistPath = path.resolve(__dirname, '../frontend/dist');
app.use(express.static(frontendDistPath));

app.use((req, res, next) => {
  if (req.method !== 'GET' || req.path.startsWith('/api')) return next();
  return res.sendFile(path.join(frontendDistPath, 'index.html'));
});

// 6. API 404 Route Handler
app.use('/api', (req, res) => {
  return res.status(404).json({
    success: false,
    message: `API route not found: ${req.method} ${req.originalUrl}`,
  });
});

// 7. Global Error Handler
app.use((err, req, res, next) => {
  console.error('[Global Server Error]', err);
  return res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

// Async server initialization (bind HTTP port immediately; connect MongoDB non-blocking)
function startServer() {
  console.log('[Server] Initializing ZINMATT Foundation Backend...');

  const server = app.listen(PORT, () => {
    console.log(`[Server] ZINMATT Foundation Backend running on http://localhost:${PORT}`);
    console.log(`[Server] Mode: ${process.env.NODE_ENV || 'development'}`);
    console.log(`[Server] Allowed CORS Origins: ${Array.from(allowedOrigins).join(', ')}`);
  });

  connectDB().catch((err) => {
    console.warn(`[Server] Initial MongoDB connection not ready yet: ${err.message}. Auto-reconnect active.`);
  });

  return server;
}

startServer();

export default app;
