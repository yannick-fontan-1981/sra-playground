import type { NativeRows } from '../../logos-engine/v6-native-types.ts';
import { isReasoningClause, type Clause } from '../reasoning-english.ts';
import { branchReturn } from './branch-return.ts';
import { contactReturn } from './contact-return.ts';
import { encounterReturn } from './encounter-return.ts';
import { exchangeReturn, trialReturn } from './exchange-return.ts';
import { pullReturn } from './pull-return.ts';
import { quotaReturn } from './quota-return.ts';

export type Board = {
  readonly frame: NativeRows;
  readonly frames: readonly NativeRows[];
  readonly level: number;
  readonly levelsCompleted: number;
  readonly state: string;
};
type Earlier = { readonly start: Board; readonly end: Board };
type Choice = { readonly criterion?: string; readonly facts: unknown };
type Command = { readonly id: number; readonly data?: { readonly x?: number; readonly y?: number } };
type Reading = { readonly facts: object; readonly clause: Clause };
type Prior<T extends (...args: never[]) => unknown> = Parameters<T>[0];
const record = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const raster = (frame: NativeRows) => !!frame[0]?.length && frame.every(row => row.length === frame[0]!.length);
const sameFrame = (a: NativeRows, b: NativeRows) => a === b || (a.length === b.length &&
  a.every((line, y) => line.length === b[y]?.length && line.every((value, x) => value === b[y]![x])));

/** Route by the captured symbolic model, never by the level or the game.
 * Pre-action predictions can only be compared against an independent reading.
 * The optional preceding pair is used solely to identify a previously covered tile. */
function measure(choice: Choice, command: Command, before: Board, after: Board, earlier?: Earlier): Reading | undefined {
  const { criterion, facts: f } = choice;
  if (!criterion || !record(f) || !Number.isSafeInteger(command.id) || command.id < 1 ||
      before.state !== 'NOT_FINISHED' || !Number.isSafeInteger(before.level) ||
      !Number.isSafeInteger(before.levelsCompleted)) return;
  const key = 'ACTION' + command.id;
  if (after.state === 'GAME_OVER') {
    if (!criterion.startsWith('input.') || !record(f.comparison) || f.comparison.probe !== key || f.depth !== 0) return;
    return trialReturn(command.id, before, after);
  }
  if (!/^(branch-alignment\.|circuit\.|exchange\.|seated-contact\.|quotas\.|material-route\.)/.test(criterion)) return;
  const progress = after.levelsCompleted === before.levelsCompleted + 1;
  if ((!progress && (after.levelsCompleted !== before.levelsCompleted || after.level !== before.level)) ||
      (after.state !== 'NOT_FINISHED' && !(progress && after.state === 'WIN')) ||
      !after.frames.length || !raster(before.frame) || !raster(after.frame) ||
      !sameFrame(after.frames.at(-1)!, after.frame)) return;
  if (criterion === 'branch-alignment.flow-geometry-and-placement-access.v1') {
    if (!record(f.step) || f.step.command !== key || !record(f.model) ||
        !['learn', 'select', 'move', 'launch'].includes(String(f.phase))) return;
    return branchReturn(f as unknown as Prior<typeof branchReturn>, before, after);
  }
  if (criterion.startsWith('circuit.') || criterion.startsWith('exchange.')) {
    if (!record(f.step) || !record(f.step.action) || f.step.action.action_ref !== key ||
        !record(f.before) || typeof f.before.actor !== 'string') return;
    if (criterion.startsWith('circuit.')) {
      if (progress || !record(f.grid) || !Array.isArray(f.marks) || !Array.isArray(f.before.bodies) ||
          !Array.isArray(f.before.closed) || typeof f.goal !== 'string') return;
      return pullReturn(f as unknown as Prior<typeof pullReturn>, before, after);
    }
    if (!record(f.doors) || typeof f.exit !== 'string' || !Array.isArray(f.before.pieces)) return;
    return exchangeReturn(f as unknown as Prior<typeof exchangeReturn>, before, after);
  }
  if (criterion === 'seated-contact.contact-return-and-access-prerequisites.v1') {
    if (f.command !== key || !Array.isArray(f.origin) || typeof f.darkProbe !== 'boolean' ||
        typeof f.contact !== 'boolean') return;
    return contactReturn(f as unknown as Prior<typeof contactReturn>, command.id, before, after);
  }
  if (criterion === 'quotas.extend_unique_prefix' || criterion === 'quotas.shorten_unique_prefix') {
    const { x, y } = command.data ?? {};
    if (command.id !== 6 || x === undefined || y === undefined || !Number.isSafeInteger(x) || !Number.isSafeInteger(y) ||
        !Array.isArray(f.before) || !Array.isArray(f.expected) || !Array.isArray(f.clickCell) ||
        !Array.isArray(f.anchorCell)) return;
    return quotaReturn(f as unknown as Prior<typeof quotaReturn>, [x,y], before, after);
  }
  if (criterion === 'material-route.connected-floor-and-timed-clearance.v1' &&
      record(f.current) && record(f.guardState) && f.guardState.input === key && record(f.guardState.current)) {
    const memory = f.guardState.current;
    if (!Array.isArray(memory.patrols) || !Array.isArray(memory.fixedBodies) || !Array.isArray(memory.pursuer)) return;
    return encounterReturn(f.current as unknown as Prior<typeof encounterReturn>,
      memory as unknown as Parameters<typeof encounterReturn>[1], before, after, earlier);
  }
}

/** Choice payloads are extensible and may be missing fields in archived tickets.
 * Fail closed at the presentation boundary, without changing the receipt or the solver. */
export function physicalReturn(choice: Choice, command: Command, before: Board, after: Board,
  earlier?: Earlier): Reading | undefined {
  try {
    const result = measure(choice, command, before, after, earlier);
    return result && isReasoningClause(result.clause) ? result : undefined;
  } catch (error) {
    if (error instanceof TypeError || error instanceof RangeError) return;
    throw error;
  }
}
