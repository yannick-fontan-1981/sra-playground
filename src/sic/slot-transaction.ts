import type { NativeCommand, NativeObservation } from '../logos-engine/v6-native-types.ts';
import type { SlotState } from '../logos-engine/v6-slot-substitution.ts';
import {
  change,
  sample,
  sealTransaction,
  settleTransaction,
  type Transaction,
} from './inner-voice-transactions.ts';
type State = SlotState<number | string>;
type Move = {
  command: NativeCommand;
  expected: State | null;
  choiceFacts: { source?: number; slot?: number };
};

export function slotEffect(at: NativeObservation, index: number, role: string, move: Move, before: State) {
  const { source, slot } = move.choiceFacts;
  const target = move.expected;
  if (!target) return sealTransaction(at, index, move.command, role, 'validation', []);
  if (source === undefined || slot === undefined) throw Error('Unknown operation endpoints');
  return sealTransaction(at, index, move.command, role, target[2] === null ? 'transaction' : 'selection', [
    change('control', 'selection', before[2], target[2]),
    change('debit', 'token/' + source, before[0][source], target[0][source]),
    change('receipt', 'slot/' + slot, before[1][slot], target[1][slot]),
  ]);
}
function read(state: State | null) {
  if (!state) return [];
  return [
    sample('selection', state[2]),
    ...state[0].map((v, i) => sample('token/' + i, v)),
    ...state[1].map((v, i) => sample('slot/' + i, v)),
  ];
}
export function slotResult(
  contract: Transaction,
  before: NativeObservation,
  after: NativeObservation,
  index: number,
  command: NativeCommand,
  first: State | null,
  second: State | null,
) {
  return settleTransaction(contract, before, after, index, command, {
    first: read(first),
    last: read(second),
  });
}
