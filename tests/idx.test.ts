import { describe, it, expect } from 'vitest';
import idx, { randomId, timeId, readableId } from '../src/index.js';

// ─── idx() — Random ID ───────────────────────────────────────────────────────

describe('idx() — random ID', () => {
  it('returns a 10-char string by default', () => {
    const id = idx();
    expect(typeof id).toBe('string');
    expect(id.length).toBe(10);
  });

  it('respects numeric length arg', () => {
    expect(idx(6).length).toBe(6);
    expect(idx(32).length).toBe(32);
  });

  it('respects options object', () => {
    expect(idx({ length: 8 }).length).toBe(8);
  });

  it('returns empty string for length 0', () => {
    expect(idx(0)).toBe('');
  });

  it('is URL-safe (no +/= chars)', () => {
    for (let i = 0; i < 1000; i++) {
      const id = idx(20);
      expect(id).toMatch(/^[0-9A-Za-z]+$/);
    }
  });

  it('generates unique IDs (10k sample)', () => {
    const set = new Set<string>();
    for (let i = 0; i < 10_000; i++) set.add(idx());
    expect(set.size).toBe(10_000);
  });
});

// ─── idx.time() ──────────────────────────────────────────────────────────────

describe('idx.time() — time-sortable ID', () => {
  it('returns a string', () => {
    expect(typeof idx.time()).toBe('string');
  });

  it('is lexicographically sortable across different timestamps', async () => {
    // Capture IDs from two distinct timestamps
    const batch1 = Array.from({ length: 5 }, () => idx.time());
    await new Promise(r => setTimeout(r, 2));
    const batch2 = Array.from({ length: 5 }, () => idx.time());
    // Every ID from batch1 should sort before every ID from batch2
    for (const a of batch1) {
      for (const b of batch2) {
        expect(a < b).toBe(true);
      }
    }
  });

  it('sorts correctly across delays', async () => {
    const a = idx.time();
    await new Promise(r => setTimeout(r, 5));
    const b = idx.time();
    expect(a < b).toBe(true);
  });

  it('respects randomLength option', () => {
    const id = idx.time({ randomLength: 4 });
    expect(id.length).toBe(8 + 4);
  });

  it('generates unique IDs under high throughput (10k)', () => {
    const set = new Set<string>();
    for (let i = 0; i < 10_000; i++) set.add(idx.time());
    expect(set.size).toBe(10_000);
  });
});

// ─── idx.readable() ──────────────────────────────────────────────────────────

describe('idx.readable() — human-readable ID', () => {
  it('returns adjective-noun-number format', () => {
    const id = idx.readable();
    expect(id).toMatch(/^[a-z]+-[a-z]+-\d+$/);
  });

  it('respects custom separator', () => {
    const id = idx.readable({ separator: '_' });
    expect(id).toMatch(/^[a-z]+_[a-z]+_\d+$/);
  });

  it('respects custom word lists', () => {
    const id = idx.readable({
      adjectives: ['happy'],
      nouns: ['cat'],
      maxNumber: 0,
    });
    expect(id).toBe('happy-cat-0');
  });

  it('respects maxNumber', () => {
    for (let i = 0; i < 200; i++) {
      const id = idx.readable({ maxNumber: 5 });
      const num = parseInt(id.split('-')[2]);
      expect(num).toBeGreaterThanOrEqual(0);
      expect(num).toBeLessThanOrEqual(5);
    }
  });
});

// ─── idx.batch() ─────────────────────────────────────────────────────────────

describe('idx.batch()', () => {
  it('returns correct count', () => {
    expect(idx.batch(10).length).toBe(10);
    expect(idx.batch(0).length).toBe(0);
  });

  it('all IDs are unique', () => {
    const ids = idx.batch(5_000);
    const set = new Set(ids);
    expect(set.size).toBe(5_000);
  });

  it('handles large batches', () => {
    const ids = idx.batch(50_000);
    expect(ids.length).toBe(50_000);
  });
});

// ─── idx.meta() ──────────────────────────────────────────────────────────────

describe('idx.meta()', () => {
  it('detects random ID', () => {
    const id = idx();
    const meta = idx.meta(id);
    expect(meta.type).toBe('random');
    expect(meta.raw).toBe(id);
    expect(meta.length).toBe(id.length);
  });

  it('detects time ID with timestamp', () => {
    const id = idx.time();
    const meta = idx.meta(id);
    expect(meta.type).toBe('time');
    expect(meta.timestamp).toBeGreaterThan(0);
    expect(meta.segments).toHaveLength(2);
  });

  it('detects readable ID and splits segments', () => {
    const id = idx.readable();
    const meta = idx.meta(id);
    expect(meta.type).toBe('readable');
    expect(meta.segments).toHaveLength(3);
  });

  it('timestamp is accurate (within 1s)', () => {
    const before = Date.now();
    const id = idx.time();
    const after = Date.now();
    const meta = idx.meta(id);
    expect(meta.timestamp).toBeGreaterThanOrEqual(before);
    expect(meta.timestamp).toBeLessThanOrEqual(after + 1);
  });
});

// ─── Collision test ──────────────────────────────────────────────────────────

describe('Collision resistance', () => {
  it('no collisions in 1M random IDs', () => {
    const set = new Set<string>();
    const N = 1_000_000;
    for (let i = 0; i < N; i++) set.add(idx());
    expect(set.size).toBe(N);
  });
});
