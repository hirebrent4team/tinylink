import { openDb } from './db.js';
import { createApp } from './app.js';

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '127.0.0.1';
const DB_PATH = process.env.DB_PATH || './data/tinylink.db';
const API_KEY = process.env.API_KEY;
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

if (!API_KEY) {
  // no default, fail loud
  console.error('API_KEY environment variable is required');
  process.exit(1);
}

const db = openDb(DB_PATH);
const app = createApp({
  db,
  apiKey: API_KEY,
  allowedOrigins: ALLOWED_ORIGINS,
  baseUrl: `http://${HOST}:${PORT}`,
});

const server = app.listen(PORT, HOST, () => {
  console.log(`tinylink listening on ${HOST}:${PORT}`);
});

function shutdown() {
  server.close(() => {
    db.close();
    process.exit(0);
  });
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
