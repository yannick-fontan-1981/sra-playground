import type { ProofTable } from './deadlock-proofs.ts';
// A projection must admit every real transition, possibly as a no-op.
// Exhaustion is conclusive only if every actual solution has a projected
// witness. A resource limit must never be cached as impossibility.
export function probeProjection<S>(
  initial: S,
  key: (state: S) => string,
  escaped: (state: S) => boolean,
  successors: (state: S) => Iterable<S>,
  limit: number,
  exchange?: { table: ProofTable; rule: string },
) {
  if (exchange?.table.blocked(exchange.rule, initial, key, escaped, successors)) return 'blocked';
  const queue = [initial],
    seen = new Set([key(initial)]);
  let borrowed = false;
  for (let i = 0; i < queue.length; i++) {
    if (i >= limit) return 'unknown';
    const s = queue[i]!;
    if (escaped(s)) return 'open';
    for (const next of successors(s)) {
      const k = key(next);
      if (seen.has(k)) continue;
      if (exchange?.table.known(exchange.rule, k)) {
        borrowed = true;
        continue;
      }
      if (seen.size >= limit) return 'unknown';
      seen.add(k);
      queue.push(next);
    }
  }
  // A verdict relying on an imported subproof is local. Its own state
  // list would be incomplete for a peer that did not receive the child.
  if (!borrowed) exchange?.table.publish(exchange.rule, seen);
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
