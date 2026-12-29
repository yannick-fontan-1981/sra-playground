// A projection must admit every real transition, possibly as a no-op.
// Exhaustion is conclusive only if every actual solution has a projected
// witness. A resource limit must never be cached as impossibility.
export function probeProjection<S>(
  initial: S,
  key: (state: S) => string,
  escaped: (state: S) => boolean,
  successors: (state: S) => Iterable<S>,
  limit: number,
) {
  const queue = [initial],
    seen = new Set([key(initial)]);
  for (let i = 0; i < queue.length; i++) {
    if (i >= limit) return 'unknown';
    const s = queue[i]!;
    if (escaped(s)) return 'open';
    for (const next of successors(s)) {
      const k = key(next);
      if (seen.has(k)) continue;
      if (seen.size >= limit) return 'unknown';
      seen.add(k);
      queue.push(next);
    }
  }
  return 'blocked';
}

// Each resource must be assigned a different member of its permitted set.
// Bit indices denote destinations, never board coordinates.
export function distinctSlots(choices: readonly number[]) {
  const owner = new Int32Array(30).fill(-1);
  let visited = 0;
  function claim(i: number): boolean {
    for (let bits = choices[i]!; bits; bits &= bits - 1) {
      const bit = bits & -bits;
      if (visited & bit) continue;
      visited |= bit;
      const j = 31 - Math.clz32(bit);
      if (owner[j] === -1 || claim(owner[j]!)) {
        owner[j] = i;
        return true;
      }
    }
    return false;
  }
  for (let i = 0; i < choices.length; i++) {
    visited = 0;
    if (!claim(i)) return false;
  }
  return true;
}
