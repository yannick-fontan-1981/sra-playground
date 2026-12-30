import type { FessTrial } from './fess.ts';
import { Run, type Session, type Outcome } from './run.ts';
import { HubTrace } from './hub-trace.ts';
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
  const run = new Run(
    w,
    cfg['hub-gen-only'] ? cfg : { ...cfg, nodes: 0 },
    cfg.strategy === 'hub' ? 'hub' : 'hub-gen',
    t,
  );
  if (w.solved(w.start.boxes)) return run.win([]);
  const s = run.stats,
    e = s.extra;
  const trace = cfg.trace ? new HubTrace(run) : undefined;
  const generationCap = () => run.lease.bytes * (cfg['hub-gen-cap'] > 0 ? cfg['hub-gen-cap'] : 0.5);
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
        if (fixed() > generationCap() || reserved() > run.lease.bytes) {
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
    trace?.update(candidate, front, why);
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
    backoff = 0,
    cappedRounds = 0;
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
        previous = gen.expanded;
      // An expansion-controlled trace must not also subsample its
      // candidate list based on host speed. Timed searches keep the
      // adaptive stride and the idle-ring pass over skipped entries.
      pool.harvest(
        controlled ? Infinity : !round ? 1500 : pool.revisiting ? 500 : lastRound / 20,
        run.deadline,
      );
      if (trace) trace.scan += performance.now() - start;
      for (let i = 0; i < active.length; i++) {
        if (active[i] || (i && (!active[0] || active[0].window === window))) continue;
        const began = trace ? performance.now() : 0;
        const injected = injections.shift();
        if (injected) pool.nominated++;
        const candidate: Candidate | undefined = injected
          ? { id: -1, tier: 0, cut: 0, pinned: 0, trapped: 0, distance: 0, pocket: false, signature: '' }
          : pool.nominate();
        if (trace) trace.nominate += performance.now() - began;
        if (!candidate) continue;
        const target = injected ?? gen.endpoint(candidate.id);
        const front = approach(run, target, {
          history: trace?.history,
          regRel: cfg['hub-reg-rel'],
          onExpand: t.onExpand,
          onTree: t.onTree,
          onStep: t.onStep,
          traceOpen: t.traceOpen,
        });
        active[i] = { candidate, front, window, reached: false };
        run.count('hub_committed');
        if (candidate.pocket) run.count('hub_enclosed');
        trace?.commit(candidate, gen.nodes[candidate.id]?.blocked ?? -1, target.actions.length);
        t.onCommit?.(candidate, target);
      }
      let forward = 0,
        ranForward = false;
      for (const [i, c] of active.entries()) {
        if (!c) continue;
        ranForward = true;
        const { front, candidate } = c,
          before = front.ms;
        const q = race ? c.window - front.work : Infinity;
        const out = yield* front.advance(
          q,
          controlled && race ? Infinity : performance.now() + unit / 4,
          reserved(c),
        );
        forward += race ? front.ms - before : unit / 4;
        trace?.update(candidate, front);
        e.hub_best_on = Math.max(e.hub_best_on ?? 0, front.bestOn);
        if (!c.reached && front.bestOn >= w.goals.length) {
          run.count('hub_reached');
          e.hub_first_reach_ms ??= Math.trunc(performance.now() - run.started);
          c.reached = true;
        }
        if (out?.route || out?.end === 'canceled') {
          t.onWindow?.(candidate, front, out.end);
          return finish(out);
        }
        if (out) {
          run.count(
            out.end === 'memory'
              ? 'hub_memfull'
              : out.end === 'unreachable'
                ? 'hub_tail_fail'
                : 'hub_exhausted',
          );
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
      const paused = !exhausted() && fixed() >= run.lease.bytes / 2;
      if (!exhausted() && !paused && !run.stop(true)) {
        const amount = t.nextExpansions ?? Infinity;
        const result = yield* generate(
          amount === Infinity ? (forward ? forward / 2 : unit / 4) : Infinity,
          amount,
        );
        if (result) return finish(result);
      }
      lastRound = performance.now() - start;
      run.count('hub_rounds');
      if (!ranForward && gen.expanded === previous && pool.caughtUp) {
        run.count('hub_idle');
        e.hub_idle_first_ms ??= Math.trunc(performance.now() - run.started);
        if (exhausted()) run.count('hub_idle_done');
        if (paused) run.count('hub_idle_paused');
        if (pool.rescan()) {
          backoff = cappedRounds = 0;
          continue;
        }
        if (injections.length) continue;
        if (!pool.pool.length && exhausted()) return run.end(gen.full ? 'memory' : 'exhausted');
        // A worker can be short of its share while a sibling releases
        // memory. Request just enough for the next burst. Yield the slot
        // during backoff so other strategies and mail drains can run.
        const ring = cfg['hub-idle-ring'];
        if (!ring && !t.lease && paused) return run.end('memory');
        if (cfg['hub-nospin'] || ring) {
          backoff = Math.min(64, Math.max(1, 2 * backoff));
          if (backoff === 64) cappedRounds++;
        }
        const now = performance.now(),
          wait = Math.max(0, Math.min(backoff, run.deadline - now));
        const used = reserved();
        if (t.lease && wait) run.count('hub_idle_sleep_ms', Math.trunc(wait));
        const end = yield* run.checkpoint(
          used,
          paused ? Math.max(0, 2 * fixed() + 1 - used) : 0,
          false,
          wait ? now + wait : undefined,
        );
        if (end) return run.end(end);
        if (ring && cappedRounds >= Math.max(1, cfg['hub-idle-k'])) return run.end('stalled');
        if (!ring && paused && !Number.isFinite(run.deadline) && fixed() >= run.lease.bytes / 2)
          return run.end('memory');
      } else backoff = cappedRounds = 0;
      if (exhausted() && pool.caughtUp && !active.some(Boolean) && !pool.pool.length && !injections.length)
        return run.end(gen.full ? 'memory' : 'exhausted');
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
    trace?.finish(pool, generationCap(), run.ending);
  }
}
