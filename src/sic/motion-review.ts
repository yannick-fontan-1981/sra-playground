import type { NativeExecution, NativeRows } from '../logos-engine/v6-native-types.ts';
import { valueInformation } from './inner-voice-information.ts';
import type { MotionStudy, MotionInstruction } from './motion-study.ts';
import { tile } from './motion-corner.ts';
import { routeCost } from './motion-passage.ts';
import { subjectModel } from './motion-subjects.ts';
import { agreedOpen, pressureRequirements, weighted } from './pressure-hypotheses.ts';
import {
  findRelayPlan,
  relayAxes,
  relaySingleSteps,
  type RelayModel,
  type RelayState,
  type RelayStep,
} from './observed-relay-plan.ts';

type Evidence = { pixels: number[]; cells: number[]; at: number[]; refs: string[] };
type Limit = 'exhausted' | 'nodes' | 'time' | 'cancelled' | 'actions';
export type MotionReview = {
  evidence?: Evidence;
  source?: string;
  spent?: number;
  commonStop?: Limit;
  stop?: Limit | 'common' | 'experiment' | 'no-use' | 'refuted' | 'verified';
  intervention?: { cell: number; axis: number; source?: string };
  information?: ReturnType<typeof valueInformation>;
};

// Keep only repeated, unexplained drawings bordering the known domain.
// Neither repetition nor an apparent lack of weights makes them movable.
export function watchUnbound(m: MotionStudy, model: RelayModel, rows: NativeRows) {
  if (
    m.review ||
    m.latest !== m.initial ||
    m.rebound ||
    m.position.state.subjects ||
    !model.jointMotion?.some(Boolean) ||
    !m.gates?.some((g) => g.group && !g.group.open && g.group.sites.length > m.position.state.loads.length)
  )
    return;
  const fringe = new Set([...model.floor].flatMap((n) => relayAxes.map((d) => n + d)));
  const groups = new Map<string, number[]>();
  for (const n of fringe) {
    if (model.floor.has(n) || model.water.has(n)) continue;
    const patch = tile(m, rows, n);
    if (patch.length !== m.motif.length || new Set(patch).size < 2 || patch.includes(m.shape.floor)) continue;
    const key = patch.join();
    const cells = groups.get(key) ?? [];
    cells.push(n);
    groups.set(key, cells);
  }
  const candidates = [...groups.values()].filter((ns) => ns.length > 1 && ns.length <= 5);
  if (candidates.length !== 1) return;
  const cells = candidates[0]!.sort((a, b) => a - b);
  m.review = { evidence: { pixels: tile(m, rows, cells[0]!), cells, at: cells, refs: [] } };
}

// Reuse actions already taken for other reasons. Require a unique visible
// displacement, including the predicted stationary instances, before rebinding.
export function followUnbound(
  m: MotionStudy,
  model: RelayModel,
  s: MotionInstruction,
  rows: NativeRows,
  after: string,
) {
  const e = m.review?.evidence;
  if (!e || m.rebound || s.selection) return;
  const extended = subjectModel(model, e.cells);
  const step = relaySingleSteps(extended, { ...m.position.state, subjects: e.at }).find(
    (t) => t.actor === s.actor && t.action === s.input,
  );
  const predicted = step?.after.subjects;
  const seen = [...extended.floor]
    .filter((n) => tile(m, rows, n).join() === e.pixels.join())
    .sort((a, b) => a - b);
  if (!predicted || predicted.length !== e.cells.length || seen.join() !== predicted.join()) {
    delete m.review!.evidence;
    return;
  }
  if (seen.join() !== e.at.join() && !e.refs.length) e.refs = [m.latest, after];
  e.at = seen;
}

// Score witnessed plans, not estimated reachability. Zero here means no
// demonstrated win with this option. It never proves a world unsolvable.
export function chooseReflection(
  remaining: number,
  common: number | undefined,
  conditional: readonly (number | undefined)[],
) {
  const fits = (cost: number | undefined): cost is number =>
    cost !== undefined && Number.isSafeInteger(cost) && cost > 0 && cost <= remaining;
  const costs = conditional.filter(fits);
  return valueInformation(
    conditional.length,
    fits(common) ? { wins: conditional.length, cost: common } : { wins: 0, cost: 0 },
    { wins: costs.length, cost: Math.max(0, ...costs) },
  );
}
const distance = (a: number, b: number) => Math.abs((a % 64) - (b % 64)) + Math.abs((a >> 6) - (b >> 6));
const nearest = (cells: number[], target: number) => Math.min(...cells.map((n) => distance(n, target)));

// Under an unresolved conjunctive requirement, try a common continuation
// before paying for an intervention. No speculative branch mutates the reader.
export async function reconsider(
  m: MotionStudy,
  model: RelayModel,
  remaining: number,
  execution?: NativeExecution,
) {
  const review = m.review,
    e = review?.evidence;
  const goal = m.gates?.find((g) => g.group)?.group;
  if (
    !review ||
    !e?.refs.length ||
    review.source === m.latest ||
    !goal ||
    goal.open ||
    m.rebound ||
    !m.position.state.loads.length ||
    m.position.state.reflectors.length > 1 ||
    !m.candidates.every((cs, i) => cs.length === 1 && m.proofs[i]?.length) ||
    !m.controls.every((c) => m.verified.includes(c.action))
  )
    return;
  const filled = pressureRequirements(goal)?.filled;
  if (!filled) return;
  const sites = goal.sites.filter((_, i) => filled.values[i]);
  const links = m.gates!.flatMap((g) =>
    g.group || g.inverse
      ? []
      : sites.filter((n) => relayAxes.includes(n - g.cell)).map((site) => ({ g, site })),
  );
  if (links.length !== 1) return;
  const { g, site } = links[0]!,
    rest = sites.filter((n) => n !== site);
  if (rest.length > e.at.length || !rest.length) return;
  const origin = { ...m.position.state, subjects: e.at };
  const expanded = subjectModel(model, e.cells);
  const base = {
    ...expanded,
    trigger: '',
    allowIntermediatePeerPush: true,
    capacity: model.capacity.map((c) =>
      c ? origin.actors.length + origin.loads.length + origin.reflectors.length : c,
    ),
  };
  const deadline = performance.now() + 2000;
  review.source = m.latest;
  review.spent = 0;
  delete review.stop;
  delete review.commonStop;
  delete review.intervention;
  delete review.information;
  const allowExpansion = () => {
    if (execution?.signal?.aborted) {
      review.stop = 'cancelled';
      return false;
    }
    if (performance.now() >= deadline) {
      review.stop = 'time';
      return false;
    }
    if (review.spent! >= 6656) {
      review.stop = 'nodes';
      return false;
    }
    review.spent!++;
    return true;
  };
  const search = async (
    variant: RelayModel,
    pose: RelayState,
    limit: number,
    accept: (p: RelayState) => boolean,
    rank: (p: RelayState) => number,
  ) => {
    if (accept(pose)) return [];
    if (execution?.signal?.aborted) {
      review.stop = 'cancelled';
      return;
    }
    if (performance.now() >= deadline) {
      review.stop = 'time';
      return;
    }
    let exhausted = false;
    const route = await findRelayPlan(variant, pose, {
      singleStep: true,
      objective: { accept, rank },
      maxNodes: limit,
      allowExpansion,
      onExhausted: () => {
        exhausted = true;
      },
      signal: execution?.signal,
      yieldControl: execution?.yieldControl ?? (async () => {}),
    });
    if (!route) review.stop ??= execution?.signal?.aborted ? 'cancelled' : exhausted ? 'exhausted' : 'nodes';
    return route;
  };
  const prepare = await search(
    base,
    origin,
    1536,
    (p) => p.actors.includes(g.control) && rest.every((n) => p.subjects?.includes(n)),
    (p) => nearest(p.actors, g.control) + 5 * rest.reduce((v, n) => v + nearest(p.subjects!, n), 0),
  );
  if (!prepare) return;
  if (routeCost(prepare, m.position.active) >= remaining) {
    review.stop = 'actions';
    return;
  }
  const prepared = prepare.at(-1)?.after ?? origin;
  const active = m.position.active;
  const finish = async (variant: RelayModel) => {
    const align = await search(
      { ...variant, activeActor: prepare.at(-1)?.actor ?? active },
      prepared,
      512,
      (p) => p.loads.includes(site) && agreedOpen(goal, p),
      (p) => nearest(p.loads, site) * 8,
    );
    if (!align) return;
    const path = [...prepare, ...align];
    const end = await search(
      { ...variant, activeActor: path.at(-1)?.actor ?? active },
      path.at(-1)?.after ?? origin,
      2048,
      (p) => m.goals.every((n) => p.actors.includes(n)),
      (p) => p.actors.reduce((v, n) => v + nearest(m.goals, n), 0),
    );
    if (!end) return;
    const route = [...path, ...end];
    const cost = routeCost(route, active);
    if (cost > remaining) {
      review.stop = 'actions';
      return;
    }
    return { route, cost };
  };
  const common = await finish(base);
  if (common) {
    review.stop = 'common';
    return { e, origin, route: common.route };
  }
  review.commonStop = review.stop;
  if (review.commonStop === 'cancelled' || review.commonStop === 'time') return;
  delete review.stop;
  const axis = site - g.cell;
  const trial = await finish({ ...base, observedPistons: { [g.cell]: axis } });
  if (!trial) return;
  // An occupied gate may block release, or expel its load. Only the
  // second model has a completed continuation in this search.
  if (
    !trial.route.some(
      (t) =>
        ejection(t, g.cell, axis) &&
        weighted(t.before, g.control) &&
        !weighted(t.after, g.control) &&
        agreedOpen(goal, t.after),
    )
  ) {
    review.stop = 'no-use';
    return;
  }
  review.information = chooseReflection(remaining, undefined, [undefined, trial.cost]);
  if (review.information.decision !== 'invest') {
    review.stop = 'no-use';
    return;
  }
  review.stop = 'experiment';
  review.intervention = { cell: g.cell, axis };
  return { e, origin, route: trial.route };
}

export function ejection(t: RelayStep, cell: number, axis: number) {
  return (
    t.before.loads.includes(cell) &&
    !t.after.loads.includes(cell) &&
    !t.before.loads.includes(cell + axis) &&
    t.after.loads.includes(cell + axis)
  );
}
