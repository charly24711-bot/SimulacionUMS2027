/**
 * Pure seeded Fisher-Yates shuffle for clinical encounter option lists.
 *
 * Ensures that question, finding, differential, and conducta positions vary
 * across sessions and units (preventing positional pattern memorization)
 * while staying stable throughout a single clinical attempt.
 */

export function createSessionSeed(unitNumber: number, entropy?: number): number {
  const randomComponent =
    entropy ??
    (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function'
      ? crypto.getRandomValues(new Uint32Array(1))[0]
      : Math.floor(Math.random() * 0xffffffff));
  return ((unitNumber * 2654435761) ^ randomComponent) >>> 0;
}

function nextUint32(state: number): number {
  let x = state >>> 0;
  if (x === 0) x = 0x9e3779b9;
  x ^= x << 13;
  x ^= x >>> 17;
  x ^= x << 5;
  return x >>> 0;
}

export function shuffleWithSeed<T>(items: readonly T[], seed: number): T[] {
  const result = [...items];
  if (result.length <= 1) return result;

  let rng = seed >>> 0;
  for (let i = result.length - 1; i > 0; i--) {
    rng = nextUint32(rng);
    const j = rng % (i + 1);
    const tmp = result[i];
    result[i] = result[j];
    result[j] = tmp;
  }

  // Avoid returning the exact original sequence when shuffling 3+ items
  if (result.length >= 3 && result.every((item, idx) => item === items[idx])) {
    const first = result.shift()!;
    result.push(first);
  }

  return result;
}
