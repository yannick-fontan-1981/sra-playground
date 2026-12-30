import type { Resolved } from './options.ts';

export const MiB = 1048576;
interface Reservation {
  weight: number;
  stored: number;
  quota: number;
  loan: number;
  held: number;
  request: number;
}
function size(value: number) {
  if (!Number.isFinite(value) || value < 0 || value > Number.MAX_SAFE_INTEGER)
    throw RangeError('Invalid byte count');
  return Math.ceil(value);
}

/** Single writer for a group of searches. A worker owns exactly one grant
 * from dispatch until its next checkpoint. Rebalancing changes future
 * grants, never the amount already promised to a running worker. */
export class MemoryGovernor {
  readonly cap: number;
  readonly limit: number;
  readonly cfg: Resolved;
  private readonly slots = new Map<string, Reservation>();
  private weight = 0;
  private scale = 1;
  private updateAt = -Infinity;
  private overSince?: number;
  private lastGC = -Infinity;
  private gcBaseline = 0;
  private used = 0;
  private reserved = 0;
  private borrowed = 0;
  private external = 0;
  private measured = 0;
  private metrics = {
    grants: 0,
    loans: 0,
    rebalanced: 0,
    released: 0,
    denied: 0,
    peak: 0,
    peak_held: 0,
    peak_loan: 0,
    peak_mapped: 0,
    collections: 0,
  };
  constructor(cfg: Resolved, weights: ReadonlyMap<string, number>) {
    this.cfg = cfg;
    this.limit = size(cfg.mem * MiB);
    const pct = cfg['elastic-pool-pct'];
    this.cap = !cfg['elastic-mem']
      ? 0
      : pct > 0
        ? Math.min(this.limit, Math.trunc(this.limit / 100) * pct)
        : Math.trunc(this.limit * 0.72) - Math.trunc(this.limit / 100) * 70;
    for (const [key, weight] of weights) {
      if (!Number.isFinite(weight) || weight < 0) throw RangeError('Invalid memory weight');
      this.slots.set(key, { weight, quota: 0, stored: 0, held: 0, request: 0, loan: 0 });
      this.weight += weight;
    }
    this.balance();
  }
  private entry(key: string) {
    const s = this.slots.get(key);
    if (!s) throw Error('No live reservation for ' + key);
    return s;
  }
  private balance() {
    const unit = this.weight ? Math.trunc((Math.trunc(this.limit / 100) * 70) / this.weight) : 0;
    for (const s of this.slots.values()) {
      s.quota = Math.trunc(unit * s.weight * this.scale);
      if (!s.held) this.repay(s, Math.min(s.loan, Math.max(0, s.stored - s.quota)));
    }
    this.metrics.rebalanced++;
  }
  private repay(s: Reservation, left: number) {
    this.borrowed -= s.loan - left;
    s.loan = left;
  }
  get tracked() {
    return this.used;
  }
  get committed() {
    return this.reserved + this.external;
  }
  get externalCapacity() {
    return Math.max(0, this.limit - this.reserved);
  }
  get mapped() {
    return Math.max(this.used + this.external, this.measured);
  }
  get loans() {
    return this.borrowed;
  }
  reserve(bytes: number) {
    const amount = size(bytes);
    if (this.reserved + amount > this.limit) return false;
    this.external = amount;
    return true;
  }
  quota(key: string) {
    return this.entry(key).quota;
  }
  grant(key: string) {
    const s = this.entry(key);
    if (s.held) throw Error('Concurrent grant to one search');
    const available = Math.max(0, this.limit - this.committed + s.stored);
    const desired = Math.max(s.stored, s.request);
    const need = Math.max(0, desired - s.quota - s.loan);
    if (need > 0) {
      if (
        this.mapped <= Math.trunc(this.limit / 100) * 75 &&
        this.borrowed + need <= this.cap &&
        desired <= available
      ) {
        this.borrowed += need;
        s.loan += need;
        this.metrics.loans++;
        this.metrics.peak_loan = Math.max(this.metrics.peak_loan, this.borrowed);
      } else this.metrics.denied++;
    }
    const amount = Math.min(available, s.quota + s.loan);
    if (amount < s.stored || !amount) return 0;
    s.held = amount;
    this.reserved += amount - s.stored;
    this.metrics.peak_held = Math.max(this.metrics.peak_held, this.committed);
    this.metrics.grants++;
    return amount;
  }
  /** The previous worker grant is released atomically with the update.
   * Transient overruns are accounted even when the next grant is denied. */
  checkpoint(key: string, stored: number, request = stored) {
    const s = this.entry(key);
    const bytes = size(stored),
      want = size(request);
    this.used += bytes - s.stored;
    this.reserved += bytes - (s.held || s.stored);
    s.held = 0;
    s.stored = bytes;
    s.request = want;
    this.repay(s, Math.min(s.loan, Math.max(0, bytes - s.quota)));
    this.metrics.peak = Math.max(this.metrics.peak, this.used);
  }
  release(key: string, retire = true) {
    const s = this.entry(key);
    this.checkpoint(key, 0);
    this.metrics.released++;
    if (retire) {
      this.slots.delete(key);
      this.weight -= s.weight;
      this.balance();
    }
  }
  /** JS hosts may supply measured memory for the isolates. In browsers
   * without that API we only have retained search storage to sample. */
  sample(now: number, measured = 0, collect?: () => void) {
    this.measured = size(measured);
    const current = this.mapped;
    this.metrics.peak_mapped = Math.max(this.metrics.peak_mapped, current);
    const percent = Math.trunc(this.limit / 100);
    const fuse = this.cfg['mem-fuse'];
    let urgent = false;
    if (fuse && current > percent * fuse) {
      if (this.overSince === undefined) {
        this.overSince = now;
        urgent = true;
      } else if (now - this.overSince >= 100) return false;
    } else this.overSince = undefined;
    if (now >= this.updateAt) {
      this.updateAt = now + 100;
      if (this.used >= 64 * MiB) {
        this.scale = Math.min(1, ((0.85 / 0.7) * this.used) / current);
        this.balance();
      }
    }
    if (collect) {
      const pressure = this.cfg['gc-limit'] > 0 && current >= percent * this.cfg['gc-limit'];
      const growth =
        this.cfg.gogc >= 0 && this.gcBaseline > 0 && current >= this.gcBaseline * (1 + this.cfg.gogc / 100);
      if (!this.gcBaseline) this.gcBaseline = Math.max(current, MiB);
      if (urgent || ((pressure || growth) && now - this.lastGC >= 100)) {
        collect();
        this.metrics.collections++;
        this.lastGC = now;
        this.gcBaseline = current;
      }
    }
    return true;
  }
  report() {
    return {
      ...this.metrics,
      scale: this.scale,
      tracked: this.tracked,
      mapped: this.mapped,
      committed: this.committed,
      borrowed: this.borrowed,
      external: this.external,
      capacity: this.cap,
      live: Object.fromEntries([...this.slots].map(([name, x]) => [name, { ...x }])),
    };
  }
}
