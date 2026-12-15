import { populationClarityChoice, populationUnconfirmedColors, populationPlacementReturnFocus, measurePopulationPlacementReturn, readPopulationPlacementReturn, type PopulationPlacementIntent } from './population-placement-clarity.ts';
import { maximumInjectiveMatching } from '../logos-engine/v5-reference-population-calculus.ts';
import { dueRepairs, resumeRepairs, observeRepairs, type PendingRepairs, type RepairEvidence } from './inner-voice-obligations.ts';
import { observedCommandKey } from './observed-command-frontier.ts';
import { comparePreservation, intermediateAccess, type Intermediate } from './inner-voice-intermediate.ts';
import { populationForecasts, populationProgress, type ResponseForecast } from './population-progress.ts';
import { placementCorrection } from './correction-readers.ts';
import { forecastCorrection, reviewCorrection, type Correction } from './inner-voice-correction.ts';
import { composeVacancyMoves } from './vacancy-composition.ts';
import { ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import type { NativeBox, NativeCommand, NativeFamily, NativePoint, NativeProgramHandle, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { measureReferencePopulation, referencePopulationCellKey, referencePopulationLocalRelations, referencePopulationNeighborhood,
  referencePopulationPaths, referencePopulationPoint,
  type ReferencePopulationCell } from '../logos-engine/v6-reference-population-observation.ts';
import { sicNeedId } from './need-identity.ts';
import { firstSceneChange, observedCompletionFrame, observedTrackedRegions, observedSettledRegions } from './completion-evidence.ts';
import { maximumCommittedActions } from './plan-step.ts';
import { chooseLanding, landingModule } from './highlighted-route-card.ts';
import { observedMechanicsGroup } from './strategy-agenda.ts';
import { readPopulationZones, populationZoneTargets, type PopulationZone } from './population-zones.ts';
import { colorName } from './contact-discoveries.ts';

export const populationPlacementId = 'sic_population_placement';
export const verifyReferencePlacementId = 'sic_verify_reference_placement';
export const learnReferencePlacementId = 'sic_learn_reference_placement';
export const populationPlacementStrategies = {
  select_unplaced_piece: 'Select a piece outside the reference positions',
  test_selected_displacement: 'Measure a direction for the selected piece',
  move_to_assigned_slot: 'Move toward a distinct position required by the reference',
} as const;

type Cell = ReferencePopulationCell;
type Scene = { q: number; offset: Cell; floor: Cell[]; zone_box: NativeBox; reference_box: NativeBox; reference_digest: string;
  target: [number, number, number][]; background: number; empty: number; border: number; population: number;
  bodies: { cell: Cell; appearance: number }[]; observed_marker_overlays?: number[][];
  observed_marker_patterns?: number[][][]; comparisonCells?: Cell[] };
type Controls = Record<string, { delta: Cell }>;
type Neighborhood = Partial<Record<number, { appearance: number | null; ref: string }>>;
type Support = { cells: Cell[]; evidence: string[]; unknownMasks?: number[] };
type Assignment = { slot: Cell; previous: Cell; retained: boolean };
type State = { epoch: number; scene: Scene; selection: Cell | null; active: boolean; controls: Controls;
  tried: string[]; evidence: string[]; frame: string; stopped: boolean; probes?: number; changedNeighbors?: Cell[];
  assignment?: Assignment | null; ordered?: Choice[]; neighborhood?: Neighborhood; neighborEffectRef?: string;
  support?: Support | null; rejectedSupport?: string[]; awaitingMotor?: boolean };
type PlacementWitness = { epoch: number; score: number; pitch: number; controls: Controls; evidence: string[];
  neighborhood?: Neighborhood; neighborEffectRef?: string };
type Choice = { command: NativeCommand; cell: Cell; expected: Cell | null; slot: Cell | null; retainsSlot?: boolean; ordered?: boolean;
  placementOrder?: 'keep_access' | 'move_vacancy';
  inquiry?: { stationary: Cell; mask: number } };
type Proposal = NativeProposal & { responses?: (ResponseForecast | null)[]; intermediate?: Intermediate; correction?: Correction; local: State; choice: Choice; route?: Choice[]; strategy: keyof typeof populationPlacementStrategies; needId: string };
const key = referencePopulationCellKey;
const supportKey = (cells: readonly Cell[]) => cells.length === 1 ? key(cells[0]!)
  : JSON.stringify([...cells].sort(([row, col], [otherRow, otherCol]) => row - otherRow || col - otherCol));
const supportAttempt = (scene: Scene, cells: readonly Cell[]) => scene.comparisonCells
  ? JSON.stringify([scene.target, supportKey(cells)]) : supportKey(cells);
const cardinal = ['ACTION1', 'ACTION2', 'ACTION3', 'ACTION4'];
const neighbors: readonly Cell[] = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const distance = ([y, x]: Cell, [r, c]: Cell) => Math.abs(y - r) + Math.abs(x - c);
const cellBox = (scene: Scene, [row, col]: Cell): NativeBox => {
  const x = scene.offset[1] + col * scene.q, y = scene.offset[0] + row * scene.q;
  return [x, y, x + scene.q - 2, y + scene.q - 2];
};
const referenceSquare = ([row, col]: Cell) => `row ${row + 1}, column ${col + 1}`;

function explainReferenceStep(scene: Scene, choice: Choice, support: Support | null | undefined, order: readonly Choice[] | undefined) {
  const { slot } = choice;
  const isSupport = slot && support?.cells.some(cell => key(cell) === key(slot));
  const slotName = slot ? referenceSquare(slot) : undefined;
  const reference = new Set(scene.target.map(([row, col]) => key([row, col])));
  const constrained = slot && reference.has(key(slot)) && (() => {
    const floor = new Set(scene.floor.map(key));
    const entrances = neighbors.map(([dy, dx]) => key([slot[0] + dy, slot[1] + dx])).filter(cell => floor.has(cell));
    return entrances.length > 0 && entrances.every(cell => reference.has(cell));
  })();
  const index = order?.indexOf(choice) ?? -1;
  const nextArrival = index >= 0 && slot && (!choice.expected || key(choice.expected) !== key(slot)) ? order!.slice(index + 1)
    .findIndex(step => step.expected && key(step.expected) === key(slot)) : -1;
  const distance = nextArrival >= 0 ? ` The route has ${nextArrival + 1} ${nextArrival === 0 ? 'move' : 'moves'} left to that position.` : '';
  const access = constrained ? ' Every entrance to that square goes through another reference position, so the plan uses the open route first.' : '';
  const orderReason = choice.placementOrder === 'move_vacancy'
    ? ' This leg uses empty cells to make room for the next placements.'
    : choice.placementOrder === 'keep_access'
      ? access || ' The route to this position leaves the remaining pieces a way to reach their destinations.'
      : access;
  if (choice.command.action_ref === 'ACTION6') return {
    why: choice.inquiry ? 'Select the piece that must move to test a new arrangement around its stationary neighbor.'
      : choice.ordered && slot && slotName ? `The piece at ${referenceSquare(choice.cell)} is next to move to ${slotName}.${orderReason}${distance}`
        : 'This piece is outside the required positions and is closest to one of the empty destinations.',
    expected: `Look for a selection mark on the piece at ${referenceSquare(choice.cell)} while the pieces stay in their current cells.`,
    ...(choice.ordered && slot && !choice.inquiry ? {
      boardFocus: [{ label: 'Piece to select', box: cellBox(scene, choice.cell) },
        { label: 'Next placement', box: cellBox(scene, slot) }],
      retainDecisionBoard: true,
    } : {}),
  };
  if (!choice.expected) return {
    why: 'SIC needs to confirm which piece responds to this direction under the current selection.',
    expected: 'Check which piece responds, where it goes and which neighbors change color.',
  };
  const { expected } = choice;
  const reachesSlot = slot && key(expected) === key(slot);
  const point = referencePopulationPoint(scene, expected);
  if (choice.inquiry) return {
    why: reachesSlot ? 'The expected arrival creates an arrangement whose effect on the stationary piece is still unknown.'
      : 'This move approaches the position that will create a new arrangement around the stationary piece.',
    expected: reachesSlot ? 'Compare the stationary piece before and after the move to check whether its color changes.'
      : `Check that the moving piece reaches board pixel (${point.x}, ${point.y}) on the way to the test position.`,
  };
  const why = isSupport && slotName ? `Placing a piece at ${slotName} changes the neighbors of the reference pieces so their colors can match.${distance}`
    : reachesSlot ? `The reference needs a piece at ${slotName}. This measured step should fill that open square.`
      : choice.ordered && slotName ? `This move follows the selected placement order toward ${slotName}.${access}${distance}`
        : slotName ? `This step moves the piece to ${referenceSquare(expected)} on its route to ${slotName}.${distance} ${choice.retainsSlot
          ? 'The earlier assignment still leaves a distinct reachable destination for every other piece.'
          : 'That assignment leaves a distinct reachable destination for every other piece.'}`
          : `The measured direction should move the piece from ${referenceSquare(choice.cell)} to ${referenceSquare(expected)}.`;
  return { why, expected: `Check for the piece at ${referenceSquare(expected)} and compare the colors of its neighbors.` };
}

function observeReferenceMatch(scene: Scene, first: NativeRows, frames: readonly NativeRows[]) {
  const bounds = encloseReturnRegions(scene.zone_box, [scene.reference_box]);
  const matches = (rows: NativeRows) => {
    const measured = measureReferencePopulation(rows, scene) as Scene | null;
    if (!measured) return false;
    const appearances = new Map(measured.bodies.map(body => [key(body.cell), body.appearance]));
    return scene.target.every(([row, col, appearance]) => appearances.get(key([row, col])) === appearance);
  };
  return matches(first) ? undefined : observedCompletionFrame(frames, bounds, matches);
}

function compareMovement(scene: Scene, selected: Cell, rows: NativeRows) {
  const next = measureReferencePopulation(rows, scene) as Scene | null;
  if (!next) return null;
  const occupied = new Set(scene.bodies.map(body => key(body.cell))), current = new Set(next.bodies.map(body => key(body.cell)));
  const gone = [...occupied].filter(cell => !current.has(cell)), added = next.bodies.filter(body => !occupied.has(key(body.cell)));
  if (!gone.length && !added.length) return { next, destination: null };
  if (gone.length !== 1 || gone[0] !== key(selected) || added.length !== 1 || distance(selected, added[0]!.cell) !== 1) return null;
  return { next, destination: added[0]!.cell };
}

function changedNeighbors(previous: Scene, current: Scene, from: Cell, to: Cell): Cell[] {
  return previous.bodies.flatMap(body => {
    if (distance(body.cell, from) !== 1 && distance(body.cell, to) !== 1) return [];
    const after = current.bodies.find(candidate => key(candidate.cell) === key(body.cell));
    return after && after.appearance !== body.appearance ? [body.cell] : [];
  });
}

function rememberNeighborhood(scene: Scene, previous: Neighborhood | undefined, ref: string): Neighborhood {
  const result = { ...previous };
  for (const { local_direction_mask: mask, appearance } of referencePopulationLocalRelations(scene)) {
    const known = result[mask];
    if (!known) result[mask] = { appearance, ref };
    else if (known.appearance !== null && known.appearance !== appearance) result[mask] = { appearance: null, ref };
  }
  return result;
}

function selectionScene(scene: Scene, cell: Cell, first: NativeRows, second: NativeRows) {
  const [l, t, r, b] = cellBox(scene, cell), changed: number[][] = [];
  for (let y = t; y <= b; y++) for (let x = l; x <= r; x++) {
    const value = second[y]?.[x];
    if (value !== undefined && value !== first[y]?.[x]) changed.push([y - t, x - l, value]);
  }
  if (!changed.length || changed.length * 2 >= (r - l + 1) * (b - t + 1)
    || changed.some(pixel => pixel[2] !== changed[0]![2])) return null;
  const single = changed.length === 1, pattern = single ? changed[0]! : changed;
  const field = single ? 'observed_marker_overlays' : 'observed_marker_patterns';
  const known = scene[field] ?? [];
  const retained = known.some(item => JSON.stringify(item) === JSON.stringify(pattern))
    ? scene : { ...scene, [field]: [...known, pattern] };
  const next = measureReferencePopulation(second, retained) as Scene | null;
  return next && next.bodies.every((body, index) => key(body.cell) === key(scene.bodies[index]!.cell)) ? next : null;
}

function selectedPopulationCell(scene: Scene, rows: NativeRows): Cell | null {
  const selected = scene.bodies.filter(body => {
    const [l, t, r, b] = cellBox(scene, body.cell), differences: number[][] = [];
    for (let y = t; y <= b; y++) for (let x = l; x <= r; x++) {
      if (rows[y]?.[x] !== body.appearance) differences.push([y - t, x - l, rows[y]![x]!]);
    }
    return differences.length === 1
      ? (scene.observed_marker_overlays ?? []).some(pattern => pattern.every((value, i) => value === differences[0]![i]))
      : differences.length > 1 && (scene.observed_marker_patterns ?? []).some(pattern =>
        pattern.length === differences.length && pattern.every((pixel, i) => pixel.every((value, j) => value === differences[i]![j])));
  });
  return selected.length === 1 ? selected[0]!.cell : null;
}

/** Recover a population obscured by a selection mark using only the two sides of a public click. */
export function measureTransferredPopulationSelection(first: NativeRows, second: NativeRows, point: NativePoint) {
  if (first.length !== second.length || first.some((row, y) => row.length !== second[y]?.length)) return null;
  const changes: { x: number; y: number; before: number; after: number }[] = [];
  for (const [y, row] of first.entries()) for (const [x, before] of row.entries()) {
    const after = second[y]![x]!;
    if (before !== after) changes.push({ x, y, before, after });
  }
  if (!changes.length || changes.length % 2) return null;
  const inside = (x: number, y: number, [l, t, r, b]: NativeBox) => l <= x && x <= r && t <= y && y <= b;
  for (const ink of [changes[0]!.before, changes[0]!.after]) {
    const gone = changes.filter(pixel => pixel.before === ink);
    const added = changes.filter(pixel => pixel.after === ink);
    if (gone.length * 2 !== changes.length || gone.length !== added.length) continue;
    const dx = added[0]!.x - gone[0]!.x, dy = added[0]!.y - gone[0]!.y;
    if (!gone.every((p, i) => p.x + dx === added[i]!.x && p.y + dy === added[i]!.y)) continue;
    const plain = first.map(row => [...row]);
    for (const p of gone) plain[p.y]![p.x] = p.after;
    const layout = measureReferencePopulation(plain, null, { allowSurplus: true }) as Scene | null;
    if (!layout) continue;
    const source = layout.bodies.find(body => inside(gone[0]!.x, gone[0]!.y, cellBox(layout, body.cell)));
    const target = layout.bodies.find(body => inside(point[0], point[1], cellBox(layout, body.cell)));
    if (!source || !target || source === target) continue;
    const origin = cellBox(layout, source.cell), destination = cellBox(layout, target.cell);
    if (destination[0] - origin[0] !== dx || destination[1] - origin[1] !== dy
      || !gone.every(p => inside(p.x, p.y, origin))) continue;
    const scene = selectionScene(layout, target.cell, plain, second);
    if (scene) return { scene, selection: target.cell };
  }
  return null;
}

/** A committed prefix can end before the next selection. Consult the full
 * retained order, and only name the next piece when its leg really leads
 * into the vacancy made by this one-step placement. No return is assumed. */
export function nextPopulationPlacementPiece(step: Choice, ordered: readonly Choice[] | undefined,
  occupied: ReadonlySet<string>): Cell | undefined {
  if (!ordered || !step.ordered || !step.slot || !occupied.has(key(step.cell))) return;
  const index = ordered.indexOf(step), selecting = step.command.action_ref === 'ACTION6';
  if (index < 0 || selecting && (step.expected || step.placementOrder !== 'move_vacancy')) return;
  const moveIndex = index + Number(selecting), move = ordered[moveIndex], next = ordered[moveIndex + 1];
  if (!move?.ordered || !move.expected || !move.slot || !cardinal.includes(move.command.action_ref)
    || key(move.cell) !== key(step.cell) || key(move.slot) !== key(step.slot) || key(move.expected) !== key(step.slot)
    || distance(move.cell, move.expected) !== 1 || occupied.has(key(move.expected))) return;
  if (!next?.ordered || next.command.action_ref !== 'ACTION6' || next.expected || next.placementOrder !== 'move_vacancy'
    || !next.slot || key(next.slot) !== key(step.cell) || key(next.cell) === key(step.cell) || !occupied.has(key(next.cell))) return;
  const blocked = new Set(occupied);
  blocked.delete(key(step.cell));
  blocked.add(key(move.expected));
  blocked.delete(key(next.cell));
  let cursor = next.cell;
  for (const part of ordered.slice(moveIndex + 2)) {
    if (part.command.action_ref === 'ACTION6') break;
    if (!part.ordered || !part.slot || !part.expected || !cardinal.includes(part.command.action_ref)
      || key(part.cell) !== key(cursor) || key(part.slot) !== key(step.cell)
      || distance(cursor, part.expected) !== 1 || blocked.has(key(part.expected))) return;
    cursor = part.expected;
  }
  return key(cursor) === key(step.cell) ? next.cell : undefined;
}

function vacancyOrder(scene: Scene, controls: Controls, targets: Cell[], deadline: number, preserve?: ReadonlySet<string>) {
  const available = (cell: Cell) => !preserve?.has(key(cell));
  const composed = composeVacancyMoves(preserve ? scene.floor.filter(available) : scene.floor,
    scene.bodies.map(body => body.cell).filter(available), targets.filter(available), controls, deadline);
  if (!composed?.length) return null;
  const plan: Choice[] = [];
  for (let i = 0; i < composed.length;) {
    const start = i++;
    while (i < composed.length && !composed[i]!.select) i++;
    const from = composed[start]!.from, slot = composed[i - 1]!.to;
    plan.push({ cell: from, slot, expected: null, ordered: true, placementOrder: 'move_vacancy',
      command: { action_ref: 'ACTION6', data: referencePopulationPoint(scene, from) } });
    for (const {input, from, to} of composed.slice(start, i))
      plan.push({ cell: from, slot, expected: to, ordered: true, command: { action_ref: input, data: {} } });
  }
  return plan;
}

function orderReferencePlacements(scene: Scene, controls: Controls, deadline: number, positions?: Cell[], useVacancy=false): Choice[] | null {
  const targets = positions ?? scene.target.map(([row, col]): Cell => [row, col]);
  if (useVacancy && positions) {
    const plan = vacancyOrder(scene, controls, targets, deadline);
    if (plan) return plan;
  }
  const targetKeys = new Set(targets.map(key)), floor = new Set(scene.floor.map(key));
  const openEdges = ([row, col]: Cell) => neighbors
    .map(([dy, dx]): Cell => [row + dy, col + dx]).filter(cell => floor.has(key(cell)));
  // A destination surrounded by other destinations can be isolated by an otherwise valid matching.
  if (!positions && !targets.some(slot => openEdges(slot).length && openEdges(slot).every(cell => targetKeys.has(key(cell))))) return null;
  const entrances = new Map(targets.map(slot => [key(slot), openEdges(slot).filter(cell => !targetKeys.has(key(cell))).length]));
  const failed = new Set<string>();
  let examined = 0;
  const search = (bodies: Cell[]): Choice[] | null => {
    if (++examined > 256 || performance.now() >= deadline) return null;
    const occupied = new Set(bodies.map(key));
    const identity = [...occupied].sort().join('|');
    if (failed.has(identity)) return null;
    const slots = targets.filter(slot => !occupied.has(key(slot)));
    if (!slots.length) return [];
    const pieces = bodies.filter(cell => !targetKeys.has(key(cell)));
    const paths = pieces.map(cell => referencePopulationPaths(cell, floor, occupied, controls));
    const domains = paths.map(path => slots.filter(slot => path.has(key(slot))));
    if (maximumInjectiveMatching(domains)[1].length) {
      failed.add(identity);
      return null;
    }
    const candidates = pieces.flatMap((from, index) => domains[index]!.map(slot => ({
      from, slot, route: paths[index]!.get(key(slot))!,
    })));
    candidates.sort((a, b) => entrances.get(key(a.slot))! - entrances.get(key(b.slot))!
      || a.route[0].length - b.route[0].length);
    for (const { from, slot, route: [commands, path] } of candidates) {
      const remainder = search(bodies.map(cell => key(cell) === key(from) ? slot : cell));
      if (!remainder) continue;
      const select: Choice = { command: { action_ref: 'ACTION6', data: referencePopulationPoint(scene, from) },
        cell: from, slot, expected: null, ordered: true, placementOrder: 'keep_access' };
      return [select, ...commands.map((command, index): Choice => ({
        command: { action_ref: command.action_ref, data: {} }, cell: path[index]!, expected: path[index + 1]!, slot, ordered: true,
      })), ...remainder];
    }
    failed.add(identity);
    return null;
  };
  return search(scene.bodies.map(body => body.cell));
}

export function assessPopulationSupport(scene: Pick<Scene, 'target'>, cells: readonly Cell[], neighborhood: Neighborhood, observedEffect?: string) {
  const occupied = new Set([...cells.map(key), ...scene.target.map(([y, x]) => key([y, x]))]);
  const refs = new Set<string>(), unknown = new Map<number, number>();
  for (const [y, x, appearance] of scene.target) {
    const { local_direction_mask: mask } = referencePopulationNeighborhood([y, x], occupied);
    const observed = neighborhood[mask];
    if (observed) {
      if (observed.appearance !== appearance) return null;
      refs.add(observed.ref);
    } else {
      if (!observedEffect || (unknown.has(mask) && unknown.get(mask) !== appearance)) return null;
      unknown.set(mask, appearance);
    }
  }
  if (observedEffect && unknown.size) refs.add(observedEffect);
  return { evidence: [...refs], unknownMasks: [...unknown.keys()] };
}

/** Keep the original support plan intact. Its initial unknowns can have been
 * measured since planning. Only a response used by the current support check
 * can explain a previously unresolved color. The stored law has no old site. */
function placementColorFacts(scene: Pick<Scene, 'target'>, support: Support | null | undefined,
  assessment: Pick<Support, 'unknownMasks' | 'evidence'> | null | undefined, neighborhood: Neighborhood | undefined) {
  const original = support?.unknownMasks ?? [], cells = support?.cells ?? [];
  const pending = new Set(assessment?.unknownMasks ?? original);
  const witnessedColors: NonNullable<PopulationPlacementIntent['witnessedColors']>[number][] = [];
  for (const target of populationUnconfirmedColors(scene.target, cells, original)) {
    const { local_direction_mask: mask } = referencePopulationNeighborhood(target.cell, new Set(target.neighbors.map(key)));
    if (pending.has(mask)) continue;
    const observed = neighborhood?.[mask];
    if (observed && observed.appearance === target.appearance && observed.ref && assessment?.evidence.includes(observed.ref)) {
      witnessedColors.push({ ...target, mask, evidenceRef: observed.ref });
    } else pending.add(mask);
  }
  const unknownMasks = [...pending];
  return { unknownMasks, unconfirmedColors: populationUnconfirmedColors(scene.target, cells, unknownMasks),
    ...(witnessedColors.length ? { witnessedColors } : {}) };
}

// Build an arrangement that changes one stationary subject's neighborhood.
// The route is measured. The stationary subject's response is the unknown.
function planNeighborExperiment(local:State, controls:Controls, deadline:number):Choice[]|null {
  const {scene}=local, occupied=new Set(scene.bodies.map(b=>key(b.cell)));
  let best:Choice[]|null=null;
  for(const {cell:from} of scene.bodies){
    if(performance.now()>=deadline)break;
    const paths=referencePopulationPaths(from,scene.floor,occupied,controls);
    for(const {cell:stationary} of scene.bodies){
      if(key(stationary)===key(from))continue;
      const present=referencePopulationNeighborhood(stationary,occupied).local_direction_mask;
      for(const [dy,dx] of neighbors){
        const slot:Cell=[stationary[0]+dy,stationary[1]+dx], path=paths.get(key(slot));
        if(!path?.[0].length)continue;
        const end=new Set(occupied);end.delete(key(from));end.add(key(slot));
        const mask=referencePopulationNeighborhood(stationary,end).local_direction_mask;
        if(mask===present || local.neighborhood?.[mask])continue;
        const inquiry={stationary,mask}, select=!local.selection||key(local.selection)!==key(from);
        if(best && path[0].length+Number(select)>=best.length)continue;
        const steps:Choice[]=select?[{cell:from,expected:null,slot,ordered:true,inquiry,
          command:{action_ref:'ACTION6',data:referencePopulationPoint(scene,from)}}]:[];
        for(const [i,action] of path[0].entries())steps.push({cell:path[1][i]!,expected:path[1][i+1]!,slot,ordered:true,inquiry,
          command:{action_ref:action.action_ref,data:{}}});
        best=steps;
      }
    }
  }
  return best;
}

function planSupport(local: State, controls: Controls, deadline: number, useVacancy=false): { support: Support; ordered: Choice[] } | null {
  const { scene, neighborhood } = local;
  if (!neighborhood) return null;
  const target = scene.target.map(([row, col]): Cell => [row, col]), surplus = scene.population - target.length;
  const targetKeys = new Set(target.map(key)), floor = new Set(scene.floor.map(key));
  const compared = new Set(scene.comparisonCells?.map(key));
  const candidates = new Map<string, Cell>();
  for (const [row, col] of target) for (const [dy, dx] of neighbors) {
    const cell: Cell = [row + dy, col + dx], id = key(cell);
    if (floor.has(id) && !targetKeys.has(id) && !compared.has(id)) candidates.set(id, cell);
  }
  if (local.neighborEffectRef) for (const { cell } of scene.bodies) {
    if (!targetKeys.has(key(cell)) && !compared.has(key(cell))) candidates.set(key(cell), cell);
  }
  const positions = [...candidates.values()], rejected = new Set(local.rejectedSupport);
  const options: { support: Support & { unknownMasks: number[] }; cost: number }[] = [];
  const enumerationDeadline = performance.now() + (deadline - performance.now()) / 2;
  const evaluate = (cells: Cell[]) => {
    if (rejected.has(supportAttempt(scene, cells))) return;
    const assessment = assessPopulationSupport(scene, cells, neighborhood, local.neighborEffectRef);
    if (!assessment) return;
    const cost = cells.reduce((sum, cell) => sum + Math.min(...scene.bodies.map(body => distance(cell, body.cell))), 0);
    options.push({ support: { cells, ...assessment }, cost });
  };
  function choose(start: number, cells: Cell[]) {
    const missing = surplus - cells.length;
    if (!missing) return evaluate(cells);
    for (let i = start; i <= positions.length - missing && performance.now() < enumerationDeadline; i++) {
      choose(i + 1, [...cells, positions[i]!]);
    }
  }
  choose(0, []);
  options.sort((a,b) => a.support.unknownMasks.length - b.support.unknownMasks.length || a.cost - b.cost);
  let best: { support: Support & { unknownMasks: number[] }; ordered: Choice[] } | null = null;
  for (const { support } of options) {
    if (performance.now() >= deadline || (best && support.unknownMasks.length > best.support.unknownMasks.length)) break;
    const plan = orderReferencePlacements(scene, controls, deadline, [...target, ...support.cells], useVacancy);
    if (!plan?.length) continue;
    const ordered = local.selection && key(local.selection) === key(plan[0]!.cell) ? plan.slice(1) : plan;
    if (ordered.length && (!best || ordered.length < best.ordered.length)) best = { support, ordered };
  }
  return best;
}

function planInMeasuredZone(local: State, controls: Controls, zones: PopulationZone[], deadline: number, useVacancy=false) {
  let best: { scene: Scene; support: Support; ordered: Choice[] } | null = null;
  for (const { positions, zone } of populationZoneTargets(local.scene.target, zones)) {
    if (performance.now() >= deadline) break;
    const scene = { ...local.scene, target: positions, zone_box: zone.box, comparisonCells: zone.cells };
    const plan = planSupport({ ...local, scene }, controls, deadline, useVacancy);
    if (plan && (!best || plan.ordered.length < best.ordered.length)) best = { ...plan, scene };
  }
  return best;
}

export function createSicVerifyReferencePlacement(family = verifyReferencePlacementId, transferObservedPlacement = false): NativeFamily<Proposal> {
  const learns = family === learnReferencePlacementId;
  let state: State | null = null;
  let repairs: PendingRepairs | null = null;
  let witness: PlacementWitness | null = null;
  let decide: NativeProgramHandle | undefined;
  return {
    id: family,
    async attachPrograms(registry) {
      decide = await registry.registerProgram(chooseLanding, {}, await landingModule());
    },
    observePublicOutcome(before, after, command, first, second) {
      if (!learns || before.level_epoch !== after.level_epoch || before.state !== after.state
        || before.levels_completed !== after.levels_completed || before.frame_hash === after.frame_hash) return;
      const prior = state?.epoch === before.level_epoch && state.frame === before.frame_hash ? state : null;
      if (command.action_ref === 'ACTION6') {
        const result = measureTransferredPopulationSelection(first, second, [command.data.x!, command.data.y!]);
        if (!result) return;
        const carry = prior?.scene.reference_digest === result.scene.reference_digest ? prior : null;
        const unresolved = result.scene.population !== result.scene.target.length && !carry?.support;
        if (unresolved && !transferObservedPlacement) return;
        state = { ...result, epoch: after.level_epoch, active: false, tried: [], controls: carry?.controls ?? {},
          ...(unresolved ? { awaitingMotor: true } : {}),
          frame: after.frame_hash, stopped: false, evidence: [before.observation_ref, after.observation_ref],
          neighborhood: rememberNeighborhood(result.scene, carry?.neighborhood, after.observation_ref),
          ...(carry?.neighborEffectRef ? { neighborEffectRef: carry.neighborEffectRef } : {}) };
      } else if (prior?.selection && (prior.scene.population === prior.scene.target.length || prior.support || transferObservedPlacement)
        && cardinal.includes(command.action_ref)) {
        const step = compareMovement(prior.scene, prior.selection, second);
        if (!step?.destination) return;
        const from = prior.selection, to = step.destination, delta: Cell = [to[0] - from[0], to[1] - from[1]];
        const neighbors = changedNeighbors(prior.scene, step.next, from, to);
        state = { ...prior, scene: step.next, selection: to, active: true, awaitingMotor: false, frame: after.frame_hash,
          controls: { ...prior.controls, [command.action_ref]: { delta } }, ordered: [], assignment: null, support: null,
          evidence: [...prior.evidence.slice(-3), after.observation_ref], changedNeighbors: neighbors,
          neighborhood: rememberNeighborhood(step.next, prior.neighborhood, after.observation_ref),
          ...(neighbors.length ? { neighborEffectRef: after.observation_ref } : {}) };
      }
    },
    async proposeInGroup(group, observation, rows, inputs, remaining, execution): Promise<Proposal | null> {
      if (group !== observedMechanicsGroup) return this.propose(observation, rows, inputs, remaining, execution);
      const epoch = observation.level_epoch;
      const continuing = state?.epoch === epoch && state.frame === observation.frame_hash
        && (state.ordered?.length || (learns && state.selection && !state.stopped));
      const transferred = witness?.epoch === epoch && witness.score === observation.levels_completed;
      if (!continuing && !transferred && !(learns && execution?.readPriorClickScene)) return null;
      const proposal = await this.propose(observation, rows, inputs, remaining, execution);
      // Selection is the first use of a transferred control role. Requiring an
      // already selected body lets the uncalibrated verifier take this click,
      // so the retained controls never reach the new level's first movement.
      const retainedControls = transferred && proposal && Object.keys(proposal.local.controls).length > 0;
      return proposal && (proposal.choice.ordered || (learns && proposal.local.evidence.length
        && (proposal.local.selection || retainedControls))) ? proposal : null;
    },
    async propose(observation, rows, _inputs, remaining, execution) {
      if (remaining < 1 || !observation.available_action_refs.includes('ACTION6')) return null;
      const available = cardinal.filter(action => observation.available_action_refs.includes(action));
      if (!available.length) return null;
      const prior = state?.epoch === observation.level_epoch && state.frame === observation.frame_hash ? state : null;
      if (prior?.stopped || prior?.awaitingMotor) return null;
      const recall = transferObservedPlacement && witness?.epoch === observation.level_epoch && witness.score === observation.levels_completed;
      const click = learns && !prior && !recall ? await execution?.readPriorClickScene?.((first, _before, command) => {
        const { x, y } = command.data;
        const previous = measureReferencePopulation(first) as Scene | null;
        if (!previous) return measureTransferredPopulationSelection(first, rows, [x!, y!]);
        const piece = previous.bodies.find(({ cell }) => {
          const [l, t, r, b] = cellBox(previous, cell);
          return x! >= l && x! <= r && y! >= t && y! <= b;
        });
        const scene = piece && selectionScene(previous, piece.cell, first, rows);
        return scene && piece ? { scene, selection: piece.cell } : measureTransferredPopulationSelection(first, rows, [x!, y!]);
      }) : null;
      if (learns && !prior && !recall && (!click || click.afterRef !== observation.observation_ref || click.levelEpoch !== observation.level_epoch)) return null;
      const previous = witness?.epoch === observation.level_epoch && witness.score === observation.levels_completed ? witness : null;
      let scene = prior?.scene ?? click?.scene.scene ?? (measureReferencePopulation(rows) as Scene | null)
        ?? (previous?.neighborhood ? measureReferencePopulation(rows, null, { allowSurplus: true }) as Scene | null : null);
      if (!scene || scene.floor.length > 256) return null;
      if ((prior?.probes ?? 0) >= Math.max(20, scene.population * available.length)) return null;
      const transferred = previous?.pitch === scene.q ? previous : null;
      let local: State = prior ?? { epoch: observation.level_epoch, scene, selection: click?.scene.selection ?? null, active: false,
        controls: transferred?.controls ?? {}, tried: [], evidence: click ? [click.beforeRef, click.afterRef] : transferred?.evidence ?? [],
        frame: observation.frame_hash, stopped: false,
        ...(transferred?.neighborhood ? { neighborhood: transferred.neighborhood } : {}),
        ...(transferred?.neighborEffectRef ? { neighborEffectRef: transferred.neighborEffectRef } : {}) };
      const retainedSupport = local.support;
      const supportCheck = retainedSupport && assessPopulationSupport(scene, retainedSupport.cells, local.neighborhood ?? {}, local.neighborEffectRef);
      if (retainedSupport && !supportCheck) {
        local = { ...local, support: null, ordered: [] };
      }
      const surplus = scene.population - scene.target.length;
      const controls = Object.fromEntries(available.flatMap(action => local.controls[action] ? [[action, local.controls[action]]] : []));
      if (!local.ordered?.length && Object.keys(controls).length === available.length) {
        const deadline = Math.min(execution?.deadlineMs ?? Infinity, performance.now() + 300);
        if (surplus > 0) {
          const zones = readPopulationZones(rows, scene);
          const support = zones.length > 1 ? planInMeasuredZone(local, controls, zones, deadline, transferObservedPlacement) : planSupport(local, controls, deadline, transferObservedPlacement);
          if (support) {
            local = { ...local, ...support };
            scene = local.scene;
          } else if(transferObservedPlacement && local.active && local.neighborhood){
            const inquiry=planNeighborExperiment(local,controls,deadline);
            if(inquiry)local={...local,ordered:inquiry};
          }
        } else if (surplus === 0) {
          const plan = orderReferencePlacements(scene, controls, deadline);
          if (plan?.length) local = { ...local, ordered: plan };
        }
      }
      const calibratingSurplus = learns && surplus > 0 && !!local.selection && Object.keys(controls).length < available.length;
      if (((surplus && !calibratingSurplus) || scene.population > 8) && !local.ordered?.length) return null;
      const targets = scene.target.map(([y, x]): Cell => [y, x]);
      if (local.support) targets.push(...local.support.cells);
      const occupied = new Set(scene.bodies.map(body => key(body.cell)));
      const unsettled = scene.bodies.map(body => body.cell).filter(cell => targets.every(target => key(target) !== key(cell)));
      const empty = targets.filter(cell => !occupied.has(key(cell)));
      if ((!empty.length || unsettled.length !== empty.length) && !calibratingSurplus && !local.ordered?.[0]?.inquiry) return null;
      const index = unsettled.findIndex(cell => local.selection && key(cell) === key(local.selection));
      let move: Choice | null = null, probe: Choice | null = null, pick: Choice | null = null;
      let route: Choice[] = [];
      let ordered = local.ordered?.[0];
      // A partial color probe can stop short of the declared slot. It
      // makes no claim about completion of the entire arrangement.
      const last = local.ordered?.at(-1);
      const claimsCompletion = last?.slot && last.expected && key(last.slot) === key(last.expected);
      const pending = dueRepairs(repairs, observation.observation_ref, scene.reference_digest);
      let problem = ordered && !ordered.inquiry && claimsCompletion
        ? placementCorrection(observation.observation_ref, scene.reference_digest, scene.bodies.map(b => b.cell),
          targets, local.ordered!, remaining, !!pending.length) : undefined;
      let correction = problem?.occupants.some(b => b.at !== null) ? forecastCorrection(problem) : undefined;
      const resumed = problem && pending.length ? resumeRepairs(repairs, problem) : undefined;
      if (problem === null || correction === null || (pending.length && !resumed)) return null;
      let preservation: ReturnType<typeof comparePreservation>;
      if (problem && ordered?.placementOrder === 'move_vacancy' && !pending.length
        && correction?.gaps.some(gap => gap.left === 2) && Object.keys(controls).length === available.length) {
        const deadline = Math.min(execution?.deadlineMs ?? Infinity, performance.now() + 100);
        const alternative = vacancyOrder(scene, controls, targets, deadline, new Set(correction.held));
        const stable = alternative && placementCorrection(observation.observation_ref, scene.reference_digest,
          scene.bodies.map(b => b.cell), targets, alternative, remaining);
        preservation = comparePreservation(problem, stable);
        if (alternative && stable && preservation?.preferAlternative) {
          local = { ...local, ordered: alternative };
          ordered = alternative[0];
          problem = stable;
          correction = forecastCorrection(stable);
          if (!correction) return null;
        }
      }
      if (ordered) {
        if (ordered.command.action_ref === 'ACTION6') {
          pick = ordered;
          // A measured selection can prepare the already known movement of
          // that same piece. Its actual mark is checked before continuing.
          if (scene.observed_marker_overlays?.length || scene.observed_marker_patterns?.length) {
            route.push(ordered);
            for (const choice of local.ordered!.slice(1)) {
              if (!choice.expected || !controls[choice.command.action_ref]) break;
              route.push(choice);
            }
          }
        }
        else if (local.active) {
          move = ordered;
          for (const choice of local.ordered!) {
            if (!choice.expected || !controls[choice.command.action_ref]) break;
            route.push(choice);
          }
        }
        else probe = ordered;
      } else if (index >= 0) {
        const paths = unsettled.map(cell => referencePopulationPaths(cell, scene.floor, occupied, controls));
        const domains = paths.map(path => empty.filter(slot => path.has(key(slot))).sort((a, b) =>
          path.get(key(a))![0].length - path.get(key(b))![0].length));
        const [matching, missing] = maximumInjectiveMatching(domains);
        const assignment = matching.find(([body]) => body === index);
        const cell = unsettled[index]!;
        if ((local.active || transferred) && !missing.length && assignment) {
          let slot: Cell = [assignment[1][0]!, assignment[1][1]!];
          let [word, path] = paths[index]!.get(key(slot))!;
          let retainsSlot = false;
          const previous = local.assignment;
          if (previous && (previous.retained || key(path[1]!) === key(previous.previous))) {
            const previousKey = key(previous.slot), retained = paths[index]!.get(previousKey);
            if (retained && empty.some(target => key(target) === previousKey)) {
              const [, unfilled] = maximumInjectiveMatching(domains.map((domain, i) =>
                i === index ? [previous.slot] : domain.filter(target => key(target) !== previousKey)));
              if (!unfilled.length) {
                slot = previous.slot;
                [word, path] = retained;
                retainsSlot = true;
              }
            }
          }
          const approach = { command: { action_ref: word[0]!.action_ref, data: {} }, cell, slot, expected: path[1]!,
            ...(retainsSlot ? { retainsSlot } : {}) };
          if (local.active) {
            move = approach;
            route = [approach, ...word.slice(1).map((action, index) => ({ command: { action_ref: action.action_ref, data: {} },
              cell: path[index + 1]!, expected: path[index + 2]!, slot, ...(retainsSlot ? { retainsSlot } : {}) }))];
          }
          else probe = approach;
        }
        const unexplored = available.filter(action => !local.tried.includes(JSON.stringify([action, cell])) && !local.controls[action]);
        const action = local.active ? unexplored[0] : [...unexplored, ...available.filter(command =>
          !local.tried.includes(JSON.stringify([command, cell])))][0];
        if (action && !probe) probe = { command: { action_ref: action, data: {} }, cell, slot: null, expected: null };
      }
      if (!ordered && index < 0) {
        const score = (cell: Cell) => Math.min(...empty.map(slot => distance(cell, slot)));
        const cell = [...unsettled].sort((a, b) => score(a) - score(b))[0]!;
        pick = { command: { action_ref: 'ACTION6', data: referencePopulationPoint(scene, cell) }, cell, slot: null, expected: null };
      }
      const ref = observation.observation_ref;
      const evidence: [string, ...string[]] = [ref, ...new Set([...local.evidence, ...(resumed?.evidence ?? []), ...(local.support?.evidence ?? []),
        ...(local.neighborEffectRef ? [local.neighborEffectRef] : [])].filter(value => value !== ref))];
      const trial = probe ?? pick;
      const mode = execution?.reasoningMode ?? (move ? 'solving' : 'exploration');
      const facts = { routeSupported: !!move, eligibleProbe: !!trial, knownInteraction: false, mode };
      const decision = await decide?.run({ situation: facts }, { signal: execution?.signal });
      const strategy = decision?.result;
      if (!decision || (strategy !== 'P07' && strategy !== 'P05')) return null;
      const choice = strategy === 'P07' ? move : trial;
      if (!choice) return null;
      const colorFacts = placementColorFacts(scene, local.support,
        local.support === retainedSupport ? supportCheck : local.support, local.neighborhood);
      const choiceEvidence = [...evidence, ...(colorFacts.witnessedColors ?? []).map(color => color.evidenceRef)];
      const phase = strategy === 'P07' ? 'move_to_assigned_slot'
        : choice === pick ? 'select_unplaced_piece' : 'test_selected_displacement';
      const supportMove = local.support?.cells.some(cell => choice.slot && key(choice.slot) === key(cell));
      const multipleSupports = (local.support?.cells.length ?? 0) > 1;
      const predictedNeighbors = supportMove ? scene.target.flatMap(([y, x]): NativeBox[] =>
        distance([y, x], choice.slot!) === 1 && occupied.has(key([y, x])) ? [cellBox(scene, [y, x])] : []) : [];
      const label = populationPlacementStrategies[phase], parent = 'G_official_completion';
      const goal = { kind: 'match_reference_occupancy', scope: scene.reference_digest, subjects: ['movable_pieces', 'distinct_reference_slots'],
        parentObjective: parent, satisfactionContract: 'official_progress_after_matching_reference_positions' };
      const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence };
      const id = `population-placement:${need.id}`;
      const planned = route.length > 1 && (strategy === 'P07' || choice === pick)
        ? route.slice(0, Math.min(remaining, maximumCommittedActions)) : [choice];
      const actions = planned.map(step => step.command);
      const intermediate = problem ? intermediateAccess(problem, correction,
        new Map(problem.required.map(target => [target, [target]])), pending, actions.length) : undefined;
      if (intermediate === null) return null;
      const responses = correction && local.neighborhood && local.neighborEffectRef && planned.length > 1
        ? populationForecasts(ref, scene, targets.map(key), local.neighborhood, planned) : undefined;
      for (const forecast of responses ?? []) for (const effect of forecast?.effects ?? []) {
        const source = effect.known?.ref;
        if (source && !evidence.includes(source)) evidence.push(source);
      }
      const point = [choice.command.data.x, choice.command.data.y] as NativePoint;
      const binding = phase === 'select_unplaced_piece'
        ? await ObservedInputDomain.makeLocusWitness(observation, rows, point, { reason: label, evidence }) : undefined;
      return { status: 'proposed', kind: family, actions, local, choice, ...(responses?.some(Boolean) ? { responses } : {}),
        ...(intermediate && (intermediate.offers.length || intermediate.trials.length) ? { intermediate } : {}),
        ...(preservation ? { preservation } : {}), ...(correction ? { correction } : {}), ...(resumed ? { repairs: resumed.uses } : {}), strategy: phase, needId: need.id,
        ...(choice.inquiry?{roleArrangementForecast:{stationary:choice.inquiry.stationary,actor:choice.cell,
          destination:choice.slot,expectedMask:choice.inquiry.mask,reference:scene.reference_digest}}:{}),
        ...(planned.length > 1 ? { route: planned } : {}),
        steps: planned.map(step => {
          const stepOrder = route.includes(step) ? route : local.ordered;
          const at = stepOrder?.indexOf(step) ?? -1;
          const nextArrival = at >= 0 && step.slot && (!step.expected || key(step.expected) !== key(step.slot))
            ? stepOrder!.slice(at + 1).findIndex(next => next.expected && key(next.expected) === key(step.slot!)) : -1;
          const stepOccupied = new Set(scene.bodies.map(body => key(key(body.cell) === key(choice.cell) ? step.cell : body.cell)));
          const stepEmpty = targets.filter(target => !stepOccupied.has(key(target)));
          const nextPiece = nextPopulationPlacementPiece(step, local.ordered, stepOccupied);
          // Only the intended actor moves in this prefix. A new neighboring
          // arrangement is a forecast for the Check, never an observation.
          const projected = new Set(stepOccupied);
          if (step.expected) {
            projected.delete(key(step.cell));
            projected.add(key(step.expected));
          }
          const projectColor = <T extends { readonly cell: Readonly<Cell> }>(target: T) => step.expected && projected.has(key(target.cell))
            ? { ...target, projectedMask: referencePopulationNeighborhood(target.cell, projected).local_direction_mask } : target;
          const entrances = step.slot ? scene.floor.filter(cell => distance(cell, step.slot!) === 1) : [];
          const candidates = unsettled.map(cell => ({ cell, distance: empty.length ? Math.min(...empty.map(slot => distance(cell, slot))) : 0 }));
          const intent: PopulationPlacementIntent = {
            phase: step.command.action_ref === 'ACTION6' ? 'select'
              : step === choice && phase === 'test_selected_displacement' ? 'probe' : step.expected ? 'move' : 'probe',
            command: Number(step.command.action_ref.slice(6)), cell: step.cell, slot: step.slot, expected: step.expected,
            ordered: !!step.ordered, order: step.placementOrder ?? null, retainsSlot: !!step.retainsSlot,
            ...(nextPiece ? { nextPiece } : {}),
            support: !!local.support?.cells.some(cell => step.slot && key(cell) === key(step.slot)), inquiry: step.inquiry ?? null,
            controls: Object.keys(controls).length, available: available.length, emptySlots: stepEmpty, active: local.active,
            candidates, selectedDistance: empty.length ? Math.min(...empty.map(slot => distance(step.cell, slot))) : null,
            constrained: entrances.length > 0 && entrances.every(cell => targets.some(target => key(target) === key(cell))),
            changedNeighbors: local.changedNeighbors ?? [], neighborEffectRef: local.neighborEffectRef ?? null,
            unknownMasks: colorFacts.unknownMasks, unconfirmedColors: colorFacts.unconfirmedColors.map(projectColor),
            ...(colorFacts.witnessedColors ? { witnessedColors: colorFacts.witnessedColors.map(projectColor) } : {}),
            stepsToSlot: nextArrival >= 0 ? nextArrival + 1 : null,
            nextCommand: at >= 0 && stepOrder?.[at + 1] ? Number(stepOrder[at + 1]!.command.action_ref.slice(6)) : null,
          };
          return { action: step.command, expected_after: (step.ordered || planned.length > 1) && step.expected
          ? cellBox(scene, step.expected) : null, ...(binding && step.command.action_ref === 'ACTION6' ? { point_binding: binding } : {}),
          resolutionExplanation: { ...explainReferenceStep(scene, step, local.support, route.includes(step) ? route : local.ordered),
            choice: populationClarityChoice(intent, choiceEvidence) } };
        }),
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true,
          situation: facts },
        sicSituationCard: { strategy, need: 'Occupy the positions shown by the reference', mode,
          situation: choice.inquiry ? 'Measure how the stationary piece responds to a new neighboring arrangement.'
            : supportMove ? 'Place this piece beside the reference to reproduce the expected neighbor colors.'
            : local.support ? multipleSupports ? 'Fill the reference positions while keeping access to the positions that complete the colors.'
              : 'Fill the reference positions while keeping access to the neighbor that completes the colors.'
            : choice.ordered && local.changedNeighbors?.length
            ? 'A neighbor changed color. Continue in the order that keeps the remaining positions reachable.'
            : choice.ordered ? 'Place the pieces in an order that keeps the remaining positions reachable.'
            : choice.retainsSlot ? 'Keep the selected piece’s reachable destination and preserve an assignment for every other piece.'
            : choice.slot && local.changedNeighbors?.length
            ? 'A neighboring piece changed color after the last move. Check the next position against the current reference.'
            : choice.slot ? 'The matched position is reachable with measured commands. Color interactions still need confirmation.' : label,
          agenda: [], evidence, triggerCard: decision.receipt.workflow,
          piece: cellBox(scene, choice.cell), target: choice.slot ? cellBox(scene, choice.slot) : scene.zone_box,
          reference: scene.reference_box,
          ...(supportMove ? { supportingPlacement: true } : {}),
          ...(colorFacts.unknownMasks.length ? { untestedNeighborMasks: colorFacts.unknownMasks } : {}),
          ...(multipleSupports ? { supportPositions: local.support!.cells.map(cell => cellBox(scene, cell)) } : {}),
          ...(predictedNeighbors.length ? { predictedNeighbors } : {}),
          ...(local.changedNeighbors?.length ? { neighbors: local.changedNeighbors.map(cell => cellBox(scene, cell)) } : {}) },
        question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${parent}`] }],
        sicLocalDecision: { strategy, objective: { id, label, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, packet, observation) {
      if (index > 0 && proposal.route) {
        const current = measureReferencePopulation(packet.frame_rows, proposal.local.scene) as Scene | null;
        const next = proposal.route[index]!;
        const selected = current && selectedPopulationCell(current, packet.frame_rows);
        const expected = new Set(proposal.local.scene.bodies.map(({ cell }) =>
          key(key(cell) === key(proposal.choice.cell) ? next.cell : cell)));
        const admitted = proposal.local.epoch === observation.level_epoch && !!current
          && !!selected && key(selected) === key(next.cell)
          && current.bodies.every(({ cell }) => expected.has(key(cell))) && expected.size === current.bodies.length
          && !!next.expected && !expected.has(key(next.expected));
        return { admitted, reason: admitted ? 'population_and_next_cell_confirmed' : 'population_or_reference_changed' };
      }
      const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref;
      return { admitted, reason: admitted ? 'population_and_reference_bound' : 'population_or_reference_changed' };
    },
    after(proposal, index, before, after, first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true,
        reason: 'official_boundary', sic_need: { id: proposal.needId, status: 'satisfied' } };
      const choice = proposal.route?.[index] ?? proposal.choice;
      // This proof is made on the two public rasters of the very step being
      // returned. Neither later colors nor a suffix's final roster are inputs.
      const continuingReturn = (scene: Scene, selected: Cell | null = null) => {
        if (before.level_epoch !== after.level_epoch || before.state !== after.state
          || before.observation_ref === after.observation_ref) return {};
        const explanation = proposal.steps?.[index]?.resolutionExplanation as { choice?: { facts?: PopulationPlacementIntent } } | undefined;
        const intent = explanation?.choice?.facts;
        if (!intent || 'ACTION' + intent.command !== choice.command.action_ref || key(intent.cell) !== key(choice.cell)
          || (intent.phase === 'select' ? !selected || key(selected) !== key(choice.cell)
            : !choice.expected || !intent.expected || key(choice.expected) !== key(intent.expected))) return {};
        const result = measurePopulationPlacementReturn(intent, scene, first, second,
          before.observation_ref, after.observation_ref, selected);
        if (!result?.after || intent.phase === 'select' && !result.selection
          || !readPopulationPlacementReturn(result, before.observation_ref, after.observation_ref)) return {};
        return { resolutionObservation: result };
      };
      if (choice.command.action_ref === 'ACTION6') {
        const scene = selectionScene(proposal.local.scene, choice.cell, first, second);
        const selected = scene && selectedPopulationCell(scene, second);
        const matched = !!scene && (!proposal.route || !!selected && key(selected) === key(choice.cell));
        return { ...(matched && scene && selected && index + 1 < proposal.actions.length ? continuingReturn(scene, selected) : {}),
          matched, seal_prefix: !matched || index + 1 >= proposal.actions.length,
          reason: matched ? 'selection_marker_observed' : 'selection_unconfirmed' };
      }
      const scene = index > 0 ? measureReferencePopulation(first, proposal.local.scene) as Scene | null : proposal.local.scene;
      const measured = scene && compareMovement(scene, choice.cell, second), expected = choice.expected;
      const matched = !!measured && (!expected || !!measured.destination && key(measured.destination) === key(expected))
        && (!proposal.correction || !!reviewCorrection(proposal.correction, index + 1, {
          source: after.observation_ref, goal: measured.next.reference_digest,
          present: measured.next.bodies.map(body => key(body.cell)) })?.matched);
      if (matched && proposal.local.support && proposal.local.ordered?.length === index + 1) {
        return { matched: false, seal_prefix: true, reason: 'neighbor_placement_did_not_complete_reference' };
      }
      const neighborChange = scene && measured?.destination && changedNeighbors(scene, measured.next, choice.cell, measured.destination).length > 0;
      const source = proposal.binding?.observation_ref;
      const review = matched && scene && measured && proposal.responses?.[index] && typeof source === 'string'
        ? populationProgress(proposal.responses[index], source,
          before.observation_ref, after.observation_ref, scene, measured.next) : null;
      const refs = proposal.route_refs;
      const known = !!review?.continueKnown && Array.isArray(refs) && review.evidence.every(ref => refs.includes(ref));
      const recheck = review?.information === 'conflict' || (neighborChange && !known);
      const next = matched && scene && !recheck && index + 1 < proposal.actions.length ? continuingReturn(scene) : {};
      return { ...next, matched,
        seal_prefix: !matched || !!recheck || (!!neighborChange && !('resolutionObservation' in next)) || index + 1 >= proposal.actions.length,
        reason: matched ? 'population_return_measured' : 'population_effect_contradicted' };
    },
    record(before, after, _command, first, second, proposal, index, animation) {
      const { strategy } = proposal, choice = proposal.route?.[index] ?? proposal.choice;
      const local = (index > 0 && state?.frame === before.frame_hash ? state : null) ?? proposal.local;
      const explanation = proposal.steps?.[index]?.resolutionExplanation as { choice?: { facts?: PopulationPlacementIntent } } | undefined;
      const intent = explanation?.choice?.facts;
      const account = (change: RepairEvidence['change']) => {
        if (!repairs && !proposal.correction?.gaps.length) return;
        const boundary = before.level_epoch !== after.level_epoch || before.state !== after.state
          || before.levels_completed !== after.levels_completed;
        repairs = observeRepairs(repairs, { before: before.observation_ref, after: after.observation_ref,
          goal: local.scene.reference_digest, command: observedCommandKey(_command),
          intermediate: proposal.intermediate, boundary, change }, proposal.correction, index + 1).next;
      };
      const accountMove = (next: Scene | null, frame?: number) => account(next && next.reference_digest === local.scene.reference_digest
        ? { prior: local.scene.bodies.map(b => key(b.cell)), present: next.bodies.map(b => key(b.cell)), frame } : null);
      const observed = (scene: Scene, returned: NativeRows | null, selected: Cell | null = null,
        completion?: { level: number; animationFrame?: number }) => {
        const resolutionObservation = intent && measurePopulationPlacementReturn(intent, scene, first, returned,
          before.observation_ref, after.observation_ref, selected, completion);
        return resolutionObservation ? { resolutionObservation } : {};
      };
      if (after.levels_completed > before.levels_completed && choice.expected && Object.keys(local.controls).length >= 2) {
        const expected = new Set(local.scene.bodies.map(body => key(key(body.cell) === key(choice.cell) ? choice.expected! : body.cell)));
        if (local.scene.target.every(([y, x]) => expected.has(key([y, x])))) {
          witness = { epoch: after.level_epoch, score: after.levels_completed, pitch: local.scene.q, controls: local.controls,
            evidence: [...local.evidence.slice(-3), before.observation_ref, after.observation_ref],
            ...(local.neighborhood ? { neighborhood: local.neighborhood } : {}),
            // Keep the observed dependence without inventing the response to a
            // new neighborhood. assessPopulationSupport still marks it unknown.
            ...(local.neighborEffectRef ? { neighborEffectRef: local.neighborEffectRef } : {}) };
        }
      }
      if (after.levels_completed > before.levels_completed) {
        const proof = observeReferenceMatch(local.scene, first, animation ?? []);
        const boundary = firstSceneChange(first, animation ?? []);
        const frame = proof && (boundary < 0 || proof.frameIndex < boundary) ? animation?.[proof.frameIndex] : undefined;
        const completion = { level: before.levels_completed + 1, ...(frame && proof ? { animationFrame: proof.frameIndex + 1 } : {}) };
        if (proof) {
          accountMove(frame ? measureReferencePopulation(frame, local.scene) as Scene | null : null, proof.frameIndex);
          const result = observed(local.scene, frame ?? null, null, completion);
          const focus = result.resolutionObservation ? populationPlacementReturnFocus(result.resolutionObservation) : [];
          return { events: [], ...result, resolutionCompletion: { ...proof,
            bounds: encloseReturnRegions(proof.bounds, focus.map(({ box }) => box)), ...(focus.length ? { focus } : {}) },
            reviewEvidence: `The winning animation shows all ${local.scene.target.length} reference positions occupied by pieces of the matching colors.` };
        }
        account(null);
        return { events: [], ...observed(local.scene, null, null, completion) };
      }
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) {
        account(null);
        return { events: [], ...observed(local.scene, null) };
      }
      const evidence = [...local.evidence.slice(-4), after.observation_ref];
      const current = { ...local, frame: after.frame_hash, evidence };
      if (choice.command.action_ref === 'ACTION6') {
        const measured = selectionScene(local.scene, choice.cell, first, second);
        const selected = measured && selectedPopulationCell(measured, second);
        const confirmed = !!measured && (!proposal.route || !!selected && key(selected) === key(choice.cell));
        account(confirmed ? 'selection' : null);
        state = { ...current, scene: measured ?? local.scene, selection: choice.cell, active: false, stopped: !confirmed,
          ...(measured ? { neighborhood: rememberNeighborhood(measured, local.neighborhood, after.observation_ref) } : {}),
          ...(choice.ordered && measured ? { ordered: local.ordered!.slice(1) } : {}),
          ...(local.assignment ? { assignment: null } : {}) };
        if (confirmed) {
          const observed = selected && key(selected) === key(choice.cell)
            ? `A selection mark appeared on the piece at ${referenceSquare(choice.cell)}. The pieces stayed in the same cells.`
            : `A mark appeared on the clicked piece at ${referenceSquare(choice.cell)} while the pieces stayed in the same cells. SIC uses that mark as a selection cue.`;
          const resolutionObservation = intent && measurePopulationPlacementReturn(intent, measured!, first, second,
            before.observation_ref, after.observation_ref, selected);
          const focus = resolutionObservation ? populationPlacementReturnFocus(resolutionObservation)
            : [{ label: 'Selected piece', box: cellBox(local.scene, choice.cell) }];
          const visual = observedTrackedRegions(animation ?? [], second, focus) ?? observedSettledRegions(first, second, focus);
          return { events: [], ...(resolutionObservation ? { resolutionObservation } : {}), reviewEvidence: observed, resolutionFinding: { verdict: 'supported', observed },
            ...(visual ? { resolutionAnimation: visual } : {}) };
        }
        return { events: [], ...observed(measured ?? local.scene, second, selected) };
      }
      const measured = compareMovement(local.scene, choice.cell, second), destination = measured?.destination;
      const tried = [...local.tried, JSON.stringify([choice.command.action_ref, choice.cell])];
      const controls = { ...local.controls };
      const contradicted = !!choice.expected && (!destination || key(destination) !== key(choice.expected));
      accountMove(!contradicted && measured ? measured.next : null);
      if (contradicted) delete controls[choice.command.action_ref];
      if (destination) controls[choice.command.action_ref] = { delta: [destination[0] - choice.cell[0], destination[1] - choice.cell[1]] };
      const neighbors = measured && destination ? changedNeighbors(local.scene, measured.next, choice.cell, destination) : [];
      const assignment = choice.slot && destination && !contradicted && key(destination) !== key(choice.slot)
        ? { slot: choice.slot, previous: choice.cell, retained: choice.retainsSlot ?? false } : null;
      const exhaustedSupport = local.support && choice.ordered && local.ordered?.length === 1 && !contradicted;
      state = { ...current, scene: measured?.next ?? local.scene, selection: destination ?? choice.cell,
        active: local.active || !!destination, tried, controls, stopped: !measured, changedNeighbors: neighbors,
        ...(neighbors.length ? { neighborEffectRef: after.observation_ref } : {}),
        ...(choice.ordered ? { ordered: contradicted ? [] : local.ordered!.slice(1) } : {}),
        ...(measured ? { neighborhood: rememberNeighborhood(measured.next, local.neighborhood, after.observation_ref) } : {}),
        ...(exhaustedSupport ? { support: null, rejectedSupport: [...(local.rejectedSupport ?? []), supportAttempt(local.scene, local.support!.cells)] } : {}),
        ...(assignment || local.assignment ? { assignment } : {}),
        probes: (local.probes ?? 0) + Number(strategy === 'test_selected_displacement' || contradicted) };
      if (!measured || !destination) return { events: [], ...observed(local.scene, second) };
      const appearance = (scene: Scene, cell: Cell) => scene.bodies.find(body => key(body.cell) === key(cell))!.appearance;
      const color = (ink: number) => colorName(ink, after.palette ?? before.palette ?? []);
      const movement = `The ${color(appearance(local.scene, choice.cell))} piece moved from ${referenceSquare(choice.cell)} to ${referenceSquare(destination)}.`;
      const changes = neighbors.slice(0, 2).map(cell => `The piece at ${referenceSquare(cell)} stayed there and changed from ${color(appearance(local.scene, cell))} to ${color(appearance(measured.next, cell))}.`);
      const further = neighbors.length > 2 ? ` ${neighbors.length - 2} other stationary neighbors also changed color.` : '';
      const reviewEvidence = [movement, ...changes].join(' ') + further;
      const result = observed(local.scene, second);
      const focus = result.resolutionObservation ? populationPlacementReturnFocus(result.resolutionObservation)
        : [{ label: 'Piece before the move', box: cellBox(local.scene, choice.cell) }, { label: 'Piece after the move', box: cellBox(local.scene, destination) },
          ...neighbors.map(cell => ({ label: `Neighbor at ${referenceSquare(cell)}`, box: cellBox(local.scene, cell) }))];
      const resolutionAnimation = observedTrackedRegions(animation ?? [], second, focus) ?? observedSettledRegions(first, second, focus);
      return { events: [], ...result, reviewEvidence, ...(resolutionAnimation ? { resolutionAnimation } : {}) };
    },
    state: () => ({ state, witness, ...(repairs ? { repairs } : {}) }),
    restore(value: NativeRecord) {
      const saved = structuredClone(value.state as (Omit<State, 'support'> & { support?: Support | { cell: Cell; evidence: string[] } | null }) | null);
      const support = saved?.support;
      state = saved && support && !('cells' in support)
        ? { ...saved, support: { cells: [support.cell], evidence: support.evidence } } : saved as State | null;
      witness = structuredClone((value.witness as PlacementWitness | null | undefined) ?? null);
      repairs = structuredClone((value.repairs as PendingRepairs | undefined) ?? null);
    },
  };
}
