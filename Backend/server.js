import './config/loadEnv.js';
import fs from 'fs';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '.env') });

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

// Resolve built frontend dist path (handles lowercase frontend/ on Linux/Git and Frontend/)
const lowerDistPath = path.resolve(__dirname, '../frontend/dist');
const upperDistPath = path.resolve(__dirname, '../Frontend/dist');
const distPath = fs.existsSync(lowerDistPath)
  ? lowerDistPath
  : fs.existsSync(upperDistPath)
  ? upperDistPath
  : lowerDistPath;

// 1. Security Headers & Razorpay-compatible CSP / COOP / COEP
app.use(
  helmet({
    crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
    crossOriginEmbedderPolicy: false,
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", 'https://checkout.razorpay.com', 'https://*.razorpay.com'],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'data:', 'https://fonts.gstatic.com'],
        imgSrc: ["'self'", 'data:', 'blob:', 'https:', 'https://*.razorpay.com'],
        connectSrc: ["'self'", 'https://*.razorpay.com', 'https://lumberjack.razorpay.com'],
        frameSrc: ["'self'", 'https://api.razorpay.com', 'https://checkout.razorpay.com', 'https://*.razorpay.com'],
        formAction: ["'self'", 'https://*.razorpay.com'],
        upgradeInsecureRequests: null,
      },
    },
  })
);

// 2. Serve static frontend assets immediately (before CORS, auth, DB guards, and API routes)
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
}
app.use('/assets', (req, res) => res.status(404).end());

// 3. Logging & CORS (permits credentials from same-host & allowed client origins)
app.use(morgan('dev'));
app.use((req, res, next) => {
  const dynamicAllowed = new Set(allowedOrigins);
  if (req.headers.host) {
    dynamicAllowed.add(`https://${req.headers.host}`);
    dynamicAllowed.add(`http://${req.headers.host}`);
  }
  return cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const normalizedOrigin = origin.replace(/\/+$/, '');
      if (dynamicAllowed.has(normalizedOrigin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS policy blocked origin: ${origin}`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })(req, res, next);
});

// 4. Body & Cookie Parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// 5. Database readiness guard for API routes
app.use(async (req, res, next) => {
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

// 6. API Endpoints
app.use('/api/admin', adminRoutes);
app.use('/api', publicRoutes);

app.get('/api/health', (req, res) => {
  return res.status(200).json({
    status: 'healthy',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    frontendDistFound: fs.existsSync(path.join(distPath, 'index.html')),
  });
});

app.use('/api', (req, res) => {
  return res.status(404).json({
    success: false,
    message: `API route not found: ${req.method} ${req.originalUrl}`,
  });
});

// 7. SPA Fallback for non-/api GET routes
app.use((req, res, next) => {
  if (req.method !== 'GET' || req.path.startsWith('/api')) return next();
  return res.sendFile(path.join(distPath, 'index.html'));
});

// 8. Global Error Handler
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
  console.log(`[Server] Frontend dist path: ${distPath} (exists: ${fs.existsSync(distPath)})`);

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
