import type { NativeRows } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { readRailReturnBoard } from './observed-rail-transfers.ts';
import { point, position, trainCenter, type RailChoiceFacts } from './choice-rail-transfer-rationale.ts';
import { action, noun, reference, sentences, such, termList, type Clause, type Term } from './reasoning-english.ts';

type Boards = { readonly before: NativeRows; readonly after: NativeRows; readonly frames?: readonly NativeRows[] };
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** A second identical pattern between the endpoints can leave and be
 * replaced in the same command. The visible difference alone cannot tell
 * which copy arrived at the end of that chain. */
export function unambiguousRailOrigin(
  from: readonly { row: number; col: number; box: string | null }[], arrivals: readonly string[],
  trains: readonly { row: number; col: number; bays: readonly { box: string | null }[] }[],
  shape: string, row: number, col: number) {
  const sites = from.filter(d => d.box === shape);
  if (sites.length !== 1 || arrivals.filter(b => b === shape).length !== 1) return;
  const origin = sites[0]!;
  if (trains.some(t => t.row > Math.min(origin.row, row) && t.row < Math.max(origin.row, row)
    && t.bays[col - t.col - 1]?.box === shape)) return;
  return origin;
}

/** Describe the settled train and bay changes, never the predicted waves.
 * A completion needs its own returned frame. A level transition by itself
 * cannot attest a load, and an arm on the way is not a measured reception. */
export function railFinding(r: DirectionalReturn, choice: CapturedChoiceRationale, won: boolean, boards: Boards): Clause | undefined {
  const c = r.nativeCheck, f = c?.observationFacts;
  const { grid, move, before, sourceBoard, continuation } = choice.facts as unknown as RailChoiceFacts;
  if (!c || !f || c.family !== 'sic_follow_visible_rail_transfers' || !choice.criterion.startsWith('rail.')
    || f.schema !== 'sic.rail-transfer-return.v1' || f.kind !== 'rail_transfer_return'
    || f.beforeObservationRef !== choice.capturedAt.observationRef || f.afterObservationRef !== c.observationRef
    || f.officialCompleted !== won || c.matched !== true || f.confirmed !== true
    || !same(f.grid, grid) || !same(f.move, move) || r.command !== 6 || !same(point(grid, move.rail), r.clickPosition)
    || ![grid.x, grid.y, grid.pitch].every(Number.isSafeInteger) || grid.pitch <= 0
    || grid.x < 0 || grid.y < 0 || grid.pitch > boards.before.length) return;
  const index = f.frameIndex;
  if (won ? typeof index !== 'number' || !Number.isSafeInteger(index) || index < 0 : index !== null) return;
  const frame = typeof index === 'number' ? boards.frames?.[index] : boards.after;
  if (!frame) return;
  const origin = readRailReturnBoard(boards.before, grid), measured = readRailReturnBoard(frame, grid);
  // Bind both parses. An observation whose train, payload or pixel witness
  // has been substituted cannot borrow a confirmation from a different run.
  if (!origin || !measured || !same(measured, f.observed) || !same(origin.trains, sourceBoard.trains)
    || !same(origin.stock, sourceBoard.stock) || !same(origin.arms, sourceBoard.arms)
    || !same(origin.rails, sourceBoard.rails) || !same(origin.trains[move.train], before)
    || measured.trains.length !== origin.trains.length) return;
  const moved = measured.trains[move.train];
  if (!moved || moved.col !== move.col || moved.col === before.col) return;
  const travel = action('move', { subject: noun('train'), origin: trainCenter(grid, before),
    destination: { preposition: 'to', term: trainCenter(grid, moved) }, tense: 'past' });
  const result: Clause[] = [typeof index === 'number'
    ? action('show', { subject: reference('frame', index + 1), content: travel, tense: 'past' }) : travel];
  // Compare the same bay before and after the shift. Its previous position
  // is often different from the point where an arm acts. Only pair shapes
  // if one disappearance and one arrival account for the entire difference.
  const departures = origin.stock.filter(old => !measured.stock.some(s =>
    old.row === s.row && old.col === s.col && old.box === s.box));
  const arrivals: string[] = [];
  for (const [i, train] of measured.trains.entries()) {
    const prior = origin.trains[i]!;
    if (prior.row !== train.row || prior.length !== train.length
      || (i !== move.train && prior.col !== train.col)) return;
    train.bays.forEach((bay, j) => {
      const old = prior.bays[j]!;
      if (old.box === bay.box) return;
      if (old.box) departures.push({ row: prior.row, col: prior.col + j + 1, box: old.box });
      if (bay.box) arrivals.push(bay.box);
    });
  }
  const occupied: Term[] = [];
  let changed = false;
  for (const [i, train] of measured.trains.entries()) {
    const prior = origin.trains[i]!;
    for (const [j, bay] of train.bays.entries()) {
      const old = prior.bays[j]!;
      if (old.box === bay.box) continue;
      changed = true;
      const location = position(grid, { row: train.row, col: train.col + j + 1 });
      if (bay.box) {
        const filled = old.slot === bay.box && bay.alreadyFilled;
        const source = unambiguousRailOrigin(departures, arrivals, measured.trains, bay.box, train.row, train.col + j + 1);
        if (!source && !filled) { occupied.push(location); continue; }
        const receiver = filled ? noun('slot', { modifier: 'matching', location })
          : noun('position', { modifier: 'receiving', location });
        const load = noun('load', { article: 'a' });
        result.push(source ? action('move', { subject: load, origin: position(grid, source), tense: 'past',
          destination: { preposition: 'into', term: receiver } })
          : action(filled ? 'fill' : 'occupy', { subject: load, object: receiver, tense: 'past' }));
      } else if (old.slot === 'hidden' && bay.slot && bay.slot !== 'hidden') {
        result.push(action('become', { subject: noun('slot', { location }), state: 'visible', tense: 'past' }));
      } else if (prior.col !== train.col) {
        result.push(action('be', { subject: noun('position', { location }), state: 'empty', tense: 'past' }));
      }
    }
  }
  if (occupied.length) {
    // A list of occupied bays proves neither the origin of each copy nor
    // the number of transfers through intermediate bays.
    result.push(action('be', { subject: noun('receiver', {
      ...(occupied.length > 1 ? { plural: true as const } : {}),
      location: occupied.length > 1 ? termList(...occupied) : occupied[0],
    }), state: 'occupied', tense: 'past' }));
  }
  if (!changed) {
    if (!same(origin.stock, measured.stock)) return;
    result.push(action('keep', { subject: noun('load', { article: 'each' }), object: such('its place'), tense: 'past',
      destination: { preposition: 'on', term: noun('train', { article: 'its' }) } }));
    const reception = continuation?.firstRetainedReception?.effect;
    if (reception) {
      // The plan identifies where to look. Only the empty, aligned bay
      // visible now is described. The load has not arrived yet.
      const { destination, arm } = reception;
      const bay = moved.bays[destination.col - moved.col - 1];
      if (bay && !bay.box && destination.row === moved.row && measured.arms.some(a =>
        a.row === arm.row && a.col === arm.col && a.col === destination.col && a.row + a.dy === destination.row)) {
        result.push(action('align', { subject: noun('shift'), tense: 'past',
          object: noun(bay.slot ? 'slot' : 'position', { modifier: 'empty', location: position(grid, destination) }),
          destination: { preposition: 'with', term: noun('transferArm', { location: position(grid, arm) }) } }));
      }
    }
  }
  if (won) result.push(action('complete', { subject: such('SIC'), object: reference('level', r.fromLevel), tense: 'past' }));
  return sentences(...result);
}
