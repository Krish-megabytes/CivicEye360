// Vercel serverless entry point.
//
// The API is built by `npm run build` (server/dist) before Vercel packages this
// function, and `vercel.json` rewrites every /api/* request here. Rewrites keep
// the original req.url, so Express sees the real path (e.g. /api/reports/123).
import { createApp } from '../server/dist/app.js';
import { connectDatabase } from '../server/dist/lib/db.js';
import { logger } from '../server/dist/lib/logger.js';

const app = createApp();

let connecting;

/**
 * Connect once per function instance. A failed attempt is remembered so a cold
 * instance does not retry the database on every request; `/api/health` reports
 * the disconnected state instead of the request hanging.
 */
function ensureDatabase() {
  if (!connecting) {
    connecting = connectDatabase().catch((error) => {
      logger.error({ err: (error && error.message) || error }, 'MongoDB connection failed');
    });
  }
  return connecting;
}

export default async function handler(req, res) {
  await ensureDatabase();
  return app(req, res);
}
