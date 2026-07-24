import express from 'express';
import helmet from 'helmet';
import cors from 'cors';

import { buildStore } from './db.js';
import { requestId } from './middleware/requestId.js';
import { rateLimit } from './middleware/rateLimit.js';
import { requireApiKey } from './middleware/auth.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { linksRouter } from './routes/links.js';
import { redirectRouter } from './routes/redirect.js';

export function createApp({ db, apiKey, allowedOrigins, baseUrl }) {
  const store = buildStore(db);
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: allowedOrigins.length > 0 ? allowedOrigins : false,
    })
  );
  app.use(express.json({ limit: '10kb' }));
  app.use(requestId);
  app.use(rateLimit({ ratePerSecond: 5, burst: 20 }));

  app.get('/healthz', (req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api/links', requireApiKey(apiKey), linksRouter({ store, baseUrl }));
  app.use('/', redirectRouter({ store }));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
