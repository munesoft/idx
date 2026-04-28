// Base62: 0-9, A-Z, a-z (URL-safe, no +/=)
const BASE62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const B62_LEN = 62;

// Precomputed lookup: maps each byte (0-255) to a base62 char
// Uses modulo — slightly biased but negligible for IDs
const B62_LOOKUP: string[] = new Array(256);
for (let i = 0; i < 256; i++) B62_LOOKUP[i] = BASE62[i % B62_LEN];

export function encodeBase62(num: number): string {
  if (num === 0) return '0';
  let result = '';
  let n = num;
  while (n > 0) {
    result = BASE62[n % B62_LEN] + result;
    n = Math.floor(n / B62_LEN);
  }
  return result;
}

export function encodeBase62Padded(num: number, length: number): string {
  const raw = encodeBase62(num);
  return raw.padStart(length, '0');
}

// Fast path: direct byte → base62 char lookup (avoids per-call modulo)
export function bytesToBase62(bytes: Uint8Array): string {
  const len = bytes.length;
  const chars = new Array(len);
  for (let i = 0; i < len; i++) chars[i] = B62_LOOKUP[bytes[i]];
  return chars.join('');
}

export { BASE62 };
