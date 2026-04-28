// Benchmarks for @munesoft/idx
// Run: node benchmarks/bench.mjs

import { createRequire } from 'module';
import { randomUUID } from 'crypto';

// Dynamic import of our built library
let idx;
try {
  const mod = await import('../dist/index.js');
  idx = mod.default;
} catch {
  console.error('Build first: npm run build');
  process.exit(1);
}

const N = 1_000_000;

function bench(name, fn) {
  // Warmup
  for (let i = 0; i < 1000; i++) fn();
  
  const start = performance.now();
  for (let i = 0; i < N; i++) fn();
  const ms = performance.now() - start;
  const ops = Math.round(N / (ms / 1000));
  console.log(`${name.padEnd(25)} ${(ms).toFixed(1).padStart(8)}ms   ${(ops / 1e6).toFixed(2)} M ops/sec`);
  return ops;
}

console.log(`\n📊 @munesoft/idx Benchmark — ${N.toLocaleString()} iterations each\n`);
console.log('─'.repeat(60));

const r1 = bench('idx()              ', () => idx());
const r2 = bench('idx(16)            ', () => idx(16));
const r3 = bench('idx.time()         ', () => idx.time());
const r4 = bench('idx.readable()     ', () => idx.readable());
const r5 = bench('crypto.randomUUID()', () => randomUUID());

console.log('─'.repeat(60));
console.log(`\n✅ idx() is ${(r1/r5).toFixed(1)}x faster than crypto.randomUUID()\n`);

// Batch test
console.log('Batch generation:');
const bStart = performance.now();
const ids = idx.batch(N);
const bMs = performance.now() - bStart;
console.log(`  idx.batch(${N.toLocaleString()})  ${bMs.toFixed(1)}ms  (${(N / (bMs/1000) / 1e6).toFixed(2)} M IDs/sec)\n`);

// Collision check on batch
const set = new Set(ids);
console.log(`  Collisions in ${N.toLocaleString()} IDs: ${N - set.size} (expected: 0)\n`);
