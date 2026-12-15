import { opening, preparation } from './access-questions.ts';
import { phasePlan } from './decision-phases.ts';
import { coherences, type Coherence } from './coherence-library.ts';
import { createdAccess, useCreatedAccess, type CreatedAccess } from './inner-voice-created-access.ts';
import { citePreparation, reconcileUses, type Preparation } from './inner-voice-use-chain.ts';
import { inventoryUse, reconcileInventoryUse } from './inventory-preparation.ts';
import { inventoryAccessChoice } from './choice-inventory-access-rationale.ts';
import { provisional_scenes } from '../logos-engine/v6-inventory-initial.ts';
import { world_complements, transferred_shape, display_matches } from '../logos-engine/v6-inventory-contrast.ts';
import { complements, current_goal_witnesses, revalidate } from '../logos-engine/v6-inventory-boundary.ts';
import { _unique_action_conditioned_control_centered_grid_candidate, box, patch } from '../logos-engine/v6-inventory-measurements.ts';
import type { NativeBox, NativeCommand, NativeFamily, NativeObservation, NativeProgramHandle, NativePoint, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { sicNeedId } from './need-identity.ts';
import { maximumCommittedActions } from './plan-step.ts';
import { observedPatternArrival } from './completion-evidence.ts';
import { navigationPrimitives } from './navigation-primitives.ts';
import { chooseLanding, landingModule } from './highlighted-route-card.ts';
import { observedMechanicsGroup } from './strategy-agenda.ts';
import { inventoryExpectations } from './inventory-expectations.ts';
import { inventoryStarts, planInventoryRoute, slotContents, type InventoryPosition, type InventoryRouteStep } from './inventory-route-plan.ts';
import { publicActionLabels } from './public-command-label.ts';
import { inventoryPositionMatches, readInventoryReserve, readInventoryRoute, reusableKeyAt, verifyInventoryReturn,
  type InventoryEvidence, type InventoryRouteScene } from './inventory-route-observation.ts';

export const inventoryAccessId = 'sic_inventory_access';
export const verifyInventoryTransferId = 'sic_verify_inventory_transfer';
export const learnInventoryTransferId = 'sic_learn_inventory_transfer';
export const inventoryAccessStrategies = navigationPrimitives;
const situations = {
  approach_inventory_source: 'Approach the object whose shape matches a blocked passage',
  test_inventory_transfer: 'Test whether the nearby object transfers into the display',
  test_complementary_passage: 'Use the displayed object to test the matching passage',
  reach_reserve_candidate: 'Approach an object that may replenish the declining reserve',
  reuse_inventory_transfer: 'Test the observed transfer command on another object',
  approach_distinct_inventory_goal: 'Approach the distinct marked destination',
  recall_compatible_passage: 'Match the last confirmed object shape to the passage while the display is masked',
  approach_recalled_destination: 'Follow the route opened by the confirmed use of the object',
} as const;

type Cell = { at: NativePoint; box: NativeBox; values: number[]; frequency: number; original: NativeRows };
type Meter = { x: number; y: number; value: number; length: number };
type Link = { source: NativePoint; gate: NativePoint; color: number };
type Scene = { grid: Cell[]; signature: string; travel: number[]; start: NativePoint; link: Link; goal: NativePoint };
type EmptySlot = { bounds: NativeBox; pixels: NativeRows; evidence: string };
type Boundary = InventoryEvidence & { epoch: number; receipt: NativeRecord; meter: Meter };
type Need = 'source' | 'passage' | 'reserve' | 'reuse' | 'goal';
type State = { active?: Preparation[]; vacancy?: CreatedAccess; epoch: number; scene: Scene; passageObserved: boolean; reserveRestored: boolean; anotherTransferObserved: boolean;
  controls: Record<string, NativePoint>; tested: string[];
  visited: string[]; receipt: NativeRecord | null; meter: Meter | null; transfer: string | null; evidence: string[];
  count: number; stopped: boolean; emptySlot?: EmptySlot; recalled?: Boundary; recharge?: number };
type Choice = { input: string; target: Cell; expected: NativePoint | null; interaction: boolean; need: Need };
type InventoryWalk = { input: string; here: NativePoint; destination: Cell; pixels: NativeRows };
type LegacyProposal = NativeProposal & { offers?: Preparation[]; local: State; choice: Choice; actor: NativeBox; here: NativePoint; walk?: InventoryWalk[]; needId: string };
type RouteState = { active?: Preparation[]; arrival?: { ref: string; at: number }; epoch: number; scene: InventoryRouteScene; position: InventoryPosition; route: InventoryRouteStep[];
  evidence: string[]; depositProven: boolean; retentionEvidence?: Record<number, string>; stopped: boolean };
type RouteProposal = NativeProposal & { offers?: Preparation[]; routeState: RouteState; next: InventoryRouteStep; needId: string };
type Proposal = LegacyProposal | RouteProposal;
const isRoute = (proposal: Proposal): proposal is RouteProposal => 'routeState' in proposal;
const directions: Record<string, NativePoint> = { ACTION1: [-1, 0], ACTION2: [1, 0], ACTION3: [0, -1], ACTION4: [0, 1] };
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const key = (p: NativePoint) => p.join(',');
const add = (a: NativePoint, b: NativePoint): NativePoint => [a[0] + b[0], a[1] + b[1]];
const negative = ([y, x]: NativePoint): NativePoint => [-y, -x];
const inside = ([l, t, r, b]: NativeBox, [x, y, u, v]: NativeBox) => l <= x && t <= y && u <= r && v <= b;
const extent = (box: NativeBox): NativePoint => [box[2] - box[0], box[3] - box[1]];
const center = ([l, t, r, b]: NativeBox): NativePoint => [Math.floor((l + r) / 2), Math.floor((t + b) / 2)];
const includeAll = (values: readonly number[], sample: readonly number[]) => sample.every(value => values.includes(value));
const cellAt = (scene: Scene, box: NativeBox) => scene.grid.find(cell => inside(cell.box, box));

const inventoryPurpose = {
  walk: 'advance along the open route', pick: 'collect the object needed at a later passage',
  deposit: 'free an inventory slot for the object needed first', unlock: 'reach the marked passage that the held object fits',
  charge: 'reach a refill before the reserve runs out', finish: 'reach the marked exit',
} as const;
const inventorySquare = ([row, column]: NativePoint) => `row ${row + 1}, column ${column + 1}`;

function plannedPassage(map: InventoryRouteScene['map'], route: readonly InventoryRouteStep[], object: number) {
  return route.find(step => {
    const gate = map.nodes[step.position.at]!.gate;
    return step.kind === 'unlock' && gate !== null && (map.gateKeys?.[gate] ?? gate) === object;
  });
}

function compareInventoryInputs(scene: InventoryRouteScene, previous: InventoryPosition, selected: InventoryRouteStep,
  rest: readonly InventoryRouteStep[], available: readonly string[]) {
  const { map } = scene;
  const maximumStride = Math.max(1, ...scene.moves.map(({ delta: [dy, dx] }) => Math.abs(dy) + Math.abs(dx)));
  const refills = map.nodes.filter(node => node.charge);
  const at = (index: number) => inventorySquare(map.nodes[index]!.at);
  const passage = selected.kind === 'pick' ? plannedPassage(map, rest, previous.objects.indexOf(previous.at)) : undefined;
  return inventoryStarts(map, previous, scene.moves, scene.interaction)
    .filter(option => option.input !== selected.input && available.includes(option.input))
    .map(option => {
      const id = publicActionLabels[option.input] ?? option.input;
      if ('rejected' in option) {
        const refusal = option.rejected;
        let reason: string;
        switch (refusal.kind) {
          case 'outside_map': reason = `The direction leads to ${inventorySquare(refusal.site)}, outside the mapped route.`; break;
          case 'missing_object': {
            const source = previous.objects[refusal.object];
            reason = `The passage at ${at(refusal.at)} requires a matching object that is absent from the inventory.${source !== undefined && source >= 0
              ? ` The matching object is at ${at(source)}.` : ''}`;
            break;
          }
          case 'depleted': reason = 'This command would use the last reserve unit before reaching a refill or the exit.'; break;
          case 'full_slots': reason = 'The object here needs a free inventory slot. All visible slots are occupied.'; break;
          case 'no_transfer': reason = 'The current square and inventory do not support a pickup or placement in the model.'; break;
        }
        return { id, applicability: 'inapplicable', result: 'no_plan', reason };
      }
      const { step } = option, { position } = step;
      const [row, col] = map.nodes[position.at]!.at;
      const destinations = [map.nodes[map.goal]!, ...(position.charged ? [] : refills)];
      const directMoves = ([y, x]: NativePoint) => Math.ceil((Math.abs(row - y) + Math.abs(col - x)) / maximumStride);
      const leastMoves = Math.min(...destinations.map(node => directMoves(node.at)));
      if (leastMoves > position.energy) return { id, applicability: 'applicable', result: 'no_plan',
        reason: `This leaves ${position.energy} reserve. Even a direct approach needs at least ${leastMoves} moves to reach ${position.charged ? 'the exit' : 'a refill or the exit'}.` };
      const effect = step.kind === 'pick' ? 'It would put the object here into a free slot.'
        : step.kind === 'deposit' ? 'It would free a slot by placing the object here.'
          : step.kind === 'charge' ? 'It would refill the reserve on arrival.'
            : step.kind === 'unlock' ? 'It would use a matching object to enter the passage.' : '';
      let comparison = `The checked route starts with ${publicActionLabels[selected.input] ?? selected.input}.`;
      if (passage && position.at !== previous.at) {
        comparison = `It would leave the object behind. The checked route needs it at the passage at ${at(passage.position.at)}.`;
      } else if (selected.kind === 'charge' && !position.charged && position.at !== map.goal) {
        const refillMoves = directMoves(map.nodes[selected.position.at]!.at);
        const remaining = position.energy - refillMoves;
        comparison = remaining >= 0
          ? `Even a direct approach to this same refill would leave at most ${remaining + map.recharge} reserve there. The checked route refills to ${selected.position.energy} immediately.`
          : 'The reserve would run out before the piece could reach the chosen refill.';
      }
      return { id, applicability: 'applicable', result: 'lower_priority',
        reason: `This command would leave the piece at ${at(position.at)} with ${position.energy} reserve.${effect ? ` ${effect}` : ''} ${comparison}` };
    });
}

function explainInventoryStep(scene: InventoryRouteScene, previous: InventoryPosition, step: InventoryRouteStep, rest: readonly InventoryRouteStep[]) {
  const [row, col] = scene.map.nodes[step.position.at]!.at;
  const landing = `Check the piece at row ${row + 1}, column ${col + 1}.`;
  const meter = `The predicted reserve after this move is ${step.position.energy}.`;
  const reusable = reusableKeyAt(scene, step) !== null;
  switch (step.kind) {
    case 'pick': {
      const crossing = plannedPassage(scene.map, rest, previous.objects.indexOf(previous.at));
      return { why: crossing
        ? `The planned route uses this object at the matching passage at ${inventorySquare(scene.map.nodes[crossing.position.at]!.at)}. Taking it now uses an available slot.`
        : 'A free slot lets the piece take this object along the planned route.',
      expected: 'Check whether its shape appears in the free inventory slot.' };
    }
    case 'deposit': return { why: 'The route needs a different object first. Leaving this one at a reachable tile frees a slot and keeps it available for a later passage.',
      expected: 'Check that the slot empties and the matching shape appears on the floor.' };
    case 'unlock': return { why: `The held object matches the mark at this passage. ${reusable
      ? 'The object may be needed at another passage, so check whether it stays in the slot.' : 'Opening this passage would make the next part of the route reachable.'}`,
      expected: `${landing} ${reusable ? 'Look for the object to remain in the slot.' : 'Look for the crossing to open and the object to leave the slot.'}` };
    case 'charge': return { why: `The planned route still needs ${rest.length} ${rest.length === 1 ? 'command' : 'commands'} after this refill. The refill is expected to leave ${step.position.energy} units of reserve.`,
      expected: `${landing} The reserve should increase from ${previous.energy} to ${step.position.energy}.` };
    case 'finish': return { why: 'The gates on the chosen route have been dealt with. The measured move reaches the marked exit within the remaining reserve.',
      expected: `${landing} Check whether the game advances after the arrival.` };
    case 'walk': {
      const milestone = rest.find(next => next.kind !== 'walk')?.kind ?? 'walk';
      return { why: `This step uses open floor to ${inventoryPurpose[milestone]}.`, expected: `${landing} ${meter}` };
    }
  }
}

function explainInventoryTrial(local: State, choice: Choice, expected: NativePoint | null, steps: number | undefined) {
  const { need, interaction } = choice;
  const why = {
    source: interaction ? 'The object here complements the marking at the passage. The current command tests whether the piece can carry it.'
      : 'Another passage needs the shape carried by this object. Approach it to learn how to take it.',
    passage: local.recalled ? 'The last confirmed object fits this passage. The display is obscured, so the crossing tests whether that match still works here.'
      : 'The object shown in the slot matches the blocked passage. Approaching it tests whether the shape grants access.',
    reserve: 'The gauge has been declining. This is the closest reachable object whose return can test whether it refills the reserve.',
    reuse: 'A previous command transferred an object into the slot. A different reachable object gives another test of the same effect.',
    goal: 'The passage on the route is available. The marked destination is reachable with the measured controls.',
  }[need];
  const location = expected ? `Check for the piece at row ${expected[0] + 1}, column ${expected[1] + 1}.`
    : 'Check what the command moves on the current board.';
  const effect = interaction ? 'Check whether the object moves into the visible slot.'
    : expected && same(expected, choice.target.at) ? ({
      source: 'Look for the object at that location.', passage: 'Check whether the matching passage lets the piece in.',
      reserve: 'Compare the reserve with its previous value.', reuse: 'Check that the piece reaches the object for the next transfer test.',
      goal: 'Check whether reaching the marker advances the game.',
    }[need]) : '';
  return { why: steps && steps > 1 ? `${why} The route to that test still takes ${steps} moves.` : why,
    expected: interaction ? effect : [location, effect].filter(Boolean).join(' ') };
}

function observeInventoryArrival(before: NativeObservation, first: NativeRows, frames: readonly NativeRows[],
  signature: string, from: NativeBox, target: NativeBox) {
  const actors = before.entities.filter(entity => entity.signature === signature && inside(from, entity.bbox));
  if (actors.length !== 1) return;
  const actor = actors[0]!, dx = target[0] - from[0], dy = target[1] - from[1];
  const [l, t, r, b] = actor.bbox, destination: NativeBox = [l + dx, t + dy, r + dx, b + dy];
  if (!inside(target, destination)) return;
  const proof = observedPatternArrival(first, frames, { source: actor.bbox, destination, mask: actor.mask, ink: actor.palette_value });
  return proof ? { events: [], resolutionCompletion: proof,
    reviewEvidence: 'The winning animation shows the controlled piece at the marked exit and a change at its previous tile.' } : undefined;
}

function gridCells(grid: { cells: readonly { row: number; col: number;
  bbox: { left: number; top: number; right: number; bottom: number }; palette_values: number[]; pattern_occurrence_count: number }[] },
rows: NativeRows): Cell[] {
  return grid.cells.map(cell => {
    const bounds: NativeBox = [cell.bbox.left, cell.bbox.top, cell.bbox.right, cell.bbox.bottom];
    return { at: [cell.row, cell.col], box: bounds, values: cell.palette_values,
      frequency: cell.pattern_occurrence_count, original: patch(rows, bounds) };
  });
}

function initialScene(observation: Parameters<NativeFamily['propose']>[0], rows: NativeRows): Scene | null {
  const options = provisional_scenes(observation, rows).flatMap(scene => {
    const grid = scene.grids[0];
    const actor = scene.body as NativeBox;
    if (!grid || grid.cell_width <= actor[2] - actor[0] + 1 || grid.cells.length > 196) return [];
    const links = world_complements(scene, rows);
    if (links.length !== 1) return [];
    const match = links[0]!;
    const cells = gridCells(grid as Parameters<typeof gridCells>[0], rows);
    const ordinary = cells.filter(cell => cell.values.length === 2 && cell.frequency >= 4).sort((a, b) => b.frequency - a.frequency)[0];
    const start = cells.find(cell => inside(cell.box, actor));
    if (!ordinary || !start) return [];
    const [width, height] = extent(actor), [x, y] = center(actor);
    const peers = cells.filter(cell => !same(cell.at, start.at) && !same(cell.at, match.target_cell)
      && !includeAll(cell.values, ordinary.values) && cell.values.some(value => ordinary.values.includes(value))
      && observation.entities.some(entity => !same(actor, entity.bbox) && entity.area === 2 * (width + height)
        && same(extent(entity.bbox), [width, height]) && same(center(entity.bbox), center(cell.box))
        && entity.mask.every(([dx, dy]) => dx === 0 || dy === 0 || dx === width || dy === height)));
    if (peers.length !== 1) return [];
    const result: Scene = { grid: cells, signature: scene.body_signature,
      travel: ordinary.values, start: start.at, goal: peers[0]!.at,
      link: { source: match.source_cell, gate: match.target_cell, color: match.source_value } };
    const access = path(result, start.at, result.link.source, [], false);
    return access?.length ? [{ result, distance: access.length, start: [y, x] }] : [];
  }).sort((a, b) => a.distance - b.distance || a.start[0]! - b.start[0]! || a.start[1]! - b.start[1]!);
  return options[0]?.result ?? null;
}

function path(scene: Scene, from: NativePoint, to: NativePoint, unavailable: readonly string[], crossed: boolean): NativePoint[] | null {
  const open = new Set(scene.grid.filter(cell => includeAll(cell.values, scene.travel) || same(cell.at, scene.start)
    || crossed && same(cell.at, scene.link.gate)).map(cell => key(cell.at)));
  const queue = [{ at: from, steps: [] as NativePoint[] }], visited = new Set([key(from)]);
  for (const { at, steps } of queue) {
    if (same(at, to)) return steps;
    for (const direction of Object.values(directions)) {
      const next = add(at, direction), nextKey = key(next);
      if (visited.has(nextKey) || unavailable.includes(key(at) + '>' + nextKey) || !open.has(nextKey) && !same(next, to)) continue;
      visited.add(nextKey);
      queue.push({ at: next, steps: [...steps, direction] });
    }
  }
  return null;
}

function slotLooksOccupied(memory: Boundary, observation: NativeObservation, rows: NativeRows): boolean {
  return revalidate({ active: true, target_epoch: memory.epoch, old_control_signature: memory.actor,
    source_receipt: memory.receipt, absence_pattern: memory.slot.pixels,
    evidence: [memory.slot.evidence, memory.before, memory.after], alternatives: [] }, observation, rows, [])
    .status === 'revalidated_hypothesis';
}

// A measured receipt records the transfer. Its role as current possession
// ends as soon as the previously observed empty pattern returns.
function slotReading(local: State, observation: NativeObservation, rows: NativeRows) {
  if (local.receipt && display_matches(local.receipt, rows)) return true;
  const slot = local.emptySlot ?? local.recalled?.slot;
  if (slot && same(patch(rows, slot.bounds), slot.pixels)) return false;
  if (local.recalled && slotLooksOccupied(local.recalled, observation, rows)) return true;
  return null;
}
function slotConfirmed(local: State, observation: NativeObservation, rows: NativeRows) {
  if (!local.receipt && !local.emptySlot && !local.recalled) return true;
  const occupied = !!local.receipt || (!!local.recalled && !local.passageObserved);
  return slotReading(local, observation, rows) === occupied;
}
const through = (scene: Scene) => 'enter/' + key(scene.link.gate);
const carried = (scene: Scene) => 'carried/' + key(scene.link.source);
const slotRole = 'carrier/free-slot';

function measuredPickup(before: NativeObservation, after: NativeObservation, first: NativeRows, second: NativeRows,
  actor: NativeBox, moved: NativeBox, local: State, current: Cell, action: NativeCommand, choice: Choice) {
  const common = { body: actor, level_epoch: before.level_epoch };
  const transfer = transferred_shape(before, after, first, second, { ...common, observation_ref: before.observation_ref,
    retained_underlay_value_count: 1, underlay_evidence: { patch: current.original, cell_bbox: current.box, evidence: local.evidence } },
  { ...common, body: moved, observation_ref: after.observation_ref }, action);
  const matches = (transfer.matches ?? []).filter((candidate: NativeRecord) =>
    choice.need !== 'source' || candidate.source_value === local.scene.link.color);
  return matches.length === 1 ? matches[0] : undefined;
}

function recalledScene(memory: Boundary, observation: NativeObservation, rows: NativeRows): Scene | null {
  if (!slotLooksOccupied(memory, observation, rows)) return null;
  const actor = observation.entities.find(entity => entity.signature === memory.actor);
  if (!actor) return null;
  const grid = _unique_action_conditioned_control_centered_grid_candidate({ frame: rows,
    canonical_provisional_control_geometry_bboxes: [box(actor.bbox)] }, memory.pitch);
  if (!grid) return null;
  const measured = { grids: [grid], body_signature: memory.actor, level_epoch: observation.level_epoch,
    observation_ref: observation.observation_ref };
  const gates = complements(measured, rows, memory.receipt);
  if (gates.length !== 1) return null;
  const gate: NativePoint = [gates[0]!.target_row, gates[0]!.target_col];
  const goals = current_goal_witnesses(measured, rows, [{ role: memory.actor, boundary_before: memory.before,
    boundary_after: memory.after, scoring_pattern: memory.scoredPattern }]);
  const cells = gridCells(grid as Parameters<typeof gridCells>[0], rows);
  const start = cells.find(cell => inside(cell.box, actor.bbox));
  if (!start) return null;
  const possible = goals.flatMap(witness => {
    const goal = witness.current_cell as NativePoint;
    const scene: Scene = { grid: cells, signature: memory.actor, travel: memory.travel, start: start.at, goal,
      link: { source: start.at, gate, color: gates[0]!.source_value } };
    const approach = path(scene, start.at, gate, [], false);
    const continuation = path(scene, gate, goal, [], true);
    if (!approach?.length || !continuation?.length || path(scene, start.at, goal, [], false)) return [];
    return [{ scene, cost: approach.length + continuation.length }];
  });
  if (possible.length !== 1) return null;
  const meter = capturedMeter(rows, rows, memory.meter, actor.bbox, actor.bbox);
  return meter && meter.length >= possible[0]!.cost ? possible[0]!.scene : null;
}

function capturedMeter(first: NativeRows, second: NativeRows, original: Meter | null, actor: NativeBox, moved: NativeBox): Meter | null {
  const count = (rows: NativeRows, x: number, y: number, value: number) => readInventoryReserve(rows, { x, y, value });
  if (original) return { ...original, length: count(second, original.x, original.y, original.value) };
  const candidates: Meter[] = [];
  for (let y = 0; y < first.length; y++) {
    if (Math.min(y, first.length - y - 1) > 3 || y >= Math.min(actor[1], moved[1]) && y <= Math.max(actor[3], moved[3])) continue;
    for (let x = 0; x < first[y]!.length;) {
      const value = first[y]![x]!, length = count(first, x, y, value), next = count(second, x, y, value);
      if (length >= 5 && length - next === 1) candidates.push({ x, y, value, length: next });
      x += length;
    }
  }
  return candidates.length === 1 ? candidates[0]! : null;
}

function commandFor(wanted: NativePoint, state: State, available: readonly string[], here: NativePoint): string | null {
  const tried = (input: string) => state.tested.includes(key(here) + ':' + input);
  const observed = available.find(input => same(state.controls[input], wanted));
  if (observed) return observed;
  const hint = available.find(input => !state.controls[input] && same(directions[input], wanted) && !tried(input));
  return hint ?? available.find(input => !state.controls[input] && !tried(input)) ?? null;
}

export function createSicVerifyInventoryTransfer(family = verifyInventoryTransferId): NativeFamily<Proposal> {
  const learns = family === learnInventoryTransferId;
  let state: State | null = null;
  let boundary: Boundary | null = null;
  let inventoryRoute: RouteState | null = null;
  let decide: NativeProgramHandle | undefined;
  function reconcileRoute(local: RouteState, next: InventoryRouteStep, position: InventoryPosition | null,
    before: NativeObservation, after: NativeObservation, offers?: Preparation[]) {
    const { next: active, settled } = reconcileInventoryUse(local, next, position, before, after, offers);
    const reusable = reusableKeyAt(local.scene, next);
    const retained = !!position && reusable !== null && slotContents(position.held).includes(reusable);
    const consumed = !!position && reusable !== null && !retained;
    const scene = consumed ? { ...local.scene, map: { ...local.scene.map,
      reusable: local.scene.map.reusable?.filter(key => key !== reusable) } } : local.scene;
    inventoryRoute = !position ? { ...local, stopped: true, active } : { ...local, scene, position, active,
      route: !consumed && position.energy === next.position.energy ? local.route.slice(1) : [],
      depositProven: local.depositProven || next.kind === 'deposit',
      ...(retained && !local.retentionEvidence?.[reusable] ? {
        retentionEvidence: { ...local.retentionEvidence, [reusable]: after.observation_ref },
      } : {}),
      evidence: [...local.evidence.slice(-5), after.observation_ref] };
    if (position && position.at !== local.position.at) inventoryRoute.arrival = { ref: after.observation_ref, at: position.at };
    else delete inventoryRoute.arrival;
    return { retained, consumed, settled };
  }
  async function offerRoute(observation: NativeObservation, rows: NativeRows, remaining: number,
    execution: Parameters<NativeFamily['propose']>[4]): Promise<RouteProposal | null> {
    if (remaining < 1 || observation.available_action_refs.includes('ACTION6')) return null;
    const previous = inventoryRoute?.epoch === observation.level_epoch ? inventoryRoute : null;
    if (previous?.stopped) return null;
    const inheritedScene = inventoryRoute?.epoch === observation.level_epoch - 1 ? inventoryRoute.scene : undefined;
    const measured = !previous && boundary?.epoch === observation.level_epoch ? readInventoryRoute(rows, observation, boundary, inheritedScene) : null;
    const local: RouteState | null = previous ?? (measured && boundary ? { ...measured, epoch: observation.level_epoch, route: [],
      evidence: [boundary.slot.evidence, boundary.before, boundary.after], depositProven: false, stopped: false } : null);
    if (!local) return null;
    const { scene, position } = local;
    const actor = inventoryPositionMatches(scene, position, observation, rows);
    if (!actor || readInventoryReserve(rows, scene.meter) !== position.energy) return null;
    const options = inventoryExpectations(observation.observation_ref, scene.map, position, scene.moves,
      scene.interaction, observation.available_action_refs, local.arrival);
    const route = local.route.length ? local.route : planInventoryRoute(scene.map, position, scene.moves, scene.interaction, remaining);
    const next = route?.[0];
    if (!next || !observation.available_action_refs.includes(next.input)) return null;
    const object = position.objects.indexOf(position.at);
    const access = next.kind === 'pick' ? [...(options.prerequisites.get(object) ?? []), ...options.access]
      : next.kind === 'unlock' ? options.gates.get(next.position.at) ?? [] : [];
    if (next.kind === 'pick' && options.required.has(object) && !options.prerequisites.has(object)) return null;
    if (next.kind === 'unlock' && !access.some(q => q.probe[1] === next.input)) return null;
    const composition = inventoryUse(observation.observation_ref, local, next, options);
    const task = route!.find(step => step.kind !== 'walk') ?? next;
    const target = scene.boxes[task.position.at]!;
    const reusable = reusableKeyAt(scene, next);
    const retentionEvidence = reusable === null ? undefined : local.retentionEvidence?.[reusable];
    const testRetention = reusable !== null && !retentionEvidence;
    const interaction = next.kind === 'pick' || next.kind === 'deposit' || testRetention;
    const knownInteraction = next.kind === 'pick' || next.kind === 'deposit' && local.depositProven;
    const mode = execution?.reasoningMode ?? (knownInteraction || !interaction ? 'solving' : 'exploration');
    const facts = { routeSupported: !interaction, knownInteraction, eligibleProbe: interaction && !knownInteraction, mode };
    const decision = await decide?.run({ situation: facts }, { signal: execution?.signal });
    const strategy = interaction ? knownInteraction ? 'P02' : 'P05' : 'P07';
    if (decision?.result !== strategy) return null;
    const label = testRetention ? 'Test whether the object stays in the inventory after crossing' : {
      walk: 'Continue toward the marked exit',
      pick: 'Collect the object needed for the remaining route',
      deposit: 'Leave the carried object here to free the slot for the first passage',
      unlock: reusable !== null ? 'Reuse the object that stayed in the inventory after the previous crossing'
        : 'Use the object whose shape matches the blocked passage',
      charge: 'Replenish the reserve before the remaining transfers',
      finish: 'Reach the exit through the opened route',
    }[task.kind];
    const ref = observation.observation_ref, parent = 'G_official_completion';
    const priorEvidence = retentionEvidence ? [...local.evidence, retentionEvidence] : local.evidence;
    const evidence: [string, ...string[]] = [ref, ...new Set([...priorEvidence, ...(composition?.cited?.refs ?? [])].filter(item => item !== ref))];
    const objective = { kind: scene.slots ? 'arrange_access_with_multiple_inventory_slots' : 'arrange_access_with_one_inventory_slot', scope: ref.split(':revision:', 1)[0]!,
      subjects: ['carrier', 'temporary_storage', 'complementary_passages', 'reserve'],
      parentObjective: parent, satisfactionContract: 'observe_official_progress_after_bounded_inventory_transfers' };
    const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
    const id = 'inventory-access:' + need.id;
    const firstInteraction = route!.findIndex(step => step.kind !== 'walk');
    const legs = firstInteraction > 0
      ? route!.slice(0, Math.min(remaining, maximumCommittedActions, firstInteraction)) : [next];
    const actions = legs.map(step => ({ action_ref: step.input, data: {} }));
    const rules = new Set(access.map(q => q.id).filter((id): id is Coherence => Object.hasOwn(coherences, id)));
    if (composition?.cited) rules.add('C24');
    const enclosure = !previous ? scene.enclosure : undefined;
    if (enclosure) { rules.add('C01'); rules.add('C03'); }
    const phases = rules.size ? phasePlan(verifyInventoryTransferId, ref,
      composition?.cited?.use.start ?? enclosure?.before ?? ref, evidence, actions,
      legs.map(step => ({ phase: step.kind === 'pick' || step.kind === 'walk' ? 'preparation' : 'intervention',
        question: enclosure && step.kind === 'walk' ? 'inventory_enclosure' : step.kind, rules: [...rules] }))) : undefined;
    const alternatives = compareInventoryInputs(scene, position, next, route!.slice(1), observation.available_action_refs);
    const meter = scene.meter, [l, t, r, b] = scene.slot.bounds;
    const display: NativeBox = [l, t, scene.slots?.at(-1)?.bounds[2] ?? r, b];
    return { status: 'proposed', kind: verifyInventoryTransferId, actions, ...(access.length ? { access } : {}),
      ...(composition?.offers ? { offers: composition.offers } : {}),
      ...(composition?.cited ? { cited: composition.cited } : {}), ...(phases ? { phasePlan: phases } : {}),
      routeState: { ...local, route: route! }, next, needId: need.id,
      binding: { observation_ref: ref, level_epoch: observation.level_epoch },
      steps: actions.map((action, index) => ({ action, expected_after: scene.map.nodes[legs[index]!.position.at]!.at,
        resolutionExplanation: { ...explainInventoryStep(scene, index ? legs[index - 1]!.position : position, legs[index]!, route!.slice(index + 1)),
          choice: (() => {
            const before = index ? legs[index - 1]!.position : position, step = legs[index]!;
            const rest = route!.slice(index + 1), milestone = rest.find(next => next.kind !== 'walk');
            const gate = scene.map.nodes[step.position.at]!.gate;
            const object = step.kind === 'unlock' && gate !== null ? scene.map.gateKeys?.[gate] ?? gate
              : step.kind === 'deposit' && typeof before.held === 'number' ? before.held
                : before.objects.indexOf(step.kind === 'walk' && milestone?.kind === 'pick' ? milestone.position.at : before.at);
            const crossing = plannedPassage(scene.map, rest, before.objects.indexOf(before.at));
            return inventoryAccessChoice({ kind: step.kind, milestone: milestone?.kind ?? null,
              known: knownInteraction || !interaction, recalled: false, reusable: reusableKeyAt(scene, step) !== null,
              ...(composition?.cited ? { acquisition: composition.cited.use.observations[0] } : {}),
              retentionProven: !!retentionEvidence, beforeEnergy: before.energy, afterEnergy: step.position.energy,
              remaining: route!.length - index - 1, freeSlots: slotContents(before.held).filter(item => item === null).length,
              crossing: step.kind === 'unlock' ? scene.map.nodes[step.position.at]!.at
                : crossing ? scene.map.nodes[crossing.position.at]!.at : null,
              sourceState: { before, projected: step.position }, input: step.input,
              current: scene.map.nodes[before.at]!.at, expected: scene.map.nodes[step.position.at]!.at,
              target: scene.map.nodes[(step.kind === 'walk' ? milestone : step)?.position.at ?? step.position.at]!.at,
              goal: scene.map.nodes[scene.map.goal]!.at, objectColor: object >= 0 ? scene.links[object]?.source_value : undefined,
              objectIndex: object >= 0 ? object : undefined,
              objectAt: object >= 0 && before.objects[object]! >= 0 ? scene.map.nodes[before.objects[object]!]!.at : undefined,
              milestoneAt: milestone ? scene.map.nodes[milestone.position.at]!.at : undefined,
              slotBoxes: (scene.slots ?? [scene.slot]).map(slot => slot.bounds), inventoryBefore: slotContents(before.held),
              inventoryAfter: slotContents(step.position.held), meterAt: [meter.x, meter.y], projectedRoute: true,
              opaqueDisplay: scene.opaqueSlotInk !== undefined }, evidence);
          })(),
          ...(index === 0 && alternatives.length ? { alternatives } : {}) } })),
      sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
        instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true, situation: facts },
      sicSituationCard: { strategy, need: scene.slots ? 'Open the gates with the available inventory slots' : 'Open the gates in order with one inventory slot',
        evidence, agenda: [], mode, triggerCard: chooseLanding, situation: label, actor, target, display,
        reserve: position.energy > 0 ? [meter.x, meter.y, meter.x + position.energy - 1, meter.y] : null },
      question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
      compositions: [{ id, observed: false, open_question: label, relations: ['contributes_to:' + parent] }],
      sicLocalDecision: { strategy, objective: { id, label, parent }, need },
      bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label,
        preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
  }
  return {
    id: family,
    observePublicOutcome(before, after, command, first, second) {
      // A proposal from another reader can move the same actor. Only a
      // uniquely witnessed transition can advance this inventory and route.
      const local = inventoryRoute;
      if (!local || local.stopped || local.epoch !== before.level_epoch || local.evidence.at(-1) !== before.observation_ref
        || before.level_epoch !== after.level_epoch || before.levels_completed !== after.levels_completed
        || before.state !== after.state || before.frame_hash === after.frame_hash
        || !before.available_action_refs.includes(command.action_ref)) return;
      const { scene, position } = local;
      if (!inventoryPositionMatches(scene, position, before, first)
        || readInventoryReserve(first, scene.meter) !== position.energy) return;
      const alternatives = inventoryStarts(scene.map, position, scene.moves, scene.interaction)
        .filter(item => item.input === command.action_ref);
      const only = alternatives[0];
      if (!only || alternatives.length !== 1 || !('step' in only) || only.step.kind === 'finish') return;
      const actual = verifyInventoryReturn(scene, position, only.step, before, after, first, second);
      if (!actual) return;
      // Preserve the rest of the route only if the public action fulfilled
      // the pending step. Otherwise replan from the newly verified state.
      reconcileRoute(same(only.step, local.route[0]) ? local : { ...local, route: [] }, only.step, actual, before, after);
    },
    async attachPrograms(registry) {
      decide = await registry.registerProgram(chooseLanding, {}, await landingModule());
    },
    proposeInGroup(group, observation, rows, inputs, remaining, execution) {
      return group === observedMechanicsGroup ? offerRoute(observation, rows, remaining, execution)
        : this.propose(observation, rows, inputs, remaining, execution);
    },
    async propose(observation, rows, _inputs, remaining, execution) {
      const ordered = await offerRoute(observation, rows, remaining, execution);
      if (ordered) return ordered;
      const available = Object.keys(directions).filter(input => observation.available_action_refs.includes(input));
      if (remaining < 1 || available.length !== 4 || !observation.available_action_refs.includes('ACTION5') || observation.available_action_refs.includes('ACTION6')) return null;
      const previous = state?.epoch === observation.level_epoch ? state : null;
      if (previous?.stopped || (previous?.count ?? 0) >= 52) return null;
      const memory = !previous && boundary?.epoch === observation.level_epoch ? boundary : null;
      const continued = memory && recalledScene(memory, observation, rows);
      const recalled = previous?.recalled ?? (continued ? memory! : undefined);
      const motion = learns && !previous && !recalled ? execution?.readPriorDirectionalScene?.((first, original) => {
        const scene = initialScene(original, first);
        if (!scene) return null;
        const old = original.entities.filter(entity => entity.signature === scene.signature);
        const moved = observation.entities.filter(entity => entity.signature === scene.signature);
        if (old.length !== 1 || moved.length !== 1) return null;
        const actor = old[0]!.bbox, arrival = moved[0]!.bbox;
        const from = cellAt(scene, actor), to = cellAt(scene, arrival);
        if (!from || !to || !same(to.at, scene.start) && !includeAll(to.values, scene.travel)) return null;
        const delta = add(to.at, negative(from.at));
        const distance = Math.abs(delta[0]) + Math.abs(delta[1]), meter = capturedMeter(first, rows, null, actor, arrival);
        if (distance > 1 || distance === 0 && (!meter || !same(actor, arrival))) return null;
        return { scene, delta, start: from.at, meter, translated: distance === 1 };
      }) : null;
      if (learns && !previous && !recalled && (!motion || !available.includes(motion.command)
        || motion.afterRef !== observation.observation_ref || motion.levelEpoch !== observation.level_epoch)) return null;
      const scene = previous?.scene ?? continued ?? motion?.scene.scene ?? initialScene(observation, rows);
      if (!scene) return null;
      const actors = observation.entities.filter(entity => entity.signature === scene.signature);
      if (actors.length !== 1) return null;
      const actor = actors[0]!.bbox, cell = cellAt(scene, actor);
      if (!cell) return null;
      const here = cell.at;
      const local: State = previous ?? { epoch: observation.level_epoch, scene, passageObserved: false, reserveRestored: false, anotherTransferObserved: false,
        controls: recalled?.controls ?? (motion?.scene.translated ? { [motion.command]: motion.scene.delta } : {}),
        tested: motion && !motion.scene.translated ? [key(here) + ':' + motion.command] : [],
        visited: [key(motion?.scene.start ?? scene.start), key(scene.link.source)], receipt: null,
        meter: recalled ? capturedMeter(rows, rows, recalled.meter, actor, actor) : motion?.scene.meter ?? null, transfer: null,
        evidence: recalled ? [recalled.slot.evidence, recalled.before, recalled.after] : motion ? [motion.beforeRef, motion.afterRef] : [],
        count: Number(!!motion), stopped: false,
        ...(recalled ? { recalled } : {}) };
      const rejected = local.tested.filter(value => value.includes('>'));
      const route = (to: NativePoint) => path(scene, here, to, rejected, local.passageObserved);
      const candidates = () => scene.grid.filter(candidate => includeAll(candidate.values, scene.travel) && candidate.values.length > scene.travel.length
        && !local.visited.includes(key(candidate.at))).map(target => ({ target, route: route(target.at) }))
        .filter((candidate): candidate is { target: Cell; route: NativePoint[] } => candidate.route !== null)
        .sort((a, b) => a.route.length - b.route.length);
      const carrying = local.receipt !== null && display_matches(local.receipt, rows);
      const unfinishedAccess = !local.passageObserved;
      const remainingObject = () => candidates()[0]?.target ?? null;
      const destination = (position: NativePoint) => scene.grid.find(cell => same(cell.at, position)) ?? null;
      const needs: { need: Need; target: () => Cell | null }[] = [];
      if (local.recalled) {
        if (unfinishedAccess && slotLooksOccupied(local.recalled, observation, rows)) {
          needs.push({ need: 'passage', target: () => destination(scene.link.gate) });
        }
        if (!unfinishedAccess) needs.push({ need: 'goal', target: () => destination(scene.goal) });
      } else if (unfinishedAccess) {
        if (!local.receipt) needs.push({ need: 'source', target: () => destination(scene.link.source) });
        if (carrying) needs.push({ need: 'passage', target: () => destination(scene.link.gate) });
      } else {
        if (local.meter && !local.reserveRestored) needs.push({ need: 'reserve', target: remainingObject });
        if (local.reserveRestored && local.transfer && !local.anotherTransferObserved) needs.push({ need: 'reuse', target: remainingObject });
        if (!local.meter || local.anotherTransferObserved) needs.push({ need: 'goal', target: () => destination(scene.goal) });
      }
      const task = needs.flatMap(({ need, target }) => {
        const candidate = target();
        return candidate ? [{ need, target: candidate }] : [];
      })[0];
      if (!task) return null;
      const { need: purpose, target } = task;
      const pathToTarget = route(target.at), wanted = pathToTarget?.[0];
      const interaction = same(here, target.at) && (purpose === 'source' || purpose === 'reuse');
      const mode = execution?.reasoningMode ?? 'exploration';
      const ref = observation.observation_ref, evidence: [string, ...string[]] = [ref, ...local.evidence.filter(r => r !== ref)];
      const input = interaction ? local.transfer ?? 'ACTION5' : wanted ? commandFor(wanted, local, available, here) : null;
      if (!input) return null;
      const known = local.controls[input];
      const inverse = wanted && available.find(key => same(local.controls[key], negative(wanted)));
      const expected = known ? add(here, known)
        : wanted && inverse && same(directions[input], wanted) ? add(here, wanted) : null;
      const routeSupported = !interaction && !!known;
      const knownInteraction = interaction && !!local.transfer;
      const facts = { routeSupported, knownInteraction, eligibleProbe: !known && !knownInteraction, mode };
      const decision = await decide?.run({ situation: facts }, { signal: execution?.signal });
      const strategy = routeSupported ? 'P07' : knownInteraction ? 'P02' : 'P05';
      if (decision?.result !== strategy) return null;
      const choice: Choice = { input, target, expected, interaction, need: purpose };
      const label = navigationPrimitives[strategy], parent = 'G_official_completion';
      const situation = local.recalled ? purpose === 'passage' ? situations.recall_compatible_passage : situations.approach_recalled_destination
        : purpose === 'source' ? interaction ? situations.test_inventory_transfer : situations.approach_inventory_source
        : purpose === 'passage' ? situations.test_complementary_passage
        : purpose === 'reserve' ? situations.reach_reserve_candidate
        : purpose === 'reuse' ? situations.reuse_inventory_transfer : situations.approach_distinct_inventory_goal;
      const objective = { kind: 'gain_access_with_observed_object_transfer', scope: ref.split(':revision:', 1)[0]!,
        subjects: ['carrier', 'transferable_object', 'complementary_passage', 'reserve'], parentObjective: parent,
        satisfactionContract: 'official_progress_after_measured_access_and_continued_route' };
      const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
      const id = 'inventory-access:' + need.id, action = { action_ref: input, data: {} };
      const walk: InventoryWalk[] = [];
      let at = here;
      if (routeSupported && local.meter && slotConfirmed(local, observation, rows)) for (const delta of pathToTarget!.slice(0,
        Math.min(remaining, maximumCommittedActions, 52 - local.count, Math.max(0, local.meter.length - 1)))) {
        const input = available.find(input => same(local.controls[input], delta)), cell = destination(add(at, delta));
        if (!input || !cell || local.tested.includes(key(at) + '>' + key(cell.at))) break;
        walk.push({ input, here: at, destination: cell, pixels: patch(rows, cell.box) });
        at = cell.at;
      }
      const actions = walk.length > 1 ? walk.map(step => ({ action_ref: step.input, data: {} })) : [action];
      const pick = purpose === 'source' && interaction;
      const test = pick ? preparation(ref, through(scene), carried(scene), slotReading(local, observation, rows),
        { producer: input + '/' + key(here), produces: carried(scene) }) : undefined;
      if (pick && !test?.use) return null;
      const offers = test?.use ? [test.use] : undefined;
      const last = actions.length - 1;
      const enters = purpose === 'passage' && same(walk[last]?.destination.at ?? expected, scene.link.gate);
      const entrance = through(scene);
      const open = enters ? opening(ref, [entrance], available, [[actions[last]!.action_ref, entrance]]) : [];
      if (enters && (!open.length || slotReading(local, observation, rows) !== true)) return null;
      const cited = enters ? citePreparation(local.active ?? [], ref, entrance, carried(scene)) : undefined;
      const usesSlot = purpose === 'reuse' && interaction && local.evidence.at(-1) === ref
        && slotReading(local, observation, rows) === false && local.vacancy
        ? useCreatedAccess(local.vacancy, ref, [slotRole], input, { role: slotRole, learnedAt: local.vacancy.after })
        : undefined;
      for (const source of [...(cited?.refs ?? []), ...(usesSlot?.refs ?? [])])
        if (!evidence.includes(source)) evidence.push(source);
      const access = [...(test?.questions ?? []), ...open];
      const rules = new Set(access.map(q => q.id).filter((id): id is Coherence => Object.hasOwn(coherences, id)));
      if (usesSlot) rules.add('C09');
      if (usesSlot || cited) rules.add('C24');
      const phases = rules.size ? phasePlan(family, ref, cited?.use.start ?? usesSlot?.refs[0] ?? ref, evidence, actions,
        actions.map((_, i) => ({ phase: i < last || pick ? 'preparation' : 'intervention',
          rules: [...rules], question: pick ? 'acquire_for_access' : enters ? 'test_access' : 'reuse_slot' }))) : undefined;
      return { status: 'proposed', kind: family, actions, local, actor, choice, here, needId: need.id,
        ...(phases ? { phasePlan: phases } : {}), ...(offers ? { offers } : {}), ...(access.length ? { access } : {}),
        ...(cited ? { cited } : {}), ...(usesSlot ? { usesSlot } : {}),
        ...(walk.length > 1 ? { walk } : {}),
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        steps: actions.map((action, index) => ({ action, expected_after: walk[index]?.destination.at ?? expected,
          resolutionExplanation: { ...explainInventoryTrial(local, choice, walk[index]?.destination.at ?? expected,
            pathToTarget ? pathToTarget.length - index : undefined),
            choice: inventoryAccessChoice({ kind: purpose, milestone: null, known: routeSupported || knownInteraction,
              interaction, knownDisplacement: routeSupported,
              ...(cited && index === last ? { acquisition: cited.use.observations[0] } : {}),
              ...(usesSlot ? { releasedAt: usesSlot.refs[1] } : {}),
              recalled: !!local.recalled, reusable: false, retentionProven: false,
              beforeEnergy: local.meter ? local.meter.length - index : null, afterEnergy: null,
              remaining: pathToTarget ? pathToTarget.length - index : null,
              freeSlots: local.emptySlot ? Number(!local.receipt) : null, crossing: purpose === 'passage' ? target.at : local.scene.link.gate,
              sourceState: { controls: local.controls, target: target.at, here: walk[index]?.here ?? here,
                expected: walk[index]?.destination.at ?? expected, passageObserved: local.passageObserved, transfer: local.transfer },
              input: action.action_ref, current: walk[index]?.here ?? here, expected: walk[index]?.destination.at ?? expected,
              target: target.at, goal: scene.goal, objectAt: purpose === 'source' || purpose === 'reuse' || purpose === 'reserve' ? target.at : undefined,
              objectColor: purpose === 'source' || purpose === 'passage' ? scene.link.color : undefined,
              remainingIncludesCurrent: true, transferObserved: !!local.transfer, projectedRoute: false,
              slotBoxes: local.recalled ? [local.recalled.slot.bounds] : local.emptySlot ? [local.emptySlot.bounds] : undefined,
              meterAt: local.meter ? [local.meter.x, local.meter.y] : undefined, opaqueDisplay: !!local.recalled }, evidence) } })),
        sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true,
          situation: facts },
        sicSituationCard: { strategy, need: 'Open the blocked route and reach the marked destination', evidence, agenda: [],
          mode, triggerCard: chooseLanding, situation,
          actor, target: target.box, display: local.recalled && !local.passageObserved ? local.recalled.slot.bounds : local.receipt?.display_bbox ?? null,
          reserve: local.meter && local.meter.length > 0 ? [local.meter.x, local.meter.y, local.meter.x + local.meter.length - 1, local.meter.y] : null },
        question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: label, relations: ['contributes_to:' + parent] }],
        sicLocalDecision: { strategy, objective: { id, label, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, packet, observation) {
      if (index > 0 && isRoute(proposal)) {
        const { route, scene, epoch } = proposal.routeState;
        const position = route[index - 1]!.position;
        const admitted = epoch === observation.level_epoch && observation.available_action_refs.includes(route[index]!.input)
          && !!inventoryPositionMatches(scene, position, observation, packet.frame_rows)
          && readInventoryReserve(packet.frame_rows, scene.meter) === position.energy;
        return { admitted, reason: admitted ? 'inventory_position_and_reserve_confirmed' : 'inventory_context_changed' };
      }
      if (index > 0 && !isRoute(proposal) && proposal.walk) {
        const { local } = proposal, { meter, scene } = local, step = proposal.walk[index]!;
        const carriers = observation.entities.filter(entity => entity.signature === scene.signature);
        const carrier = carriers.length === 1 ? carriers[0] : undefined;
        const admitted = local.epoch === observation.level_epoch && !!carrier && same(cellAt(scene, carrier.bbox)?.at, step.here)
          && same(patch(packet.frame_rows, step.destination.box), step.pixels)
          && !!meter && readInventoryReserve(packet.frame_rows, meter) === meter.length - index
          && slotConfirmed(local, observation, packet.frame_rows);
        return { admitted, reason: admitted ? 'carrier_landing_and_reserve_confirmed' : 'carrier_or_destination_changed' };
      }
      const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref;
      return { admitted, reason: admitted ? 'current_carrier_and_destination_bound' : 'carrier_or_destination_changed' };
    },
    after(proposal, index, before, after, first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true, reason: 'official_boundary',
        sic_need: { id: proposal.needId, status: 'satisfied' } };
      if (isRoute(proposal)) {
        // Acquisition is deferred until the prefix closes. The guard has
        // just rechecked the previous landing, including its reserve.
        const { scene, route } = proposal.routeState;
        const position = index > 0 ? route[index - 1]!.position : proposal.routeState.position;
        const next = route[index]!;
        const observed = verifyInventoryReturn(scene, position, next, before, after, first, second);
        const reusable = reusableKeyAt(scene, next);
        const matched = !!observed && (reusable === null || slotContents(observed.held).includes(reusable));
        return { matched, seal_prefix: !matched || index + 1 === proposal.actions.length, reason: matched ? reusable === null ? 'inventory_route_return_observed' : 'inventory_key_retained_after_unlock'
          : observed && reusable !== null ? 'inventory_key_consumed_after_unlock' : 'inventory_route_return_contradicted' };
      }
      const actors = after.entities.filter(entity => entity.signature === proposal.local.scene.signature);
      const actor = actors.length === 1 ? actors[0]!.bbox : undefined;
      const current = actor && cellAt(proposal.local.scene, actor);
      const expected = proposal.walk?.[index]?.destination.at ?? proposal.choice.expected;
      const matched = expected ? !!current && same(expected, current.at) : null;
      if (proposal.choice.interaction) {
        const pickup = actor && current && same(current.at, proposal.choice.target.at) &&
          measuredPickup(before, after, first, second, proposal.actor, actor, proposal.local, current, proposal.actions[index]!, proposal.choice);
        return { matched: !!pickup, seal_prefix: true, reason: 'compare_carrier_and_inventory_return' };
      }
      const recalled = proposal.local.recalled;
      if (recalled && matched && proposal.choice.need === 'passage' && same(current?.at, proposal.choice.target.at)) {
        const consumed = same(patch(second, recalled.slot.bounds), recalled.slot.pixels);
        return { matched: consumed, seal_prefix: true, reason: consumed ? 'recalled_object_used_at_matching_passage' : 'recalled_object_use_unconfirmed' };
      }
      const meter = proposal.local.meter;
      const stable = !!meter && readInventoryReserve(second, meter) === meter.length - index - 1;
      return { matched, seal_prefix: !matched || index + 1 >= proposal.actions.length || !stable,
        reason: 'compare_carrier_and_inventory_return' };
    },
    record(before, after, action, first, second, proposal, index, frames) {
      if (isRoute(proposal)) {
        const local = index > 0 && inventoryRoute ? inventoryRoute : proposal.routeState;
        const next = proposal.routeState.route[index]!;
        if (after.levels_completed > before.levels_completed && next.kind === 'finish' && boundary?.epoch === before.level_epoch) {
          boundary = { ...boundary, epoch: after.level_epoch, before: before.observation_ref, after: after.observation_ref };
        }
        if (after.levels_completed > before.levels_completed && next.kind === 'finish') {
          const { scene, position } = local;
          const proof = observeInventoryArrival(before, first, frames ?? [], scene.actor, scene.boxes[position.at]!, scene.boxes[next.position.at]!);
          if (proof) return proof;
        }
        if (before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [] };
        const position = verifyInventoryReturn(local.scene, local.position, next, before, after, first, second);
        const { retained, consumed, settled } = reconcileRoute(local, next, position, before, after,
          index === 0 ? proposal.offers : undefined);
        const reviewEvidence = !position ? 'The return did not match the predicted piece position, inventory or reserve.'
          : retained ? 'The piece crossed the passage and the object stayed in the inventory.'
            : consumed ? 'The object disappeared from the inventory during the crossing. SIC must find a route with the remaining objects.'
              : ({ walk: 'The piece reached the projected tile and the reserve decreased as expected.',
                pick: 'The matching object appeared in the inventory slot.', deposit: 'The object was placed on the floor and its inventory slot emptied.',
                unlock: 'The piece crossed the passage and the fitting object left the inventory.',
                charge: `The reserve increased from ${local.position.energy} to ${position.energy}.`,
                finish: 'The piece reached the projected destination.' }[next.kind]);
        return { events: settled.map(outcome => ({ kind: 'sic_preparation_return', ...outcome })), reviewEvidence };
      }
      const local = (index > 0 && state?.epoch === before.level_epoch ? state : null) ?? proposal.local, scene = local.scene;
      const step = proposal.walk?.[index], here = step?.here ?? proposal.here;
      const actor = index > 0 ? before.entities.find(entity => entity.signature === scene.signature)?.bbox ?? proposal.actor : proposal.actor;
      const choice = step ? { ...proposal.choice, expected: step.destination.at } : proposal.choice;
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) {
        const { receipt, emptySlot, meter } = local;
        if (after.levels_completed > before.levels_completed && choice.need === 'goal' && receipt && emptySlot && meter
          && display_matches(receipt, first) && same(choice.expected, scene.goal)) {
          const pitch = choice.target.box[2] - choice.target.box[0] + 1;
          boundary = { epoch: after.level_epoch, actor: scene.signature, slot: emptySlot, receipt, pitch, travel: scene.travel,
            scoredPattern: choice.target.original.flat(), controls: local.controls, meter, before: before.observation_ref, after: after.observation_ref,
            ...(local.recharge ? { recharge: local.recharge } : {}), ...(local.transfer ? { interaction: local.transfer } : {}) };
        } else if (after.levels_completed > before.levels_completed && choice.need === 'goal' && local.recalled
          && local.passageObserved && same(choice.expected, scene.goal)) {
          boundary = { ...local.recalled, epoch: after.level_epoch, controls: local.controls, before: before.observation_ref, after: after.observation_ref };
        }
        const from = scene.grid.find(cell => same(cell.at, here));
        if (after.levels_completed > before.levels_completed && from && choice.need === 'goal' && same(choice.expected, scene.goal)) {
          const proof = observeInventoryArrival(before, first, frames ?? [], scene.signature, from.box, choice.target.box);
          if (proof) return proof;
        }
        return { events: [] };
      }
      const actors = after.entities.filter(entity => entity.signature === scene.signature);
      const moved = actors.length === 1 ? actors[0]!.bbox : undefined;
      const current = moved && cellAt(scene, moved);
      const meter = moved ? capturedMeter(first, second, local.meter, actor, moved) : local.meter;
      const next: State = { ...local, meter, count: local.count + 1,
        evidence: [...local.evidence.slice(-5), after.observation_ref], stopped: !current };
      if (!current) { state = next; return { events: [] }; }
      const delta: NativePoint = [current.at[0] - here[0], current.at[1] - here[1]];
      if (delta.some(Boolean)) next.controls = { ...local.controls, [action.action_ref]: delta };
      next.tested = [...local.tested, key(here) + ':' + action.action_ref];
      if (!delta.some(Boolean) && choice.expected) next.tested.push(key(here) + '>' + key(choice.expected));
      const arrived = same(current.at, choice.target.at);
      if (choice.interaction && arrived && moved) {
        const receipt = measuredPickup(before, after, first, second, actor, moved, local, current, action, choice);
        if (receipt) {
          next.receipt = receipt; next.transfer = action.action_ref;
          const bounds = receipt.display_bbox as NativeBox;
          if (!next.emptySlot || !same(next.emptySlot.bounds, bounds)) {
            next.emptySlot = { bounds, pixels: patch(first, bounds), evidence: before.observation_ref };
          }
          if (choice.need === 'reuse') next.anotherTransferObserved = true;
        } else next.stopped = true;
      } else if (arrived && choice.need === 'passage') {
        next.passageObserved = !local.recalled || same(patch(second, local.recalled.slot.bounds), local.recalled.slot.pixels);
        next.stopped = !next.passageObserved;
      } else if (arrived && choice.need === 'reserve') {
        next.visited = [...local.visited, key(current.at)];
        next.reserveRestored = !!meter && !!local.meter && meter.length > local.meter.length;
        if (next.reserveRestored) next.recharge = meter!.length - local.meter!.length + 1;
      } else if (arrived && choice.need === 'goal') {
        next.stopped = true;
      }
      const expectedEntry = choice.need === 'passage' && same(choice.expected, scene.link.gate);
      const present = slotReading(next, after, second);
      const used = reconcileUses(local.active ?? [], proposal.offers ?? [], {
        before: before.observation_ref, after: after.observation_ref,
        action: expectedEntry ? through(scene) : choice.interaction ? action.action_ref + '/' + key(here) : action.action_ref,
        present: () => present, effect: expectedEntry ? arrived && next.passageObserved : null,
      });
      next.active = used.next;
      if (present !== false || local.evidence.at(-1) !== before.observation_ref) delete next.vacancy;
      if (expectedEntry && present === false) {
        if (used.settled.some(x => x.read.status === 'used') && slotReading(local, before, first) === true)
          next.vacancy = createdAccess(before.observation_ref, after.observation_ref, action.action_ref, [], [slotRole]);
        next.receipt = null;
      }
      state = next;
      const reviewEvidence = next.transfer && next.receipt && next.receipt !== local.receipt ? 'The object’s measured shape appeared in the inventory slot.'
        : next.reserveRestored && !local.reserveRestored ? `The movement reserve increased from ${local.meter!.length} to ${meter!.length}.`
          : arrived && choice.need === 'passage' && next.passageObserved ? 'The piece entered the matching passage.'
            : same(choice.expected, current.at) ? 'The piece reached the predicted tile.' : undefined;
      return { events: used.settled.map(outcome => ({ kind: 'sic_preparation_return', ...outcome })), ...(reviewEvidence ? { reviewEvidence } : {}) };
    },
    state: () => ({ state, ...(boundary ? { boundary } : {}), ...(inventoryRoute ? { inventoryRoute } : {}) }),
    restore(value: NativeRecord) {
      state = structuredClone(value.state as State | null);
      boundary = structuredClone((value.boundary as Boundary | undefined) ?? null);
      inventoryRoute = structuredClone((value.inventoryRoute as RouteState | undefined) ?? null);
    },
  };
}
