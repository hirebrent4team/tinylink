import { randomBytes } from 'node:crypto';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

export function randomCode(length = 7) {
  const bytes = randomBytes(length);
  let code = '';
  for (let i = 0; i < length; i++) {
    code += ALPHABET[bytes[i] % ALPHABET.length]; // slight modulo bias, fine here
  }
  return code;
}

export function generateUniqueCode(store, length = 7, maxAttempts = 5) {
  for (let i = 0; i < maxAttempts; i++) {
    const code = randomCode(length);
    if (!store.find(code)) return code;
  }
  throw new Error('could not generate a unique code, try a longer length');
}
