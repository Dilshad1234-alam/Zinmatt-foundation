process.on('uncaughtException', (err) => {
  console.error('[Uncaught Exception]', err);
});

process.on('unhandledRejection', (reason) => {
  console.error('[Unhandled Rejection]', reason);
});

import('./Backend/server.js').catch((err) => {
  console.error('[Startup Error] Failed to load Backend/server.js:', err);
});
