// Simple in-memory token bucket per client IP. Good enough for a single
// process; a multi-instance deployment would move this into Redis or
// similar shared store.
export function rateLimit({ ratePerSecond = 5, burst = 20 } = {}) {
  const buckets = new Map();

  function take(ip) {
    const now = Date.now();
    let bucket = buckets.get(ip);
    if (!bucket) {
      // first request from this ip
      bucket = { tokens: burst, last: now };
      buckets.set(ip, bucket);
    }

    const elapsedSeconds = (now - bucket.last) / 1000;
    bucket.last = now;
    bucket.tokens = Math.min(burst, bucket.tokens + elapsedSeconds * ratePerSecond);

    if (bucket.tokens < 1) return false;
    bucket.tokens -= 1;
    return true;
  }

  // avoid unbounded growth from one-off clients
  const sweepInterval = setInterval(() => {
    const cutoff = Date.now() - 10 * 60 * 1000;
    for (const [ip, bucket] of buckets) {
      if (bucket.last < cutoff) buckets.delete(ip);
    }
  }, 5 * 60 * 1000);
  sweepInterval.unref(); // don't block shutdown

  return function rateLimitMiddleware(req, res, next) {
    if (!take(req.ip)) {
      res.status(429).json({ error: 'too many requests' });
      return;
    }
    next();
  };
}
