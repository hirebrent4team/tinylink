import { timingSafeEqual } from 'node:crypto';

function safeEqual(a, b) {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) {
    // still run a comparison so the response time doesn't leak length
    timingSafeEqual(bufA, bufA);
    return false;
  }
  return timingSafeEqual(bufA, bufB); // constant time
}

export function requireApiKey(apiKey) {
  return function apiKeyMiddleware(req, res, next) {
    const provided = req.get('x-api-key');
    if (!provided || !safeEqual(provided, apiKey)) {
      res.status(401).json({ error: 'missing or invalid API key' });
      return;
    }
    next();
  };
}
