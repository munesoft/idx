import { BASE62 } from './encode.js';

const BASE62_CHARSET = new Set(BASE62.split(''));

export function isBase62(str: string): boolean {
  for (let i = 0; i < str.length; i++) {
    if (!BASE62_CHARSET.has(str[i])) return false;
  }
  return true;
}

export function isReadableId(id: string): boolean {
  return /^[a-z]+-[a-z]+-\d+$/.test(id);
}

// Time IDs are exactly TS_LENGTH(8) + randomLength chars, all base62
export function isTimeId(id: string): boolean {
  return id.length >= 8 && isBase62(id) && !isReadableId(id);
}
