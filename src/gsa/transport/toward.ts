import { subject } from './sharing.ts';
import type { Witness } from '../search-coordinator.ts';
import { Run, validated, type Session, type Route } from './run.ts';
import { reframe } from './rank.ts';
import { macroLane } from './macro.ts';
import type { Resolved } from './options.ts';
import { approach, sameGoal, type Slice } from './slices.ts';
import type { FessTrial } from './fess.ts';
import type { World, Endpoint, Shift } from './world.ts';
import { readTarget, RetainedPaths } from './witness.ts';

export interface TowardTrial extends FessTrial {
  targets?: Endpoint[];
  /** Enable only with a scheduler that can suspend an idle lane. */
  listen?: boolean;
  /** Deterministic slice length for independent screening. */
  minimumWork?: number;
}

/** Solve against replacement destinations, keeping the original world
 * for terminal checks. The new goal set never inherits private proofs. */
export function* replacement(w: World, cfg: Resolved, target: Endpoint, t: FessTrial = {}): Session {
  const run = new Run(w, cfg, 'toward', t);
  if (!cfg['target-floor-fix'] && target.state.boxes.some((b) => w.problem.alternateFloor?.includes(b)))
    return run.end('inapplicable');
  const alt = reframe(w, w.start.boxes, w.start.player, target.state.boxes);
  let route: Route | undefined;
  const lease = {
    bytes: run.lease.bytes,
    mail: [],
    proofs: cfg['target-proof-private']
      ? undefined
      : subject(run.lease.proofs, 'target/' + alt.goals.join(',')),
  };
  const options: FessTrial = {
    ...t,
    engine: 'toward' as const,
    connectivityFirst: true,
    target: undefined,
    hf: false,
    pull: false,
    deadline: run.deadline,
    lease,
    allowGoal: (tree, node) => {
      route = validated(w, tree.path(node.id).concat(target.actions));
      return !!route;
    },
  };
  const trial = macroLane(alt, cfg, {
    ...options,
    onApplied(tree, child) {
      if (w.solved(child.state.boxes)) {
        route = validated(w, tree.path(child.id));
        if (route) return 'observed';
      }
      return t.onApplied?.(tree, child);
    },
  });
  for (;;) {
    const step = trial.next();
    if (step.done) {
      const s = step.value.stats;
      return route
        ? { end: 'solved', stats: s, route }
        : { end: step.value.end === 'solved' ? 'exhausted' : step.value.end, stats: s };
    }
    if (t.lease) {
      yield { ...step.value, witnesses: [] };
      lease.bytes = run.lease.bytes;
      for (const m of run.lease.mail.splice(0)) t.onMail?.(m);
    }
  }
}

/** A live pursuit consumes completed suffixes. On a new target it can
 * re-score the existing frontier or retain compact routes for late joins. */
export function* toward(w: World, cfg: Resolved, t: TowardTrial = {}): Session {
  const run = new Run(w, cfg, 'toward', t),
    history = new RetainedPaths();
  if (w.solved(w.start.boxes)) return run.win([]);
  const manual = t.targets?.slice() ?? [];
  if (t.target) manual.unshift(t.target);
  let current: Endpoint | undefined, pending: Endpoint | undefined;
  let front: Slice | undefined, joined: Route | undefined;
  let attempts = 0;
  const accept = (m: Witness<Shift>) => {
    t.onMail?.(m);
    if (!m?.reverse) return;
    const target = readTarget(w, m);
    if (!target) {
      run.count('bad_target');
      return;
    }
    joined ??= history.meet(w, m.key, m.actions);
    if (!joined && front?.tree) {
      const path =
        front.perimeter.route(m.key) ??
        (front.tree.seen.has(m.key) ? front.tree.path(front.tree.seen.get(m.key)!.id) : undefined);
      if (path) joined = validated(w, path.concat(m.actions));
    }
    if (!sameGoal(current, target)) pending = target;
  };
  const drain = () => {
    for (const m of run.lease.mail.splice(0)) accept(m);
  };
  const wait = Number.isFinite(run.deadline)
    ? run.started + Math.max(0, cfg['toward-wait']) * (run.deadline - run.started)
    : run.started;
  const more = () => pending !== undefined || manual.length > 0;
  function release() {
    if (front?.tree && cfg['retain-fwd-mail']) {
      history.add(front.tree, run.lease.bytes / 2, front.perimeter);
      run.stats.extra.previous_trees = history.length;
    }
    front?.close();
    front = undefined;
  }
  try {
    for (;;) {
      const end = run.stop(true);
      if (end) return run.end(end);
      drain();
      if (joined) return run.end('solved', joined);
      if (!more() || (performance.now() < wait && t.listen)) {
        if (!t.listen || !t.lease) return run.end(attempts ? 'exhausted' : 'inapplicable');
        const stored = history.bytes + (front?.used ?? 0);
        const ticket = {
          stored,
          request: stored,
          expanded: run.stats.work,
          witnesses: [],
          idle: !more(),
          wakeAt: performance.now() < wait ? wait : undefined,
        };
        yield ticket;
        continue;
      }
      const target = manual.shift() ?? pending!;
      if (pending === target) pending = undefined;
      if (sameGoal(current, target)) continue;
      current = target;
      attempts++;
      run.count('runs');
      const before = run.stats.work;
      const shift = 2 ** Math.min(8, attempts - 1);
      const minWork = t.minimumWork === undefined ? Infinity : Math.max(1, t.minimumWork) * shift;
      const switchAt = performance.now() + Math.max(0, cfg['retarget-slice']) * shift;
      const replace = () =>
        cfg.retarget &&
        more() &&
        (run.stats.work - before >= minWork ||
          (t.minimumWork === undefined && performance.now() >= switchAt));
      const settings: FessTrial = {
        ...t,
        onMail: accept,
        target,
        deadline: run.deadline,
        lease: t.lease,
        maxNodes: Math.max(1, run.limit - run.stats.work),
        engine: 'toward',
      };
      if (!cfg['toward-hf-rank']) {
        const out = yield* replacement(w, cfg, target, {
          ...settings,
          onTick: (tree) => (replace() ? 'replan' : t.onTick?.(tree)),
        });
        run.stats.work += out.stats.work;
        run.stats.nodes += out.stats.nodes;
        run.stats.stored = out.stats.stored;
        if (out.route || out.end === 'canceled') return run.end(out.end, out.route);
        continue;
      }
      if (
        front &&
        (!cfg['retarget-reuse'] || front.end?.end === 'memory' || (front.tree?.nodes.length ?? 0) > 16384)
      )
        release();
      front = approach(run, target, settings, [], front);
      history.trim(run.lease.bytes / 2);
      for (;;) {
        const quota = cfg.retarget && more() ? minWork : Infinity;
        const out = yield* front.advance(quota, Infinity, history.bytes, () => !!joined || replace());
        run.stats.stored = front.tree?.nodes.length ?? 0;
        if (joined) return run.end('solved', joined);
        if (out?.route || out?.end === 'canceled') return run.end(out.end, out.route);
        if (run.stop(true) || replace() || out) break;
      }
      if (!cfg['retarget-reuse']) release();
    }
  } finally {
    front?.close();
  }
}
