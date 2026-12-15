import { cellCenter as at, cellBounds as box, cellAt, swapRows, type AxisGrid as Grid } from './axis-grid.ts';
import { acquireContact, contactUse, reuseContact, type ContactLesson, type ContactUse } from './line-contact.ts';
import { phasePlan } from './decision-phases.ts';
import { responseTrials, reviewResponses, compareResponseTrials, reviewReactionTrials, type ResponseTrial } from './response-trials.ts';
import { continuity, responses, type Influence } from './interaction-questions.ts';
import { geometricComponents, ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { observedCompletionFrame, observedTrackedRegions } from './completion-evidence.ts';
import { navigationPrimitives, resolveNavigationPrimitives } from './navigation-primitives.ts';
import { sicNeedId } from './need-identity.ts';
import { railTransferChoice, type RailChoiceFacts } from './choice-rail-transfer-rationale.ts';
import type { NativeCommand, NativeExecution, NativeFamily, NativeObservation, NativeProposal, NativeRows } from '../logos-engine/v6-native-types.ts';

export const observedRailTransfersId = 'sic_follow_visible_rail_transfers';

type Cell = { col: number; row: number };
type Tile = Cell & { role: 'rail' | 'rear' | 'front' | 'arm' | 'bay' | 'slot' | 'box'; paint: number; shape?: string; direction?: number };
type Bay = { box: string | null; slot: string | null; alreadyFilled: boolean };
type Train = Cell & { length: number; bays: Bay[] };
type Board = { grid: Grid; trains: Train[]; rails: Cell[]; arms: (Cell & { dy: number })[]; stock: (Cell & { box: string | null })[] };
type Witness = { epoch: number; grid: Grid; wins: number; evidence: string[]; pending?: boolean; lesson?: ContactLesson };
type Move = { train: number; rail: Cell; col: number; travel: number };
type Projection = { trains: Train[]; stock: Board['stock']; exposed: number; filled: number; disturbed: number; transfers: number; arms: Cell[] };
type TransferEvidence = { source: Cell; arm: Cell; destination: Cell; load: string; fills: boolean; exposes: boolean };
type Route = { moves: Move[]; purpose: 'expose' | 'fill' };
type Choice = { move: Move; prediction: Projection; continuation?: Route };
type RailSelection = 'retained' | 'immediate' | 'preparation';
type Proposal = NativeProposal & { move: Move; projection: Projection; needId: string; grid: Grid; continuation?: Route;
  contact: ContactUse; roleProof?: string[]; effect?: TransferEvidence; responseTests?: ResponseTrial[];
  responseChoice?: ReturnType<typeof compareResponseTrials> };

const key = ({ col, row }: Cell) => `${col},${row}`;

function tiles(rows: NativeRows, grid: Grid, empty: number) {
  const { x, y, pitch } = grid, end = pitch - 1, middle = Math.floor(pitch / 2);
  const result: Tile[] = [];
  for (let py = y; py + pitch <= rows.length; py += pitch) for (let px = x; px + pitch <= rows[0]!.length; px += pitch) {
    const patch = rows.slice(py, py + pitch).map(line => line.slice(px, px + pitch));
    const profile = patch.map(line => line.filter(color => color !== empty).length), central = patch[middle]!;
    const loc = { col: (px - x) / pitch, row: (py - y) / pitch };
    const perimeter = patch.flatMap((line, i) => i === 0 || i === end ? line : [line[0]!, line[end]!]);
    const inner = patch.slice(1, end).flatMap(line => line.slice(1, end));
    const paint = perimeter[0]!, center = central[middle]!;
    if (profile[0] === 0 && profile[end] === 0 && profile[middle - 1] === pitch && profile[middle + 1] === pitch
      && profile[middle] === 2 && patch[middle - 1]!.every((color, i) => color === patch[middle + 1]![i])) {
      result.push({ ...loc, role: 'rail', paint: patch[middle - 1]![middle]! });
    } else if (paint !== empty && perimeter.every(color => color === paint)) {
      const colors = new Set(inner);
      if (colors.size === 1 && colors.has(empty)) result.push({ ...loc, role: 'bay', paint });
      else if (colors.size === 2 && colors.has(paint)) {
        result.push({ ...loc, role: colors.has(empty) ? 'box' : 'slot', paint,
          shape: inner.map(color => Number(colors.has(empty) ? color === empty : color !== paint)).join('') });
      }
    } else if (profile[middle] === pitch && profile[0] === 2 && profile[end] === 2
      && profile[middle - 1] === pitch - 2 && profile[middle + 1] === pitch - 2
      && central.slice(1, end).every(color => color === center)) {
      if (central[0] === center && central[end] !== center) result.push({ ...loc, role: 'rear', paint: center });
      else if (central[end] === center && central[0] !== center) result.push({ ...loc, role: 'front', paint: center });
    } else if (central.every(color => color === center) && center !== empty
      && ((profile[0] === 1 && profile[end] === 2) || (profile[0] === 2 && profile[end] === 1))) {
      const direction = profile[0] === 1 ? 1 : -1;
      const stem = patch[direction > 0 ? 0 : end]!, arms = patch[direction > 0 ? end : 0]!;
      if (stem[middle] === center && arms[0] === center && arms[end] === center) {
        result.push({ ...loc, role: 'arm', paint: center, direction });
      }
    }
  }
  return result;
}

function readBoard(rows: NativeRows, grid: Grid, empty: number): Board | null {
  const measures = tiles(rows, grid, empty), indexed = new Map(measures.map(tile => [key(tile), tile]));
  const arms = measures.flatMap(tile => tile.role === 'arm' && tile.direction ? [{ col: tile.col, row: tile.row, dy: tile.direction }] : []);
  const rails = measures.filter(tile => tile.role === 'rail').map(({ col, row }) => ({ col, row }));
  if (!arms.length || rails.length < 2) return null;
  const trains: Train[] = [], manifests: Tile[][] = [];
  for (const rear of measures.filter(tile => tile.role === 'rear')) {
    const bays: Tile[] = [];
    for (let col = rear.col + 1; ; col++) {
      const tile = indexed.get(key({ row: rear.row, col }));
      if (!tile) return null;
      if (tile.role === 'front' && tile.paint === rear.paint && bays.length) {
        trains.push({ row: rear.row, col: rear.col, length: col - rear.col + 1, bays: [] });
        manifests.push(bays);
        break;
      }
      if (tile.role !== 'box' && tile.role !== 'bay' && tile.role !== 'slot') return null;
      bays.push(tile);
    }
  }
  if (!trains.length || trains.length !== measures.filter(tile => tile.role === 'front').length || trains.length > 10) return null;
  const payload = measures.filter(tile => tile.role === 'box'), colors = new Map<number, number>();
  for (const tile of payload) colors.set(tile.paint, (colors.get(tile.paint) ?? 0) + 1);
  const ordered = [...colors].sort((a, b) => b[1] - a[1]);
  if (!ordered[0] || ordered[0][1] === ordered[1]?.[1]) return null;
  const normal = ordered[0][0];
  const onTrain = (cell: Cell) => trains.some(t => t.row === cell.row && cell.col >= t.col && cell.col < t.col + t.length);
  const stock = payload.filter(tile => !onTrain(tile) && tile.paint === normal
    && arms.some(arm => tile.col === arm.col && tile.row === arm.row - arm.dy))
    .map(({ row, col, shape }) => ({ row, col, box: shape! }));
  trains.forEach((train, i) => {
    train.bays = manifests[i]!.map(tile => ({
      box: tile.role === 'box' ? tile.shape! : null,
      slot: tile.role === 'slot' ? tile.shape! : tile.role === 'box' && tile.paint !== normal ? 'hidden' : null,
      alreadyFilled: tile.role === 'box' && tile.paint === normal,
    }));
    for (let col = train.col; col < train.col + train.length; col++) rails.push({ col, row: train.row });
  });
  return { grid, trains, rails, arms, stock };
}

function findBoard(rows: NativeRows, known?: Grid): Board | null {
  const components = geometricComponents(rows), empty = [...components].sort((a, b) => b.area - a.area)[0]?.color;
  if (empty === undefined) return null;
  if (known) return readBoard(known.columns ? swapRows(rows) : rows, known, empty);
  const pitches = [...new Set(components.flatMap(({ bbox: [l, t, r, b], area }) => {
    const width = r - l + 1, height = b - t + 1;
    return width === height && width >= 5 && width <= 9 && width % 2 === 1 && area >= 4 * (width - 1) ? [width] : [];
  }))];
  const boards: Board[] = [];
  if (!pitches.length) return null;
  const vertical = swapRows(rows);
  for (const pitch of pitches) for (let x = 0; x < pitch; x++) for (let y = 0; y < pitch; y++) {
    const along = readBoard(rows, { x, y, pitch }, empty);
    const across = readBoard(vertical, { x, y, pitch, columns: true }, empty);
    if (along) boards.push(along);
    if (across) boards.push(across);
    if (boards.length > 1) return null;
  }
  return boards.length === 1 ? boards[0]! : null;
}

// Re-read the exact public frame for a displayed observation using the
// same geometry as record(). No planning or future command enters this read.
export { findBoard as readRailReturnBoard };

// Normalise horizontal contacts left to right. Every segment has two
// distinct boundaries. Direction of travel is chosen separately.
function track(source: string, board: Board) {
  const links = continuity(source, board.rails.map(cell => ({
    id: key(cell), start: key(cell), end: key({ row: cell.row, col: cell.col + 1 }),
  })));
  const connected = new Set(links.map(q => q.probe[2]!));
  return { links, connected };
}

function moves(board: Board, connected: ReadonlySet<string>): Move[] {
  const occupied = (cell: Cell) => board.trains.some(t => t.row === cell.row && t.col <= cell.col && cell.col < t.col + t.length);
  return board.rails.flatMap(button => {
    if (occupied(button)) return [];
    const candidates = board.trains.flatMap((train, i) => {
      if (train.row !== button.row) return [];
      const col = button.col < train.col ? button.col : button.col - train.length + 1;
      const first = Math.min(train.col, col), last = Math.max(train.col, col) + train.length - 1;
      for (let j = first; j <= last; j++) {
        if (j > first && !connected.has(key({ row: train.row, col: j })) || (j < train.col || j >= train.col + train.length) && occupied({ row: train.row, col: j })) return [];
      }
      return [{ train: i, rail: button, col, travel: Math.abs(col - train.col) }];
    }).sort((a, b) => a.travel - b.travel);
    return candidates[0] && candidates[0].travel !== candidates[1]?.travel ? [candidates[0]] : [];
  });
}

function project(board: Board, move: Move, evidence?: TransferEvidence[]): Projection | null {
  const trains = board.trains.map(train => ({ ...train, bays: train.bays.map(bay => ({ ...bay })) }));
  const stock = board.stock.map(crate => ({ ...crate }));
  trains[move.train]!.col = move.col;
  const slots = new Map<string, Bay>();
  for (const train of trains) train.bays.forEach((bay, i) => slots.set(key({ row: train.row, col: train.col + i + 1 }), bay));
  const parked = new Map(stock.map(crate => [key(crate), crate]));
  let transfers = 0;
  const used = new Map<string, Cell>();
  const signatures = new Set<string>();
  for (;;) {
    const signature = JSON.stringify([trains.map(train => train.bays.map(bay => bay.box)), stock.map(crate => crate.box)]);
    if (signatures.has(signature) || signatures.size >= 48) return null;
    signatures.add(signature);
    const wave = board.arms.flatMap(({ row, col, dy }) => {
      const source = key({ row: row - dy, col }), from = slots.get(source) ?? parked.get(source);
      const to = slots.get(key({ row: row + dy, col }));
      return from?.box && to && !to.box ? [{ from, to, arm: { row, col }, dy }] : [];
    });
    if (!wave.length) break;
    if (new Set(wave.map(entry => entry.from)).size !== wave.length || new Set(wave.map(entry => entry.to)).size !== wave.length) return null;
    for (const { from, to, arm, dy } of wave) {
      if (evidence && from.box) evidence.push({
        source: { row: arm.row - dy, col: arm.col }, arm, destination: { row: arm.row + dy, col: arm.col },
        load: from.box, fills: from.box === to.slot, exposes: 'slot' in from && from.slot === 'hidden',
      });
      to.box = from.box;
      from.box = null;
      transfers++;
      used.set(key(arm), arm);
    }
  }
  const bays = trains.flatMap(train => train.bays);
  return { trains, stock, transfers, arms: [...used.values()],
    exposed: bays.filter(bay => bay.slot === 'hidden' && !bay.box).length,
    filled: bays.filter(bay => bay.slot !== null && bay.box === bay.slot).length,
    disturbed: bays.filter(bay => bay.alreadyFilled && !bay.box).length };
}

type TransferBay = { train: number; index: number; row: number; offset: number; left: number; right: number; slot: Bay['slot'] };
type TransferSource = TransferBay | { stock: number; row: number; col: number };
type TransferLink = { from: number; to: number; fromCol: number; toCol: number };

function transferRank(start: Board) {
  const rails = new Set(start.rails.map(key));
  const bays = start.trains.flatMap((train, i): TransferBay[] => {
    const { row } = train;
    let left = train.col, right = train.col;
    while (rails.has(key({ row, col: left - 1 }))) left--;
    while (rails.has(key({ row, col: right + train.length }))) right++;
    return train.bays.map((bay, index) => ({ train: i, index, row, offset: index + 1, left, right, slot: bay.slot }));
  });
  const sources: TransferSource[] = [...bays, ...start.stock.map(({ row, col }, stock) => ({ row, col, stock }))];
  const links = start.arms.flatMap(({ row, col, dy }): TransferLink[] => {
    const reaches = (site: TransferSource, lane: number) => site.row === lane
      && ('stock' in site ? site.col === col : site.left <= col - site.offset && col - site.offset <= site.right);
    return sources.flatMap((source, from) => reaches(source, row - dy) ? bays.flatMap((target, to) =>
      reaches(target, row + dy) ? [{ from, to, fromCol: col - ('stock' in source ? 0 : source.offset), toCol: col - target.offset }] : []) : []);
  });
  const goals = bays.flatMap(({ slot }, index) => {
    if (!slot) return [];
    if (slot === 'hidden') return [{ index, slot, options: links.filter(link => link.from === index).map(link => ({ ...link, distance: 0 })) }];
    const distance = sources.map((_, source) => source === index ? 0 : Infinity);
    // Relax the train positions and bay occupancy to rank routes by possible transfers.
    // Each actual move still uses the exact rail and transfer model.
    for (let i = 1; i < sources.length; i++) for (const { from, to } of links) {
      distance[from] = Math.min(distance[from]!, distance[to]! + 1);
    }
    return [{ index, slot, options: links.filter(({ to }) => Number.isFinite(distance[to])).map(link => ({ ...link, distance: distance[link.to]! })) }];
  });
  return (board: Board) => {
    const cargo = sources.map(site => 'stock' in site ? board.stock[site.stock]!.box : board.trains[site.train]!.bays[site.index]!.box);
    let best = sources.length + 3;
    for (const { index, slot, options } of goals) {
      if (cargo[index] === slot) continue;
      for (const { from, to, fromCol, toCol, distance } of options) {
        if (slot === 'hidden' ? !cargo[from] : cargo[from] !== slot) continue;
        const source = sources[from]!, target = bays[to]!;
        const misaligned = Number(!('stock' in source) && board.trains[source.train]!.col !== fromCol)
          + Number(board.trains[target.train]!.col !== toCol);
        best = Math.min(best, distance + Math.max(1, misaligned) + Number(!!cargo[to]));
      }
    }
    return best;
  };
}

type RouteNode = { board: Board; path: Move[] };

async function planTransfers(start: Board, connected: ReadonlySet<string>, execution?: NativeExecution): Promise<Route | null> {
  if (!start.trains.some(train => train.bays.some(bay => bay.slot))) return null;
  const rank = transferRank(start), frontier = new Map<number, RouteNode[]>(), bestDepth = new Map<string, number>();
  const maxDepth = Math.min(12, execution?.remainingLevelActions ?? Infinity);
  function visit(board: Board, path: Move[]) {
    const signature = JSON.stringify([board.trains.map(train => [train.col, ...train.bays.map(bay => bay.box)]), board.stock.map(crate => crate.box)]);
    if (path.length >= (bestDepth.get(signature) ?? Infinity) || bestDepth.size >= 18_000) return;
    bestDepth.set(signature, path.length);
    const priority = path.length + 3 * rank(board), bucket = frontier.get(priority) ?? [];
    if (!frontier.has(priority)) frontier.set(priority, bucket);
    bucket.push({ board, path });
  }
  visit(start, []);
  for (let expanded = 0; frontier.size && expanded < 2_000; expanded++) {
    if (execution && expanded > 0 && expanded % 32 === 0) await execution.yieldControl();
    if (execution?.signal?.aborted || (execution?.now?.() ?? performance.now()) >= (execution?.deadlineMs ?? Infinity)) return null;
    const priority = Math.min(...frontier.keys()), bucket = frontier.get(priority)!;
    const { board, path } = bucket.pop()!;
    if (!bucket.length) frontier.delete(priority);
    if (path.length >= maxDepth) continue;
    for (const move of moves(board, connected)) {
      const prediction = project(board, move);
      if (!prediction) continue;
      const route = [...path, move];
      if (prediction.exposed || prediction.filled) return { moves: route, purpose: prediction.exposed ? 'expose' : 'fill' };
      visit({ ...board, trains: prediction.trains, stock: prediction.stock }, route);
    }
  }
  return null;
}

function nextOnRoute(board: Board, available: Move[], route: Route | null): Choice | null {
  const step = route?.moves[0];
  if (!step || !route) return null;
  const move = available.find(candidate => candidate.train === step.train && key(candidate.rail) === key(step.rail) && candidate.col === step.col);
  if (!move) return null;
  const prediction = project(board, move);
  if (!prediction || route.moves.length === 1 && !(prediction.exposed || prediction.filled)) return null;
  return { move, prediction, ...(route.moves.length > 1 ? { continuation: { ...route, moves: route.moves.slice(1) } } : {}) };
}

function matches(board: Board, projection: Projection) {
  const expectedStock = projection.stock.filter(crate => crate.box);
  return board.stock.length === expectedStock.length && expectedStock.every(crate => board.stock.some(actual =>
    actual.row === crate.row && actual.col === crate.col && actual.box === crate.box))
    && board.trains.length === projection.trains.length && projection.trains.every(train => {
    const observed = board.trains.find(item => item.row === train.row && item.col === train.col && item.length === train.length);
    return observed && observed.bays.every((bay, i) => bay.box === train.bays[i]!.box
      && (train.bays[i]!.slot !== train.bays[i]!.box || !bay.box || bay.slot !== 'hidden')
      && (train.bays[i]!.slot !== 'hidden' || !!train.bays[i]!.box || bay.slot !== null));
  });
}

const countOf = (count: number, single: string) => count === 1 ? `one ${single}` : `${count} ${single}s`;
const railLocation = (grid: Grid, { row, col }: Cell) => grid.columns
  ? `row ${col + 1}, column ${row + 1}` : `row ${row + 1}, column ${col + 1}`;
function projectedBay(trains: readonly Train[], { row, col }: Cell) {
  const train = trains.find(train => train.row === row && col > train.col && col < train.col + train.length);
  return train?.bays[col - train.col - 1];
}

function railTransferEvidence(board: Board, { move, prediction }: Choice) {
  if (!prediction.transfers) return;
  const trace: TransferEvidence[] = [];
  project(board, move, trace);
  const settled = trace.filter(effect => projectedBay(prediction.trains, effect.destination)?.box === effect.load).reverse();
  return settled.find(effect => effect.fills)
    ?? settled.find(effect => effect.exposes && !projectedBay(prediction.trains, effect.source)?.box);
}

function transferFocus(grid: Grid, effect: TransferEvidence) {
  return [{ label: effect.exposes ? 'Slot to uncover' : 'Load position at the projected alignment', box: box(grid, effect.source) },
    { label: 'Transfer arm', box: box(grid, effect.arm) },
    { label: effect.fills ? 'Matching receiving slot' : 'Position for the removed load', box: box(grid, effect.destination) }];
}
const compareRailEffects = (a: Choice, b: Choice) => b.prediction.filled - a.prediction.filled || b.prediction.exposed - a.prediction.exposed
  || a.prediction.disturbed - b.prediction.disturbed || b.prediction.transfers - a.prediction.transfers
  || a.move.travel - b.move.travel || a.move.rail.row - b.move.rail.row;

// Keep the progress and preservation criteria of the spatial reader. A
// response can displace only the arbitrary ordering of equivalent moves.
function equalRailPurpose(a: Choice, b: Choice) {
  const p=a.prediction, q=b.prediction;
  if (p.filled!==q.filled || p.exposed!==q.exposed || p.disturbed!==q.disturbed ||
      p.transfers!==q.transfers || a.move.travel!==b.move.travel) return false;
  return p.trains.every((train,i)=>train.bays.every((bay,j)=>{
    const other=q.trains[i]?.bays[j];
    return !!other && (!bay.alreadyFilled || bay.box===other.box);
  }));
}

function chooseRailResponse(source: string, board: Board, tests: ResponseTrial[], primary: Choice,
  selection: RailSelection, ordered: Choice[]) {
  if (!tests.length) return;
  const sameGoal=selection==='immediate'?ordered.filter(c=>equalRailPurpose(primary,c)):[primary];
  const m=primary.move;
  // Run the observed transfer rule without changing any carrier position.
  // This is the prediction of a rival model, not an available wait action.
  const fixed=project(board,{...m,col:board.trains[m.train]!.col,travel:0});
  const independent=fixed?observedExchanges(board,{...board,trains:fixed.trains}):null;
  const comparison=compareResponseTrials(source,tests,sameGoal.map(c=>key(c.move.rail)),independent);
  if (!comparison) return;
  const choice=sameGoal.find(c=>key(c.move.rail)===comparison.selected.input);
  if (!choice) return;
  return {choice,comparison};
}

function responseFacts(board: Board, tests: ResponseTrial[], selected: NonNullable<ReturnType<typeof compareResponseTrials>>,
  before: string): NonNullable<RailChoiceFacts['response']> {
  const trial = selected.selected;
  const recipients = board.trains.filter((_,i)=>tests.some(q=>q.to==='train/'+i &&
    trial.tests.some(t=>t.contrast && t.subject===JSON.stringify([q.from,q.to]))));
  return { before, at: selected.source, changed: selected.default !== trial.input, predictions: trial.tests, recipients };
}

function railPreference(selected: Choice, alternative?: Choice) {
  if (!alternative) return 'This is the only projected alignment available.';
  const first = selected.prediction, other = alternative.prediction;
  if (first.filled !== other.filled) return 'It fills more slots than the next-ranked alignment.';
  if (first.exposed !== other.exposed) return 'It uncovers more slots than the next-ranked alignment.';
  if (first.disturbed !== other.disturbed) return 'It leaves more already placed loads in position than the next-ranked alignment.';
  if (first.transfers !== other.transfers) return `Both alignments make the same progress toward the slots. The selected one projects ${first.transfers} transfers and the next-ranked one projects ${other.transfers}.`;
  if (selected.move.travel !== alternative.move.travel) return 'Both alignments project the same effects. This one needs a shorter shift.';
  return 'The projected effects and travel are tied. The search uses the earlier rail in its order.';
}

function retainedRailChoiceFacts(choice: Choice, board: Board, selection: RailSelection,
  options: readonly Choice[], effect: TransferEvidence | undefined, retainedReturn: string | null): RailChoiceFacts {
  const { move, prediction, continuation } = choice;
  const transferTrace: TransferEvidence[] = [];
  project(board, move, transferTrace);
  let rest: RailChoiceFacts['continuation'] = null;
  if (continuation?.moves[0]) {
    const next = continuation.moves[0];
    const nextBefore = prediction.trains[next.train]!;
    let projected: Board = { ...board, trains: prediction.trains, stock: prediction.stock };
    const nextTransfers: TransferEvidence[] = [];
    const nextPrediction = project(projected, next, nextTransfers);
    let terminalEffect: TransferEvidence | null = null;
    let firstRetainedReception: NonNullable<RailChoiceFacts['continuation']>['firstRetainedReception'] = null;
    let currentPlacementRetained = true;
    for (const [index, following] of continuation.moves.entries()) {
      if (following.train === move.train) currentPlacementRetained = false;
      const transfers: TransferEvidence[] = [];
      const forecast = project(projected, following, transfers);
      if (!forecast) break;
      if (currentPlacementRetained && !firstRetainedReception) {
        const carrier = forecast.trains[move.train]!;
        const reception = transfers.find((transfer, order) =>
          projectedBay([carrier], transfer.destination)?.box === transfer.load
          && !transfers.slice(order + 1).some(later => key(later.source) === key(transfer.destination)));
        // This is a reception retained at the end of the projected command on
        // the carrier positioned now, not an intermediate wave or a later pose.
        if (reception) firstRetainedReception = { afterMoves: index + 1, effect: reception };
      }
      terminalEffect = railTransferEvidence(projected, { move: following, prediction: forecast }) ?? terminalEffect;
      projected = { ...projected, trains: forecast.trains, stock: forecast.stock };
    }
    if (nextPrediction) rest = { ...continuation, nextBefore, nextAfter: nextPrediction.trains[next.train]!, nextTransfers, firstRetainedReception, terminalEffect };
  }
  return {
    grid: board.grid, sourceBoard: { trains: board.trains, arms: board.arms, rails: board.rails, stock: board.stock },
    before: board.trains[move.train]!, after: prediction.trains[move.train]!, move, selection,
    prediction: { filled: prediction.filled, exposed: prediction.exposed, disturbed: prediction.disturbed,
      transfers: prediction.transfers, arms: prediction.arms },
    effect: effect ?? null, transferTrace,
    exposedSites: transferTrace.filter(item => item.exposes && !projectedBay(prediction.trains, item.source)?.box).map(item => item.source),
    alternatives: options.filter(option => key(option.move.rail) !== key(move.rail)).sort(compareRailEffects).map(option => ({
      move: option.move, filled: option.prediction.filled, exposed: option.prediction.exposed,
      disturbed: option.prediction.disturbed, transfers: option.prediction.transfers,
    })),
    continuation: rest,
    // A retained route is assigned only after record() matches the preceding return.
    retainedReturn: selection === 'retained' ? retainedReturn : null,
  };
}

function railReturnFacts(proposal: Proposal, before: NativeObservation, after: NativeObservation,
  observed: Board | null, origin: Board | null, frameIndex: number | null = null, settled: Board | null = observed) {
  // Unlike the completion animation, a response is checked on the settled
  // public observation. Selecting a frame by prediction could hide a failure.
  const tests = proposal.responseTests;
  const comparable = tests?.length && origin && settled && before.level_epoch === after.level_epoch
    && origin.trains.length === settled.trains.length
    && origin.trains.every((t, i) => {
      const seen = settled.trains[i]!;
      return t.row === seen.row && t.length === seen.length && seen.col === (proposal.move.train === i ? proposal.move.col : t.col);
    }) && origin.arms.length === settled.arms.length && origin.arms.every(a => settled.arms.some(b =>
      a.row === b.row && a.col === b.col && a.dy === b.dy));
  const responses = tests?.length ? reviewResponses(before.observation_ref, tests, key(proposal.move.rail),
    comparable ? observedExchanges(origin, settled) : null) : [];
  const reactions = reviewReactionTrials(proposal.responseChoice, before.observation_ref, key(proposal.move.rail), responses,after.observation_ref);
  const confirmed = !!observed && matches(observed, proposal.projection);
  return {
    schema: 'sic.rail-transfer-return.v1', kind: 'rail_transfer_return',
    beforeObservationRef: before.observation_ref, afterObservationRef: after.observation_ref,
    grid: proposal.grid, move: proposal.move, expected: proposal.projection,
    observed, confirmed, effect: proposal.effect ?? null,
    ...(responses.length ? { responses } : {}), ...(reactions.length ? { reactions } : {}),
    officialCompleted: after.levels_completed > before.levels_completed, frameIndex,
  };
}

function explainRailMove(choice: Choice, board: Board, selection: RailSelection, options: readonly Choice[], effect?: TransferEvidence, changed=false) {
  const { move, prediction, continuation } = choice;
  const backwards = move.col < board.trains[move.train]!.col;
  const direction = board.grid.columns ? (backwards ? 'top' : 'bottom') : backwards ? 'left' : 'right';
  const named = effect && `The arm at ${railLocation(board.grid, effect.arm)} is expected to move the load from ${railLocation(board.grid, effect.source)} to ${railLocation(board.grid, effect.destination)}${effect.fills ? ', filling its matching slot' : ', uncovering the slot beneath it'}.`;
  const effects = named ?? (prediction.filled ? `This alignment should let a transfer arm move a matching shape into ${countOf(prediction.filled, 'receiving slot')}.`
    : prediction.exposed ? `This alignment should give a transfer arm somewhere to put the obstructing load and uncover ${countOf(prediction.exposed, 'slot')}.`
      : `After this shift, the prepared route needs ${countOf(continuation?.moves.length ?? 0, 'move')} to ${continuation?.purpose === 'expose' ? 'uncover a slot' : 'bring a matching shape to a slot'}.`);
  const shift = `Check whether the train moves ${countOf(move.travel, 'rail cell')} to the ${direction}, with its rear at ${railLocation(board.grid, { col: move.col, row: move.rail.row })}.`;
  const arm = prediction.arms[0];
  const expected = arm ? `${shift} Look for ${countOf(prediction.transfers, 'load transfer')}, including at the arm at ${railLocation(board.grid, arm)}.`
    : `${shift} The loads should stay in their current places on the moving trains.`;
  const ranked = options.filter(option => key(option.move.rail) !== key(move.rail)).sort(compareRailEffects).slice(0, 4);
  const priority = selection === 'retained' ? 'This continues the prepared route.'
    : selection === 'preparation' ? 'No available shift is projected to fill or uncover a slot in one move.'
      : changed ? '' : railPreference(choice, ranked[0]);
  const alternatives = ranked.map(alternative => {
    const { move: other, prediction: result } = alternative;
    const forecast = result.filled || result.exposed
      ? `This alignment projects ${result.filled} slots filled and ${result.exposed} uncovered.`
      : 'This alignment projects no slot filled or uncovered on this move.';
    const preserving = result.disturbed ? ` It would also move ${countOf(result.disturbed, 'already placed load')} out of place.` : '';
    const distance = ` It projects ${result.transfers} transfers over a shift of ${countOf(other.travel, 'rail cell')}.`;
    return { id: `Use the rail at ${railLocation(board.grid, other.rail)}`, applicability: 'applicable', result: 'lower_priority',
      reason: forecast + preserving + distance };
  });
  return { why: priority ? `${effects} ${priority}` : effects, expected, ...(alternatives.length ? { alternatives } : {}),
    boardFocus: [
      { label: 'Train before the click', box: box(board.grid, board.trains[move.train]!, board.trains[move.train]!.length) },
      { label: 'Rail clicked', box: box(board.grid, move.rail) },
      ...(effect ? transferFocus(board.grid, effect) : prediction.arms.map(arm => ({ label: 'Transfer arm to watch', box: box(board.grid, arm) }))),
    ] };
}

function observeCompletedTransfer({ grid, projection }: Proposal, first: NativeRows, frames: readonly NativeRows[]) {
  if (!projection.filled || !projection.transfers) return;
  const origin = findBoard(first, grid);
  if (!origin || matches(origin, projection)) return;
  const trains = [...origin.trains, ...projection.trains].map(train => box(grid, train, train.length));
  const bounds = encloseReturnRegions(trains[0]!, [...trains.slice(1), ...origin.stock.map(site => box(grid, site)),
    ...projection.arms.map(arm => box(grid, arm))]);
  return observedCompletionFrame(frames, bounds, frame => {
    const measured = findBoard(frame, grid);
    return !!measured && matches(measured, projection);
  });
}

// Bind both ends to observed changes on a single arm. A carrier can
// move but cannot pass another carrier on the same rail.
export function observedExchanges(before: Board, after: Board): Influence[] {
  if (before.trains.length !== after.trains.length || before.trains.some((t, i) =>
    t.row !== after.trains[i]!.row || t.length !== after.trains[i]!.length)) return [];
  function atBay(row: number, col: number) {
    const i = after.trains.findIndex(t => t.row === row && col > t.col && col <= t.col + t.bays.length);
    if (i < 0) return null;
    const j = col - after.trains[i]!.col - 1;
    return { id: 'train/' + i, prior: before.trains[i]!.bays[j]?.box, now: after.trains[i]!.bays[j]?.box };
  }
  return after.arms.flatMap(({ row, col, dy }) => {
    const a = atBay(row - dy, col), b = atBay(row + dy, col);
    if (!a?.prior || a.now !== null || b?.prior !== null || b.now !== a.prior) return [];
    if (!before.arms.some(arm => arm.col === col && arm.row === row && arm.dy === dy)) return [];
    return [{ from: a.id, to: b.id }];
  });
}

type Exchange = { before: string; ref: string; effects: Influence[] };
export function createSicObservedRailTransfers(): NativeFamily<Proposal> {
  let witness: Witness | null = null;
  let stopped: number | null = null;
  let continuation: Route | null = null;
  let exchange: Exchange | null = null;
  // Proof metadata only: it never decides which route is retained or executed.
  let continuationEvidence: string | null = null;
  function learn(before: NativeObservation, after: NativeObservation, command: NativeCommand, rows: NativeRows) {
    if (after.levels_completed <= before.levels_completed || command.action_ref !== 'ACTION6') return;
    const board = findBoard(rows);
    if (!board) return;
    const { grid } = board, { x, y } = command.data;
    if (typeof x !== 'number' || typeof y !== 'number') return;
    const clicked = cellAt(grid, x, y), { connected } = track(before.observation_ref, board);
    const move = moves(board, connected).find(m => key(m.rail) === key(clicked));
    if (!move) return;
    const use = contactUse(before.observation_ref, rows, command, {
      grid, control: move.rail, carrier: board.trains[move.train]!, position: move.col, connected,
    });
    const lesson = use && acquireContact(use, after.observation_ref);
    if (!lesson) return;
    const previous = witness?.epoch === before.level_epoch ? witness : null;
    witness = { epoch: after.level_epoch, grid, wins: (previous?.wins ?? 0) + 1, pending: true, lesson,
      evidence: [...(previous?.evidence.slice(-3) ?? []), before.observation_ref, after.observation_ref] };
  }
  return {
    id: observedRailTransfersId,
    observePublicOutcome(before, after, command, rows) {
      exchange = null;
      continuation = null;
      continuationEvidence = null;
      learn(before, after, command, rows);
    },
    async propose(observation, rows, _inputs, remaining, execution) {
      if (!witness || witness.wins < 2 || observation.level_epoch !== witness.epoch || observation.level_epoch === stopped
        || remaining < 1 || !observation.available_action_refs.includes('ACTION6')) return null;
      const board = findBoard(rows, witness.pending ? undefined : witness.grid);
      if (!board) return null;
      const network = track(observation.observation_ref, board);
      const available = moves(board, network.connected);
      const reciprocal = exchange?.ref === observation.observation_ref
        ? responses(exchange.ref, exchange.effects, available.map(move => 'train/' + move.train)) : [];
      const retained = nextOnRoute(board, available, continuation);
      const options = available.flatMap(move => {
        const prediction = project(board, move);
        return prediction ? [{ move, prediction }] : [];
      });
      const responseTests = reciprocal.length ? responseTrials(observation.observation_ref, reciprocal, options.map(({ move, prediction }) => ({
        input: key(move.rail), actor: 'train/' + move.train,
        projected: observedExchanges(board, { ...board, trains: prediction.trains }),
      }))) : [];
      const ranked = retained ? [] : options.filter(({ prediction }) => prediction.exposed || prediction.filled).sort(compareRailEffects);
      const immediate = ranked[0];
      const primary: Choice | null = retained || immediate || nextOnRoute(board, available, await planTransfers(board, network.connected, execution));
      if (!primary) return null;
      const selection: RailSelection = retained ? 'retained' : immediate ? 'immediate' : 'preparation';
      const response = exchange?.before && exchange.ref === observation.observation_ref
        ? chooseRailResponse(exchange.ref, board, responseTests, primary, selection, ranked) : undefined;
      const choice = response?.choice ?? primary;
      const { move, prediction, continuation: next } = choice, { grid } = board, point = at(grid, move.rail), [x, y] = point;
      const action = { action_ref: 'ACTION6', data: { x, y } }, actions = [action];
      const ref = observation.observation_ref, parent = 'G_official_completion';
      const contact = contactUse(ref, rows, action, {
        grid, control: move.rail, carrier: board.trains[move.train]!, position: move.col, connected: network.connected,
      });
      if (!contact) return null;
      const roleProof = witness.pending && witness.lesson ? reuseContact(witness.lesson, contact) : undefined;
      if (witness.pending && (!roleProof || !roleProof.every(r => witness!.evidence.includes(r)))) return null;
      const trial = response?.comparison.selected;
      const origin = trial?.tests.length && exchange?.before ? exchange.before : null;
      const evidence: [string, ...string[]] = [ref, ...witness.evidence, ...(origin && !witness.evidence.includes(origin) ? [origin] : []),
        ...(selection === 'retained' && continuationEvidence ? [continuationEvidence] : [])];
      const offer = { input: 'ACTION6', expected: point, evidence };
      const mode = execution?.reasoningMode ?? 'solving';
      const nav = resolveNavigationPrimitives({ mode, evidence, probe: prediction.exposed ? offer : null,
        access: prediction.exposed ? null : offer, interaction: null });
      const strategy = nav.selected?.id;
      if (!strategy) return null;
      const situation = prediction.exposed ? 'Move a train to clear the mismatched load and expose its receiving slot'
        : prediction.filled ? 'Align an empty receiving slot with a compatible load and the visible transfer arm'
          : next?.purpose === 'expose' ? 'Position a train so a later transfer can uncover a receiving slot'
            : 'Position a train so a compatible load can reach a receiving slot through the transfer arms';
      const pointBinding = await ObservedInputDomain.makeLocusWitness(observation, rows, point, { reason: situation, evidence });
      if (!pointBinding) return null;
      const goal = { kind: 'route_typed_loads_through_visible_transfers', scope: ref.split(':revision:', 1)[0]!,
        subjects: ['rail', 'transfer_arms', 'receiver_slots'], parentObjective: parent,
        satisfactionContract: 'predicted_train_and_load_placement_confirmed' };
      const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence }, id = observedRailTransfersId + ':' + need.id;
      const effect = railTransferEvidence(board, choice);
      const sourceFacts = retainedRailChoiceFacts(choice, board, selection, options, effect, continuationEvidence);
      const changed = !!response && response.comparison.default !== response.comparison.selected.input;
      if (response && trial?.tests.length) {
        sourceFacts.response = responseFacts(board, responseTests, response.comparison, exchange!.before);
      }
      const receipt = origin && trial ? phasePlan(observedRailTransfersId,ref,origin,[origin,ref],actions,
        [{ phase:'intervention', rules:trial.distinguishes?['C16','C13','C05']:['C16','C05'], question:JSON.stringify(trial.tests) }])
        : phasePlan(observedRailTransfersId,ref,roleProof?.[0] ?? ref,[...(roleProof ?? []),ref],actions,
          [{ phase:'intervention', rules:roleProof?['C05','C01','C24']:['C05'], question:JSON.stringify(contact.path) }]);
      const sourceChoice = railTransferChoice(sourceFacts, evidence);
      return { status: 'proposed', kind: observedRailTransfersId, actions, move, grid, contact, ...(roleProof ? { roleProof } : {}), reciprocal, responseTests, projection: prediction, needId: need.id,
        ...(response ? { responseChoice: response.comparison } : {}), ...(receipt ? { phasePlan:receipt } : {}),
        ...(effect ? { effect } : {}),
        ...(next ? { continuation: next } : {}),
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        steps: [{ action, expected_after: null, point_binding: pointBinding, resolutionExplanation: { ...explainRailMove(choice, board, selection, options, effect, changed), choice: sourceChoice, evidence } }],
        sicSituationCard: { strategy, need: 'Move loads into compatible receiving slots', mode, situation, evidence, agenda: nav.entries,
          triggerCard: nav.card, target: box(grid, move.rail), train: box(grid, board.trains[move.train]!, board.trains[move.train]!.length),
          transfers: prediction.transfers, arms: prediction.arms.map(arm => box(grid, arm)) },
        question: { reason: situation, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: situation, relations: ['contributes_to:' + parent] }],
        sicLocalDecision: { strategy, objective: { id, label: navigationPrimitives[strategy], parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: situation, preconditions: {},
          preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, _packet, observation) {
      const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref;
      return { admitted, reason: admitted ? 'rail_move_bound' : 'rail_scene_changed' };
    },
    after(proposal, _index, before, after, _first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true, reason: 'official_boundary',
        sic_need: { id: proposal.needId, status: 'satisfied' } };
      const measured = findBoard(second, proposal.grid), matched = !!measured && matches(measured, proposal.projection);
      return { matched, seal_prefix: true, reason: matched ? 'rail_and_transfer_projection_confirmed' : 'transfer_projection_contradicted' };
    },
    record(before, after, command, first, second, proposal, _index, frames) {
      exchange = null;
      continuation = null;
      continuationEvidence = null;
      const { transfers, filled, exposed } = proposal.projection;
      const prior = transfers || proposal.responseTests?.length ? findBoard(first, proposal.grid) : null;
      if (after.levels_completed > before.levels_completed) {
        learn(before, after, command, first);
        const proof = observeCompletedTransfer(proposal, first, frames ?? []);
        const visibleFrame = proof?.frameIndex == null ? null : frames?.[proof.frameIndex];
        const observed = visibleFrame ? findBoard(visibleFrame, proposal.grid) : null;
        const settled = proposal.responseTests?.length && before.level_epoch === after.level_epoch ? findBoard(second, proposal.grid) : null;
        const resolutionObservation = railReturnFacts(proposal, before, after, observed, prior, proof?.frameIndex ?? null, settled);
        return proof ? { events: [], resolutionCompletion: proof, resolutionObservation,
          reviewEvidence: `The winning animation shows the projected train positions and ${countOf(filled, 'newly filled slot')}.` }
          : { events: [], resolutionObservation };
      }
      const board = findBoard(second, proposal.grid);
      const resolutionObservation = railReturnFacts(proposal, before, after, board, prior);
      if (!board || !matches(board, proposal.projection)) {
        stopped = before.level_epoch;
        return { events: [], resolutionObservation, reviewEvidence: 'The settled board did not match the projected train and load positions.' };
      }
      if (witness?.epoch === after.level_epoch) {
        const effects = transfers && prior ? observedExchanges(prior, board) : [];
        if (effects.length) exchange = { before: before.observation_ref, ref: after.observation_ref, effects };
        continuation = proposal.continuation ?? null;
        continuationEvidence = continuation ? after.observation_ref : null;
        witness = { ...witness, grid: proposal.grid, pending: false, evidence: [...witness.evidence.slice(-4), after.observation_ref] };
      }
      const slotEffects = [filled && `${countOf(filled, 'slot')} filled`, exposed && `${countOf(exposed, 'slot')} uncovered`].filter(Boolean);
      const { effect } = proposal;
      if (effect) {
        const destination = railLocation(proposal.grid, effect.destination), source = railLocation(proposal.grid, effect.source);
        const observed = effect.fills ? `A load with the expected shape occupies its matching slot at ${destination}.`
          : `The slot at ${source} is exposed, and a matching load is in the receiving position at ${destination}.`;
        const proof = observedTrackedRegions(frames, second, transferFocus(proposal.grid, effect));
        return { events: [], resolutionObservation, reviewEvidence: `The train reached its projected position. ${observed}`,
          ...(proof ? { resolutionAnimation: proof } : {}) };
      }
      return { events: [], resolutionObservation, reviewEvidence: slotEffects.length
        ? `The train and load positions match the projection, with ${slotEffects.join(' and ')}.`
        : transfers ? 'The train and transferred loads reached their projected positions.'
          : 'The train reached its projected position and each load stayed in the same place on its train.' };
    },
    state: () => ({ witness, stopped, continuation, continuationEvidence, ...(exchange ? { exchange } : {}) }),
    restore(value) {
      exchange = structuredClone((value.exchange as Exchange | undefined) ?? null);
      witness = structuredClone((value.witness as Witness | undefined) ?? null);
      stopped = (value.stopped as number | undefined) ?? null;
      continuation = structuredClone((value.continuation as Route | undefined) ?? null);
      continuationEvidence = typeof value.continuationEvidence === 'string' ? value.continuationEvidence : null;
    },
  };
}

