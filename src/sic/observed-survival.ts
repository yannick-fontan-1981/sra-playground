import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import type { NativeBox, NativeFamily, NativeObservation, NativePoint, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { observedCompletionFrame } from './completion-evidence.ts';
import { sicNeedId } from './need-identity.ts';
import { survivalChoiceRationale } from './choice-progress-rationales.ts';

export const observedSurvivalId = 'sic_preserve_room_to_survive';
export const learnCorridorAdvanceId = 'sic_learn_corridor_advance';

const moves = [['ACTION1', 0, -1], ['ACTION2', 0, 1], ['ACTION3', -1, 0], ['ACTION4', 1, 0]] as const;
const directionLabel = { ACTION1: 'Up', ACTION2: 'Down', ACTION3: 'Left', ACTION4: 'Right' } as const;
const key = ([x, y]: NativePoint) => `${x},${y}`;
const inside = ([x, y]: NativePoint, [l, t, r, b]: NativeBox) => l <= x && x <= r && t <= y && y <= b;
const same = (a: NativePoint, b: NativePoint) => a[0] === b[0] && a[1] === b[1];
const distance = (a: NativePoint, b: NativePoint) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);

type Arena = { bounds: NativeBox; pitch: number; outline: number; floor: number; wall: number };
type Horizon = { row: number; start: number; spacing: number; pending: number; completed: number };
type Context = { epoch: number; arena: Arena; horizon: Horizon | null; rounds: number; wins: number; refs: string[] };
type Scene = { actor: NativePoint; rivals: NativePoint[]; open: Set<string> };
type Move = { action: typeof moves[number][0]; to: NativePoint };
type CorridorStep = { actor: NativePoint; rival: NativePoint; to: NativePoint; rivalNext: NativePoint };
type RatedMove = { move: Move; immediate: number; cost: number };
type Proposal = NativeProposal & { move: Move; needId: string; turns: number;
  corridor?: { arena: Arena; steps: CorridorStep[] } };
type Part = ReturnType<typeof geometricComponents>[number];

const width = ([l, , r]: NativeBox) => r - l + 1;
const height = ([, t, , b]: NativeBox) => b - t + 1;
const fit = (inner: NativeBox, outer: NativeBox) => inside([inner[0], inner[1]], outer) && inside([inner[2], inner[3]], outer);
const corner = ([x, y]: NativeBox): NativePoint => [x, y];

function measureArena(rows: NativeRows): Arena | null {
  const parts = geometricComponents(rows);
  const backdrop = parts.filter(p => width(p.bbox) === rows[0]!.length).sort((a, b) => b.area - a.area)[0];
  if (!backdrop) return null;
  const candidates: Arena[] = [];
  for (const actor of parts) {
    const pitch = width(actor.bbox), [x, y] = actor.bbox;
    if (pitch < 3 || pitch > 8 || height(actor.bbox) !== pitch || actor.area !== 4 * (pitch - 1)
      || rows[y + 1]?.[x + 1] === actor.color || !fit(actor.bbox, backdrop.bbox)) continue;
    const aligned = (part: Part) => part.color !== backdrop.color && fit(part.bbox, backdrop.bbox)
      && (part.bbox[0] - x) % pitch === 0 && (part.bbox[1] - y) % pitch === 0
      && width(part.bbox) % pitch === 0 && height(part.bbox) % pitch === 0;
    const supports = parts.filter(aligned), fills = supports.filter(part => part.rectangular && part.area >= pitch * pitch);
    if (!fills.length) continue;
    const wall = new Map<number, number>();
    for (const p of fills) wall.set(p.color, (wall.get(p.color) ?? 0) + p.area);
    const ordered = [...wall].sort((a, b) => b[1] - a[1]);
    if (!ordered[0] || ordered[0][1] < 2 * pitch * pitch || ordered[0][1] === ordered[1]?.[1]) continue;
    const bounds: NativeBox = [Math.min(...supports.map(p => p.bbox[0])), Math.min(...supports.map(p => p.bbox[1])),
      Math.max(...supports.map(p => p.bbox[2])), Math.max(...supports.map(p => p.bbox[3]))];
    if (width(bounds) < 3 * pitch || height(bounds) < 3 * pitch) continue;
    candidates.push({ bounds, pitch, outline: actor.color, floor: backdrop.color, wall: ordered[0][0] });
  }
  return candidates.length === 1 ? candidates[0]! : null;
}

function readRoom(rows: NativeRows, { bounds: [l, t, r, b], pitch, outline, floor, wall }: Arena): Scene | null {
  const open = new Set<string>(), rivals: NativePoint[] = [], actors: NativePoint[] = [];
  for (let y = t; y + pitch - 1 <= b; y += pitch) for (let x = l; x + pitch - 1 <= r; x += pitch) {
    const point: NativePoint = [(x - l) / pitch, (y - t) / pitch], center = rows[y + Math.floor(pitch / 2)]![x + Math.floor(pitch / 2)]!;
    let uniform = true, border = true;
    for (let dy = 0; dy < pitch; dy++) for (let dx = 0; dx < pitch; dx++) {
      const cell = rows[y + dy]![x + dx]!;
      uniform &&= cell === center;
      if (dx === 0 || dy === 0 || dx === pitch - 1 || dy === pitch - 1) border &&= cell === outline;
    }
    if (uniform) {
      if (center === floor) open.add(key(point));
      else if (center !== wall) rivals.push(point);
    } else if (border && center !== outline && center !== floor && center !== wall) actors.push(point);
  }
  return actors.length === 1 && rivals.length > 0 ? { actor: actors[0]!, rivals, open } : null;
}

function visibleHorizon(first: NativeRows, second: NativeRows, arena: Arena): Horizon | null {
  const found: Horizon[] = [];
  for (let row = arena.bounds[3] + 1; row < first.length; row++) {
    const line = first[row]!, after = second[row]!;
    const changes = line.flatMap((cell, x) => cell === after[x] ? [] : [x]);
    if (changes.length !== 1) continue;
    const x = changes[0]!, pending = line[x]!, completed = after[x]!;
    const next = line.findIndex((value, index) => index > x && value === pending);
    const spacing = next - x;
    if (spacing < 2 || line[next + spacing] !== pending || line[x + 1] === pending) continue;
    let start = x;
    while (start - spacing >= 0 && line[start - spacing] === completed && line[start - 1] === line[x + 1]) start -= spacing;
    found.push({ row, start, spacing, pending, completed });
  }
  return found.length === 1 ? found[0]! : null;
}

function roundsLeft(rows: NativeRows, horizon: Horizon) {
  const { row, start, spacing, pending, completed } = horizon, line = rows[row]!;
  let turns = 0, slots = 0;
  for (let x = start; x < line.length; x += spacing) {
    if (line[x] !== completed && line[x] !== pending) break;
    turns += Number(line[x] === pending);
    slots++;
  }
  return slots >= 3 ? turns : null;
}

function options(scene: Scene, at: NativePoint, visited: ReadonlySet<string>): Move[] {
  return moves.flatMap(([action, dx, dy]) => {
    const to: NativePoint = [at[0] + dx, at[1] + dy];
    return scene.open.has(key(to)) && !visited.has(key(to)) ? [{ action, to }] : [];
  });
}

function rankSurvivalMoves(scene: Scene, turns: number): RatedMove[] {
  const exposure = (at: NativePoint) => scene.rivals.reduce((total, rival) => {
    const steps = distance(at, rival);
    return total + (steps <= 1 ? 10 : 1 / (steps * steps));
  }, 0);
  function forecast(at: NativePoint, remaining: number, visited: ReadonlySet<string>): number {
    if (!remaining) return 0;
    const moves = options(scene, at, visited);
    return moves.length ? Math.min(...moves.map(({ to }) => exposure(to) + 0.45 * forecast(to, remaining - 1, new Set([...visited, key(to)])))) : 20;
  }
  const visited = new Set([key(scene.actor)]);
  return options(scene, scene.actor, visited).map((move): RatedMove => {
    const immediate = exposure(move.to);
    return { move, immediate, cost: immediate + 0.45 * forecast(move.to, Math.min(turns - 1, 3), new Set([...visited, key(move.to)])) };
  }).sort((a, b) => a.cost - b.cost);
}

function box({ bounds: [l, t], pitch }: Arena, [x, y]: NativePoint): NativeBox {
  return [l + x * pitch, t + y * pitch, l + (x + 1) * pitch - 1, t + (y + 1) * pitch - 1];
}

const roundCount = (turns: number) => turns === 1 ? 'one round' : `${turns} rounds`;
const cellDistance = (steps: number) => steps === 1 ? 'one cell step' : `${steps} cell steps`;

function survivalReason(scene: Scene, turns: number, selected: RatedMove, alternative?: RatedMove) {
  const horizon = `The visible counter has ${roundCount(turns)} left.`;
  if (!alternative) return horizon + ' This is the only adjacent square measured as open.';
  const direction = directionLabel[alternative.move.action];
  const nearest = (at: NativePoint) => cellDistance(Math.min(...scene.rivals.map(rival => distance(at, rival))));
  const couldContinue = turns > 1 ? ` SIC uses the current rival positions to compare up to ${Math.min(turns, 4)} moves.` : '';
  if (selected.cost === alternative.cost) return `${horizon} This move and ${direction} tie in the exposure comparison. SIC uses the first in its fixed move order.`;
  if (selected.immediate < alternative.immediate) return `${horizon} SIC estimates less exposure here than with ${direction}. The nearest rival is ${nearest(selected.move.to)} away, compared with ${nearest(alternative.move.to)} if SIC went ${direction.toLowerCase()}.${couldContinue}`;
  const start = selected.immediate === alternative.immediate ? 'The first squares have equal estimated exposure.'
    : `This square is initially more exposed than the square reached by ${direction}.`;
  return `${horizon} ${start} The continuation from this square has lower total exposure than ${direction}.${couldContinue}`;
}

function corridorReturn(scene: Scene | null, step: CorridorStep) {
  if (scene?.rivals.length !== 1 || !same(scene.actor, step.to) || !same(scene.rivals[0]!, step.rivalNext)) return undefined;
  return `Both pieces reached their projected squares. They are ${cellDistance(distance(scene.actor, scene.rivals[0]!))} apart.`;
}

function completionProof(first: NativeRows, frames: readonly NativeRows[], arena: Arena, horizon: Horizon, to: NativePoint,
  requireArrival = false) {
  if (roundsLeft(first, horizon) !== 1) return undefined;
  const { row, start, completed, pending, spacing } = horizon;
  let last = start;
  while (first[row]![last] === completed) last += spacing;
  if (first[row]![last] !== pending) return undefined;
  const target = box(arena, to), counter: NativeBox = [start, row, last, row];
  const bounds = encloseReturnRegions(target, [counter]);
  const hasFinalMark = (frame: NativeRows) => frame[row]?.[last] === completed && roundsLeft(frame, horizon) === 0;
  const arrived = observedCompletionFrame(frames, bounds, frame => {
    const scene = hasFinalMark(frame) && readRoom(frame, arena);
    return !!scene && same(scene.actor, to);
  });
  if (arrived) return { resolutionCompletion: arrived,
    reviewEvidence: 'The controlled piece reached the chosen square and the final visible round marker changed to its completed appearance in the same animation frame.' };
  if (requireArrival) return undefined;
  const marker = observedCompletionFrame(frames, bounds, frame => hasFinalMark(frame) && !!readRoom(frame, arena));
  return marker ? { resolutionCompletion: marker,
    reviewEvidence: 'The final visible round marker changed to its completed appearance while the arena was still visible.' } : undefined;
}

export function observeSurvivalTrialCompletion(before: Pick<NativeObservation, 'available_action_refs'>, action: string,
  first: NativeRows, frames: readonly NativeRows[]) {
  const movement = moves.find(([input]) => input === action);
  if (!movement || frames.length < 4 || before.available_action_refs.includes('ACTION6')) return undefined;
  const arena = measureArena(first), scene = arena && readRoom(first, arena);
  if (!arena || !scene) return undefined;
  const to: NativePoint = [scene.actor[0] + movement[1], scene.actor[1] + movement[2]];
  if (!scene.open.has(key(to))) return undefined;
  const matched = new Map<string, Horizon>();
  for (const frame of frames) for (let row = arena.bounds[3] + 1; row < first.length; row++) {
    const original = first[row]!, returned = frame[row];
    if (returned?.length !== original.length) continue;
    const changed = original.flatMap((value, x) => value === returned[x] ? [] : [x]);
    if (changed.length !== 1) continue;
    const x = changed[0]!, completed = returned[x]!, pending = original[x]!;
    const previous = original.lastIndexOf(completed, x - 1);
    const spacing = x - previous;
    if (previous < 0 || spacing < 2 || original[x + spacing] === pending || original[x + spacing] === completed) continue;
    let start = x, repeated = 0;
    while (original[start - spacing] === completed && original.slice(start - spacing + 1, start)
      .every((value, offset) => value === original[x + 1 + offset])) {
      start -= spacing;
      repeated++;
    }
    if (repeated >= 3) matched.set(`${row}:${start}:${spacing}`, { row, start, spacing, pending, completed });
  }
  if (matched.size !== 1) return undefined;
  const proof = completionProof(first, frames, arena, [...matched.values()][0]!, to, true);
  return proof ? { ...proof,
    reviewEvidence: 'The controlled piece moved one square in the tested direction. The final visible round marker changed to its completed appearance in the same animation frame.' } : undefined;
}

function corridorSteps(prior: Scene, current: Scene, [, dx, dy]: typeof moves[number]): CorridorStep[] {
  if (prior.rivals.length !== 1 || current.rivals.length !== 1) return [];
  const advance = ([x, y]: NativePoint): NativePoint => [x + dx, y + dy];
  const retreat = ([x, y]: NativePoint): NativePoint => [x - dx, y - dy];
  let actor = current.actor, rival = current.rivals[0]!;
  if (!same(advance(prior.actor), actor) || !same(retreat(prior.rivals[0]!), rival)) return [];
  const steps: CorridorStep[] = [];
  while (steps.length < 2) {
    const to = advance(actor), rivalNext = retreat(rival);
    if (!current.open.has(key(to)) || !current.open.has(key(rivalNext)) || distance(to, rivalNext) < 2
      || distance(to, rivalNext) !== distance(actor, rival) - 2) break;
    steps.push({ actor, rival, to, rivalNext });
    actor = to;
    rival = rivalNext;
  }
  return steps;
}

export function createSicObservedSurvival(family = observedSurvivalId): NativeFamily<Proposal> {
  let context: Context | null = null;
  let animatedApproach: string | null = null;
  function observe(before: NativeObservation, after: NativeObservation, first: NativeRows, second: NativeRows) {
    const current = context?.epoch === before.level_epoch ? context : null;
    if (after.levels_completed > before.levels_completed) {
      if (current && current.horizon && current.rounds > 0 && roundsLeft(first, current.horizon) === 1) {
        context = { ...current, epoch: after.level_epoch, wins: current.wins + 1, rounds: 0,
          refs: [...current.refs.slice(-3), after.observation_ref] };
      }
      return;
    }
    if (before.level_epoch !== after.level_epoch) return;
    const arena = current?.arena ?? measureArena(first);
    if (!arena) return;
    const prior = readRoom(first, arena), next = readRoom(second, arena);
    if (!prior || !next || distance(prior.actor, next.actor) !== 1 || next.open.has(key(prior.actor))) return;
    const horizon = current?.horizon ?? visibleHorizon(first, second, arena);
    if (!horizon) return;
    const remaining = roundsLeft(first, horizon);
    if (remaining === null || roundsLeft(second, horizon) !== remaining - 1) return;
    context = { epoch: before.level_epoch, arena, horizon, rounds: (current?.rounds ?? 0) + 1, wins: current?.wins ?? 0,
      refs: [...(current?.refs ?? [before.observation_ref]).slice(-4), after.observation_ref] };
  }
  return {
    id: family,
    observePublicOutcome(before, after, command, first, second, frames = []) {
      if (frames.length < 4 || before.available_action_refs.includes('ACTION6') || !moves.some(([input]) => input === command.action_ref)) return;
      if (family === learnCorridorAdvanceId) {
        if (before.level_epoch !== after.level_epoch || before.state !== after.state) return;
        const arena = measureArena(first), prior = arena && readRoom(first, arena), current = arena && readRoom(second, arena);
        const direction = moves.find(([input]) => input === command.action_ref)!;
        if (arena && prior && current && corridorSteps(prior, current, direction).length === 2
          && frames.some(rows => {
            const intermediate = readRoom(rows, arena);
            if (!intermediate || intermediate.rivals.length !== 1) return false;
            return same(intermediate.actor, current.actor) && same(intermediate.rivals[0]!, prior.rivals[0]!);
          })) animatedApproach = after.observation_ref;
        return;
      }
      observe(before, after, first, second);
    },
    propose(observation, rows, inputs, remaining, execution) {
      if (remaining < 1) return null;
      if (!context || context.epoch !== observation.level_epoch || context.wins < 2 || !context.horizon) {
        if (remaining < 2 || observation.available_action_refs.includes('ACTION6')) return null;
        if (family === learnCorridorAdvanceId && animatedApproach !== observation.observation_ref) return null;
        const receipt = execution?.readPriorDirectionalScene?.(first => {
          const arena = measureArena(first), scene = arena && readRoom(first, arena);
          return arena && scene ? { arena, scene } : null;
        });
        if (!receipt || receipt.afterRef !== observation.observation_ref) return null;
        const { arena, scene: prior } = receipt.scene, scene = readRoom(rows, arena);
        const direction = moves.find(([input]) => input === receipt.command);
        const action = inputs.find(input => input.action_ref === receipt.command);
        if (!direction || !action || !scene) return null;
        const steps = corridorSteps(prior, scene, direction);
        if (steps.length !== 2) return null;
        const ref = observation.observation_ref, parent = 'G_official_completion';
        const evidence: [string, string] = [ref, receipt.beforeRef];
        const objective = { kind: 'maintain_separation_in_visible_corridor', scope: ref.split(':revision:', 1)[0]!,
          subjects: ['moving_body', 'opposing_body'], parentObjective: parent, satisfactionContract: 'both_landings_keep_an_open_gap' };
        const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
        const id = `survival:${need.id}`, reason = 'Advance while the two measured trajectories stay separated by an open cell';
        const actions = steps.map(() => action);
        return { status: 'proposed', kind: family, actions, corridor: { arena, steps },
          move: { action: direction[0], to: steps[0]!.to }, needId: need.id, turns: steps.length,
          binding: { observation_ref: ref, level_epoch: observation.level_epoch },
          steps: steps.map((step, index) => ({ action, expected_after: { actor: step.to, rival: step.rivalNext },
            resolutionExplanation: {
              choice: survivalChoiceRationale({ kind: 'corridor', input: action.action_ref, turns: steps.length, index,
                actor: step.actor, rivals: [step.rival], open: [...scene.open], to: step.to, rivalNext: step.rivalNext,
                prior: { actor: prior.actor, rivals: prior.rivals, open: [...prior.open] },
                projectedGap: distance(step.to, step.rivalNext), ranked: [], horizon: steps.length,
                discount: 0.45, deadEndCost: 20,
              }, evidence),
              why: index === 0 ? `The last command moved both pieces one square toward each other. Both next landings are open, and repeating the command twice projects a separation of ${cellDistance(distance(steps[1]!.to, steps[1]!.rivalNext))} after the second move.`
                : 'The first move confirmed both landings. The same direction is still open for both pieces and the projected positions remain separated.',
              expected: `Check that both pieces take their projected squares and finish ${cellDistance(distance(step.to, step.rivalNext))} apart.`, evidence,
            } })),
          sicSituationCard: { strategy: 'P07', mode: 'solving', need: 'Keep enough space to react on the next turn',
            situation: reason, evidence, agenda: [], controlledPiece: box(arena, scene.actor),
            addressedRegion: box(arena, steps.at(-1)!.to), nearestRival: box(arena, scene.rivals[0]!) },
          question: { reason, hypothesis_refs: evidence }, route_refs: evidence,
          compositions: [{ id, observed: false, open_question: reason, relations: [`contributes_to:${parent}`] }],
          sicLocalDecision: { strategy: 'P07', objective: { id, label: reason, parent }, need },
          bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: reason,
            preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
      }
      const { arena, refs, horizon } = context, scene = readRoom(rows, arena), turns = roundsLeft(rows, horizon);
      if (!scene || turns === null || turns < 1) return null;
      const ranked = rankSurvivalMoves(scene, turns), [selected, alternative] = ranked;
      const move = selected?.move, action = inputs.find(input => input.action_ref === move?.action);
      if (!selected || !move || !action) return null;
      const ref = observation.observation_ref, parent = 'G_official_completion';
      const evidence: [string, ...string[]] = [ref, ...refs.filter(value => value !== ref)];
      const objective = { kind: 'preserve_continuation_until_rounds_complete', scope: ref.split(':revision:', 1)[0]!,
        subjects: [`visible_round_counter:${horizon.row}`], parentObjective: parent, satisfactionContract: 'rounds_completed_with_official_progress' };
      const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
      const id = `survival:${need.id}`, reason = 'Choose open space with less exposure to the other moving pieces';
      const nearest = [...scene.rivals].sort((a, b) => distance(move.to, a) - distance(move.to, b))[0]!;
      const actions = [action];
      return { status: 'proposed', kind: observedSurvivalId, actions, move, turns, needId: need.id,
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        steps: [{ action, expected_after: { position: move.to, rounds_left: turns - 1 }, resolutionExplanation: {
          choice: survivalChoiceRationale({ kind: 'exposure', input: action.action_ref, turns, index: 0,
            actor: scene.actor, rivals: scene.rivals, open: [...scene.open], to: move.to,
            ranked: ranked.map(candidate => ({ input: candidate.move.action, to: candidate.move.to,
              immediate: candidate.immediate, cost: candidate.cost })),
            horizon: Math.min(turns, 4), discount: 0.45, deadEndCost: 20,
          }, evidence),
          why: survivalReason(scene, turns, selected, alternative), evidence,
          expected: turns === 1 ? 'Look for the controlled piece on the selected square and the last round marker completing.'
            : `Look for the controlled piece on the selected square and ${roundCount(turns - 1)} remaining on the counter.`,
        } }],
        sicSituationCard: { strategy: 'P07', mode: 'solving', need: 'Stay alive until the visible round counter is complete',
          situation: reason, evidence, agenda: [], controlledPiece: box(arena, scene.actor),
          addressedRegion: box(arena, move.to), nearestRival: box(arena, nearest), turns },
        question: { reason, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: reason, relations: [`contributes_to:${parent}`] }],
        sicLocalDecision: { strategy: 'P07', objective: { id, label: reason, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: reason,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, packet, observation) {
      const step = proposal.corridor?.steps[index];
      const scene = step && proposal.corridor && readRoom(packet.frame_rows, proposal.corridor.arena);
      const admitted = index === 0 ? proposal.binding?.observation_ref === observation.observation_ref
        : !!step && !!scene && scene.rivals.length === 1 && same(scene.actor, step.actor)
          && same(scene.rivals[0]!, step.rival) && scene.open.has(key(step.to)) && scene.open.has(key(step.rivalNext))
          && proposal.binding?.level_epoch === observation.level_epoch;
      return { admitted, reason: admitted ? 'survival_room_bound' : 'survival_room_changed' };
    },
    after(proposal, index, before, after, _first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true, reason: 'official_boundary',
        sic_need: { id: proposal.needId, status: 'satisfied' } };
      const corridor = proposal.corridor, step = corridor?.steps[index];
      if (corridor && step) {
        const scene = readRoom(second, corridor.arena);
        const returned = corridorReturn(scene, step), matched = returned !== undefined;
        return { matched, seal_prefix: !matched || index + 1 === corridor.steps.length,
          reason: matched ? 'both_corridor_landings_confirmed' : 'corridor_projection_changed',
          observed: returned ?? 'One or both pieces ended outside their projected squares. SIC ended the two-step approach.' };
      }
      const scene = context && readRoom(second, context.arena);
      const matched = !!scene && same(scene.actor, proposal.move.to) && !!context?.horizon
        && roundsLeft(second, context.horizon) === proposal.turns - 1;
      return { matched, seal_prefix: true, reason: matched ? 'position_and_round_confirmed' : 'survival_projection_contradicted',
        observed: matched ? `The controlled piece reached the selected square. The counter now shows ${roundCount(proposal.turns - 1)} left.`
          : 'The return differed from the projected position or round counter. SIC ended this decision to reassess.' };
    },
    record(before, after, _command, first, second, proposal, index, frames) {
      const scoring = after.levels_completed > before.levels_completed;
      const corridor = proposal.corridor, step = corridor?.steps[index];
      if (step && corridor) {
        const bounds = encloseReturnRegions(box(corridor.arena, step.actor),
          [box(corridor.arena, step.rival), box(corridor.arena, step.to), box(corridor.arena, step.rivalNext)]);
        const proof = observedCompletionFrame(frames, bounds, frame => !!corridorReturn(readRoom(frame, corridor.arena), step));
        observe(before, after, first, second);
        if (proof?.frameIndex != null && scoring) return { events: [], resolutionCompletion: proof,
          reviewEvidence: `The animation shows both projected landings with the pieces ${cellDistance(distance(step.to, step.rivalNext))} apart.` };
        if (proof?.frameIndex != null) return { events: [], resolutionAnimation: { frameIndex: proof.frameIndex, bounds } };
        return { events: [] };
      }
      const proof = scoring && context?.epoch === before.level_epoch && context.horizon && proposal.turns === 1
        ? completionProof(first, frames, context.arena, context.horizon, proposal.move.to) : undefined;
      observe(before, after, first, second);
      return { events: [], ...proof };
    },
    state: () => ({ context, ...(family === learnCorridorAdvanceId ? { animatedApproach } : {}) }),
    restore(value: NativeRecord) {
      context = structuredClone((value.context as Context | null | undefined) ?? null);
      animatedApproach = (value.animatedApproach as string | null | undefined) ?? null;
    },
  };
}
