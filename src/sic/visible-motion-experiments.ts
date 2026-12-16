import { expectationFor } from './expected-coherences.ts';
import { compareExperiments, type Context, type Forecast } from './inner-voice-rivals.ts';
import {
  projectRelayReflection,
  relaySingleSteps,
  type RelayModel,
  type RelayState,
  type RelayMotion,
} from './observed-relay-plan.ts';

// Public cell coordinates, using the stride of the shared relay planner.
type Body = { cell: string; ink: number };
export type MotionTile = {
  pixels: readonly number[];
  uniform: boolean;
  object: boolean;
  gate: unknown;
  plate: boolean;
  mirror: readonly (readonly [number, number])[] | null;
};
export type MotionScene = {
  actors: readonly Body[];
  active: Body;
  goals: readonly string[];
  tiles: ReadonlyMap<string, MotionTile>;
};
type Geometry = { pitch: number; floor: number; backing: number };
type Controls = { directions: readonly RelayMotion[]; select: string; project?: string };
const cell = (s: string) => {
  const [x, y] = s.split(',').map(Number);
  return x! + 64 * y!;
};
export const motionOutcome = (s: RelayState, actor: number) =>
  actor + '|' + s.actors.join() + '|' + [...s.loads, ...s.supports].sort((a, b) => a - b).join();
export const motionModels = ['walk', 'push', 'pull', 'exchange', 'collective', 'field', 'near'] as const;
export type MotionModel = (typeof motionModels)[number];

export function motionBoard(scene: MotionScene, shape: Geometry, controlledGates?: ReadonlySet<string>) {
  const actors = scene.actors.map((a) => cell(a.cell)),
    goals = scene.goals.map(cell);
  const active = scene.actors.findIndex((a) => a.cell === scene.active.cell && a.ink === scene.active.ink);
  if (
    active < 0 ||
    actors.length < 2 ||
    actors.length !== goals.length ||
    new Set(goals).size !== goals.length ||
    new Set(actors).size !== actors.length ||
    new Set(scene.actors.map((a) => a.ink)).size !== actors.length
  )
    return;
  const floor = new Set([...actors, ...goals]),
    water = new Set<number>(),
    outlines = new Map<number, number>();
  const state: RelayState = { actors, reflectors: [], supports: [], loads: [] },
    arms: number[][] = [];
  const mid = (shape.pitch ** 2 - 1) / 2;
  let motif: string | undefined;
  for (const [key, t] of scene.tiles) {
    if (t.gate) {
      if (!controlledGates?.has(key)) return;
      floor.add(cell(key));
      continue;
    }
    const n = cell(key);
    if (floor.has(n)) continue;
    const rim = t.pixels[0];
    if (rim === undefined || t.pixels.length !== shape.pitch ** 2) return;
    const framed = !t.uniform && t.pixels.every((p, j) => j === mid || p === rim);
    if (t.mirror) {
      state.reflectors.push(n);
      arms.push(t.mirror.map(([x, y]) => x + 64 * y));
      floor.add(n);
    } else if (framed && t.pixels[mid] === shape.floor) {
      outlines.set(n, rim);
      floor.add(n);
    } else if (t.uniform) {
      if (rim === shape.floor) floor.add(n);
      else if (rim !== shape.backing) water.add(n);
    } else if (t.object) {
      if (
        !framed ||
        scene.actors.some((a) => a.ink === rim) ||
        (motif !== undefined && motif !== t.pixels.join())
      )
        return;
      motif = t.pixels.join();
      floor.add(n);
      state.loads.push(n);
    } else if (t.plate) floor.add(n);
  }
  if (!state.loads.length) return;
  const plain = !controlledGates?.size && !water.size && !state.reflectors.length;
  if (plain) {
    if (outlines.size || [...scene.tiles.values()].some((t) => t.plate)) return;
    // Keep the normal walking planner when each connected region has enough
    // actors. Otherwise at least one objective needs a change of occupancy.
    const unvisited = new Set(goals);
    let deficit = false;
    for (const goal of unvisited) {
      const region = new Set<number>();
      if (!state.loads.includes(goal)) region.add(goal);
      for (const cell of region) {
        for (const d of [-64, 64, -1, 1]) {
          const next = cell + d;
          if (floor.has(next) && !state.loads.includes(next)) region.add(next);
        }
      }
      const targets = goals.filter((n) => region.has(n) || n === goal);
      if (actors.filter((n) => region.has(n)).length < targets.length) {
        deficit = true;
        break;
      }
      for (const n of targets) unvisited.delete(n);
    }
    if (!deficit) return;
  }
  state.loads.sort((a, b) => a - b);
  const base: RelayModel = {
    floor,
    water,
    gates: [],
    plate: null,
    goals,
    arms,
    controls: actors.map(() => []),
    capacity: actors.map(() => 0),
    trigger: '',
    nearestReflection: true,
  };
  return { state, active, base, outlines, plain };
}

export function motionVariant(base: RelayModel, roles: readonly MotionModel[]): RelayModel {
  return {
    ...base,
    capacity: roles.map((r) => Number(r === 'push')),
    pull: roles.map((r) => r === 'pull'),
    exchanges: roles.map((r) => (r === 'exchange' ? { actor: 'ray', cargo: 'ray' } : undefined)),
    jointMotion: roles.map((r) =>
      r === 'field' || r === 'near' || r === 'collective'
        ? { pieceReach: r === 'near' ? 1 : 2, peerReach: r === 'collective' ? 2 : 0 }
        : undefined,
    ),
    mobileSupports: roles.map((r) =>
      r === 'near' ? 1 : r === 'collective' || r === 'field' ? 2 : undefined,
    ),
    trialSupport: true,
    jointActorsRequireSupport: true,
  };
}

type Candidate = { command: string; actor: number; input: string; cost: number; forecasts: Forecast[] };
// Rank possible experiments, never authorize a ticket. A change of actor
// requires a fresh reading before the predicted physical command can run.
export function motionExperiments(
  scene: MotionScene,
  shape: Geometry,
  controls: Controls,
  ctx: Context,
  remaining: number,
) {
  const board = motionBoard(scene, shape);
  if (!board) return;
  const { state, active, base, outlines } = board,
    source = ctx.stamp.observationRef;
  if (!source || !ctx.available.includes(controls.select)) return;
  const objective = expectationFor(
    'C14',
    source,
    ...base.goals.map((n) => ['critère', 'occupation', String(n)]),
  );
  if (!objective) return;
  const options: Candidate[] = [];
  function propose(actor: number, input: string, forecasts: Forecast[]) {
    const cost = actor === active ? 1 : 2;
    if (!ctx.available.includes(input) || cost > remaining) return;
    const command = actor + '/' + input;
    const question = expectationFor(
      'C13',
      source,
      ['disponible', command],
      ...forecasts.map((f) => ['prévoit', f.model, command, f.outcome]),
    );
    if (question) options.push({ actor, input, cost, command, forecasts });
  }
  if (state.reflectors.length) {
    const trigger = controls.project;
    if (!trigger || !ctx.available.includes(trigger)) return;
    const step = projectRelayReflection({ ...base, trigger }, state, active);
    if (
      !step?.projected.length ||
      !step.projected.every((n) => outlines.has(n)) ||
      new Set(step.projected.map((n) => outlines.get(n))).size !== 1 ||
      step.after.loads.length + step.after.supports.length !== state.loads.length
    )
      return;
    propose(active, trigger, [
      { model: 'inert', outcome: motionOutcome(state, active) },
      { model: 'reflect', outcome: motionOutcome(step.after, active) },
    ]);
  } else {
    const directions = controls.directions.filter((d) => ctx.available.includes(d.action));
    if (
      new Set(directions.map((d) => d.action)).size !== directions.length ||
      new Set(directions.map((d) => d.axis)).size !== directions.length ||
      directions.some((d) => ![1, 64].includes(Math.abs(d.axis)) || d.action === controls.select)
    )
      return;
    const model = { ...base, controls: state.actors.map(() => [...directions]) };
    const predictions = motionModels.map((role) =>
      relaySingleSteps(
        motionVariant(
          model,
          state.actors.map(() => role),
        ),
        state,
      ),
    );
    for (const actor of state.actors.keys())
      for (const { action } of directions) {
        const find = (i: number) => predictions[i]!.find((s) => s.actor === actor && s.action === action);
        const forecasts = motionModels.map((role, i) => {
          // Exchange on sight, ordinary movement when there is no partner.
          const step = find(i) ?? (role === 'exchange' ? find(0) : undefined);
          return { model: role, outcome: motionOutcome(step?.after ?? state, actor) };
        });
        propose(actor, action, forecasts);
      }
  }
  if (!options.length) return;
  const names = options[0]!.forecasts.map((f) => f.model);
  const comparison = compareExperiments(
    { ...ctx, available: options.map((t) => t.command) },
    names,
    options,
    { models: motionModels.length, experiments: state.actors.length * 4 },
  );
  const choice =
    comparison.preferred.length === 1
      ? options.find((t) => t.command === comparison.preferred[0])
      : undefined;
  return { source, options, choice, comparison };
}
