import type { FessTrial } from './fess.ts';
import { Run, type Session, type Outcome } from './run.ts';
import { HubGenerator } from './hub-generator.ts';
import { HubPool, type RaceLedger, type Candidate } from './hub-pool.ts';
import { approach, type Slice, type Segment } from './slices.ts';
import type { World, Endpoint } from './world.ts';
import type { Resolved } from './options.ts';
import type { State } from '../push-step.ts';

export interface HubTrial extends FessTrial {
  shared?: RaceLedger;
  injections?: Endpoint[];
  onPool?: (pool: HubPool) => void;
  onCommit?: (c: Candidate, target: Endpoint) => void;
  onSelection?: (states: { best?: State; hubs: State[] }) => void;
  onWindow?: (c: Candidate, front: Slice, reason: string) => void;
  /** Replace a wall-time slice by a deterministic expansion boundary. */
  initialExpansions?: number;
  nextExpansions?: number;
}
type Commitment = { candidate: Candidate; front: Slice; window: number; reached: boolean };

export function* hubGen(w: World, cfg: Resolved, t: HubTrial = {}): Session {
  // Only standalone generation uses the search node budget. A mixed
  // session alternates timed bursts. The host's work ceiling still
  // applies to the sum of generation and all forward searches.
  const run = new Run(w, cfg['hub-gen-only'] ? cfg : { ...cfg, nodes: 0 }, 'hub-gen', t);
  if (w.solved(w.start.boxes)) return run.win([]);
  const s = run.stats,
    e = s.extra;
  const gen = new HubGenerator(w, cfg, t.end),
    pool = new HubPool(gen, t.shared);
  t.onPool?.(pool);
  if (!gen.nodes.length) return run.end('inapplicable');
  const total = run.deadline - run.started;
  const unit = Number.isFinite(total) ? Math.min(30000, Math.max(total / 12, 2000)) : 10000;
  const race = cfg['hub-race'],
    window = race ? Math.max(1, cfg['hub-race-unit']) : unit;
  const active: (Commitment | undefined)[] = Array(Math.max(1, Math.min(2, cfg['hub-ctx']))).fill(undefined);
  const injections = t.injections?.slice() ?? [];
  const fixed = () =>
    gen.bytes() + pool.pool.length * 256 + gen.candidates.length * (cfg['hub-idle-ring'] ? 56 : 8);
  const reserved = (except?: Commitment) =>
    active.reduce((n, c) => n + (c && c !== except ? c.front.used : 0), fixed());
  let announced = -1;
  const publish = () => {
    if (gen.best < 0 || announced === gen.best || cfg['no-meet'] || !t.lease) return;
    announced = gen.best;
    const x = gen.endpoint(announced);
    run.offer(true, w.key(x.state), x.actions, true);
  };
  function* generate(ms: number, expansions = Infinity): Segment {
    const end = Math.min(run.deadline, performance.now() + ms),
      n = gen.expanded + expansions;
    let steps = 0;
    while (gen.pending && gen.expanded < n && s.work < run.limit) {
      if ((steps++ & 31) === 0) {
        if (performance.now() >= end) break;
        if (t.stopped?.()) return run.end('canceled');
        const cap = cfg['hub-gen-cap'] > 0 ? cfg['hub-gen-cap'] : 0.5;
        if (fixed() > run.lease.bytes * cap || reserved() > run.lease.bytes) {
          gen.full = true;
          break;
        }
      }
      if (run.due(256)) {
        publish();
        const stop = yield* run.checkpoint(reserved(), 1048576);
        if (stop) return run.end(stop);
        if (run.inbox(true).size)
          for (const key of run.inbox(true).keys()) {
            if (gen.seen.has(key)) {
              const id = gen.nodes.findIndex((n) => w.key(n.state) === key);
              if (id >= 0) {
                const met = run.meet(true, key, () => gen.endpoint(id).actions);
                if (met) return met;
              }
            }
          }
      }
      const before = gen.expanded;
      gen.step();
      s.work += gen.expanded - before;
      if (s.work >= run.limit) break;
    }
  }
  function drop(i: number, c: Commitment, why: string) {
    const { candidate, front } = c;
    pool.drop(candidate, front.bestOn / w.goals.length);
    t.onWindow?.(candidate, front, why);
    front.close();
    active[i] = undefined;
    run.count('hub_abandoned');
  }
  function finish(r: Outcome) {
    if (r.route) return run.end('solved', r.route);
    return run.end(r.end);
  }
  const exhausted = () => !gen.pending || gen.full;
  const controlled = t.initialExpansions !== undefined || t.nextExpansions !== undefined;
  let lastRound = 1000,
    backoff = 0;
  try {
    const only = cfg['hub-gen-only'];
    const duration = Number.isFinite(total)
      ? total * (only ? 0.7 : Math.max(0, cfg['hub-gen-init']))
      : only
        ? Infinity
        : 10000;
    const first = yield* generate(
      !only && t.initialExpansions !== undefined ? Infinity : duration,
      only ? run.limit : t.initialExpansions,
    );
    if (first?.route || first?.end === 'canceled') return finish(first);
    if (only) {
      const elapsed = performance.now() - run.started;
      pool.harvest(Number.isFinite(total) ? total / 10 : 3000, run.deadline);
      const ranking = pool.inspect();
      s.details = {
        ...s.details,
        generation: {
          ...ranking,
          gen_ms: Math.trunc(elapsed),
          gen_rate: (gen.expanded * 1000) / Math.max(1e-6, elapsed),
          gen_mb: Math.trunc(gen.bytes() / 1048576),
        },
      };
      t.onSelection?.({
        best: gen.nodes[gen.best]?.state,
        hubs: (ranking.hubs ?? []).map(({ id }) => gen.nodes[id]!.state),
      });
      return run.end(gen.full ? 'memory' : 'exhausted');
    }
    if (cfg['hub-idle-ring'] && !gen.candidates.length && !injections.length) return run.end('stalled');
    for (let round = 0; ; round++) {
      const stop = run.stop(true);
      if (stop) return run.end(stop);
      const start = performance.now(),
        previous = s.work;
      pool.harvest(!round ? 1500 : backoff ? 500 : lastRound / 20, run.deadline);
      for (let i = 0; i < active.length; i++) {
        if (active[i] || (i && (!active[0] || active[0].window === window))) continue;
        const injected = injections.shift();
        const candidate: Candidate | undefined = injected
          ? { id: -1, tier: 0, cut: 0, pinned: 0, trapped: 0, distance: 0, pocket: false, signature: '' }
          : pool.nominate();
        if (!candidate) continue;
        const target = injected ?? gen.endpoint(candidate.id);
        const front = approach(run, target, {
          regRel: cfg['hub-reg-rel'],
          onExpand: t.onExpand,
          onTree: t.onTree,
          onStep: t.onStep,
          traceOpen: t.traceOpen,
        });
        active[i] = { candidate, front, window, reached: false };
        run.count('hub_committed');
        if (candidate.pocket) run.count('hub_enclosed');
        t.onCommit?.(candidate, target);
      }
      let forward = 0;
      for (const [i, c] of active.entries()) {
        if (!c) continue;
        const { front, candidate } = c,
          before = front.ms;
        const q = race ? c.window - front.work : Infinity;
        const out = yield* front.advance(
          q,
          controlled && race ? Infinity : performance.now() + unit / 4,
          reserved(c),
        );
        forward += race ? front.ms - before : unit / 4;
        e.hub_best_on = Math.max(e.hub_best_on ?? 0, front.bestOn);
        if (!c.reached && front.bestOn >= w.goals.length) {
          run.count('hub_reached');
          c.reached = true;
        }
        if (out?.route || out?.end === 'canceled') {
          t.onWindow?.(candidate, front, out.end);
          return finish(out);
        }
        if (out) {
          run.count(out.end === 'memory' ? 'hub_memfull' : 'hub_exhausted');
          drop(i, c, out.end);
        } else if ((race ? front.work : front.ms) >= c.window) {
          const threshold = race
            ? c.window > window
              ? c.window - Math.floor(c.window / 4)
              : Math.floor(c.window / 2)
            : c.window / 2;
          const improved = (race ? front.lastImprovement : front.lastTime) >= threshold;
          if (!improved) drop(i, c, 'stalled');
          else {
            c.window *= 2;
            run.count('hub_extensions');
          }
        }
        if (run.stop(true)) break;
      }
      if (!exhausted() && fixed() < run.lease.bytes / 2 && !run.stop(true)) {
        const amount = t.nextExpansions ?? Infinity;
        const result = yield* generate(
          amount === Infinity ? (forward ? forward / 2 : unit / 4) : Infinity,
          amount,
        );
        if (result) return finish(result);
      }
      lastRound = performance.now() - start;
      run.count('hub_rounds');
      if (s.work === previous && pool.caughtUp && !active.some(Boolean)) {
        run.count('hub_idle');
        if (pool.rescan()) {
          backoff = 1;
          continue;
        }
        if (injections.length) continue;
        // An idle worker yields its lease so peers can claim the space.
        // No timer or spinning is necessary for a locally exhausted tree.
        if (exhausted() || !t.lease || ++backoff >= Math.max(1, cfg['hub-idle-k']))
          return run.end(gen.full ? 'memory' : 'stalled');
        if (cfg['hub-nospin'] || cfg['hub-idle-ring']) {
          const end = yield* run.checkpoint(reserved(), Math.min(64, 2 ** backoff) * 1048576);
          if (end) return run.end(end);
        }
      } else backoff = 0;
    }
  } finally {
    s.bytes = reserved();
    s.stored = gen.nodes.length + active.reduce((n, c) => n + (c?.front.tree?.nodes.length ?? 0), 0);
    Object.assign(e, {
      gen_expanded: gen.expanded,
      gen_created: gen.created,
      gen_dupes: gen.duplicates,
      gen_best: gen.best,
      gen_nodes: gen.nodes.length,
      hub_scanned: pool.scanned,
      hub_scan_skipped: pool.skipped,
      hub_rescans: pool.rescans,
      hub_reach_rejected: pool.reachRejected,
      hub_fallback_rej: pool.fallbackRejected,
      hub_infeasible: pool.infeasible,
      hub_pool: pool.pool.length,
      hub_eligible: pool.eligible,
      hub_nominated: pool.nominated,
    });
    for (const c of active) c?.front.close();
  }
}
