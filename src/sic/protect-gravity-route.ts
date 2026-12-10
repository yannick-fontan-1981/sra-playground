import { gravityClarityRationale, gravityChoiceSites } from './choice-gravity-clarity.ts';
import { geometricComponents, ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import type { NativeBox, NativeCommand, NativeExecution, NativeFamily, NativeObservation, NativePoint, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { navigationPrimitives, resolveNavigationPrimitives } from './navigation-primitives.ts';
import { sicNeedId } from './need-identity.ts';
import { cameraRowShift, chooseGravityReversal, gravityAttempt, gravityReturn, gravityStateKey, gravityTerrain, gravityTile, gravityTileBox, solidGravityTile,
  observeGravityPropagation,
  readReversibleGravity, startingGravity, type GravityHistory, type GravityStep, type GravityView } from './reversible-gravity.ts';
import { canPlanSupportChain, planSupportChain } from './gravity-support-route.ts';
import { planPropagatingGravity } from './gravity-propagation-route.ts';
import { observeProtectedLanding, observeReversibleArrival } from './gravity-completion.ts';
import { observedTrackedRegions } from './completion-evidence.ts';

export const protectGravityRouteId = 'sic_protect_gravity_route';

const squareName = (index: number, columns: number) => `row ${Math.floor(index / columns) + 1}, column ${index % columns + 1}`;
const verticalDirection = (direction: GravityStep['direction']) => direction === -1 ? 'up' : 'down';

type Part = ReturnType<typeof geometricComponents>[number];
type Tile = 'air' | 'wall' | 'danger' | 'off' | 'on' | 'removable' | 'exit';
type Layout = { pitch: number; phase: NativePoint; actor: number; air: number; toggle: number; removable: number };
type Scene = { layout: Layout; actor: NativeBox; columns: number; tiles: Tile[]; at: number; exit: number | null };
type Step = { input: string; at: number; landing: number; edit?: 'on' | 'off' | 'air'; frontier?: true; choiceBasis?: { kind: 'exit' | 'higher_outlet'; moves: number; rows: number; target: number } };
type State = { epoch: number; layout: Layout; refs: string[]; rejected: string[]; solidVerified: boolean };
type ProtectiveProposal = NativeProposal & { local: State; scene: Scene; step: Step; attempt: string; needId: string };
type ReversibleState = { epoch: number; geometry: Layout; memory: GravityHistory; refs: string[]; stopped: boolean;
  carriesProtection?: true; spreadingInk?: number; surveyDirection?: GravityHistory['direction'];
  inversionRef?: string; spreadingRef?: string };
type ReversalWitness = { epoch: number; geometry: Layout; direction: GravityHistory['direction']; refs: string[];
  spreadingInk?: number; inversionRef?: string; spreadingRef?: string };
type ReversibleProposal = NativeProposal & { reversal: ReversibleState; view: GravityView; advance: GravityStep; needId: string };
type Proposal = ProtectiveProposal | ReversibleProposal;

function observedReversal(proposal: ReversibleProposal, rows: NativeRows, frames: readonly NativeRows[]) {
  const { reversal, view, advance } = proposal;
  const read = (frame: NativeRows) => readReversibleGravity(frame, reversal.geometry, reversal.carriesProtection, reversal.spreadingInk);
  const next = read(rows);
  const candidate = reversal.spreadingInk === undefined && advance.edit === 'invert' ? view.inverterInk : null;
  if (candidate !== null) {
    const expanded: GravityView | null = next?.inverterInk === candidate
      ? { ...next, inverterInk: null, tiles: next.tiles.map(tile => tile === 'inverter' ? 'propagating' : tile) }
      : !next ? readReversibleGravity(rows, reversal.geometry, reversal.carriesProtection, candidate) : null;
    const shift = expanded ? cameraRowShift(view, expanded) : null;
    if (expanded && shift !== null && observeGravityPropagation(view, expanded, advance.index, shift)) {
      const landing = shift + Math.floor(expanded.at / expanded.width);
      const departure = Math.floor(view.at / view.width);
      if (expanded.at % view.width === view.at % view.width && (landing - departure) * reversal.memory.direction >= 0) {
        return { next: expanded, spreadingInk: candidate, result: { shift, landing, matched: false, removed: true, inverted: false,
          solidified: false, opened: false, alignedThroughAnimation: false, alignedThroughMemory: false } };
      }
    }
  }
  if (!next) return null;
  const result = gravityReturn(view, next, advance, reversal.memory, () => {
    const stride = Math.max(1, Math.ceil(frames.length / 64));
    return frames.flatMap((frame, index) => {
      const measured = index % stride === 0 ? read(frame) : null;
      return measured ? [measured] : [];
    });
  }, reversal.spreadingInk !== undefined);
  return result ? { next, result } : null;
}
const isReversible = (proposal: Proposal): proposal is ReversibleProposal => Object.hasOwn(proposal, 'reversal');

function describeRouteBasis(route: GravityStep['routeBasis']) {
  if (!route) return '';
  if (route.kind === 'openExitCorridor') return 'The visible exit lies behind this single blocking tile.';
  if (route.kind === 'testInversion') return 'This is a chance to check the suspected reversal before the exit is in view.';
  const length = `${route.moves} ${route.moves === 1 ? 'command' : 'commands'}`;
  if (route.kind === 'exit') return `The search projects a route to the exit in ${length}.`;
  if (route.kind === 'protected') return `The search projects a landing shielded from the hazard in ${length}.`;
  if (route.kind === 'frontier') return `The projected route reaches the edge of known terrain in ${length}.`;
  if (route.kind === 'approach') return `The search projects a position ${route.rows} ${route.rows === 1 ? 'row' : 'rows'} closer to the exit in ${length}.`;
  if (route.kind === 'restoreHeading') return `The search projects a fall toward the exit in ${length}.`;
  return `The search projects an intermediate stop in ${length}.`;
}

function explainReversal(view: GravityView, step: GravityStep, front: boolean, unknownEdit: boolean, evidence: string[]) {
  const direction = verticalDirection(step.direction);
  const focus = squareName(step.index, view.width);
  const expectedLanding = front ? `Check how far the piece moves ${direction} and which new terrain comes into view.`
    : `Check the piece at ${squareName(step.landing, view.width)} after any vertical movement.`;
  if (step.edit === 'invert') return {
    why: unknownEdit ? `The distinct block at ${focus} is a possible control for the direction of the fall. Test it before relying on a route that needs a reversal.`
      : `Earlier returns showed how this block reverses the fall. The route through visible and remembered terrain now needs the piece to move ${direction}.`,
    expected: `Check whether the piece starts falling ${direction}. ${expectedLanding}`, evidence,
  };
  if (step.edit === 'solidify') return {
    why: `The next part of the route needs a stop at ${focus}. Making the tile solid gives the piece protection before entering that column.`,
    expected: `Check whether the tile at ${focus} becomes solid. ${expectedLanding}`, evidence,
  };
  if (step.edit === 'spread') return {
    why: `Earlier returns showed that this tile can spread into its neighbors. Clear ${focus} while building adjacent stops for the route.`,
    expected: `Check the cleared center and the new neighboring supports. ${expectedLanding}`, evidence,
  };
  if (step.edit) return {
    why: `The tile at ${focus} blocks progress. The projected route has a safe continuation ${direction} once that tile opens.`,
    expected: `Check that the tile opens. ${expectedLanding}`, evidence,
  };
  return { why: front ? `The visible and remembered path in column ${step.index % view.width + 1} has room to move ${direction}. Enter it to see what lies beyond the edge.`
    : step.landing === view.exit ? 'The sideways move and fall are projected to put the piece at the visible exit.'
      : `This sideways move reaches a column with a projected safe stop. The piece can settle there before the next part of the route.`,
  expected: expectedLanding, evidence };
}

function describeReversal(proposal: ReversibleProposal, checked: ReturnType<typeof observedReversal>) {
  if (!checked) return 'The returned terrain could not be aligned with the previous view. SIC stops this route.';
  const { view, advance } = proposal;
  const { next, result, spreadingInk } = checked;
  if (spreadingInk !== undefined) return 'The center cleared and new material appeared in adjacent cells. The piece’s landing is consistent with the existing fall direction.';
  if (!result.matched) return 'The returned piece or changed tile differs from the projection. SIC sets this attempt aside.';
  const beforeRow = Math.floor(view.at / view.width);
  const change = result.landing - beforeRow;
  const position = change ? `The piece traveled ${Math.abs(change)} ${Math.abs(change) === 1 ? 'row' : 'rows'} ${change < 0 ? 'up' : 'down'}.`
    : 'The piece stayed on the same row.';
  const editedTile = next.tiles[advance.index - result.shift * view.width];
  const edit = result.inverted ? `The fall reversed ${verticalDirection(advance.direction)}. `
    : result.solidified ? 'The selected tile became solid. '
      : result.opened || advance.edit && editedTile === 'air' ? 'The selected tile opened. ' : '';
  const column = view.at % view.width === next.at % next.width ? '' : ` It reached column ${next.at % next.width + 1}.`;
  const supports = advance.changes?.filter(([index, tile]) => tile === 'propagating' && view.tiles[index] !== tile
    && next.tiles[index - result.shift * view.width] === tile).length ?? 0;
  const support = supports ? ` New support appeared in ${supports} nearby ${supports === 1 ? 'square' : 'squares'}.` : '';
  const aligned = result.alignedThroughMemory ? ' Previously observed terrain confirms the landing.'
    : result.alignedThroughAnimation ? ' Matching terrain in the animation confirms the landing.' : '';
  return `${edit}${position}${column}${support}${aligned}`;
}

function describeFrontier(proposal: ReversibleProposal, checked: NonNullable<ReturnType<typeof observedReversal>>) {
  const { advance, view, reversal: { memory } } = proposal;
  if (!checked.result.matched || advance.edit || !advance.frontier && advance.landing >= 0 && advance.landing < view.tiles.length) return undefined;
  const { next, result } = checked;
  const { width } = next, previousStart = memory.rowOrigin, previousEnd = previousStart + view.tiles.length / width;
  const origin = previousStart + result.shift, rowCount = next.tiles.length / width;
  const newRows = Array.from({ length: rowCount }, (_, row) => row).filter(row => origin + row < previousStart || origin + row >= previousEnd);
  if (!newRows.length) return { observed: 'The return stayed within the earlier view of the terrain.', focus: [] };
  const oldAbove = newRows.filter(row => origin + row < previousStart);
  const oldBelow = newRows.filter(row => origin + row >= previousEnd);
  const bands = [[oldAbove, 'above'], [oldBelow, 'below']] as const;
  const spans = bands.filter(([rows]) => rows.length).map(([rows, side]) =>
    `${rows.length} ${rows.length === 1 ? 'row' : 'rows'} ${side}`);
  const newlyMapped = newRows.flatMap(row => Array.from({ length: width }, (_, column) => ({ row, column })))
    .filter(({ row, column }) => !Object.hasOwn(memory.terrain, [column, origin + row].join(',')));
  const newTiles = newlyMapped.map(({ row, column }) => next.tiles[row * width + column]);
  const solid = newTiles.filter(solidGravityTile).length, hazards = newTiles.filter(tile => tile === 'danger').length;
  const count = (n: number, name: string) => `${n} ${name} ${n === 1 ? 'cell' : 'cells'}`;
  const features = [solid ? count(solid, 'solid') : '', hazards ? count(hazards, 'hazard') : '',
    newTiles.includes('exit') ? 'the exit marker' : ''].filter(Boolean);
  const newCells = newlyMapped.length ? `SIC had not mapped ${newlyMapped.length} ${newlyMapped.length === 1 ? 'cell' : 'cells'} in that terrain before.`
    : 'SIC had already mapped those cells on an earlier pass.';
  const named = features.length ? ` The newly mapped cells include ${new Intl.ListFormat('en').format(features)}.` : '';
  const focus = bands.flatMap(([rows, side]) => {
    if (!rows.length) return [];
    const [left, top] = gravityTileBox(next, rows[0]! * width);
    const [, , right, bottom] = gravityTileBox(next, (rows.at(-1)! + 1) * width - 1);
    return [{ label: `Terrain now visible ${side} the previous view`, box: [left, top, right, bottom] as NativeBox }];
  });
  return { observed: `The returned view includes ${spans.join(' and ')} the previous view. ${newCells}${named}`,
    focus: [...focus, { label: 'Piece after the fall', box: next.actor }] };
}

const width = ([l, , r]: NativeBox) => r - l + 1;
const height = ([, t, , b]: NativeBox) => b - t + 1;
const center = ([l, t, r, b]: NativeBox): NativePoint => [Math.floor((l + r) / 2), Math.floor((t + b) / 2)];
const actorPart = (part: Part) => part.area === 6 && width(part.bbox) === 2 && height(part.bbox) === 4;
const blockPart = (part: Part) => part.area === 21 && width(part.bbox) === 5 && height(part.bbox) === 5;
const blocked = (tile: Tile | undefined) => tile === 'wall' || tile === 'on' || tile === 'removable';
const directions = [['ACTION3', -1], ['ACTION4', 1]] as const;

function positions(rows: NativeRows, { phase: [x, y], pitch }: Pick<Layout, 'phase' | 'pitch'>): NativePoint[][] {
  const lines: NativePoint[][] = [], radius = Math.floor((pitch - 1) / 2);
  for (let v = y; v + radius < rows.length - pitch + 2; v += pitch) {
    if (v < radius) continue;
    const line: NativePoint[] = [];
    for (let u = x; u + radius < rows[0]!.length; u += pitch) if (u >= radius) line.push([u, v]);
    lines.push(line);
  }
  return lines;
}

function countColors(rows: NativeRows, [x, y]: NativePoint, pitch: number): Map<number, number> {
  const counts = new Map<number, number>(), radius = Math.floor((pitch - 1) / 2);
  for (let v = y - radius; v <= y + radius; v++) for (let u = x - radius; u <= x + radius; u++) {
    const ink = rows[v]![u]!;
    counts.set(ink, (counts.get(ink) ?? 0) + 1);
  }
  return counts;
}

function measureLayout(rows: NativeRows, parts: Part[]): Layout | null {
  const actors = parts.filter(actorPart), blocks = parts.filter(blockPart);
  if (actors.length !== 1 || blocks.length < 4) return null;
  const pitch = width(blocks[0]!.bbox) + 1, [x, y] = center(blocks[0]!.bbox);
  const phase: NativePoint = [x % pitch, y % pitch];
  if (!blocks.every(part => center(part.bbox).every((value, axis) => (value - phase[axis]!) % pitch === 0))) return null;
  const colors = [...new Set(blocks.map(part => part.color))];
  if (colors.length !== 2 || blocks.filter(part => part.color === colors[0]).length < 2
    || blocks.filter(part => part.color === colors[1]).length < 2) return null;
  const patches = positions(rows, { phase, pitch }).flat().map(point => countColors(rows, point, pitch));
  const uniform = new Map<number, number>();
  for (const patch of patches) if (patch.size === 1) {
    const ink = patch.keys().next().value!;
    uniform.set(ink, (uniform.get(ink) ?? 0) + 1);
  }
  const air = [...uniform].sort((a, b) => b[1] - a[1])[0]?.[0];
  if (air === undefined || colors.includes(air)) return null;
  const sparse = colors.filter(ink => patches.filter(patch => patch.size === 2 && (patch.get(ink) ?? 0) > 0
    && patch.get(air) === (pitch - 1) ** 2 - patch.get(ink)! && patch.get(ink)! <= pitch).length >= 2);
  if (sparse.length !== 1) return null;
  return { pitch, phase, actor: actors[0]!.color, air, toggle: sparse[0]!, removable: colors.find(ink => ink !== sparse[0])! };
}

function readScene(rows: NativeRows, parts: Part[], layout: Layout): Scene | null {
  const { pitch, air, toggle, removable } = layout;
  const actors = parts.filter(part => part.color === layout.actor && actorPart(part));
  if (actors.length !== 1) return null;
  const actor = actors[0]!.bbox, grid = positions(rows, layout), columns = grid[0]?.length ?? 0;
  const sites = grid.flat(), [ax] = center(actor), ay = actor[1] + 2;
  const at = sites.findIndex(([x, y]) => Math.abs(x - ax) <= 1 && y === ay);
  if (at < 0 || !columns) return null;
  const exits = parts.filter(part => part.area === 5 && width(part.bbox) === 3 && height(part.bbox) === 3
    && ![air, toggle, removable, layout.actor].includes(part.color) && part.mask.every(([x, y]) => x === 1 || y === 1));
  const [goal] = exits;
  const exit = exits.length === 1 && goal ? sites.findIndex(([x, y]) => {
    const [gx, gy] = center(goal.bbox);
    return Math.abs(gx - x) <= 1 && Math.abs(gy - y) <= 1;
  }) : -1;
  const cells = (pitch - 1) ** 2;
  const tiles = sites.map<Tile>((point, i) => {
    if (i === exit) return 'exit';
    if (i === at) return 'air';
    const colors = countColors(rows, point, pitch);
    const toggled = colors.get(toggle) ?? 0;
    if (toggled === 21) return 'on';
    if (colors.get(removable) === 21) return 'removable';
    if (toggled > 0 && toggled <= pitch && colors.get(air) === cells - toggled) return 'off';
    if (colors.get(air) === cells) return 'air';
    return [...colors].some(([ink, count]) => ink !== air && count >= cells * 0.8) ? 'wall' : 'danger';
  });
  return { layout, actor, columns, tiles, at, exit: exit >= 0 ? exit : null };
}

function tilePoint(scene: Scene, index: number): NativePoint {
  const { phase: [x, y], pitch } = scene.layout, edge = Math.floor((pitch - 1) / 2);
  return [x + (Number(x < edge) + index % scene.columns) * pitch,
    y + (Number(y < edge) + Math.floor(index / scene.columns)) * pitch];
}

function tileBox(scene: Scene, index: number): NativeBox {
  const [x, y] = tilePoint(scene, index), radius = Math.floor((scene.layout.pitch - 1) / 2);
  return [x - radius, y - radius, x + radius, y + radius];
}

const signature = (scene: Scene, step: Step) => [scene.tiles.join(','), scene.at, step.input, step.at].join('/');

function choose(scene: Scene, rejected: readonly string[], remaining: number): Step | null {
  const { columns, tiles, at: start, exit } = scene;
  const editable = tiles.flatMap((tile, i) => ['off', 'on', 'removable'].includes(tile) ? [i] : []);
  if (editable.length > 30) return null;
  const bits = new Map(editable.map((at, i) => [at, 1 << i]));
  const cell = (index: number, mask: number): Tile | undefined => {
    const tile = tiles[index], flag = bits.get(index);
    if (!flag || !(mask & flag)) return tile;
    return tile === 'on' ? 'off' : tile === 'off' ? 'on' : 'air';
  };
  const settle = (from: number, mask: number) => {
    let clear = 0;
    for (let at = from; at >= 0; at -= columns) {
      const tile = cell(at, mask), above = cell(at - columns, mask);
      if (tile === 'exit') return { at };
      if (!tile || tile === 'danger' || blocked(tile)) return null;
      if (blocked(above)) return { at };
      clear++;
      if (!above && clear >= 3) return { at, frontier: true as const };
    }
    return null;
  };
  const offerableToggles = (loc: number, mask: number) => {
    const scope = new Set<number>();
    for (const offset of [-1, 0, 1]) {
      const x = loc % columns + offset;
      if (x < 0 || x >= columns) continue;
      for (let at = loc + offset; at >= 0; at -= columns) {
        const tile = cell(at, mask);
        if (at !== loc && bits.has(at) && (tile === 'on' || tile === 'off' || tile === 'removable')) scope.add(at);
        if (blocked(tile) || tile === 'danger') break;
      }
    }
    return [...scope];
  };
  type Node = { at: number; mask: number; first: Step | null; depth: number; frontier?: true };
  const queue: Node[] = [{ at: start, mask: 0, first: null, depth: 0 }], seen = new Set([start + '/0']);
  let highest = Math.floor(start / columns), best: Step | null = null;
  for (let i = 0; i < queue.length && i < 18000; i++) {
    const { at, mask, first, depth, frontier } = queue[i]!;
    if (at === exit && first) return { ...first, choiceBasis: { kind: 'exit', moves: depth, rows: Math.floor(start / columns) - Math.floor(at / columns), target: at } };
    const row = Math.floor(at / columns);
    const hasOutlet = [-1, 1].some(offset => {
      const x = at % columns + offset;
      const side = x >= 0 && x < columns ? cell(at + offset, mask) : null;
      return side === 'air' || side === 'exit' || side === 'off' || side === 'on' || side === 'removable';
    });
    if (first && hasOutlet && row < highest) { highest = row; best = { ...first, choiceBasis: { kind: 'higher_outlet', moves: depth, rows: Math.floor(start / columns) - row, target: at } }; }
    if (depth >= remaining || frontier) continue;
    const offer = (input: string, target: number, newMask: number, edit?: Step['edit']) => {
      const arrival = settle(edit ? at : target, newMask);
      if (!arrival) return;
      const { at: landing, frontier } = arrival;
      const key = landing + '/' + newMask;
      const step = { input, at: target, landing, ...(edit ? { edit } : {}), ...(frontier ? { frontier } : {}) };
      if (seen.has(key) || !first && rejected.length && rejected.includes(signature(scene, step))) return;
      seen.add(key);
      queue.push({ at: landing, mask: newMask, first: first ?? step, depth: depth + 1, ...(frontier ? { frontier } : {}) });
    };
    for (const [input, offset] of directions) {
      const x = at % columns + offset;
      if (x >= 0 && x < columns) offer(input, at + offset, mask);
    }
    for (const target of offerableToggles(at, mask)) {
      const tile = cell(target, mask);
      offer('ACTION6', target, mask ^ bits.get(target)!, tile === 'off' ? 'on' : tile === 'on' ? 'off' : 'air');
    }
  }
  return best;
}

export { choose as chooseProtectedGravityStep };

function outcome(proposal: ProtectiveProposal, rows: NativeRows): string | null {
  const { scene, step } = proposal, next = readScene(rows, geometricComponents(rows), scene.layout);
  if (!next || next.columns !== scene.columns || next.at % next.columns !== step.landing % scene.columns) return null;
  const sameTerrain = (offset: number) => {
    let matching = 0, fixed = 0;
    scene.tiles.forEach((tile, i) => {
      if (tile !== 'wall' && tile !== 'danger') return;
      const actual = next.tiles[i + offset];
      if (!actual || i + offset === next.at) return;
      fixed++;
      matching += Number(actual === tile);
    });
    return fixed >= 6 && matching >= fixed * 0.85;
  };
  const expected = next.at - step.landing;
  const shifts = step.frontier
    ? Array.from({ length: Math.ceil((next.tiles.length - expected) / next.columns) }, (_, i) => expected + i * next.columns)
    : [expected];
  const offset = shifts.find(sameTerrain);
  if (offset === undefined) return null;
  if (step.edit) {
    if (step.frontier && step.at + offset >= next.tiles.length) return 'safe_ascent_beyond_edited_cell';
    if (next.tiles[step.at + offset] !== step.edit) return null;
    return step.edit === 'on' ? 'protective_ceiling_solidified' : 'blocking_cell_opened';
  }
  return scene.tiles[step.landing - scene.columns] === 'on'
    ? 'movement_stopped_under_solidified_ceiling' : offset ? 'safe_ascent_and_camera_shift_observed' : 'safe_lateral_movement_observed';
}

export function createSicProtectGravityRoute(): NativeFamily<Proposal> {
  let state: State | null = null;
  let reversal: ReversibleState | null = null;
  let reversalWitness: ReversalWitness | null = null;
  async function offerReversal(observation: NativeObservation, rows: NativeRows, remaining: number, execution?: NativeExecution): Promise<ReversibleProposal | null> {
    const { level_epoch: epoch, observation_ref: ref } = observation;
    const prior = reversal?.epoch === epoch ? reversal : null;
    const previous = state?.epoch === epoch - 1 && state.solidVerified ? state : null;
    const witnessed = reversalWitness?.epoch === epoch ? reversalWitness : null;
    const geometry = prior?.geometry ?? witnessed?.geometry ?? previous?.layout;
    if (!geometry || prior?.stopped) return null;
    const carriesProtection = prior?.carriesProtection || !!witnessed;
    const spreadingInk = prior?.spreadingInk ?? witnessed?.spreadingInk;
    const inversionRef = prior?.inversionRef ?? witnessed?.inversionRef;
    const spreadingRef = prior?.spreadingRef ?? witnessed?.spreadingRef;
    const view = readReversibleGravity(rows, geometry, carriesProtection, spreadingInk);
    if (!view) return null;
    const worldRow = Math.floor(view.at / view.width);
    const direction = witnessed ? startingGravity(view, witnessed.direction) : -1;
    const base: ReversibleState = prior ?? { epoch, geometry, refs: (witnessed?.refs ?? previous!.refs).slice(-3), stopped: false,
      ...(carriesProtection ? { carriesProtection: true } : {}),
      ...(spreadingInk === undefined ? {} : { spreadingInk }),
      ...(inversionRef ? { inversionRef } : {}), ...(spreadingRef ? { spreadingRef } : {}),
      ...(witnessed?.spreadingInk === undefined ? {} : { surveyDirection: direction }),
      memory: { rowOrigin: 0, direction, highest: worldRow, lowest: worldRow, inverted: !!witnessed, denied: [],
        seen: [gravityStateKey(view, 0, direction)], terrain: gravityTerrain(view, 0) } };
    const heading = base.memory.supportHeading ?? (carriesProtection && canPlanSupportChain(view) ? base.memory.direction : undefined);
    const local = heading !== undefined && base.memory.supportHeading === undefined
      ? { ...base, memory: { ...base.memory, supportHeading: heading } } : base;
    const step = local.spreadingInk !== undefined ? planPropagatingGravity(view, local.memory, remaining, local.surveyDirection)
      : heading === undefined ? chooseGravityReversal(view, local.memory, remaining, carriesProtection)
        : planSupportChain(view, local.memory, remaining, heading);
    if (!step) return null;
    const mode = execution?.reasoningMode ?? 'exploration';
    const evidence: [string, ...string[]] = [ref, ...new Set([
      ...local.refs.filter(value => value !== ref), ...[local.inversionRef, local.spreadingRef].filter((value): value is string => !!value && value !== ref),
    ])];
    const landing = Math.min(Math.max(0, Math.floor(step.landing / view.width)), view.tiles.length / view.width - 1) * view.width
      + (step.landing % view.width + view.width) % view.width;
    const front = step.frontier || landing !== step.landing, offer = { input: step.command.action_ref, expected: gravityTile(view, landing), evidence };
    const unknownEdit = step.edit === 'invert' && !local.memory.inverted;
    const { selected, entries, card } = resolveNavigationPrimitives({ mode, evidence, probe: front || unknownEdit ? offer : null,
      access: !step.edit && !front ? offer : null, interaction: step.edit && !front && !unknownEdit ? offer : null });
    if (!selected) return null;
    const situation = step.edit === 'invert' ? unknownEdit ? 'Test whether the newly visible block reverses the fall'
      : 'Reverse the fall after checking the visible and remembered path'
      : step.edit === 'solidify' ? 'Build a protective ceiling before entering the next column'
      : step.edit === 'open' ? 'Reopen the support now that the next landing is ready'
      : step.edit === 'spread' ? 'Clear the center and build supports in the neighboring cells'
      : step.edit === 'remove' ? 'Remove the blocking tile to open the next fall'
        : front ? 'Reveal more terrain in the current direction' : 'Move sideways to the next safe landing';
    const point = gravityTile(view, step.index);
    const witness = step.edit ? await ObservedInputDomain.makeLocusWitness(observation, rows, point, { reason: situation, evidence }) : null;
    if (step.edit && !witness) return null;
    const parent = 'G_official_completion';
    const objective = { kind: 'reach_exit_with_reversible_gravity', scope: ref.split(':revision:', 1)[0]!,
      subjects: ['moving_piece', 'direction', 'remembered_terrain'], parentObjective: parent,
      satisfactionContract: 'official_progress_after_gravity_route' };
    const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
    const id = protectGravityRouteId + ':' + need.id, actions = [step.command];
    const explanation = explainReversal(view, step, front, unknownEdit, evidence);
    const routeBasis = describeRouteBasis(step.routeBasis);
    return { status: 'proposed', kind: protectGravityRouteId, reversal: local, view, advance: step, needId: need.id, actions,
      binding: { observation_ref: ref, level_epoch: epoch },
      steps: [{ action: step.command, expected_after: gravityTileBox(view, landing), ...(witness ? { point_binding: witness } : {}),
        resolutionExplanation: { ...explanation, choice: gravityClarityRationale({ edit: step.edit ?? undefined, frontier: !!front, unknownEdit, direction: step.direction,
          at: view.at, landing: step.landing, exit: view.exit, scene: view, memory: local.memory, denied: local.memory.denied,
          routeBasis: step.routeBasis, spreading: local.spreadingInk !== undefined,
          ...(local.inversionRef ? { inversionEvidence: [local.inversionRef] } : {}),
          ...(local.spreadingRef ? { spreadingEvidence: [local.spreadingRef] } : {}),
          sites: gravityChoiceSites({ width: view.width, tiles: view.tiles, target: step.index, landing: step.landing,
            direction: step.direction, edit: step.edit ?? undefined, changes: step.changes, frontier: !!front,
            visibleExit: view.exit, previousDirection: local.memory.direction,
            knownExit: view.exit !== null || Object.values(local.memory.terrain).includes('exit'),
            terrain: local.memory.terrain, rowOrigin: local.memory.rowOrigin }) }, evidence), why: [explanation.why, routeBasis].filter(Boolean).join(' ') } }],
      sicSituationCard: { strategy: selected.id, need: 'Find a safe path to the exit by changing the direction of the fall', situation, evidence,
        agenda: entries, mode, triggerCard: card, actor: view.actor, focus: gravityTileBox(view, step.index), landing: gravityTileBox(view, landing),
        exit: view.exit === null ? null : gravityTileBox(view, view.exit), direction: local.memory.direction },
      question: { reason: situation, hypothesis_refs: evidence }, route_refs: evidence,
      compositions: [{ id, observed: false, open_question: situation, relations: ['contributes_to:' + parent] }],
      sicLocalDecision: { strategy: selected.id, objective: { id, label: navigationPrimitives[selected.id], parent }, need },
      bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: situation,
        preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
  }
  return {
    id: protectGravityRouteId,
    async propose(observation, rows, _inputs, remaining, execution) {
      if (remaining < 1 || !['ACTION3', 'ACTION4', 'ACTION6'].every(ref => observation.available_action_refs.includes(ref))) return null;
      if (reversal?.epoch === observation.level_epoch || reversalWitness?.epoch === observation.level_epoch) {
        return offerReversal(observation, rows, remaining, execution);
      }
      const parts = geometricComponents(rows);
      const prior = state?.epoch === observation.level_epoch ? state : null;
      const layout = prior?.layout ?? measureLayout(rows, parts);
      if (!layout) return offerReversal(observation, rows, remaining, execution);
      const scene = readScene(rows, parts, layout);
      const local = prior ?? { epoch: observation.level_epoch, layout, refs: [], rejected: [], solidVerified: false };
      const step = scene && choose(scene, local.rejected, remaining);
      if (!scene || !step) return null;
      const ref = observation.observation_ref, mode = execution?.reasoningMode ?? 'exploration';
      const evidence: [string, ...string[]] = [ref, ...local.refs.filter(value => value !== ref)];
      const point = tilePoint(scene, step.at), offer = { input: step.input, expected: tilePoint(scene, step.landing), evidence };
      const knownEdit = !!step.edit && !step.frontier && local.solidVerified;
      const { selected, entries, card } = resolveNavigationPrimitives({ mode, evidence,
        probe: step.frontier || step.edit && !knownEdit ? offer : null,
        access: step.edit || step.frontier ? null : offer, interaction: knownEdit ? offer : null });
      if (!selected) return null;
      const ceiling = step.landing - scene.columns;
      const protective = step.edit === 'on' ? step.at : scene.tiles[ceiling] === 'on' ? ceiling : null;
      let danger: number | null = null;
      if (protective !== null) for (let i = protective - scene.columns; i >= 0; i -= scene.columns) {
        if (scene.tiles[i] === 'danger') { danger = i; break; }
        if (scene.tiles[i] === 'wall') break;
      }
      const situation = step.frontier ? 'Follow the clear column to check the terrain beyond the current view'
        : step.edit === 'on' ? 'Build a ceiling to stop the next ascent before the hazard'
        : step.edit ? 'Open the blocking cell after checking the resulting ascent'
        : scene.tiles[ceiling] === 'on' ? 'Move sideways under the solid ceiling'
          : 'Move to the next protected landing or the exit';
      const witness = step.edit ? await ObservedInputDomain.makeLocusWitness(observation, rows, point, { reason: situation, evidence }) : null;
      if (step.edit && !witness) return null;
      const action: NativeCommand = { action_ref: step.input, data: step.edit ? { x: point[0], y: point[1] } : {} };
      const parent = 'G_official_completion';
      const goal = { kind: 'reach_exit_by_shaping_gravity_passage', scope: ref.split(':revision:', 1)[0]!,
        subjects: ['moving_piece', 'editable_ceiling', 'hazards'], parentObjective: parent, satisfactionContract: 'official_progress_after_protected_ascent' };
      const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence };
      const id = protectGravityRouteId + ':' + need.id;
      const focus = squareName(step.at, scene.columns);
      const landing = squareName(step.landing, scene.columns);
      const why = step.edit === 'on' ? `A solid tile at ${focus} can stop the piece before it rises into ${danger === null ? 'the unprotected column' : 'the visible hazard'}.`
        : step.edit ? `The tile at ${focus} blocks the rise along the projected route. Opening it gives the piece room to move upward.`
          : step.landing === scene.exit ? 'The projected sideways move and ascent reach the visible exit.'
            : protective !== null ? `Moving under the solid tile at ${squareName(protective, scene.columns)} gives the piece a stop before it continues upward.`
              : `This sideways move enters a clear path to ${step.frontier ? 'the edge of the current view' : landing}.`;
      const expected = step.edit === 'on' ? `Check the solid tile at ${focus} and the piece stopping below it if it rises.`
        : step.frontier ? 'Check where the piece stops and which terrain comes into view after it rises.'
          : `Check the piece at ${landing}${step.edit ? ` and the opened tile at ${focus}` : ''}.`;
      return {
        status: 'proposed', kind: protectGravityRouteId, local, scene, step, attempt: signature(scene, step), needId: need.id,
        binding: { observation_ref: ref, level_epoch: observation.level_epoch }, actions: [action],
        steps: [{ action, expected_after: tileBox(scene, step.landing), ...(witness ? { point_binding: witness } : {}),
          resolutionExplanation: { why, expected, evidence, choice: gravityClarityRationale({ edit: step.edit, frontier: !!step.frontier,
            unknownEdit: !!step.edit && !knownEdit, direction: -1, at: scene.at, landing: step.landing, exit: scene.exit,
            protective, danger, solidVerified: local.solidVerified, scene, denied: local.rejected, routeBasis: step.choiceBasis,
            sites: gravityChoiceSites({ width: scene.columns, tiles: scene.tiles, target: step.at, landing: step.landing,
              direction: -1, edit: step.edit, frontier: !!step.frontier, visibleExit: scene.exit, danger,
              higherOpening: step.choiceBasis?.kind === 'higher_outlet' ? step.choiceBasis.target : undefined,
              previousDirection: -1, knownExit: scene.exit !== null }) }, evidence) } }],
        sicSituationCard: { strategy: selected.id, need: 'Reach the exit without rising into the visible hazards', situation, evidence,
          agenda: entries, mode, triggerCard: card, actor: scene.actor, focus: tileBox(scene, step.at),
          landing: tileBox(scene, step.landing), exit: scene.exit === null ? null : tileBox(scene, scene.exit),
          ceiling: protective === null ? null : tileBox(scene, protective), danger: danger === null ? null : tileBox(scene, danger) },
        question: { reason: situation, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: situation, relations: ['contributes_to:' + parent] }],
        sicLocalDecision: { strategy: selected.id, objective: { id, label: navigationPrimitives[selected.id], parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: situation,
          preconditions: {}, preserve_refs: [], evidence, actions: [action], outcome_guard: { path: ['value'], contains: id } },
      };
    },
    before(proposal, index, _packet, current) {
      const admitted = index === 0 && proposal.binding?.observation_ref === current.observation_ref;
      return { admitted, reason: admitted ? 'gravity_step_bound' : 'gravity_view_changed' };
    },
    after(proposal, _index, before, after, _first, second, frames = []) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true, reason: 'official_boundary',
        sic_need: { id: proposal.needId, status: 'satisfied' } };
      if (isReversible(proposal)) {
        const observed = observedReversal(proposal, second, frames);
        const result = observed?.result;
        const reason = observed?.spreadingInk !== undefined ? 'support_propagation_observed_instead_of_inversion'
          : result?.matched ? result.alignedThroughMemory ? 'gravity_landing_confirmed_by_remembered_terrain'
          : result.alignedThroughAnimation ? 'gravity_landing_confirmed_through_animation'
          : result.inverted ? 'reversed_fall_confirmed_by_terrain_alignment'
          : result.solidified ? 'protective_ceiling_solidified_in_reversible_path'
            : result.opened ? 'temporary_support_reopened_in_reversible_path'
            : proposal.advance.edit === 'spread' ? 'support_propagation_and_landing_confirmed'
            : proposal.advance.edit ? 'blocking_tile_removed_in_gravity_path'
            : 'gravity_landing_confirmed_by_terrain_alignment' : 'reversible_gravity_projection_contradicted';
        return { matched: !!result?.matched, seal_prefix: true, reason, observed: describeReversal(proposal, observed) };
      }
      const reason = outcome(proposal, second);
      const observed = reason === 'protective_ceiling_solidified' ? 'The selected tile became solid.'
        : reason === 'blocking_cell_opened' ? 'The selected tile opened and the piece reached the projected column.'
          : reason === 'safe_ascent_beyond_edited_cell' ? 'The piece rose far enough that the edited tile moved out of view.'
            : reason === 'movement_stopped_under_solidified_ceiling' ? 'The piece moved into the next column and stopped beneath the solid tile.'
              : reason === 'safe_ascent_and_camera_shift_observed' ? 'The piece rose and the view shifted to show the higher terrain.'
                : reason === 'safe_lateral_movement_observed' ? 'The piece moved sideways and reached the projected stop.'
                  : 'The returned terrain or position did not confirm the projected landing. SIC sets this attempt aside.';
      return { matched: !!reason, seal_prefix: true, reason: reason ?? 'gravity_projection_contradicted', observed };
    },
    record(before, after, _action, _first, second, proposal, _index, frames = []) {
      if (isReversible(proposal) && after.levels_completed > before.levels_completed && proposal.reversal.memory.inverted) {
        reversalWitness = { epoch: after.level_epoch, geometry: proposal.reversal.geometry, direction: proposal.advance.direction,
          refs: [...proposal.reversal.refs.slice(-3), after.observation_ref],
          ...(proposal.reversal.spreadingInk === undefined ? {} : { spreadingInk: proposal.reversal.spreadingInk }),
          ...(proposal.reversal.inversionRef ? { inversionRef: proposal.reversal.inversionRef } : {}),
          ...(proposal.reversal.spreadingRef ? { spreadingRef: proposal.reversal.spreadingRef } : {}) };
      }
      const proof = after.levels_completed > before.levels_completed
        ? isReversible(proposal)
          ? observeReversibleArrival(proposal.view, frames, rows => readReversibleGravity(rows, proposal.reversal.geometry,
            proposal.reversal.carriesProtection, proposal.reversal.spreadingInk))
          : observeProtectedLanding(proposal.scene.actor, tileBox(proposal.scene, proposal.step.landing),
            !proposal.step.frontier && proposal.scene.exit === proposal.step.landing, frames, rows => {
              if (!outcome(proposal, rows)) return undefined;
              const next = readScene(rows, geometricComponents(rows), proposal.scene.layout);
              if (next && next.actor.some((value, index) => value !== proposal.scene.actor[index])) return next.actor;
            })
        : undefined;
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [], ...proof };
      if (isReversible(proposal)) {
        const { reversal: local, advance, view } = proposal, { memory } = local;
        const checked = observedReversal(proposal, second, frames);
        if (!checked) {
          reversal = { ...local, stopped: true };
          return { events: [], ...proof };
        }
        const { next, result } = checked;
        const origin = memory.rowOrigin + result.shift, landing = memory.rowOrigin + result.landing;
        const direction = result.matched ? advance.direction : memory.direction;
        const terrain = { ...memory.terrain };
        if (advance.edit && result.removed) {
          terrain[[advance.index % view.width, memory.rowOrigin + Math.floor(advance.index / view.width)].join(',')] = 'air';
        }
        if (result.solidified) {
          terrain[[advance.index % view.width, memory.rowOrigin + Math.floor(advance.index / view.width)].join(',')] = 'ceiling_solid';
        }
        if (result.opened) {
          terrain[[advance.index % view.width, memory.rowOrigin + Math.floor(advance.index / view.width)].join(',')] = 'ceiling_open';
        }
        reversal = { ...local,
          ...(checked.spreadingInk !== undefined ? { spreadingInk: checked.spreadingInk, spreadingRef: after.observation_ref } : {}),
          ...(result.matched && result.inverted ? { inversionRef: after.observation_ref } : {}),
          refs: [...local.refs.slice(-5), after.observation_ref], memory: { ...memory, rowOrigin: origin, direction,
          terrain: gravityTerrain(next, origin, terrain), inverted: memory.inverted || result.inverted,
          ...(advance.edit === 'invert' && result.matched ? { reversedHere: true } : {}),
          highest: Math.min(memory.highest, landing), lowest: Math.max(memory.lowest, landing),
          seen: [...new Set([...memory.seen, gravityStateKey(next, origin, direction)])],
          denied: result.matched ? memory.denied : [...memory.denied.slice(-16), gravityAttempt(view, advance, memory)] } };
        // Keep camera motion separate from displacement in the terrain. Count
        // only supports seen in both views, aligned by the measured offset.
        const supports = next.tiles.flatMap((tile,i) => {
          const old = i + result.shift * view.width;
          return tile === 'propagating' && view.tiles[old] === 'air' ? [i] : [];
        });
        const resolutionObservation = {
          schema: 'sic.aligned-fall.v1', beforeRef: before.observation_ref, afterRef: after.observation_ref,
          start: view.at, selected: advance.index, end: next.at, width: view.width, shift: result.shift,
          landing: result.landing, cleared: next.tiles[advance.index - result.shift * view.width] === 'air',
          supports, inverted: result.inverted, solidified: result.solidified, opened: result.opened,
          spreadInstead: checked.spreadingInk !== undefined,
          memory: result.alignedThroughMemory, animation: result.alignedThroughAnimation,
        };
        const frontier = describeFrontier(proposal, checked);
        if (frontier && !proof) {
          const reviewEvidence = `${describeReversal(proposal, checked)} ${frontier.observed}`;
          const comparison = observedTrackedRegions(frames, second, frontier.focus);
          return { events: [], resolutionObservation, reviewEvidence, ...(comparison ? { resolutionAnimation: comparison } : {}) };
        }
        return { events: [], resolutionObservation, ...(checked.spreadingInk !== undefined
          ? { reviewEvidence: 'The center cleared and material appeared in adjacent cells without a reversal of gravity.' } : {}), ...proof };
      }
      const { local, step } = proposal, confirmed = outcome(proposal, second);
      state = { ...local, refs: confirmed ? [...local.refs.slice(-5), after.observation_ref] : local.refs,
        solidVerified: local.solidVerified || confirmed === 'movement_stopped_under_solidified_ceiling',
        rejected: confirmed ? [] : [...local.rejected.slice(-12), proposal.attempt] };
      return { events: [], ...proof };
    },
    state: () => ({ state, reversal, ...(reversalWitness ? { reversalWitness } : {}) }),
    restore(value: NativeRecord) {
      state = structuredClone(value.state as State | null);
      reversal = structuredClone(value.reversal as ReversibleState | null ?? null);
      reversalWitness = structuredClone((value.reversalWitness as ReversalWitness | undefined) ?? null);
      if (reversalWitness && reversalWitness.spreadingInk === undefined
        && reversal?.epoch === reversalWitness.epoch - 1 && reversal.spreadingInk !== undefined) {
        reversalWitness.spreadingInk = reversal.spreadingInk;
      }
      // Explanation witnesses survive the rolling navigation refs, including a
      // restored level boundary. They never select a route or an edit.
      if (reversalWitness && reversal?.epoch === reversalWitness.epoch - 1) {
        if (reversal.inversionRef !== undefined) reversalWitness.inversionRef ??= reversal.inversionRef;
        if (reversal.spreadingRef !== undefined) reversalWitness.spreadingRef ??= reversal.spreadingRef;
      }
    },
  };
}

