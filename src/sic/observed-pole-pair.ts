import { projectedPoleChoice, networkEndpointChoice } from './choice-pole-orientation-clarity.ts';
import { polePairRationale, coupledNetworkRationale, type CoupledNetworkFacts } from './choice-structure-rationales.ts';
import { ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import type { NativeBoardFocus, NativeBox, NativeCommand, NativeExecution, NativeFamily, NativeObservation, NativePoint, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { observedPoleAdjustment, readPoleTurnReturn, type PoleTurnEvidence } from './pole-turn-return.ts';
import { observedCompletionFrame, firstSceneChange } from './completion-evidence.ts';
import { sicNeedId } from './need-identity.ts';
import { coupledPiecesKey, settleCoupledPieces, type CoupledPiece as Piece } from './coupled-piece-settling.ts';
import { planCoupledApproach } from './coupled-approach.ts';
import { observedCommandLabel } from './public-command-label.ts';
import type { AgendaEntry } from './strategy-agenda.ts';

export const observedPolePairId = 'sic_reorient_observed_coupled_pair';
export const observedPolePairStrategies = {
  bind_piece_in_coupled_pair: 'Select the piece whose outward path reaches the marked destination',
  rotate_out_of_coupling_axis: 'Turn the selected piece out of the current coupling axis',
  confirm_outward_pair_motion: 'Oppose the paired poles and verify the projected outward movement',
  select_coupled_piece: 'Select the piece that can change the active coupling',
  test_coupled_motion: 'Turn the selected piece and verify which pieces move or stop',
  measure_coupled_turn: 'Test the rotation direction and verify the settled positions',
} as const;

type Grid = { x: number; y: number; width: number; height: number; pitch: number };
type Tile = { point: NativePoint; edges: number[]; center: number; inner: number };
type Layout = { grid: Grid; poles: number[]; goal: NativePoint; goalMark: string; floor: string[] };
type Training = { epoch: number; layout: Layout | null; turns: Record<string, number>; apart: string | null; idle: string | null };
type Witness = { epoch: number; poles: number[]; goalMark: string; turns: Record<string, number>; refs: string[]; rotationOnly?: true };
type Local = { epoch: number; layout: Layout; driver: NativePoint; partner: NativePoint; input: string;
  expected: [NativePoint, NativePoint]; stage: 0 | 1 | 2; stopped: boolean; returnRef?: string };
type PairProposal = NativeProposal & { local: Local; was: Piece[]; needId: string };
type Network = { epoch: number; layout: Layout; refs: string[]; rejected: string[];
  continuation?: { arrangement: string; steps: Step[] } };
type Step = { action: NativeCommand; focus: NativePoint; expected: Piece[];
  probe?: { quarter: number; settled: Piece[] }[] };
type NetworkProposal = NativeProposal & { network: Network; step: Step; attempt: string; needId: string; follow?: Step[] };
type Proposal = PairProposal | NetworkProposal;
const isNetworkProposal = (proposal: Proposal): proposal is NetworkProposal => 'network' in proposal;

const vectors: readonly NativePoint[] = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const key = (p: readonly number[]) => p.join(',');
const samePoint = (a: NativePoint, b: NativePoint) => key(a) === key(b);
const advance = (a: NativePoint, b: NativePoint): NativePoint => [a[0] + b[0], a[1] + b[1]];
const rotate = (direction: number, quarter: number) => (4 + direction + quarter) % 4;
const inBoard = (x: number, y: number, rows: NativeRows) => y >= 0 && y < rows.length && x >= 0 && x < rows[y]!.length;
const marker = (tile: Tile) => key([tile.edges[0]!, tile.center, tile.inner]);
const uniform = (values: readonly number[]) => values.every(value => value === values[0]);
const cell = ([column, row]: NativePoint) => `row ${row + 1}, column ${column + 1}`;
const turnDirection = (quarter: number) => quarter === 1 ? 'clockwise' : 'counterclockwise';

function measuredGrid(observation: NativeObservation): Grid | null {
  const clusters = new Map<string, Set<string>>();
  for (const entity of observation.entities) {
    const [l, t, r, b] = entity.bbox, size = r - l + 1;
    if (!entity.rectangular || size < 3 || size % 2 === 0 || b - t + 1 !== size) continue;
    const signature = key([entity.palette_value, size]), cells = clusters.get(signature) ?? new Set<string>();
    cells.add(key([(l + r) / 2, (t + b) / 2]));
    clusters.set(signature, cells);
  }
  const candidates = [...clusters].flatMap(([signature, cells]) => {
    if (cells.size < 16) return [];
    const points = [...cells].map(p => p.split(',').map(Number));
    const xs = [...new Set(points.map(point => point[0]!))].sort((a, b) => a - b);
    const ys = [...new Set(points.map(point => point[1]!))].sort((a, b) => a - b);
    if (xs.length < 4 || ys.length < 4) return [];
    const pitch = xs[1]! - xs[0]!, inner = Number(signature.split(',')[1]);
    if (pitch !== inner + 2 || [xs, ys].some(axis => axis.some((v, i) => v !== axis[0]! + i * pitch))) return [];
    const edges = [...xs.flatMap(x => [[x, ys[0]!], [x, ys.at(-1)!]]), ...ys.flatMap(y => [[xs[0]!, y], [xs.at(-1)!, y]])];
    if (!edges.every(point => cells.has(key(point)))) return [];
    return [{ x: xs[0]!, y: ys[0]!, width: xs.length, height: ys.length, pitch }];
  });
  return candidates.length === 1 ? candidates[0]! : null;
}

function tiles(rows: NativeRows, grid: Grid): Tile[] {
  const radius = Math.floor(grid.pitch / 2);
  const result: Tile[] = [];
  for (let r = 0; r < grid.height; r++) for (let c = 0; c < grid.width; c++) {
    const x = grid.x + c * grid.pitch, y = grid.y + r * grid.pitch;
    if (!inBoard(x - radius, y - radius, rows) || !inBoard(x + radius, y + radius, rows)) return [];
    result.push({ point: [c, r], center: rows[y]![x]!, inner: rows[y - 1]![x - 1]!,
      edges: vectors.map(([dx, dy]) => rows[y + dy * radius]![x + dx * radius]!) });
  }
  return result;
}

function polesOf(tile: Tile): number[] | null {
  const edges = tile.edges;
  const repeated = edges.find(color => edges.filter(value => value === color).length === 2);
  if (repeated === undefined || new Set(edges).size !== 3) return null;
  const first = edges.indexOf(repeated), second = edges.lastIndexOf(repeated);
  return second - first === 2 ? edges.filter(value => value !== repeated).sort((a, b) => a - b) : null;
}

function readPieces(rows: NativeRows, layout: Layout): Piece[] {
  return tiles(rows, layout.grid).flatMap(tile => key(polesOf(tile) ?? []) === key(layout.poles)
    ? [{ point: tile.point, direction: tile.edges.indexOf(layout.poles[0]!), selected: tile.center !== tile.inner }] : []);
}

function observedGoalContact(rows: NativeRows, layout: Layout): boolean {
  const grid = layout.grid, visible = tiles(rows, grid);
  const perimeter = visible.filter(({ point: [c, r] }) => c === 0 || r === 0 || c === grid.width - 1 || r === grid.height - 1);
  return perimeter.length > 0 && perimeter.every(tile => uniform(tile.edges) && tile.center !== tile.edges[0])
    && readPieces(rows, layout).some(piece => samePoint(piece.point, layout.goal));
}

function readLayout(observation: NativeObservation, rows: NativeRows): Layout | null {
  const grid = measuredGrid(observation);
  if (!grid) return null;
  const cells = tiles(rows, grid), candidates = cells.flatMap(tile => {
    const poles = polesOf(tile);
    return poles ? [{ tile, poles }] : [];
  });
  if (candidates.length < 2 || candidates.some(({ poles }) => key(poles) !== key(candidates[0]!.poles))) return null;
  const goals = cells.filter(tile => uniform(tile.edges) && tile.edges[0] === tile.center && tile.center !== tile.inner);
  if (goals.length !== 1) return null;
  const goal = goals[0]!, floor = cells.filter(tile => uniform(tile.edges) && tile.edges[0] === tile.center && tile.center === tile.inner);
  return { grid, poles: candidates[0]!.poles, goal: goal.point, goalMark: marker(goal),
    floor: [...floor.map(tile => key(tile.point)), key(goal.point), ...candidates.map(item => key(item.tile.point))] };
}

function box(grid: Grid, [c, r]: NativePoint): NativeBox {
  const x = grid.x + c * grid.pitch, y = grid.y + r * grid.pitch, radius = Math.floor(grid.pitch / 2);
  return [x - radius, y - radius, x + radius, y + radius];
}

function coupledCompletion(layout: Layout, before: NativeRows, frames: readonly NativeRows[]) {
  const bounds = encloseReturnRegions(box(layout.grid, layout.goal), readPieces(before, layout).map(piece => box(layout.grid, piece.point)));
  const proof = observedCompletionFrame(frames, bounds, rows => observedGoalContact(rows, layout));
  return proof ? { resolutionCompletion: proof,
    reviewEvidence: 'The marked cell is visible before the turn. In the winning animation, a piece occupies that same cell.' } : undefined;
}

export function measuredCoupledCompletion(observation: NativeObservation, before: NativeRows, frames: readonly NativeRows[]) {
  const layout = readLayout(observation, before);
  return layout ? coupledCompletion(layout, before, frames) : undefined;
}

function selectedPair(pieces: Piece[]): [Piece, Piece] | null {
  const selected = pieces.filter(piece => piece.selected);
  return pieces.length === 2 && selected.length === 1 ? [selected[0]!, pieces.find(piece => !piece.selected)!] : null;
}

function rotationInWinningAnimation(layout: Layout, first: NativeRows, frames: readonly NativeRows[]): number | null {
  const prior = selectedPair(readPieces(first, layout));
  if (!prior) return null;
  const [driver, partner] = prior;
  for (const frame of frames) {
    const returned = selectedPair(readPieces(frame, layout));
    if (!returned) continue;
    const [selected, other] = returned;
    if (!samePoint(driver.point, selected.point) || !samePoint(partner.point, other.point) || partner.direction !== other.direction) continue;
    const delta = (selected.direction - driver.direction + 4) % 4;
    if (delta === 1 || delta === 3) return delta === 1 ? 1 : -1;
  }
  return null;
}

function aligned(a: Piece, b: Piece) {
  return a.direction % 2 === b.direction % 2 && a.point[a.direction % 2] === b.point[a.direction % 2];
}

function outward(layout: Layout, a: NativePoint, b: NativePoint): NativePoint {
  const direction: NativePoint = [Math.sign(a[0] - b[0]), Math.sign(a[1] - b[1])];
  let current = a;
  while (layout.floor.includes(key(advance(current, direction)))) current = advance(current, direction);
  return current;
}

function confirmPairReturn(proposal: PairProposal, rows: NativeRows, turns: Record<string, number>) {
  const { local, was } = proposal, pieces = readPieces(rows, local.layout), returned = selectedPair(pieces);
  if (!returned) return false;
  const [selected, partner] = returned;
  if (local.stage === 0) return samePoint(selected.point, local.driver) && samePoint(partner.point, local.partner)
    && pieces.every(piece => was.some(prior => samePoint(prior.point, piece.point) && prior.direction === piece.direction));
  const direction = was.find(piece => piece.selected)?.direction;
  if (direction === undefined || selected.direction !== rotate(direction, turns[local.input]!)
    || partner.direction !== was.find(piece => !piece.selected)?.direction) return false;
  return local.stage === 1 ? samePoint(selected.point, local.driver) && samePoint(partner.point, local.partner)
    : samePoint(selected.point, local.expected[0]) && samePoint(partner.point, local.expected[1]);
}

function pairExplanation(local: Local, evidence: string[]) {
  const { stage, driver, partner, layout } = local;
  if (stage === 0) return {
    why: `Select the piece at ${cell(driver)}. If the two pieces move apart along their shared line, this one is the only one whose path ends on the marked cell at ${cell(layout.goal)}.`,
    expected: 'The selection mark should appear on this piece while both pieces keep their positions and orientations.', evidence,
  };
  if (stage === 1) return {
    why: 'Use the turn measured earlier. A first quarter-turn takes the selected piece out of line with its partner. A second turn can then bring its opposite face into the shared line.',
    expected: 'Only the selected piece should turn. Both pieces should stay in place.', evidence,
  };
  return {
    why: 'The first turn changed the orientation without moving either piece. A second turn puts matching faces opposite each other. The model predicts they will move apart until their paths end.',
    expected: `The selected piece should settle on the marked cell at ${cell(layout.goal)}. Its partner, now at ${cell(partner)}, should move toward ${cell(local.expected[1])}.`, evidence,
  };
}

// Read this command's entire public return. A transient occupation cannot
// be inferred from the settled board, or sustained contact from a score.
function poleTurnObservation(proposal: Proposal, before: NativeObservation, after: NativeObservation,
  first: NativeRows, second: NativeRows, frames: readonly NativeRows[]) {
  if (!isNetworkProposal(proposal) || proposal.step.probe
    || !frames.length || firstSceneChange(first, frames) !== -1) return {};
  const { network: { layout }, step } = proposal;
  const complete = after.levels_completed > before.levels_completed;
  if (!complete && (before.level_epoch !== after.level_epoch || before.state !== after.state)) return {};
  const scenes: Piece[][] = [];
  const goalPresent = (rows: NativeRows) => tiles(rows, layout.grid).some(tile => samePoint(tile.point, layout.goal)
    && uniform(tile.edges) && marker(tile) === layout.goalMark);
  if (!goalPresent(first)) return {};
  for (const frame of frames) {
    if (!goalPresent(frame) && !observedGoalContact(frame, layout)) return {};
    scenes.push(readPieces(frame, layout));
  }
  const frameIndex = scenes.findIndex(scene => scene.some(p => samePoint(p.point, layout.goal)));
  if (complete ? frameIndex < 0 : !goalPresent(second)) return {};
  if (before.level_epoch === after.level_epoch
    && coupledPiecesKey(readPieces(second, layout)) !== coupledPiecesKey(scenes.at(-1)!)) return {};
  const facts: PoleTurnEvidence = {
    schema: 'sic.pole-turn-return.v1', beforeRef: before.observation_ref, afterRef: after.observation_ref,
    goal: layout.goal, focus: step.focus, before: readPieces(first, layout), frames: scenes, expected: step.expected,
    ...(complete ? { completion: { level: before.level_epoch, frameIndex } } : {}),
  };
  const selecting = step.action.action_ref === 'ACTION6';
  if (!complete && frameIndex < 0) {
    const adjustment = { ...facts, selecting, schema: 'sic.pole-adjustment.v1' };
    return observedPoleAdjustment(adjustment, facts.beforeRef, facts.afterRef, frames.length, selecting)
      ? { resolutionObservation: adjustment } : {};
  }
  if (selecting) return {};
  return readPoleTurnReturn(facts, facts.beforeRef, facts.afterRef) ? { resolutionObservation: facts } : {};
}

function selectNetworkPiece(pieces: Piece[], grid: Grid, focus: NativePoint): Step {
  return { action: { action_ref: 'ACTION6', data: { x: grid.x + focus[0] * grid.pitch, y: grid.y + focus[1] * grid.pitch } },
    focus, expected: pieces.map(piece => ({ ...piece, selected: samePoint(focus, piece.point) })) };
}

function findCoupledStep(pieces: Piece[], network: Network, turns: [string, number][], remaining: number, deadline: () => boolean) {
  const { layout, rejected } = network, { grid } = layout;
  const floor = new Set(layout.floor);
  const scene = coupledPiecesKey(pieces);
  const queue: { pieces: Piece[]; depth: number; first: Step | null; attempt: string }[] = [
    { pieces, depth: 0, first: null, attempt: '' },
  ];
  const visited = new Set([scene]), limit = Math.min(remaining, 12);
  const firstSteps: Step[] = [];
  for (let head = 0; head < queue.length && head < 2400; head++) {
    if (deadline()) break;
    const current = queue[head]!;
    if (current.depth >= limit) continue;
    const active = current.pieces.find(piece => piece.selected);
    const inputs = current.pieces.filter(piece => !piece.selected).map(({ point }) => selectNetworkPiece(current.pieces, grid, point));
    if (active) for (const [action_ref, quarter] of turns) {
      const changed = current.pieces.map(piece => piece === active ? { ...piece, direction: rotate(piece.direction, quarter) } : piece);
      const expected = settleCoupledPieces(changed, floor, grid.width, grid.height);
      if (expected) inputs.push({ action: { action_ref, data: {} }, focus: active.point, expected });
    }
    for (const step of inputs) {
      const attempt = current.first ? current.attempt : [scene, step.action.action_ref, key(step.focus)].join('/');
      if (!current.first && rejected.includes(attempt)) continue;
      const destination = coupledPiecesKey(step.expected);
      if (visited.has(destination)) continue;
      visited.add(destination);
      if (!current.first) firstSteps.push(step);
      const first = current.first ?? step;
      if (step.action.action_ref !== 'ACTION6' && step.expected.some(piece => samePoint(piece.point, layout.goal))) {
        return { step: first, attempt, length: current.depth + 1, otherFirstSteps: firstSteps.filter(candidate => candidate !== first) };
      }
      queue.push({ pieces: step.expected, depth: current.depth + 1, first, attempt });
    }
  }
  return null;
}

function turnMeasurement(pieces: Piece[], network: Network, action: string, allowed: (piece: Piece, input: string) => boolean): Step | null {
  const { layout } = network, { grid } = layout, floor = new Set(layout.floor);
  const active = pieces.find(piece => piece.selected);
  if (!active) {
    const subject = pieces.find(piece => allowed(piece, 'ACTION6'));
    return subject ? selectNetworkPiece(pieces, grid, subject.point) : null;
  }
  if (!allowed(active, action)) return null;
  const probe = [-1, 1].flatMap(quarter => {
    const oriented = pieces.map(piece => piece === active ? { ...piece, direction: rotate(piece.direction, quarter) } : piece);
    const settled = settleCoupledPieces(oriented, floor, grid.width, grid.height);
    return settled ? [{ quarter, settled }] : [];
  });
  return probe.length ? { action: { action_ref: action, data: {} }, focus: active.point, expected: pieces, probe } : null;
}

function readNetworkReturn(step: Step, rows: NativeRows, layout: Layout) {
  const pieces = readPieces(rows, layout), actual = coupledPiecesKey(pieces);
  const rotation = step.probe?.find(candidate => coupledPiecesKey(candidate.settled) === actual);
  return { matched: step.probe ? !!rotation : coupledPiecesKey(step.expected) === actual, quarter: rotation?.quarter, actual, pieces };
}

function coupledPositionChange(before: Piece[], returned: Piece[], goal: NativePoint) {
  const newCells = returned.filter(piece => !before.some(prior => samePoint(prior.point, piece.point)));
  if (newCells.some(piece => samePoint(piece.point, goal))) return 'A piece occupies the marked cell.';
  if (!newCells.length) return 'The occupied cells stay the same.';
  if (newCells.length === 1) return `A piece occupies a new cell at ${cell(newCells[0]!.point)}.`;
  return `Pieces occupy ${newCells.length} new cells. The marked cell stays empty.`;
}

function describeNetworkReturn(step: Step, first: NativeRows, layout: Layout, result: ReturnType<typeof readNetworkReturn>) {
  if (step.action.action_ref === 'ACTION6') return 'The selected piece is now marked. The occupied cells and orientations are unchanged.';
  const before = readPieces(first, layout);
  const oldActive = before.find(piece => piece.selected), newActive = result.pieces.find(piece => piece.selected);
  const delta = oldActive && newActive ? (newActive.direction - oldActive.direction + 4) % 4 : 0;
  const quarter = result.quarter ?? (delta === 1 ? 1 : delta === 3 ? -1 : undefined);
  const turn = quarter === undefined ? 'The settled arrangement matches the forecast.'
    : `The returned face orientations identify a quarter-turn ${turnDirection(quarter)}.`;
  return `${turn} ${coupledPositionChange(before, result.pieces, layout.goal)}`;
}

async function proposeCoupledNetwork(
  observation: NativeObservation, rows: NativeRows, network: Network, memory: Witness, remaining: number, execution?: NativeExecution,
): Promise<NetworkProposal | null> {
  const { layout } = network, pieces = readPieces(rows, layout);
  const available = observation.available_action_refs, turns = Object.entries(memory.turns).filter(([input]) => available.includes(input));
  if (pieces.length < 3 || pieces.length > 6 || pieces.filter(piece => piece.selected).length > 1
    || !turns.length || !available.includes('ACTION6')) return null;
  const scene = coupledPiecesKey(pieces);
  const attemptKey = (point: NativePoint, action: string) => [scene, action, key(point)].join('/');
  const allowed = (piece: Piece, action: string) => !network.rejected.includes(attemptKey(piece.point, action));
  const now = execution?.now ?? (() => performance.now());
  const until = (ms: number) => {
    const end = Math.min(execution?.deadlineMs ?? Infinity, now() + ms);
    return () => !!execution?.signal?.aborted || now() >= end;
  };
  const pending = network.continuation?.arrangement === scene ? network.continuation.steps : [];
  const direct = pending.length ? null : findCoupledStep(pieces, network, turns, remaining, until(160));
  let step: Step | null = pending[0] ?? direct?.step ?? null;
  let follow = pending.slice(1);
  let routeBasis: CoupledNetworkFacts['basis'] = pending.length ? 'continuation' : direct ? 'direct' : 'measurement';
  let routeReason = pending.length ? 'Continue the projected route because the visible arrangement matches its last check.'
    : direct ? `SIC searches routes made of selections and measured turns. The first route it found to the marked cell at ${cell(layout.goal)} uses ${direct.length} ${direct.length === 1 ? 'command' : 'commands'}.`
      : 'The search has yet to find a route with the measured turns. Try a control whose turn direction is still unknown.';
  if (!step) {
    const trial = available.find(input => /^ACTION[1-4]$/.test(input) && !Object.hasOwn(memory.turns, input));
    if (trial) step = turnMeasurement(pieces, network, trial, allowed);
    if (!step) {
      const route = await planCoupledApproach(pieces, layout, turns, remaining,
        (piece, input) => allowed(piece, piece.selected ? input : 'ACTION6'), until(2800), execution);
      let planned = pieces;
      const path = route?.flatMap(({ piece, action, expected }) => {
        const steps = piece.selected ? [] : [selectNetworkPiece(planned, layout.grid, piece.point)];
        steps.push({ action: { action_ref: action, data: {} }, focus: piece.point, expected });
        planned = expected;
        return steps;
      });
      step = path?.[0] ?? null;
      routeBasis = 'approach';
      follow = path?.slice(1) ?? [];
      routeReason = 'The search prioritizes approaches by how far pieces must move and turn to form a pair that can reach the marked cell. This command starts that preparation.';
    }
  }
  if (!step || !available.includes(step.action.action_ref)) return null;
  const { action, focus, expected } = step, attempt = attemptKey(focus, action.action_ref);
  const selecting = action.action_ref === 'ACTION6';
  const strategy = selecting ? 'select_coupled_piece' : step.probe ? 'measure_coupled_turn' : 'test_coupled_motion';
  const label = observedPolePairStrategies[strategy];
  const ref = observation.observation_ref, parent = 'G_official_completion';
  const evidence: [string, ...string[]] = [ref, ...new Set([...memory.refs, ...network.refs].filter(value => value !== ref))];
  const alternatives = direct?.otherFirstSteps.map((candidate): AgendaEntry => ({
    id: candidate.action.action_ref === 'ACTION6' ? `Select the piece at ${cell(candidate.focus)}`
      : `Turn the piece at ${cell(candidate.focus)} with ${observedCommandLabel(candidate.action.action_ref) ?? 'the measured control'}`,
    applicability: 'applicable', result: 'lower_priority',
    reason: `A route starting here had yet to reach the mark when SIC found the route in ${direct.length} ${direct.length === 1 ? 'command' : 'commands'}. ${coupledPositionChange(pieces, candidate.expected, layout.goal)}`,
  }));
  const explanation = {
    choice: (routeBasis === 'continuation' ? projectedPoleChoice({ pieces, step, next: follow[0],
      arrangement: network.continuation?.arrangement, goal: layout.goal, grid: layout.grid, turns, remaining }, evidence) : undefined)
      ?? networkEndpointChoice({ basis: routeBasis, pieces, step, arrangement: network.continuation?.arrangement, layout, turns, remaining,
        length: direct?.length, alternatives: direct?.otherFirstSteps.length ?? 0 }, evidence)
      ?? coupledNetworkRationale({ basis: routeBasis, selecting, probe: !!step.probe, focus, length: direct?.length,
        alternatives: direct?.otherFirstSteps.length ?? 0, remaining, pieces, expected, turns, projections: step.probe }, evidence),
    why: `${routeReason} ${selecting ? `Select the piece at ${cell(focus)} so its marked faces can be turned.`
      : step.probe ? `Compare the possible quarter-turns of the piece at ${cell(focus)} and the position each predicts.`
        : `Turn the marked faces of the selected piece at ${cell(focus)}. Its new orientation changes which other pieces it can move with.`}`,
    expected: selecting ? 'This piece should gain the selection mark. Every piece should stay in its cell.'
      : step.probe ? step.probe.map(({ quarter, settled }) =>
        `${quarter === 1 ? 'Clockwise' : 'Counterclockwise'} prediction. ${coupledPositionChange(pieces, settled, layout.goal)}`).join(' ')
        : `Compare the returned face orientations and occupied cells with the projection. ${coupledPositionChange(pieces, expected, layout.goal)}`,
    evidence,
    ...(alternatives?.length ? { alternatives } : {}),
  };
  const point: NativePoint = [layout.grid.x + focus[0] * layout.grid.pitch, layout.grid.y + focus[1] * layout.grid.pitch];
  const binding = selecting ? await ObservedInputDomain.makeLocusWitness(observation, rows, point, { reason: label, evidence }) : null;
  if (selecting && !binding) return null;
  const goal = { kind: 'settle_coupled_pieces_at_marked_destination', scope: ref.split(':revision:', 1)[0]!,
    subjects: ['selected_piece', 'coupled_pieces', 'marked_destination'], parentObjective: parent,
    satisfactionContract: 'verify_projected_settled_positions_and_official_progress' };
  const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence };
  const id = 'coupled-pieces:' + need.id, actions = [action];
  return { status: 'proposed', kind: observedPolePairId, network, step, attempt, actions, needId: need.id, ...(follow.length ? { follow } : {}),
    binding: { observation_ref: ref, level_epoch: observation.level_epoch },
    steps: [{ action, ...(binding ? { point_binding: binding } : {}), expected_after: null, resolutionExplanation: explanation }],
    sicSituationCard: { strategy, mode: 'exploration', need: 'Settle a piece on the marked destination', situation: label, evidence,
      agenda: [], selected: box(layout.grid, focus), partners: pieces.filter(piece => !samePoint(piece.point, focus)).map(piece => box(layout.grid, piece.point)),
      destination: box(layout.grid, layout.goal), projected: expected.filter(piece => !pieces.some(old => samePoint(old.point, piece.point)))
        .map(piece => box(layout.grid, piece.point)) },
    question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
    compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${parent}`] }],
    sicLocalDecision: { strategy, objective: { id, label, parent }, need },
    bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label,
      preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
}

export function createSicObservedPolePair(): NativeFamily<Proposal> {
  let training: Training | null = null, witness: Witness | null = null, local: Local | null = null, network: Network | null = null;
  return {
    id: observedPolePairId,
    observePublicOutcome(before, after, action, first, second, frames = []) {
      const available = before.available_action_refs;
      if (!available.includes('ACTION6') || !available.includes('ACTION5') || available.includes('ACTION1') || available.includes('ACTION2')) return;
      if (training?.epoch !== before.level_epoch) training = { epoch: before.level_epoch, layout: readLayout(before, first), turns: {}, apart: null, idle: null };
      const { layout } = training;
      if (!layout || !/^ACTION[1-4]$/.test(action.action_ref)) return;
      if (after.levels_completed > before.levels_completed) {
        if (!frames.some(frame => observedGoalContact(frame, layout))) return;
        if (training.apart && training.idle) {
          witness = { epoch: after.level_epoch, poles: layout.poles, goalMark: layout.goalMark, turns: training.turns,
            refs: [training.apart, training.idle, after.observation_ref] };
        } else {
          const turn = rotationInWinningAnimation(layout, first, frames);
          if (turn !== null) witness = { epoch: after.level_epoch, poles: layout.poles, goalMark: layout.goalMark,
            turns: { ...training.turns, [action.action_ref]: turn }, refs: [before.observation_ref, after.observation_ref], rotationOnly: true };
        }
        return;
      }
      if (before.level_epoch !== after.level_epoch) return;
      const prior = selectedPair(readPieces(first, layout)), observed = selectedPair(readPieces(second, layout));
      if (!prior || !observed || prior[1].direction !== observed[1].direction) return;
      const [a, b] = prior, [c, d] = observed, delta = (c.direction - a.direction + 4) % 4;
      if (delta !== 1 && delta !== 3) return;
      training.turns = { ...training.turns, [action.action_ref]: delta === 1 ? 1 : -1 };
      if (!aligned(c, d) && samePoint(a.point, c.point) && samePoint(b.point, d.point)) training.idle = after.observation_ref;
      if (aligned(c, d) && c.direction !== d.direction && !samePoint(c.point, a.point) && !samePoint(d.point, b.point)
        && samePoint(c.point, outward(layout, a.point, b.point)) && samePoint(d.point, outward(layout, b.point, a.point))) {
        training.apart = after.observation_ref;
      }
    },
    async propose(observation, rows, _inputs, remaining, execution) {
      const memory = witness;
      if (remaining < 1 || memory?.epoch !== observation.level_epoch) return null;
      let state = local?.epoch === observation.level_epoch ? local : null;
      if (network?.epoch === observation.level_epoch) return proposeCoupledNetwork(observation, rows, network, memory, remaining, execution);
      if (!state) {
        if (remaining < 3) return null;
        const layout = readLayout(observation, rows);
        if (!layout || layout.goalMark !== memory.goalMark || key(layout.poles) !== key(memory.poles)) return null;
        const pieces = readPieces(rows, layout), [one, two] = pieces;
        if (pieces.length > 2) return memory.rotationOnly ? null : proposeCoupledNetwork(observation, rows, {
          epoch: observation.level_epoch, layout, refs: [], rejected: [],
        }, memory, remaining, execution);
        if (!one || !two || !aligned(one, two) || one.direction !== two.direction || samePoint(one.point, two.point)) return null;
        const route = pieces.flatMap((driver, i) => {
          const partner = pieces[1 - i]!, end = outward(layout, driver.point, partner.point);
          return samePoint(end, layout.goal) ? [{ driver, partner, end, other: outward(layout, partner.point, driver.point) }] : [];
        });
        const input = Object.keys(memory.turns).find(action => observation.available_action_refs.includes(action));
        if (route.length !== 1 || !input || !observation.available_action_refs.includes('ACTION6')) return null;
        const { driver, partner, end, other } = route[0]!;
        state = { epoch: observation.level_epoch, layout, input, driver: driver.point, partner: partner.point, expected: [end, other], stage: 0, stopped: false };
      }
      if (state.stopped) return null;
      const { stage, layout } = state, was = readPieces(rows, layout);
      if (was.length !== 2) return null;
      const region = box(layout.grid, state.driver), [left, top, right, bottom] = region;
      const point: NativePoint = [(left + right) / 2, (top + bottom) / 2];
      const action: NativeCommand = stage === 0 ? { action_ref: 'ACTION6', data: { x: point[0], y: point[1] } }
        : { action_ref: state.input, data: {} };
      const strategy = stage === 0 ? 'bind_piece_in_coupled_pair' : stage === 1 ? 'rotate_out_of_coupling_axis' : 'confirm_outward_pair_motion';
      const label = observedPolePairStrategies[strategy], ref = observation.observation_ref, parent = 'G_official_completion';
      const evidence: [string, ...string[]] = [ref, ...new Set(memory.refs.filter(value => value !== ref))];
      const binding = stage === 0 ? await ObservedInputDomain.makeLocusWitness(observation, rows, point, { reason: label, evidence }) : null;
      const goal = { kind: 'settle_coupled_pair_at_marked_destination', scope: ref.split(':revision:', 1)[0]!,
        subjects: ['selected_piece', 'coupled_partner', 'marked_destination'], parentObjective: parent,
        satisfactionContract: 'verify_projected_settled_positions_and_official_progress' };
      const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence };
      const id = 'coupled-pair:' + need.id, actions = [action];
      return { status: 'proposed', kind: observedPolePairId, actions, local: state, was, needId: need.id,
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        steps: [{ action, ...(binding ? { point_binding: binding } : {}), expected_after: stage === 2 ? state.expected : null,
          resolutionExplanation: { ...pairExplanation(state, evidence), choice: polePairRationale({ stage, driver: state.driver, partner: state.partner,
            goal: layout.goal, expected: state.expected, turn: memory.turns[state.input]!, priorRef: state.returnRef, pieces: was }, [...new Set([...evidence, ...(state.returnRef ? [state.returnRef] : [])])]) } }],
        sicSituationCard: { strategy, mode: 'solving', need: 'Settle one piece on the marked destination', situation: label, evidence, agenda: [],
          selected: region, partner: box(layout.grid, state.partner), destination: box(layout.grid, layout.goal) },
        question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${parent}`] }],
        sicLocalDecision: { strategy, objective: { id, label, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, _packet, observation) {
      const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref;
      return { admitted, reason: admitted ? 'current_coupled_pair_bound' : 'coupled_pair_context_changed' };
    },
    after(proposal, _index, before, after, first, second, frames = []) {
      if (after.levels_completed > before.levels_completed) {
        return { matched: true, seal_prefix: true, reason: 'official_boundary',
          ...poleTurnObservation(proposal, before, after, first, second, frames), sic_need: { id: proposal.needId, status: 'satisfied' } };
      }
      const contradicted = { matched: false, seal_prefix: true, reason: 'orientation_or_motion_prediction_contradicted',
        observed: 'The selection, orientation or settled positions differ from the forecast. SIC discards this continuation.' };
      if (isNetworkProposal(proposal)) {
        const { step, network: { layout } } = proposal, result = readNetworkReturn(step, second, layout);
        if (!result.matched) return contradicted;
        return { matched: true, seal_prefix: true, reason: step.probe ? 'coupled_rotation_measured' : 'expected_orientation_and_motion_confirmed',
          ...poleTurnObservation(proposal, before, after, first, second, frames),
          observed: describeNetworkReturn(step, first, layout, result) };
      }
      if (!witness || !confirmPairReturn(proposal, second, witness.turns)) return contradicted;
      const pairReturns = [
        'The intended piece gained the selection mark. Both pieces kept their positions and orientations.',
        'The selected piece turned out of line and its partner held its orientation. Both stayed in their original cells.',
        'The two pieces reached their projected positions. A piece occupies the marked cell. The game has yet to record completion.',
      ];
      return { matched: true, seal_prefix: true, reason: 'expected_orientation_and_motion_confirmed', observed: pairReturns[proposal.local.stage] };
    },
    record(before, after, action, first, second, proposal, _index, frames) {
      if (!witness) return { events: [] };
      const layout = isNetworkProposal(proposal) ? proposal.network.layout : proposal.local.layout;
      const completion = after.levels_completed > before.levels_completed ? coupledCompletion(layout, first, frames) : undefined;
      if (after.levels_completed > before.levels_completed && frames.some(frame => observedGoalContact(frame, layout))) {
        const demonstratedOutward = witness.rotationOnly && !isNetworkProposal(proposal) && proposal.local.stage === 2
          && frames.some(frame => confirmPairReturn(proposal, frame, witness!.turns));
        witness = { ...witness, epoch: after.level_epoch, refs: [...witness.refs.slice(-4), after.observation_ref] };
        if (demonstratedOutward) delete witness.rotationOnly;
      }
      if (before.level_epoch !== after.level_epoch) return { events: [], ...completion };
      if (isNetworkProposal(proposal)) {
        const { continuation: _pending, ...prior } = proposal.network;
        const { matched, quarter, actual, pieces } = readNetworkReturn(proposal.step, second, layout);
        network = { ...prior, refs: [...prior.refs.slice(-4), after.observation_ref],
          rejected: matched ? prior.rejected : [...prior.rejected.slice(-30), proposal.attempt],
          ...(matched && proposal.follow?.length ? { continuation: { arrangement: actual, steps: proposal.follow } } : {}) };
        if (quarter !== undefined) witness = { ...witness, turns: { ...witness.turns, [action.action_ref]: quarter },
          refs: [...witness.refs.slice(-4), after.observation_ref] };
        if (!matched) return { events: [], ...completion };
        const startingPieces = readPieces(first, layout);
        if (coupledPiecesKey(startingPieces) === actual) return { events: [], ...completion };
        const { grid, goal } = layout;
        const subject = proposal.step.focus;
        const focus: NativeBoardFocus[] = [{ label: 'Piece affected by the command', box: box(grid, subject) },
          { label: 'Marked destination', box: box(grid, goal) }];
        const moved = pieces.filter(piece => !samePoint(piece.point, goal)
          && !startingPieces.some(prior => samePoint(prior.point, piece.point)));
        for (const [index, piece] of moved.entries()) focus.push({
          label: moved.length === 1 ? 'Newly occupied cell' : `Newly occupied cell ${index + 1}`, box: box(grid, piece.point),
        });
        const bounds = encloseReturnRegions(box(grid, goal),
          [...startingPieces, ...pieces].map(piece => box(grid, piece.point)));
        const trial = observedCompletionFrame(frames, bounds,
          rows => coupledPiecesKey(readPieces(rows, layout)) === actual);
        return { events: [], ...completion, reviewEvidence: describeNetworkReturn(proposal.step, first, layout, { matched, quarter, actual, pieces }),
          ...(trial ? { resolutionAnimation: { ...trial, comparison: 'tracked_sites' as const, focus } } : {}) };
      }
      const changed = confirmPairReturn(proposal, second, witness.turns), previous = proposal.local;
      local = { ...previous, stage: previous.stage === 0 ? 1 : 2, stopped: !changed || previous.stage === 2, ...(changed ? { returnRef: after.observation_ref } : {}) };
      return { events: [], ...completion };
    },
    state: () => ({ training, witness, local, network }),
    restore(value: NativeRecord) {
      training = structuredClone((value.training as Training | undefined) ?? null);
      witness = structuredClone((value.witness as Witness | undefined) ?? null);
      local = structuredClone((value.local as Local | undefined) ?? null);
      network = structuredClone((value.network as Network | undefined) ?? null);
    },
  };
}
