import { dependencyQuestion, releaseQuestion, type ControlQuestion } from './control-questions.ts';
import { valueInformation } from './inner-voice-information.ts';
import type { NativeBox, NativeObservation, NativeRows } from '../logos-engine/v6-native-types.ts';
import { boardOf, cargoKey, firstCargoMove, routes } from './alignment-exploration.ts';
import { colorName, dominantColor, findVisibleDestinations, type DiscoveryTrial } from './contact-discoveries.ts';
import { tilePixels, type ExplorationScene } from './contact-exploration.ts';
import { inferFrameRoleGrid, proposeFrameRoles } from './frame-role-hypotheses.ts';
import { compileStrategyGraph, resolveStrategyGraph, type StrategyFact } from './strategy-agenda.ts';

type Role = 'push' | 'pull';
type Pattern = readonly number[];
type ActorWitness = { readonly color: number; readonly masks: readonly string[]; readonly ref: string };
export type PressureMemory = {
  readonly epoch: number; readonly plate: Pattern; readonly crate: Pattern; readonly floor: number;
  readonly highlight: number; readonly grid: ExplorationScene['grid']; readonly plateRef: string;
  readonly push?: ActorWitness; readonly pull?: ActorWitness;
};
export type PressureCheck = { readonly release?: { source:string; operation:string; forecast:string[] };
  readonly active: readonly number[]; readonly held: readonly number[];
  readonly gate: 'closed' | 'open' | 'unresolved'; readonly ref: string };
export type PressureCircuit = {
  readonly epoch: number; readonly grid: ExplorationScene['grid']; readonly plates: readonly NativeBox[]; readonly goals: readonly NativeBox[];
  readonly gate: NativeBox; readonly gatePath: readonly number[]; readonly closed: Pattern; readonly checks: readonly PressureCheck[];
  readonly refused: readonly { key: string; hash: string }[];
  readonly entry?: {hash:string; revision:number};
  readonly openedIn?: number;
  readonly returnRefs?: readonly string[];
};
type ExitReview = { value: ReturnType<typeof valueInformation>; exitSteps: number; probeSteps: number; evidence: string[] };
export type PressureTrial = {
  readonly information?: ExitReview;
  readonly dependencies?: ControlQuestion[];
  readonly releases?: NonNullable<ReturnType<typeof releaseQuestion>>[];
  readonly kind: 'select' | 'route' | 'move' | 'placement' | 'contrast' | 'exit';
  readonly gate: NativeBox; readonly plates: readonly NativeBox[]; readonly destinationPlate?: number;
  readonly role: Role; readonly actorColor: number; readonly roleRefs: readonly string[];
  readonly returnRefs?: readonly string[];
};
const same = (a: Pattern, b: Pattern) => a.length === b.length && a.every((value, i) => value === b[i]);
const mask = (tile: Pattern, color: number, highlight: number, selected: boolean) =>
  tile.map(pixel => pixel === color || (selected && pixel === highlight) ? '1' : '0').join('');

export function retainActorWitness(memory: PressureMemory, role: Role, actor: Pattern, ref: string): PressureMemory {
  const color = dominantColor(actor, [memory.floor, memory.highlight]);
  if (color === undefined || !actor.includes(memory.highlight) || memory[role]?.color === color) return memory;
  // The selection ink can replace actor ink or cover its marker slot.
  const masks = new Set([mask(actor, color, memory.highlight, true), mask(actor, color, memory.highlight, false)]);
  return { ...memory, [role]: { color, masks: [...masks], ref } };
}

function actorPositions(memory: PressureMemory, pixels: readonly Pattern[]) {
  const positions = (witness: ActorWitness | undefined) => witness ? pixels.flatMap((tile, index) =>
    tile.includes(witness.color) && witness.masks.includes(mask(tile, witness.color, memory.highlight, tile.includes(memory.highlight)))
      ? [index] : []) : [];
  const push = positions(memory.push), pull = positions(memory.pull);
  if (push.length !== 1 || pull.length !== 1 || push[0] === pull[0]) return null;
  const actors = [push[0]!, pull[0]!] as const;
  const active = actors.filter(index => pixels[index]!.includes(memory.highlight));
  return active.length === 1 ? { actors, active: (active[0] === actors[0] ? 0 : 1) as 0 | 1 } : null;
}

const matchesActor = (memory: PressureMemory, tile: Pattern) => [memory.push, memory.pull].some(witness => witness
  && tile.includes(witness.color) && witness.masks.includes(mask(tile, witness.color, memory.highlight, tile.includes(memory.highlight))));

function matchesWeight(memory: PressureMemory, tile: Pattern): boolean {
  if (same(tile, memory.crate)) return true;
  const pressureInk = dominantColor(memory.plate, [memory.floor]);
  return pressureInk !== undefined && !memory.crate.includes(pressureInk)
    && new Set(memory.crate).size === new Set(tile.filter(color => color !== pressureInk)).size
    && tile.filter((color, i) => color === memory.crate[i]).length > tile.length / 2
    && tile.every((color, i) => color === memory.crate[i] || color === pressureInk);
}

export const pressureGroupRule = compileStrategyGraph({
  id: 'test_same_color_pressure_conjunction', version: 1, order: 'FALLBACK',
  priorities: ['contradicted', 'verified', 'supported'],
  strategies: {
    contradicted: [{ fact: 'counterexample', expected: true, label: 'Door disagreed with the all-plates prediction' }],
    verified: [{ fact: 'openWithAll', expected: true, label: 'Door observed open with every plate held' },
      { fact: 'everySingletonOmissionClosed', expected: true, label: 'Door observed closed with each plate omitted in turn' }],
    supported: [{ fact: 'openWithAll', expected: true, label: 'Door observed open with every plate held' },
      { fact: 'properSubsetClosed', expected: true, label: 'Door observed closed with a nonempty proper subset held' }],
  },
}, ['counterexample', 'openWithAll', 'everySingletonOmissionClosed', 'properSubsetClosed']);

/** Observed subsets test the AND rule. Maximal proper subsets establish coverage under monotonicity. */
export function pressureGroupStatus(plates: number, checks: readonly PressureCheck[]) {
  const fact = ([first, ...rest]: readonly PressureCheck[]): StrategyFact => first
    ? { value: true, evidence: [first.ref, ...rest.map(check => check.ref)] } : { value: 'unknown' };
  const counterexamples = checks.filter(check => check.gate !== 'unresolved' && (check.gate === 'open') !== (check.active.length === plates));
  const closedSubsets = checks.filter(check => check.active.length < plates && check.gate === 'closed');
  const maximal = closedSubsets.filter(check => check.active.length === plates - 1);
  const omitted = new Set(maximal.flatMap(check => Array.from({ length: plates }, (_, i) => i).filter(i => !check.active.includes(i))));
  const facts = {
    counterexample: fact(counterexamples),
    openWithAll: fact(checks.filter(check => check.active.length === plates && check.gate === 'open')),
    properSubsetClosed: fact(closedSubsets.filter(check => check.active.length > 0)),
    everySingletonOmissionClosed: fact(omitted.size === plates ? maximal : []),
  };
  return resolveStrategyGraph({ graph: pressureGroupRule, facts, mode: 'active',
    planners: { contradicted: () => true, verified: () => true, supported: () => true } }).selected?.id ?? 'hypothesis';
}

function markedSite(box: NativeBox, ink:number|undefined) {
  return {site:box.join(','),mark:ink===undefined?undefined:'ink/'+ink};
}

export function bindPressureCircuit(memory: PressureMemory, observation: NativeObservation, rows: NativeRows): PressureCircuit | null {
  if (observation.level_epoch <= memory.epoch || !memory.push || !memory.pull || !observation.palette
    || !observation.available_action_refs.includes('ACTION6')) return null;
  const grid = inferFrameRoleGrid(rows) ?? memory.grid;
  const roles = grid && proposeFrameRoles(rows, observation.palette, grid);
  if (!grid || roles?.floor?.color !== memory.floor
    || grid.cellWidthPx !== memory.grid.cellWidthPx || grid.cellHeightPx !== memory.grid.cellHeightPx
    || grid.originXPx + grid.columns * grid.cellWidthPx > (rows[0]?.length ?? 0)
    || grid.originYPx + grid.rows * grid.cellHeightPx > rows.length) return null;
  const board = boardOf({ grid, floor: memory.floor, currentActor: [0, 0, 0, 0] }, rows, observation.available_action_refs);
  if (!actorPositions(memory, board.pixels)) return null;
  const positions = (pattern: Pattern) => board.pixels.flatMap((tile, i) => same(tile, pattern) ? [i] : []);
  const plates = positions(memory.plate);
  const ink = dominantColor(memory.plate, [memory.floor]);
  if (ink === undefined || plates.length < 2 || plates.length > 4 || positions(memory.crate).length < plates.length) return null;
  const solidFloor = (i: number) => board.pixels[i]?.every(pixel => pixel === memory.floor);
  const gates = board.pixels.flatMap((tile, i) => {
    if (tile.includes(memory.floor) || new Set(tile).size < 2) return [];
    const exits = board.directions.filter(dir => solidFloor(board.move(i, dir)));
    if (exits.length !== 2 || exits[0]!.dx !== -exits[1]!.dx || exits[0]!.dy !== -exits[1]!.dy) return [];
    const clue = dependencyQuestion(observation.observation_ref,markedSite(board.boxes[plates[0]!]!,ink),
      markedSite(board.boxes[i]!,dominantColor(tile)));
    return clue ? [{ i, horizontal: exits[0]!.dx !== 0 }] : [];
  });
  if (gates.length !== 1) return null;
  const { i: gate, horizontal } = gates[0]!;
  const w = grid.cellWidthPx, h = grid.cellHeightPx;
  const gatePath = Array.from({ length: horizontal ? w : h }, (_, i) => horizontal
    ? Math.floor(h / 2) * w + i : i * w + Math.floor(w / 2));
  if (gatePath.every(i => board.pixels[gate]![i] === memory.floor)) return null;
  return { epoch: observation.level_epoch, entry:{hash:observation.frame_hash,revision:observation.revision}, grid, plates: plates.map(i => board.boxes[i]!), gate: board.boxes[gate]!,
    goals: findVisibleDestinations(rows, observation.palette, grid).flatMap(goal => goal.boxes)
      .filter(box => !plates.includes(board.index(box)) && board.index(box) !== gate),
    closed: board.pixels[gate]!, gatePath, checks: [{ active: [], held: [], gate: 'closed', ref: observation.observation_ref }], refused: [] };
}

export function observePressureCircuit(memory: PressureMemory, circuit: PressureCircuit, rows: NativeRows, ref: string): PressureCheck {
  const tiles = circuit.plates.map(box => tilePixels(rows, box));
  const held = tiles.flatMap((tile, i) => matchesWeight(memory, tile) ? [i] : []);
  const active = tiles.flatMap((tile, i) => held.includes(i) || matchesActor(memory, tile) ? [i] : []);
  const gate = tilePixels(rows, circuit.gate);
  const occupancyKnown = tiles.every((tile, i) => active.includes(i) || same(tile, memory.plate));
  return { active, held, ref, gate: !occupancyKnown ? 'unresolved' : same(gate, circuit.closed) ? 'closed'
    : circuit.gatePath.every(i => gate[i] === memory.floor) || matchesActor(memory, gate) ? 'open' : 'unresolved' };
}

export function planPressureCircuit(memory: PressureMemory, circuit: PressureCircuit, observation: NativeObservation, rows: NativeRows,
  limit: number, onRepair?:(cost:number)=>void): { scene: ExplorationScene; id: string; choice: DiscoveryTrial } | null {
  const { grid } = circuit, floor = memory.floor, allowed = observation.available_action_refs;
  const board = boardOf({ grid, floor, currentActor: [0, 0, 0, 0] }, rows, allowed);
  const controls = actorPositions(memory, board.pixels);
  if (!controls || !memory.push || !memory.pull) return null;
  const { actors, active } = controls, currentActor = board.boxes[actors[active]]!;
  const actorTile = board.pixels[actors[active]]!, highlight = memory.highlight;
  const actorColor = [memory.push.color, memory.pull.color][active]!;
  const actorMarks = actorTile.flatMap((color, index) => color === actorColor || color === highlight ? [{ color, index }] : []);
  const scene: ExplorationScene = { epoch: circuit.epoch, grid, floor, highlight, currentActor, actorMarks, agenda: [], attempted: [], footholds: [] };
  const gate = board.index(circuit.gate), plates = circuit.plates.map(board.index);
  const current = observePressureCircuit(memory, circuit, rows, observation.observation_ref);
  // The gate and plate signatures were bound while uncovered in this epoch.
  // Occupancy comes only from this observation, never from the proposed route.
  if (observation.level_epoch !== circuit.epoch) return null;
  const sign = dominantColor(memory.plate,[floor]);
  const variable = markedSite(circuit.gate,dominantColor(circuit.closed));
  const dependencies = circuit.plates.flatMap(box =>
    dependencyQuestion(current.ref,markedSite(box,sign),variable) ?? []);
  if(dependencies.length !== plates.length) return null;
  const releases: NonNullable<ReturnType<typeof releaseQuestion>>[] = [];
  const weightedPlates = current.held.map(i => plates[i]!);
  const crates = board.pixels.flatMap((tile, i) => same(tile, memory.crate) || weightedPlates.includes(i) ? [i] : []);
  const verdict = pressureGroupStatus(plates.length, circuit.checks);
  if (verdict === 'contradicted' || current.gate === 'unresolved') return null;
  const goals = circuit.goals.map(board.index);
  const dry = new Set([...actors, ...plates, ...crates, ...goals,
    ...board.pixels.flatMap((tile, i) => tile.every(pixel => pixel === floor) ? [i] : [])]);
  const refused = circuit.refused.filter(item => item.hash === observation.frame_hash).map(item => item.key);
  const name = (i: 0 | 1) => colorName([memory.push!.color, memory.pull!.color][i]!, observation.palette ?? []);
  const roleRefs = [memory.push.ref, memory.pull.ref, memory.plateRef];
  const reuse = `Earlier observations showed the ${name(0)} actor pushing this crate motif and the ${name(1)} actor pulling it. `
    + 'The same pressure-plate motif and a door of the same color suggest a shared circuit.';
  let information: ExitReview | undefined;
  const build = (key: string, kind: PressureTrial['kind'], role: 0 | 1, objective: string, question: string,
    target: number, steps: DiscoveryTrial['steps'], extras: Partial<DiscoveryTrial> = {}, destinationPlate?: number) => ({
    scene, id: 'pressure:' + key, choice: { kind: 'test_surface' as const, objective, question, target: board.boxes[target]!,
      steps, unlocksAccess: true, evidence: 'recorded_change' as const, ...extras,
      pressure: { kind, dependencies, releases, ...(information ? { information } : {}), role: role === 0 ? 'push' as const : 'pull' as const, actorColor: [memory.push!.color, memory.pull!.color][role]!,
        gate: circuit.gate, plates: circuit.plates, roleRefs, ...(circuit.returnRefs?{returnRefs:circuit.returnRefs}:{}), ...(destinationPlate === undefined ? {} : { destinationPlate }) },
    },
  });
  const select = (role: 0 | 1, key: string, objective: string, question: string) => {
    const [l, t, r, b] = board.boxes[actors[role]]!;
    return allowed.includes('ACTION6') && !refused.includes('select:' + key)
      ? build('select:' + key, 'select', role, objective, question, actors[role],
        [{ action: 'ACTION6', position: board.boxes[actors[role]]! }],
        { kind: 'test_control_transfer', point: [Math.floor((l + r) / 2), Math.floor((t + b) / 2)] }) : null;
  };
  if (current.held.length < plates.length) {
    let cost=0;
    const move = firstCargoMove(board, { actors, active, crates, supports: [], cost: 0 }, dry, plates, gate, refused, 'weights',n=>{cost=n});
    if (!move) return null;
    const key = cargoKey(move), role = move.actor;
    if (role === active || allowed.includes('ACTION6')) onRepair?.(cost);
    const objective = 'Hold the matching pressure plates with crates';
    const question = `${reuse} ${current.held.length} of ${plates.length} plates are held by crates. `
      + `Use the ${name(role)} actor to ${role === 0 ? 'push' : 'pull'} the next crate, then inspect the door after each placement.`;
    if (active !== role) return select(role, key, objective, question);
    const plate = plates.indexOf(move.to);
    const steps = [...move.path, { action: move.action, position: board.boxes[move.end]! }];
    if (steps.length > limit) return build(key, 'route', role, objective, question, move.end, steps.slice(0, limit));
    return build(key, plate < 0 ? 'move' : 'placement', role, objective, question, move.end, steps,
      { kind: role === 0 ? 'test_push' : 'test_pull', object: board.boxes[move.from]!, objectDestination: board.boxes[move.to]! },
      plate < 0 ? undefined : plate);
  }
  if (current.gate !== 'open') return null;
  // Project both legs without moving any crate. Recompute the second path with
  // the first actor parked. Crossing the passage never depends on the omitted plate.
  const walkToExit = (role: 0 | 1, obstacle: number) => routes(board, actors[role], (_from, to, dir) =>
    (dry.has(to) || to === gate) && !crates.includes(to) && to !== obstacle &&
    (role === 0 || !crates.includes(board.move(_from, dir, -1))));
  const options = ([0, 1] as const).flatMap(role => {
    if (goals.includes(actors[role])) return [];
    const other = role === 0 ? 1 : 0;
    const reachable = walkToExit(role, actors[other]);
    return goals.flatMap(goal => {
      const path = reachable.get(goal), key = `exit:${role}:${actors[role]}:${goal}`;
      if (!path?.length || refused.includes(key)) return [];
      const cost = path.length + Number(role !== active);
      const rest = goals.filter(g => g !== goal);
      const finish = rest.length === 1 ? walkToExit(other, goal).get(rest[0]!) : undefined;
      const total = finish && (active === role || allowed.includes('ACTION6')) &&
        (!finish.length || allowed.includes('ACTION6')) ? cost + finish.length + Number(!!finish.length) : null;
      return [{ role, goal, path, key, cost, total }];
    });
  }).sort((a,b) => a.cost - b.cost);
  const next = options[0];
  {
    const puller = 1, pusher = 0;
    const walk = (from: number, to: number, dir: typeof board.directions[number]) => dry.has(to) && to !== gate
      && to !== actors[pusher] && !crates.includes(to) && !crates.includes(board.move(from, dir, -1));
    const reachable = routes(board, actors[puller], walk);
    const contrasts = plates.flatMap((plate, omitted) => {
      const tested = circuit.checks.some(check => check.gate === 'closed' && check.active.length === plates.length - 1
        && !check.active.includes(omitted));
      const control = circuit.plates[omitted]!.join(',');
      const linked = dependencies[omitted]!;
      return board.directions.flatMap(dir => {
        const beside = board.move(plate, dir), retreat = board.move(beside, dir), clearance = board.move(retreat, dir);
        const path = reachable.get(beside), key = `contrast:${plate}:${beside}`;
        if (!path || !dry.has(retreat) || retreat === gate || retreat === actors[pusher] || crates.includes(retreat)
          || !dry.has(clearance) || crates.includes(clearance) || refused.includes(key)) return [];
        if (active !== puller && (!allowed.includes('ACTION6') || refused.includes('select:'+key))) return [];
        const release = releaseQuestion(current.ref,
          {site:control,active:current.active.includes(omitted)}, {site:variable.site,active:current.gate==='open'},
          {source:linked.source,control:linked.probe[1]!,effect:linked.forecasts[0]![1]!},
          {source:current.ref,site:control,operation:key});
        if(!release) return [];
        releases.push(release);
        // Already observing this omission or lacking a restoration changes the
        // utility of an experiment, not whether the effect may persist.
        if(tested) return [];
        const restored = firstCargoMove(board, { actors: [actors[pusher], retreat], active: puller,
          crates: crates.map(crate => crate === plate ? beside : crate), supports: [], cost: 0 }, dry, plates, gate, [], 'weights');
        return restored ? [{ plate, beside, retreat, key, steps: [...path, { action: dir.action, position: board.boxes[retreat]! }] }] : [];
      });
    }).sort((a, b) => a.steps.length - b.steps.length);
    const contrast = contrasts[0];
    if (contrast && next?.total != null && verdict === 'supported' && !refused.length) {
      // Both hypotheses predict an open door with all contacts held. Price only
      // the information purchase here. The common suffix cancels, and even
      // granting a free restoration cannot make this test worth buying.
      const probeSteps = contrast.steps.length + Number(active !== puller);
      const value = valueInformation(2, { wins: 2, cost: 0 }, { wins: 2, cost: 2 * probeSteps });
      information = { value, exitSteps: next.total, probeSteps,
        evidence: [...new Set([...circuit.checks.filter(c => c.gate !== 'unresolved').map(c => c.ref), current.ref])] };
    }
    if (contrast && information?.value.decision !== 'common') {
      const objective = 'Check whether the other plate can open the door alone';
      const question = `The door stayed closed with one subset and opened with all plates. Briefly use the ${name(puller)} actor to release an untested plate, inspect the door, then restore the crate.`;
      if (active !== puller) {
        const selection = select(puller, contrast.key, objective, question);
        if (selection) return selection;
      } else if (contrast.steps.length > limit) {
        return build(contrast.key, 'route', puller, objective, question, contrast.retreat, contrast.steps.slice(0, limit));
      } else {
        return build(contrast.key, 'contrast', puller, objective, question, contrast.retreat, contrast.steps,
          { kind: 'test_pull', object: board.boxes[contrast.plate]!, objectDestination: board.boxes[contrast.beside]! });
      }
    }
  }
  if (!next) return null;
  const objective = 'Take the actors through the open door';
  const question = 'All matching plates are held by crates and the door shows a floor passage. Keep the crates in place and reach the visible destination cells.';
  return active === next.role ? build(next.key, 'exit', next.role, objective, question, next.goal, next.path.slice(0, limit))
    : select(next.role, next.key, objective, question);
}
