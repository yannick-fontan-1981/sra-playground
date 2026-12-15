import { learnRole, transferRole } from './inner-voice-role-transfer.ts';
import type { NativeRows, NativeCommand } from '../logos-engine/v6-native-types.ts';
import { cellAt, cellMark, type AxisGrid, type Cell } from './axis-grid.ts';
import { observedCommandKey } from './observed-command-frontier.ts';

export type LineContact = {
  grid: AxisGrid;
  control: Cell;
  carrier: Cell & { length: number };
  position: number;
  connected: ReadonlySet<string>;
};
export function contactUse(source: string, first: NativeRows, cmd: NativeCommand, contact: LineContact) {
  const { grid, control, carrier, position, connected } = contact;
  const { x, y } = cmd.data;
  if (
    !source ||
    !Number.isInteger(x) ||
    !Number.isInteger(y) ||
    typeof x !== 'number' ||
    typeof y !== 'number'
  )
    return;
  const target = cellAt(grid, x, y);
  if (
    target.col !== control.col ||
    target.row !== control.row ||
    target.row !== carrier.row ||
    position === carrier.col ||
    !Number.isSafeInteger(carrier.length) ||
    carrier.length < 1 ||
    (position < carrier.col ? position : position + carrier.length - 1) !== target.col
  )
    return;
  const mark = cellMark(first, grid, control);
  if (!mark) return;
  const left = Math.min(position, carrier.col),
    right = Math.max(position, carrier.col) + carrier.length - 1;
  const path: string[] = [];
  for (let i = left + 1; i <= right; i++) {
    const link = [i, carrier.row].join(',');
    if (!connected.has(link)) return;
    path.push(link);
  }
  const site = source + '/carrier/' + [carrier.col, carrier.row].join(',');
  const input = observedCommandKey(cmd),
    subject = source + '/control/' + [target.col, target.row].join(',');
  const use = { input, subject, site };
  const appearance = { subject, shape: mark, mark, port: 'linear_contact' };
  const relations = [
    ['hit', input, subject],
    ['alongSameTrack', site, subject],
    ['unbroken', subject, site],
  ];
  return { source, use, appearance, relations, path };
}
export type ContactUse = NonNullable<ReturnType<typeof contactUse>>;
export function acquireContact(use: ContactUse, after: string) {
  if (!after || after === use.source) return;
  return {
    before: use.source,
    after,
    appearance: use.appearance,
    rule: learnRole(use.source, use.use, use.relations),
  };
}
export type ContactLesson = NonNullable<ReturnType<typeof acquireContact>>;
export function reuseContact(old: ContactLesson, current: ContactUse) {
  if (old.before === current.source || old.appearance.mark !== current.appearance.mark) return;
  const {
    source,
    use: { input, site },
    appearance,
    relations,
  } = current;
  return transferRole(old, { source, input, site, appearance, relations });
}
