import { getRandomBytes } from './random.js';
import { bytesToBase62 } from './encode.js';
import { timeId, extractTimestamp, type TimeOptions } from './time.js';
import { readableId, type ReadableOptions } from './readable.js';
import { isReadableId, isTimeId } from './utils.js';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface IdOptions {
  /** Character length of the generated ID (default: 10) */
  length?: number;
}

export interface MetaResult {
  type: 'random' | 'time' | 'readable';
  timestamp?: number;
  segments?: string[];
  raw: string;
  length: number;
}

// ─── Core random ID ──────────────────────────────────────────────────────────

const DEFAULT_LENGTH = 10;

function randomId(length = DEFAULT_LENGTH): string {
  if (length <= 0) return '';
  return bytesToBase62(getRandomBytes(length));
}

// ─── Main function ───────────────────────────────────────────────────────────

/**
 * Generate a random URL-safe ID.
 *
 * @example
 * idx()           // 'A7gT2kPqWx'  (10 chars)
 * idx(16)         // 'A7gT2kPqWxB3mNvZ'
 * idx({ length: 6 })  // 'A7gT2k'
 */
function idx(arg?: number | IdOptions): string {
  if (arg === undefined) return randomId();
  if (typeof arg === 'number') return randomId(arg);
  return randomId(arg.length);
}

// ─── idx.time ────────────────────────────────────────────────────────────────

/**
 * Generate a time-sortable ID with timestamp prefix.
 *
 * @example
 * idx.time()  // '0Lzk8f3xA7gT2kPq'  (lexicographically sortable)
 */
idx.time = function (options?: TimeOptions): string {
  return timeId(options);
};

// ─── idx.readable ─────────────────────────────────────────────────────────────

/**
 * Generate a human-readable ID.
 *
 * @example
 * idx.readable()  // 'blue-fox-42'
 */
idx.readable = function (options?: ReadableOptions): string {
  return readableId(options);
};

// ─── idx.batch ───────────────────────────────────────────────────────────────

/**
 * Generate multiple IDs efficiently.
 *
 * @example
 * idx.batch(5)  // ['A7gT...', 'B2mQ...', ...]
 */
idx.batch = function (count: number, arg?: number | IdOptions): string[] {
  if (count <= 0) return [];
  const out: string[] = new Array(count);
  for (let i = 0; i < count; i++) {
    out[i] = idx(arg);
  }
  return out;
};

// ─── idx.meta ────────────────────────────────────────────────────────────────

/**
 * Extract metadata from an ID.
 *
 * @example
 * idx.meta('0Lzk8f3xA7gT2kPq')
 * // { type: 'time', timestamp: 1719000000000, segments: ['0Lzk8f3x', 'A7gT2kPq'], raw: '...', length: 16 }
 */
idx.meta = function (id: string): MetaResult {
  if (isReadableId(id)) {
    const parts = id.split('-');
    return {
      type: 'readable',
      segments: parts,
      raw: id,
      length: id.length,
    };
  }

  if (isTimeId(id) && id.length >= 16) {
    const ts = extractTimestamp(id);
    return {
      type: 'time',
      timestamp: ts ?? undefined,
      segments: [id.slice(0, 8), id.slice(8)],
      raw: id,
      length: id.length,
    };
  }

  return {
    type: 'random',
    raw: id,
    length: id.length,
  };
};

// ─── Exports ─────────────────────────────────────────────────────────────────

export { idx };
export default idx;
export type { TimeOptions, ReadableOptions };
// Re-export internals for tree-shaking
export { randomId, timeId, readableId };
