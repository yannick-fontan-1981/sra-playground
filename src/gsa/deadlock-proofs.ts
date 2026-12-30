import { validPenalty, type Penalty } from './projection-cost.ts';
// A proof describes a closed set in a relaxation, never an opinion about
// a heuristic score. Scope is assigned by the coordinator, not by senders.
export type ClosedSet = { rule: string; states: string[] };
export type ProofMode = 'read' | 'write' | 'exchange';
export const batchSize = 8;
export const inboxSize = 64;
const keyBytes = (key: string) => 96 + 2 * key.length;
export function proofBytes(p: ClosedSet) {
  return keyBytes(p.rule) + p.states.reduce((bytes, s) => bytes + 32 + 2 * s.length, 64);
}
export function validProof(p: ClosedSet) {
  if (
    !p ||
    typeof p.rule !== 'string' ||
    !p.rule.length ||
    p.rule.length > 128 ||
    !Array.isArray(p.states) ||
    !p.states.length ||
    p.states.length > 64
  )
    return false;
  let size = 0;
  for (const s of p.states) if (typeof s !== 'string' || !s.length || (size += s.length) > 2048) return false;
  return true;
}

export function proofTable(mode: ProofMode, capacity = 512) {
  const incoming = new Map<string, ClosedSet>(),
    known = new Set<string>();
  const out: ClosedSet[] = [];
  // Scores are advisory only and have no route to the verified set.
  const penalties = new Map<string, number>(),
    scores: Penalty[] = [];
  let retained = 0,
    accepted = 0,
    hits = 0,
    rejected = 0;
  const id = (rule: string, s: string) => rule.length + ':' + rule + s;
  function remember(key: string) {
    if (known.has(key) || capacity <= 0) return;
    if (known.size >= capacity) {
      const oldest = known.values().next().value!;
      known.delete(oldest);
      retained -= keyBytes(oldest);
    }
    known.add(key);
    retained += keyBytes(key);
  }
  return {
    bytes() {
      return (
        retained +
        out.reduce((sum, p) => sum + proofBytes(p), 0) +
        scores.reduce((sum, p) => sum + keyBytes(p.key), 0)
      );
    },
    known(rule: string, key: string) {
      if (!known.has(id(rule, key))) return false;
      hits++;
      return true;
    },
    publish(rule: string, states: ReadonlySet<string>) {
      if (mode === 'read' || out.length >= batchSize || states.size > 64) return;
      const p = { rule, states: [...states] };
      if (validProof(p)) out.push(p);
    },
    penalty(key: string) {
      return penalties.get(key);
    },
    advise(key: string, extra: number) {
      const p = { key, extra: Math.min(255, extra) };
      if (mode !== 'read' && scores.length < batchSize && validPenalty(p)) scores.push(p);
    },
    receive(batch: readonly ClosedSet[], hints: readonly Penalty[] = []) {
      if (mode === 'write') return;
      for (const p of hints.slice(0, batchSize))
        if (validPenalty(p) && capacity > 0) {
          if (!penalties.has(p.key)) {
            if (penalties.size >= capacity) {
              const oldest = penalties.keys().next().value!;
              retained -= keyBytes(oldest);
              penalties.delete(oldest);
            }
            retained += keyBytes(p.key);
          }
          penalties.set(p.key, p.extra);
        }
      for (const p of batch.slice(0, batchSize)) {
        if (!validProof(p)) {
          rejected++;
          continue;
        }
        // Index by the proved root only. The other states will become
        // independently usable once reached by the local verification.
        const k = id(p.rule, p.states[0]!);
        if (known.has(k) || capacity <= 0) continue;
        const previous = incoming.get(k);
        if (previous) retained -= proofBytes(previous) + keyBytes(k);
        else if (incoming.size >= Math.min(inboxSize, capacity)) {
          const oldest = incoming.keys().next().value!;
          retained -= proofBytes(incoming.get(oldest)!) + keyBytes(oldest);
          incoming.delete(oldest);
        }
        retained += proofBytes(p) + keyBytes(k);
        incoming.set(k, p);
      }
    },
    blocked<S>(
      rule: string,
      initial: S,
      key: (s: S) => string,
      escaped: (s: S) => boolean,
      next: (s: S) => Iterable<S>,
    ) {
      if (mode === 'write') return false;
      const root = key(initial),
        k = id(rule, root);
      if (known.has(k)) {
        hits++;
        return true;
      }
      const proof = incoming.get(k);
      if (!proof) return false;
      incoming.delete(k);
      retained -= proofBytes(proof) + keyBytes(k);
      const allowed = new Set(proof.states),
        seen = new Set([root]),
        queue = [initial];
      // Reject forged terminals, omitted exits and proofs from weaker
      // transition models. Extra disconnected keys never acquire credit.
      for (const s of queue) {
        if (escaped(s)) {
          rejected++;
          return false;
        }
        for (const t of next(s)) {
          const label = key(t);
          if (!allowed.has(label)) {
            rejected++;
            return false;
          }
          if (!seen.has(label)) {
            seen.add(label);
            queue.push(t);
          }
        }
      }
      for (const label of seen) remember(id(rule, label));
      accepted++;
      hits++;
      return true;
    },
    flush() {
      const update = {
        proofs: out.splice(0),
        accepted,
        hits,
        rejected,
        ...(scores.length ? { hints: scores.splice(0) } : {}),
      };
      accepted = hits = rejected = 0;
      return update;
    },
  };
}
export type ProofTable = ReturnType<typeof proofTable>;
export type ProofUpdate = ReturnType<ProofTable['flush']>;
