import { fess, pull, type FessTrial } from './fess.ts';
import { macroLane, novelty, type MacroTrial } from './macro.ts';
import type { SearchTree } from './tree.ts';
import { inverseStyle, revivalSeed } from './strata.ts';
import type { Session, Trial } from './run.ts';
import type { Resolved } from './options.ts';
import type { World } from './world.ts';
import type { TransportPolicy } from './policy.ts';
import { knownPath, reversedPath, anchored, positionIndex, type KnownPath } from './known-path.ts';
import { ReplayChoices, type RankedStep } from './path-replay.ts';

function search(w: World, cfg: Resolved, path: KnownPath, trial: MacroTrial): Session {
  switch (cfg['pd-lane']) {
    case 'novelty':
      return novelty(w, cfg, trial);
    case 'pull':
      return pull(w, cfg, trial);
    case 'hubpull':
      return pull(w, cfg, { ...trial, pf: inverseStyle(cfg), sampleSeed: revivalSeed() });
    case 'festbfwd': {
      const state = anchored(w, path.states.at(-1)!);
      return fess(w, cfg, { ...trial, engine: 'hf', hf: true, target: { state, actions: [] } });
    }
    default:
      return macroLane(w, cfg, trial);
  }
}
const deadRules = new Set([
  'assignment',
  '2x2',
  'freeze',
  'goal-area',
  'pair',
  'side-dead',
  'pair-side',
  'cluster',
  'corridor-flow',
  'diag',
  'apply-cluster-dead',
  'apply-corral-dead',
  'dead-square',
  'pull-freeze',
]);
function flag(rules?: string[]) {
  const why = rules?.find((r) => deadRules.has(r));
  return why ? 'SOUNDNESS:' + why : undefined;
}
export interface Diagnosis {
  level: string;
  lane: string;
  frac?: number;
  macros: number;
  bound: number;
  expanded: number;
  stored: number;
  solved: boolean;
  reason: string;
  seconds: number;
  blocked_step: number;
  blocked_why?: string[];
  hard_step: number;
  hard_why?: string[];
  div_step: number;
  depth_frac: number;
  cause: string;
  detail: string;
  soundness?: string;
  gen_at: number[];
  exp_at: number[];
  path_wsum: number;
  path_rank_nz: number;
  path_max_rank: number;
  steps: RankedStep[];
}

function classify(d: Diagnosis, tree: SearchTree | undefined, ids: number[], root: number) {
  const { steps, gen_at, exp_at } = d;
  for (const row of steps) {
    d.path_wsum += row.wd;
    if (row.rank > 0) d.path_rank_nz++;
    d.path_max_rank = Math.max(d.path_max_rank, row.rank);
    if (row.rules?.length && !d.blocked_step) {
      d.blocked_step = row.k;
      d.blocked_why = row.rules;
    }
    if (!d.hard_step && (!row.gen || row.apply?.startsWith('apply-'))) {
      d.hard_step = row.k;
      d.hard_why = row.gen ? [row.apply!] : row.rules;
    }
  }
  d.soundness = flag(d.blocked_why) ?? flag(d.hard_why);
  const dead = ids.findIndex((id, i) => gen_at[i]! >= 0 && tree?.nodes[id]?.dead);
  if (dead >= 0) d.soundness = 'SOUNDNESS:dead-flag@' + dead;
  const gap = gen_at.indexOf(-1);
  if (gap < 0) {
    d.depth_frac = 1;
    d.cause = 'path-reached';
    d.detail = `All ${d.macros} intermediate configurations were generated within ${d.expanded} expansions.`;
    return;
  }
  d.div_step = gap;
  d.depth_frac = gap / d.macros;
  const step = steps[gap - 1];
  const node = tree?.nodes[gap === 1 ? root : ids[gap - 1]!];
  const expanded = exp_at[gap - 1]!;
  if (!step) {
    d.cause = 'replay-blocked-earlier';
    d.detail = 'The independent search reached an earlier blocked configuration by a different path.';
    return;
  }
  if (!step.gen) {
    const rules = step.rules ?? [];
    d.cause = /^(?:box-|target-wall|target-occupied)/.test(rules[0] ?? '')
      ? 'unreachable-move-gen'
      : 'pruned-by-rule-' + rules.join('+');
    d.detail = `No generated transfer at step ${gap} from ${step.from} to ${step.to}.`;
    d.soundness ??= flag(rules);
  } else if (step.apply?.startsWith('apply-')) {
    d.cause = 'pruned-by-rule-' + step.apply;
    d.detail = `Step ${gap} ranked ${step.rank}. Its successor failed the deferred checks.`;
    d.soundness ??= flag([step.apply]);
  } else if (expanded < 0) {
    if (node?.dead) d.cause = 'pruned-by-rule-deadend-propagation';
    else if (node?.weight) d.cause = 'weight-starved';
    else {
      const best = tree?.best?.actual;
      const history = node?.history.cell ?? [];
      const cell = tree?.policy.flavor.pf
        ? [history[0], 0, history[1], 0]
        : tree?.policy.flavor.hf && tree.run.cfg['hf-fest-sched']
          ? [history[1], history[0], 0, 0]
          : history;
      const metric = best
        ? ['oop', 'packed', 'conn', 'room'].find((field, i) => cell[i] !== best[field as keyof typeof best])
        : undefined;
      d.cause = metric ? 'ranked-low-by-cell-' + metric : 'generated-but-never-selected';
    }
    d.detail = `Configuration ${gap - 1} was stored at expansion ${gen_at[gap - 1]} with weight ${node?.weight ?? 0} and never expanded.`;
  } else {
    d.cause = step.wd
      ? 'weight-starved'
      : step.rank
        ? 'ranked-low-by-' + step.decider
        : 'generated-but-never-selected';
    d.detail = `After expansion ${expanded}, step ${gap} ranked ${step.rank} of ${step.nmoves}, with weight ${step.wd} and ${step.nzero} zero-weight choices.`;
  }
  if (d.solved) d.detail += ' The search solved the problem by another route.';
}

/** Two separate runs: diagnose move generation on a given witness, then
 * watch a normal run with no privileged moves or transferred state. */
export function* diagnosePath(
  w: World,
  cfg: Resolved,
  commands: number[],
  t: Trial = {},
  report?: (result: Diagnosis) => void,
): Session {
  if (!cfg.nodes) throw Error('Path diagnosis requires a positive expansion cap');
  const lane = cfg['pd-lane'];
  let path = knownPath(w, commands);
  if (lane === 'pull' || lane === 'hubpull') path = reversedPath(path);
  if (lane === 'festbfwd') {
    const n = Math.max(1, Math.round(cfg['pd-frac'] * path.moves.length));
    path.moves.length = Math.min(path.moves.length, n);
    path.states.length = path.moves.length + 1;
  }
  const replay = new ReplayChoices(w, path);
  let policy: TransportPolicy | undefined;
  const trace = yield* search(w, cfg, path, {
    stopped: t.stopped,
    deadline: t.deadline,
    lease: t.lease ? { bytes: t.lease.bytes, mail: [] } : undefined,
    audit: replay,
    traceOpen: replay.note,
    onTree: (_, p) => {
      policy = p;
    },
    beforeStep: (tree) => {
      replay.follow(tree, policy!);
      return 'observed';
    },
  });
  if (trace.end === 'canceled') return trace;
  const pos = positionIndex(path.states);
  const gen_at = path.states.map(() => -1),
    exp_at = gen_at.slice(),
    ids = path.states.map(() => 0);
  gen_at[0] = 0;
  let tracked: SearchTree | undefined;
  const normal: FessTrial = {
    ...t,
    onTree: (tree) => {
      tracked = tree;
    },
    onStep(tree, node) {
      const k = pos(node.state);
      if (k >= 0 && exp_at[k] === -1) exp_at[k] = tree.run.stats.nodes + 1;
    },
    onApplied(tree, node) {
      const k = pos(node.state);
      if (k >= 0 && gen_at[k] === -1) {
        gen_at[k] = tree.run.stats.nodes;
        ids[k] = node.id;
      }
      return undefined;
    },
  };
  const out = yield* search(w, cfg, path, normal);
  const s = out.stats;
  const record: Diagnosis = {
    level: cfg['pd-name'],
    lane,
    frac: lane === 'festbfwd' ? cfg['pd-frac'] : undefined,
    macros: path.moves.length,
    bound: cfg.nodes,
    expanded: s.nodes,
    stored: s.stored,
    solved: !!out.route,
    reason: out.route ? '' : out.end,
    seconds: s.ms / 1000,
    blocked_step: 0,
    hard_step: 0,
    div_step: 0,
    depth_frac: 0,
    cause: '',
    detail: '',
    gen_at,
    exp_at,
    path_wsum: 0,
    path_rank_nz: 0,
    path_max_rank: 0,
    steps: replay.rows,
  };
  classify(record, tracked, ids, replay.root);
  report?.(record);
  s.engine = 'pathdiag';
  (s.details ??= {}).diagnosis = record;
  return { end: out.end === 'canceled' ? 'canceled' : 'observed', stats: s };
}
