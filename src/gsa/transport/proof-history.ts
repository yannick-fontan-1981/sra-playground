import { inboxSize, proofBytes, type ClosedSet } from '../deadlock-proofs.ts';
import type { Penalty } from '../projection-cost.ts';

type Item = { scope: string; size: number; proof?: ClosedSet; penalty?: Penalty };

/** Bounded history between worker generations. These are candidate
 * closures, never trusted verdicts. Scores use a separate namespace.
 * Eviction can only cause a receiver to perform more work. */
export class ProofHistory {
  private readonly records = new Map<string, Item>();
  private readonly limit: number;
  private used = 0;
  readonly stats = { replayed: 0, replayed_hints: 0, evicted: 0, peak_bytes: 0 };
  constructor(limit: number) {
    this.limit = Math.max(0, limit);
  }
  get bytes() {
    return this.used;
  }
  trim(available: number) {
    const target = Math.max(0, Math.min(this.limit, available));
    for (const [key, e] of this.records) {
      if (this.used <= target) break;
      this.records.delete(key);
      this.used -= e.size;
      this.stats.evicted++;
    }
  }
  private save(key: string, row: Item) {
    row.size += 112 + 2 * key.length;
    if (row.size > this.limit) return;
    const prior = this.records.get(key);
    if (prior) {
      this.used -= prior.size;
      this.records.delete(key);
    }
    this.trim(this.limit - row.size);
    this.records.set(key, row);
    this.used += row.size;
    this.stats.peak_bytes = Math.max(this.stats.peak_bytes, this.used);
  }
  remember(scope: string, proofs: ClosedSet[], hints: Penalty[]) {
    for (const proof of proofs) {
      const key = scope + '/p/' + proof.rule.length + ':' + proof.rule + proof.states[0];
      this.save(key, { scope, size: proofBytes(proof), proof });
    }
    for (const penalty of hints) {
      const key = scope + '/h/' + penalty.key;
      this.save(key, { scope, size: 80 + 2 * penalty.key.length, penalty });
    }
  }
  recent(scope: string, salted: boolean, accept: (p: ClosedSet) => boolean) {
    const proofs: ClosedSet[] = [],
      hints: Penalty[] = [];
    const all = Array.from(this.records.values());
    for (let i = all.length - 1; i >= 0 && (proofs.length < inboxSize || hints.length < inboxSize); i--) {
      const row = all[i]!;
      if (row.proof && proofs.length < inboxSize && (scope === row.scope || !salted) && accept(row.proof))
        proofs.push(row.proof);
      if (row.penalty && hints.length < inboxSize && scope === row.scope) hints.push(row.penalty);
    }
    this.stats.replayed += proofs.length;
    this.stats.replayed_hints += hints.length;
    return { proofs, hints };
  }
}
