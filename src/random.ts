// Detect environment
const isBrowser =
  typeof globalThis !== 'undefined' &&
  typeof (globalThis as any).crypto !== 'undefined' &&
  typeof (globalThis as any).crypto.getRandomValues === 'function';

// Large pool reduces crypto call overhead dramatically
const POOL_SIZE = 512;
const pool = new Uint8Array(POOL_SIZE);
let poolOffset = POOL_SIZE;

function fillPool(): void {
  if (isBrowser) {
    (globalThis as any).crypto.getRandomValues(pool);
  } else {
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const buf: Buffer = require('crypto').randomBytes(POOL_SIZE);
      pool.set(buf);
    } catch {
      for (let i = 0; i < POOL_SIZE; i++) {
        pool[i] = Math.floor(Math.random() * 256);
      }
      if (typeof console !== 'undefined') {
        console.warn('[idx] Using Math.random fallback — not cryptographically secure');
      }
    }
  }
  poolOffset = 0;
}

export function getRandomBytes(length: number): Uint8Array {
  const out = new Uint8Array(length);
  let filled = 0;
  while (filled < length) {
    if (poolOffset >= POOL_SIZE) fillPool();
    const take = Math.min(POOL_SIZE - poolOffset, length - filled);
    out.set(pool.subarray(poolOffset, poolOffset + take), filled);
    poolOffset += take;
    filled += take;
  }
  return out;
}

export function getRandomByte(): number {
  if (poolOffset >= POOL_SIZE) fillPool();
  return pool[poolOffset++];
}
