const ALLOWED_PROTOCOLS = new Set(['http:', 'https:']);
const MAX_URL_LENGTH = 2048;

export function validateTargetUrl(input) {
  if (typeof input !== 'string' || input.length === 0) {
    return { ok: false, error: 'url is required' };
  }
  if (input.length > MAX_URL_LENGTH) {
    return { ok: false, error: `url must be at most ${MAX_URL_LENGTH} characters` };
  }

  let parsed;
  try {
    parsed = new URL(input);
  } catch {
    return { ok: false, error: 'url is not a valid absolute URL' };
  }

  if (!ALLOWED_PROTOCOLS.has(parsed.protocol)) {
    // blocks javascript:, data:, etc.
    return { ok: false, error: 'url must use http or https' };
  }

  return { ok: true, url: parsed.toString() };
}

const CODE_RE = /^[A-Za-z0-9]{1,32}$/;

export function validateCode(code) {
  return typeof code === 'string' && CODE_RE.test(code);
}
