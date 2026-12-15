import type {
  NativeRows,
  NativeCommand,
  NativeObservation,
  NativeRecord,
} from '../logos-engine/v6-native-types.ts';
import { measureQueuedField, queuedFieldBoard } from '../logos-engine/v6-queued-field-observation.ts';
import { change, sample, sealTransaction, settleTransaction } from './inner-voice-transactions.ts';
type Group = { column: number; values: readonly number[] };
type Target = { cell: readonly [number, number]; color: number };
const mark = (g: Group) => [g.column, g.values];
const count = (board: readonly (readonly (number | null)[])[]) =>
  board.flat().filter((v) => v !== null).length;
type Scene = NonNullable<ReturnType<typeof measureQueuedField>>;

export function fieldEffect(
  at: NativeObservation,
  index: number,
  action: NativeCommand,
  before: Group,
  empty: number,
  next: Group | null,
  landing: Target[],
  role: string,
) {
  const members = before.values.length;
  if (next)
    return {
      members,
      empty,
      sites: [],
      contract: sealTransaction(at, index, action, role, 'preparation', [
        change('control', 'group', mark(before), mark(next)),
      ]),
    };
  if (!members || landing.length !== members || !Number.isInteger(empty)) return;
  const sites = landing.map((o) => o.cell);
  return {
    members,
    empty,
    sites,
    contract: sealTransaction(
      at,
      index,
      action,
      role,
      'transaction',
      [
        change('debit', 'group', mark(before), null),
        change(
          'receipt',
          'cells/' + JSON.stringify(sites),
          sites.map(() => null),
          landing.map((t) => t.color),
        ),
      ],
      'placement',
    ),
  };
}
type Plan = NonNullable<ReturnType<typeof fieldEffect>>;
// A frame around a different number of cells cannot identify this group.
const possibleGroup = (phase: Scene, p: Plan) =>
  phase.mark_alternatives.some((m: Group) => m.values.length === p.members);
function measure(phase: Scene, p: Plan) {
  const samples = phase.mark
    ? [sample('group', mark(phase.mark))]
    : possibleGroup(phase, p)
      ? []
      : [sample('group', null)];
  if (p.sites.length) {
    const grid = queuedFieldBoard(phase, p.empty);
    samples.push(
      sample(
        'cells/' + JSON.stringify(p.sites),
        p.sites.map(([x, y]) => grid[y]![x]),
      ),
    );
  }
  return samples;
}

// Stop at the next group. An unmarked board may witness departure alone.
// Choose the first frame with the full load by population, without checking
// the predicted column, colors or order while locating the reading.
export function fieldResult(
  p: Plan,
  index: number,
  command: NativeCommand,
  at: NativeObservation,
  after: NativeObservation,
  geometry: NativeRecord,
  first: NativeRows,
  second: NativeRows,
  frames: readonly NativeRows[],
) {
  const read = (rows: NativeRows) => measureQueuedField(rows, geometry, p.members);
  const start = read(first);
  const initial = start?.mark ? measure(start, p) : [];
  if (p.contract.phase === 'preparation') {
    const end = read(second);
    return settleTransaction(p.contract, at, after, index, command, {
      first: initial,
      last: end?.mark ? measure(end, p) : [],
    });
  }
  let departure: number | undefined;
  if (start?.mark) {
    const total = count(queuedFieldBoard(start, p.empty)) + p.members;
    for (const [frame, rows] of frames.entries()) {
      const phase = read(rows);
      if (!phase) continue;
      if (possibleGroup(phase, p)) {
        if (
          departure !== undefined ||
          !phase.mark ||
          JSON.stringify(mark(phase.mark)) !== JSON.stringify(mark(start.mark))
        )
          break;
        continue;
      }
      departure ??= frame;
      if (count(queuedFieldBoard(phase, p.empty)) === total)
        return settleTransaction(p.contract, at, after, index, command, {
          first: initial,
          last: measure(phase, p),
          frame,
        });
    }
  }
  return settleTransaction(p.contract, at, after, index, command, {
    first: initial,
    last: departure === undefined ? [] : [sample('group', null)],
    frame: departure,
  });
}
