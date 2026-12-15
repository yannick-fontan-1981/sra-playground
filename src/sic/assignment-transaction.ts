import type { NativeCommand, NativeObservation } from '../logos-engine/v6-native-types.ts';
import type { measureOrderedRecruitment } from '../logos-engine/v6-ordered-recruitment-geometry.ts';
import { change, sample, sealTransaction, settleTransaction } from './inner-voice-transactions.ts';
type Board = NonNullable<ReturnType<typeof measureOrderedRecruitment>>;
type Encounter = { room: number; queue: readonly number[] };
const line = (board: Board, room: number): number[] | undefined =>
  board.rooms[room]?.left.map((item: { type: number }) => item.type);
export function assignmentEffect(
  at: NativeObservation,
  command: NativeCommand,
  first: Board,
  target: Encounter,
) {
  const before = line(first, target.room);
  if (!before || !Number.isSafeInteger(first.quota) || first.quota <= 0) return;
  const id = target.room;
  const contract = sealTransaction(at, 0, command, 'append', 'transaction', [
    change('debit', 'quota/' + first.current, first.quota, first.quota - 1),
    change('receipt', 'line/' + id, before, target.queue),
  ]);
  return { contract, id };
}
function read(scene: Board | null, room: number) {
  if (!scene) return [];
  const queue = line(scene, room);
  return [
    ...(queue ? [sample('line/' + room, queue)] : []),
    ...(scene.quota === null ? [] : [sample('quota/' + scene.current, scene.quota)]),
  ];
}
export function assignmentResult(
  p: NonNullable<ReturnType<typeof assignmentEffect>>,
  at: NativeObservation,
  after: NativeObservation,
  command: NativeCommand,
  first: Board | null,
  second: Board | null,
) {
  return settleTransaction(p.contract, at, after, 0, command, {
    first: read(first, p.id),
    last: read(second, p.id),
  });
}
