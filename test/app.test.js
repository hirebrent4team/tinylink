import test from 'node:test';
import assert from 'node:assert/strict';
import { openDb } from '../src/db.js';
import { createApp } from '../src/app.js';

const API_KEY = 'test-key-123';

async function startApp() {
  const db = openDb(':memory:');
  const app = createApp({
    db,
    apiKey: API_KEY,
    allowedOrigins: ['http://localhost:5173'],
    baseUrl: 'http://127.0.0.1',
  });
  const server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  const { port } = server.address();
  return {
    base: `http://127.0.0.1:${port}`,
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}

test('health check', async (t) => {
  const app = await startApp();
  t.after(app.close);

  const res = await fetch(`${app.base}/healthz`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.status, 'ok');
});

test('rejects link creation without an api key', async (t) => {
  const app = await startApp();
  t.after(app.close);

  const res = await fetch(`${app.base}/api/links`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ url: 'https://example.com' }),
  });
  assert.equal(res.status, 401);
});

test('rejects link creation with the wrong api key', async (t) => {
  const app = await startApp();
  t.after(app.close);

  const res = await fetch(`${app.base}/api/links`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': 'wrong' },
    body: JSON.stringify({ url: 'https://example.com' }),
  });
  assert.equal(res.status, 401);
});

test('creates a link, redirects, and tracks clicks', async (t) => {
  const app = await startApp();
  t.after(app.close);

  const createRes = await fetch(`${app.base}/api/links`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': API_KEY },
    body: JSON.stringify({ url: 'https://example.com/target' }),
  });
  assert.equal(createRes.status, 201);
  const created = await createRes.json();
  assert.equal(created.url, 'https://example.com/target');
  assert.ok(created.code.length > 0);

  const redirectRes = await fetch(`${app.base}/${created.code}`, {
    redirect: 'manual',
  });
  assert.equal(redirectRes.status, 302);
  assert.equal(redirectRes.headers.get('location'), 'https://example.com/target');

  const statsRes = await fetch(`${app.base}/api/links/${created.code}`, {
    headers: { 'x-api-key': API_KEY },
  });
  const stats = await statsRes.json();
  assert.equal(stats.clickCount, 1);
});

test('rejects a non-http url', async (t) => {
  const app = await startApp();
  t.after(app.close);

  const res = await fetch(`${app.base}/api/links`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': API_KEY },
    body: JSON.stringify({ url: 'javascript:alert(1)' }),
  });
  assert.equal(res.status, 400);
});

test('404s an unknown code', async (t) => {
  const app = await startApp();
  t.after(app.close);

  const res = await fetch(`${app.base}/doesnotexist`, { redirect: 'manual' });
  assert.equal(res.status, 404);
});

test('deletes a link', async (t) => {
  const app = await startApp();
  t.after(app.close);

  const createRes = await fetch(`${app.base}/api/links`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': API_KEY },
    body: JSON.stringify({ url: 'https://example.com/target' }),
  });
  const created = await createRes.json();

  const deleteRes = await fetch(`${app.base}/api/links/${created.code}`, {
    method: 'DELETE',
    headers: { 'x-api-key': API_KEY },
  });
  assert.equal(deleteRes.status, 204);

  const statsRes = await fetch(`${app.base}/api/links/${created.code}`, {
    headers: { 'x-api-key': API_KEY },
  });
  assert.equal(statsRes.status, 404);
});
