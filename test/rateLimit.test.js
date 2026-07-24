import test from 'node:test';
import assert from 'node:assert/strict';
import { rateLimit } from '../src/middleware/rateLimit.js';

function fakeRes() {
  return {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

test('allows requests up to the burst limit then rejects', () => {
  const middleware = rateLimit({ ratePerSecond: 1, burst: 3 });
  const req = { ip: '203.0.113.1' };

  let allowed = 0;
  for (let i = 0; i < 3; i++) {
    const res = fakeRes();
    middleware(req, res, () => {
      allowed++;
    });
  }
  assert.equal(allowed, 3);

  const res = fakeRes();
  let calledNext = false;
  middleware(req, res, () => {
    calledNext = true;
  });
  assert.equal(calledNext, false);
  assert.equal(res.statusCode, 429);
});

test('tracks separate clients independently', () => {
  const middleware = rateLimit({ ratePerSecond: 1, burst: 1 });

  let firstAllowed = false;
  middleware({ ip: '203.0.113.1' }, fakeRes(), () => {
    firstAllowed = true;
  });

  let secondAllowed = false;
  middleware({ ip: '203.0.113.2' }, fakeRes(), () => {
    secondAllowed = true;
  });

  assert.equal(firstAllowed, true);
  assert.equal(secondAllowed, true);
});
