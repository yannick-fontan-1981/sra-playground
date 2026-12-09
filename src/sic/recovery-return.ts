import type { NativeRows } from '../logos-engine/v6-native-types.ts';
import { action, noun, reference, sentences, type Clause } from './reasoning-english.ts';

/** The public return is evaluated independently of the reason for recovery.
 * Missing target pixels never become evidence that Reset/Undo restored them. */
export interface RecoveryPublicReturn {
  readonly frame: NativeRows;
  readonly level: number;
  readonly state: string;
}
export interface RecoveryReturnFacts {
  readonly method: 'undo' | 'reset';
  readonly expectedLevel: number;
  readonly returnedLevel: number;
  readonly returnedState: string;
  readonly changedPixels: number;
  readonly targetAvailable: boolean;
  readonly targetMatched: boolean | null;
  readonly sameLevel: boolean;
}
const validRows = (rows: NativeRows | undefined): rows is NativeRows => !!rows?.length
  && !!rows[0]?.length && rows.every(row => row.length === rows[0]!.length && row.every(Number.isFinite));
const equalRows = (a: NativeRows, b: NativeRows) => a.length === b.length
  && a.every((row, y) => row.length === b[y]?.length && row.every((value, x) => value === b[y]![x]));

export function describeRecoveryReturn(method: 'undo' | 'reset', expectedLevel: number,
  before: NativeRows | undefined, returned: RecoveryPublicReturn | undefined, target?: NativeRows):
  { clause: Clause; facts: RecoveryReturnFacts } | undefined {
  if (!validRows(before) || !returned || !validRows(returned.frame)
    || !Number.isSafeInteger(returned.level) || !Number.isSafeInteger(expectedLevel)
    || typeof returned.state !== 'string' || !returned.state) return;
  const targetAvailable = validRows(target), sameLevel = returned.level === expectedLevel;
  const targetMatched = targetAvailable ? equalRows(returned.frame, target) : null;
  let changedPixels = 0;
  for (let y = 0; y < Math.max(before.length, returned.frame.length); y++) {
    for (let x = 0; x < Math.max(before[y]?.length ?? 0, returned.frame[y]?.length ?? 0); x++) {
      if (before[y]?.[x] !== returned.frame[y]?.[x]) changedPixels++;
    }
  }
  const board = noun('board', { modifier: 'observed' });
  const restored = targetAvailable && targetMatched && sameLevel;
  const clause = restored ? action('restore', { subject: method === 'reset' ? noun('reset') : noun('operation', { modifier: 'return' }),
    object: noun('arrangement', { modifier: method === 'reset' ? 'initial' : 'earlier', of: reference('level', returned.level) }), tense: 'past' })
    : targetAvailable ? action('match', { subject: board,
    object: noun('arrangement', { modifier: method === 'reset' ? 'initial' : 'earlier' }),
    tense: 'past', ...(targetMatched ? {} : { negative: true as const }) })
    : action('change', { subject: board, tense: 'past', ...(changedPixels ? {} : { negative: true as const }) });
  const levelClause = action('show', { subject: noun('return', { modifier: 'observed' }),
    object: reference('level', returned.level), tense: 'past' });
  // Keep all official facts even when the grammar does not name an unfamiliar
  // terminal state. A matching board alone never claims an official victory.
  return { clause: restored ? clause : sentences(clause, levelClause), facts: { method, expectedLevel,
    returnedLevel: returned.level, returnedState: returned.state, changedPixels,
    targetAvailable, targetMatched, sameLevel } };
}
