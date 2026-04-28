import { getRandomBytes } from './random.js';
import { bytesToBase62, encodeBase62Padded } from './encode.js';

export interface TimeOptions {
  /** Number of random chars to append (default: 8) */
  randomLength?: number;
}

// Timestamp in base62 — 8 chars covers ~3500 years from epoch
const TS_LENGTH = 8;

export function timeId(options: TimeOptions = {}): string {
  const randomLength = options.randomLength ?? 8;
  const ts = Date.now();
  const tsPart = encodeBase62Padded(ts, TS_LENGTH);
  const randPart = bytesToBase62(getRandomBytes(randomLength));
  return tsPart + randPart;
}

export function extractTimestamp(id: string): number | null {
  if (id.length < TS_LENGTH) return null;
  const tsPart = id.slice(0, TS_LENGTH);
  let n = 0;
  for (let i = 0; i < tsPart.length; i++) {
    const c = tsPart.charCodeAt(i);
    let digit: number;
    if (c >= 48 && c <= 57) digit = c - 48;           // 0-9
    else if (c >= 65 && c <= 90) digit = c - 65 + 10; // A-Z
    else if (c >= 97 && c <= 122) digit = c - 97 + 36; // a-z
    else return null;
    n = n * 62 + digit;
  }
  return n;
}
