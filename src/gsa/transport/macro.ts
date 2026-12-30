import { renewable } from './renewal.ts';
import { revivalSeed } from './strata.ts';
import type { World } from './world.ts';
import type { Resolved } from './options.ts';
import type { Checkpoint } from '../search-coordinator.ts';
import type { Shift } from './world.ts';
import { Run, type Session } from './run.ts';
import { interleave } from './interleave.ts';
import { fess, type FessTrial } from './fess.ts';
import { displacements } from './displacement.ts';
import { Rules } from './obligations.ts';
import { basic } from './plan-basic.ts';
import { v2 } from './plan-v2.ts';
import { FourSearch, four, type FourOptions } from './plan-four.ts';
import { EventOrder, Plan, type SavedPlan } from './placement.ts';

export interface MacroTrial extends FessTrial {
  alternative?: boolean;
  noPlan?: boolean;
  prePlan?: Plan;
  savedPlan?: SavedPlan;
  planCap?: number;
  publishPlan?: (p: Plan, alternative: boolean) => void;
  planning?: FourOptions;
}

export function installPlan(plan: Plan | undefined, cfg: Resolved, t: MacroTrial = {}) {
  if (!plan) return;
  if (t.savedPlan) plan.order = EventOrder.read(plan.w, t.savedPlan);
  plan.useEventSites = cfg['plan-file-oop'];
  if (cfg['packing-obligations']) plan.rules ??= Rules.compile(plan, t.stopped);
  if (!t.alternative) t.publishPlan?.(plan, false);
  return plan;
}

export function* macroLane(w: World, cfg: Resolved, t: MacroTrial = {}): Session {
  const engine = t.engine ?? 'macro';
  const run = new Run(w, cfg, engine, t),
    isMacro = engine === 'macro',
    fourth = isMacro && cfg['plan4-macro'] && !cfg['plan-v2'];
  const planMs = cfg.nodes
    ? Infinity
    : fourth || (cfg.plan4 && cfg['plan-v2'])
      ? (run.deadline - run.started) * cfg['plan4-frac']
      : Math.min(250, (run.deadline - run.started) / 10);
  const budget = Math.min(planMs, t.planCap ?? Infinity);
  let plannedLayout: Record<string, number> | undefined;
  const options: FourOptions = {
    lane: isMacro ? 1 : 5,
    maxBytes: run.lease.bytes,
    limit: 4096,
    stopped: t.stopped,
    deadline: run.started + budget,
    alternative: t.alternative,
    ...t.planning,
    inspect: (planner, layout) => {
      t.planning?.inspect?.(planner, layout);
      const { stats, visited, expanded, queues } = planner;
      plannedLayout = {
        expanded,
        nodes: visited.size,
        remaining: layout.remaining,
        events: layout.order?.entries.length ?? 0,
        init: layout.order?.initial ?? 0,
        veto: stats.veto ?? 0,
        sep_fail: stats.separation ?? 0,
        match_fail: stats.match ?? 0,
        sink_nodes: stats.sink_nodes ?? 0,
        park_nodes: stats.park_nodes ?? 0,
        cells: queues.length,
      };
    },
  };
  let plan = t.prePlan,
    pending: FourSearch | undefined;
  let prior = 0,
    fourthComplete = !!t.prePlan,
    pendingAt: number | undefined,
    pendingStarted = false,
    swapped = -1,
    planCapacityHit = false,
    planned = 0;
  if (!t.noPlan && !plan && !t.plan && budget > 0) {
    if (fourth) {
      const prep = { ...options, deadline: run.started + budget * 0.8 };
      if (cfg['plan4-anytime']) {
        if (!cfg['plan4-macro-own']) return run.inapplicable('plan4-anytime needs -plan4-macro-own');
        const planner = new FourSearch(w, cfg, prep);
        planner.start();
        const stopAt = cfg['plan4-init-exp'] || Infinity;
        while (planner.active && planner.expanded < stopAt && !planner.stopped()) {
          planner.step(Math.min(512, stopAt - planner.expanded));
          // The optional pre-search can outgrow its share. Drop its retained
          // proposals before starting the smaller fallback on the same lease.
          if (planner.bytes > run.lease.bytes || planner.stats.memory) {
            planCapacityHit = true;
            break;
          }
          if (t.lease) {
            const end = yield* run.checkpoint(planner.bytes, 1048576);
            if (end) return run.end(end);
            planner.t.maxBytes = run.lease.bytes;
          }
        }
        if (!planCapacityHit && planner.done) plan = planner.plan();
        else if (!planCapacityHit) {
          pendingAt = planner.expanded;
          if (planner.active) {
            pendingStarted = true;
            pending = planner;
            planner.t.deadline = run.deadline;
          }
        }
      } else plan = four(w, cfg, prep);
      // Record the outcome before a fallback can replace the attempted plan.
      planned = plan?.expanded ?? 0;
      fourthComplete = !!plan?.complete;
      if (!plan || (!plan.complete && cfg['plan4-macro-own']))
        plan = basic(w, cfg, {
          ...options,
          deadline: cfg.nodes
            ? Infinity
            : Math.min(run.deadline, performance.now() + Math.min(250, budget / 5)),
        });
    } else if (cfg['plan-v2']) plan = cfg.plan4 ? four(w, cfg, options) : v2(w, cfg, options);
    else plan = basic(w, cfg, options);
  }
  if ((t.savedPlan || cfg['plan-file']) && (!plan || !t.savedPlan))
    return run.inapplicable('plan-file: no own plan to carry it');
  const pins = t.pins ?? (cfg['displacement-landmarks'] && !t.pull && !t.hf ? displacements(w) : undefined);
  for (;;) {
    let advanced: Plan | undefined;
    const trial: FessTrial = {
      ...t,
      engine,
      pins,
      plan: installPlan(plan, cfg, t) ?? t.plan,
      deadline: run.deadline,
      reserved: () => (pending?.bytes ?? 0) + (t.reserved?.() ?? 0),
      beforeStep: (tree) => {
        const requested = t.beforeStep?.(tree);
        if (requested) return requested;
        if (!pending) return;
        pending.t.maxBytes = run.lease.bytes - tree.bytes();
        pending.step(cfg['plan4-anytime-ratio'] > 0 ? cfg['plan4-anytime-ratio'] : Infinity);
        if (tree.run.stats.nodes % 5000 === 0)
          pending.t.planLog?.debug?.(`p4 step N=${tree.run.stats.nodes} exp=${pending.expanded}`);
        if (pending.active && !pending.stopped()) return;
        planned = pending.expanded;
        pending.t.planLog?.debug?.(
          `p4 retire exp=${pending.expanded} done=${pending.done} exh=${pending.exhausted} max=${pending.limit} fails=${pending.failures}`,
        );
        const ready = pending.done ? pending.plan() : undefined;
        pending = undefined;
        if (!ready?.complete) return;
        fourthComplete = true;
        swapped = tree.run.stats.nodes;
        if (cfg['plan4-anytime-restart']) {
          advanced = ready;
          return 'replan';
        }
        plan = ready;
        trial.plan = installPlan(ready, cfg, t);
      },
    };
    const result = yield* fess(w, cfg, trial);
    const s = result.stats;
    if (result.end === 'replan' && advanced) {
      prior += s.work;
      plan = advanced;
      continue;
    }
    if (plan) {
      Object.assign(s.extra, {
        plan_expanded: plan.expanded,
        plan_complete: Number(plan.complete),
        plan_phases: plan.phases.length,
        plan_parkings: plan.parkings,
        plan_remaining: plan.remaining,
        plan_events: plan.rules?.events.length ?? 0,
        plan_dependencies: plan.rules?.edges ?? 0,
        plan_compile_visits: plan.compileVisits,
      });
      Object.assign((s.details ??= {}), {
        plan_obligations: !!plan.rules,
        plan_complete: plan.complete,
      });
    }
    if (planCapacityHit) s.extra.plan4_memory = 1;
    if (plannedLayout) (s.details ??= {}).plan4 = plannedLayout;
    if (fourth && (plannedLayout || fourthComplete)) (s.details ??= {}).plan4_complete = fourthComplete;
    if (swapped >= 0 && cfg['plan4-anytime-restart']) {
      // The restarted lane owns a fresh recorder and a pre-computed plan.
      planned = 0;
    } else {
      if (pendingAt !== undefined) s.extra.plan4_anytime_start = pendingAt;
      if (pendingStarted) (s.details ??= {}).plan4_pending = true;
      if (swapped >= 0) s.extra.plan4_anytime_swap = swapped;
    }
    if (planned) s.extra.plan4_expanded = planned;
    if (swapped >= 0) s.extra.plan4_swap = swapped;
    s.work += prior;
    s.ms = Math.trunc(performance.now() - run.started);
    return result;
  }
}

export function* macro(w: World, cfg: Resolved, t: MacroTrial = {}): Session {
  if (!cfg['macro-alt-plan'] || t.noPlan || t.alternative) return yield* macroLane(w, cfg, t);
  const run = new Run(w, cfg, 'macro', t),
    maxNodes = Math.max(1, Math.floor(run.limit / 2));
  const turns = [0, 0],
    quota = [1, 1],
    shift = Math.min(30, Math.max(1, cfg['macro-alt-shift']));
  function next(id: number, live: number[], pulses: (Checkpoint<Shift> | undefined)[]) {
    if (!live.includes(id) || live.length < 2) return live[0]!;
    const pulse = pulses[id] as (Checkpoint<Shift> & { restart?: boolean }) | undefined;
    if (!pulse?.expanded || pulse.restart) return id;
    quota[id] = quota[id]! - 1;
    if (quota[id]! > 0) return id;
    turns[id] = turns[id]! + 1;
    quota[id] = 2 ** Math.min(turns[id]!, shift);
    return 1 - id;
  }
  const out = yield* interleave(
    run,
    [false, true].map((alternative) => ({
      start: (child) =>
        renewable(
          w,
          cfg,
          child,
          alternative ? 'macro-alt' : 'macro',
          cfg['revive-root'] || (!alternative && cfg['macro-revive']),
          (root, epoch) =>
            macroLane(root, cfg, {
              ...t,
              ...epoch,
              alternative,
              sliceMask: cfg['dive-share-mask'],
              ...(epoch.original ? { publishPlan: undefined, prePlan: undefined } : {}),
              ...(!alternative && epoch.phase && cfg['macro-revive'] && !cfg['revive-root']
                ? { sampleSeed: revivalSeed(epoch.phase), types: cfg['pf-types'] }
                : {}),
            }),
        ),
      maxNodes,
      label: alternative ? 'alternate' : 'base',
    })),
    { next, finishFirstTurn: true, preferPrimary: true, divide: 'live' },
  );
  out.stats.extra.macro_alt_nodes = out.stats.extra.work_alternate ?? 0;
  out.stats.extra.macro_alt_won = Number(!!out.route && out.stats.extra.slot === 1);
  return out;
}
export function novelty(w: World, cfg: Resolved, t: MacroTrial = {}) {
  return macroLane(w, cfg, { ...t, engine: 'novelty', novelty: 100 });
}
