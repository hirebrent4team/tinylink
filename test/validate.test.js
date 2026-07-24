import test from 'node:test';
import assert from 'node:assert/strict';
import { validateTargetUrl, validateCode } from '../src/validate.js';

test('accepts a plain https url', () => {
  const result = validateTargetUrl('https://example.com/page');
  assert.equal(result.ok, true);
  assert.equal(result.url, 'https://example.com/page');
});

test('accepts http', () => {
  const result = validateTargetUrl('http://example.com');
  assert.equal(result.ok, true);
});

test('rejects javascript scheme', () => {
  const result = validateTargetUrl('javascript:alert(1)');
  assert.equal(result.ok, false);
});

test('rejects data scheme', () => {
  const result = validateTargetUrl('data:text/html,<script>alert(1)</script>');
  assert.equal(result.ok, false);
});

test('rejects a relative path', () => {
  const result = validateTargetUrl('/not-absolute');
  assert.equal(result.ok, false);
});

test('rejects an empty string', () => {
  const result = validateTargetUrl('');
  assert.equal(result.ok, false);
});

test('rejects a url over the length cap', () => {
  const longUrl = 'https://example.com/' + 'a'.repeat(3000);
  const result = validateTargetUrl(longUrl);
  assert.equal(result.ok, false);
});

test('validateCode accepts alphanumeric codes', () => {
  assert.equal(validateCode('abc123XYZ'), true);
});

test('validateCode rejects codes with path separators', () => {
  assert.equal(validateCode('../etc/passwd'), false);
});

test('validateCode rejects empty string', () => {
  assert.equal(validateCode(''), false);
});
