# tinylink

A URL shortener REST API. Node.js, Express, SQLite (better-sqlite3), no
framework magic.

[tinylink-web](https://github.com/hirebrent4team/tinylink-web) is a
React admin UI that talks to this API.

## Running it

```
npm install
cp .env.example .env
# edit .env and set a real API_KEY
npm start
```

Server binds 127.0.0.1 by default (see HOST in .env.example).

## API

All /api/links routes require an x-api-key header matching API_KEY.

```
POST /api/links
  body: { "url": "https://example.com/some/page" }
  -> 201 { code, url, shortUrl }

GET /api/links/:code
  -> 200 { code, url, clickCount, createdAt }

DELETE /api/links/:code
  -> 204
```

The redirect itself is public, no API key needed:

```
GET /:code
  -> 302 to the target url, increments click count
```

## Hardening notes

- helmet for baseline security headers, cors with an explicit origin
  allowlist (ALLOWED_ORIGINS), never a wildcard.
- All SQL goes through better-sqlite3 prepared statements, no string
  concatenation.
- Target URLs are restricted to http/https (blocks javascript:, data:,
  etc.) and capped in length.
- API key comparison uses crypto.timingSafeEqual to avoid a timing
  side channel, and still burns constant-ish time on a length mismatch
  instead of short-circuiting.
- Per-IP token bucket rate limiter (src/middleware/rateLimit.js),
  in-memory since this is a single-process demo.
- JSON body size capped at 10kb.
- Centralized error handler never leaks stack traces to the client;
  unexpected errors log server-side and return a generic 500.
- Server refuses to start without API_KEY set, no default fallback.

## Tests

```
npm test
```

Uses the built-in Node test runner, no test framework dependency. The
suite runs against an in-memory SQLite database.

Tests are written to be falsifiable, not tautological. The integration
suite (test/app.test.js) drives the real HTTP layer end to end: a
request with no API key must come back 401, a javascript: URL must
come back 400, a redirect must actually increment the click counter
checked by a follow-up request. If any of that behavior regresses,
the test fails on the specific claim, not on "the server didn't
crash." The rate limiter and URL validator are also tested directly
against edge cases (missing fields, path-separator injection attempts
in codes, burst-then-deny timing) in isolation from the HTTP layer.

## Other projects in this portfolio

- [ratelimit](https://github.com/hirebrent4team/ratelimit) - Go. Rate limiting middleware library, token bucket and sliding window.
- [tinylink-web](https://github.com/hirebrent4team/tinylink-web) - React/TypeScript/Vite. Admin UI for the tinylink API.
- [disc-shard](https://github.com/hirebrent4team/disc-shard) - Rust. CSV and JSON data wrangling CLI.
- [k8s-terraform-demo](https://github.com/hirebrent4team/k8s-terraform-demo) - Terraform/Helm/Kubernetes. Terraform-managed Helm release, tested on an ephemeral cluster.
- [customer-churn-ml](https://github.com/hirebrent4team/customer-churn-ml) - Python/scikit-learn. Churn prediction pipeline with a reproducible train and predict CLI.
- [local-rag](https://github.com/hirebrent4team/local-rag) - Python. Retrieval-augmented generation pipeline that runs entirely offline.
