import { describe, expect, it } from 'vitest';
import { createSessionSeed, shuffleWithSeed } from './shuffleOrder';

describe('shuffleWithSeed', () => {
  it('preserves all elements without mutating the source array', () => {
    const original = ['q1', 'd1', 'q2', 's1', 'q3', 'd2', 'q4', 'q5', 's2', 'd3'];
    const snapshot = [...original];

    const shuffled = shuffleWithSeed(original, 42);

    expect(original).toEqual(snapshot);
    expect(shuffled).toHaveLength(original.length);
    expect([...shuffled].sort()).toEqual([...original].sort());
  });

  it('is deterministic for the same seed and varies across different seeds', () => {
    const items = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const first = shuffleWithSeed(items, 12345);
    const repeat = shuffleWithSeed(items, 12345);
    const other = shuffleWithSeed(items, 67890);

    expect(first).toEqual(repeat);
    expect(first).not.toEqual(items);
    expect(first).not.toEqual(other);
  });

  it('never leaves a 3+ element list in its original positional pattern', () => {
    const items = ['a', 'b', 'c'];
    for (let seed = 0; seed < 50; seed++) {
      const out = shuffleWithSeed(items, seed);
      expect(out).not.toEqual(items);
    }
  });

  it('creates distinct seeds across units and entropy inputs', () => {
    const s1 = createSessionSeed(1, 1001);
    const s2 = createSessionSeed(2, 1001);
    const s3 = createSessionSeed(1, 2002);

    expect(s1).not.toBe(s2);
    expect(s1).not.toBe(s3);
  });
});
