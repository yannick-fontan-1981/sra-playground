import { inventorySlotReturn } from './inventory-slot-return.ts';
import { verifiedStep } from './verified-step-return.ts';
import { trackedReturn } from './tracked-return.ts';
import { locatedPieceReturn } from './located-piece-return.ts';
import { physicalReturn, type Board } from './physical-returns/index.ts';
import type { DirectionalReturn } from './directional-return.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { NativeRows } from '../logos-engine/v6-native-types.ts';

export interface ObservedBoards {
  readonly before: NativeRows;
  readonly after: NativeRows;
  readonly frames?: readonly NativeRows[];
  readonly previous?: { readonly board: NativeRows; readonly returnedRef: string; readonly decisionRef: string };
}

/** Bind an independent physical measurement to precisely one completed command.
 * A repeated command or a reset can leave the same raster at a different revision. */
export function measureChoiceReturn(receipt: DirectionalReturn, choice: CapturedChoiceRationale,
  won: boolean, boards?: ObservedBoards) {
  const source = choice.capturedAt, check = receipt.nativeCheck, boundary = receipt.publicBoundary;
  const returned = check?.observationRef;
  if (!boards?.frames?.length || !returned || !boundary || receipt.restart || !receipt.sessionId ||
      source.sequence + 1 !== receipt.sequence || source.level !== receipt.fromLevel ||
      !source.observationRef.startsWith(receipt.sessionId + ':epoch:' + receipt.fromLevel + ':revision:') ||
      !returned.startsWith(receipt.sessionId + ':epoch:' + receipt.toLevel + ':revision:') ||
      (receipt.decision && receipt.decision.family !== check?.family) ||
      boundary.fromState !== 'NOT_FINISHED' || boundary.completed + Number(won) !== boundary.total ||
      (!won && receipt.fromLevel !== receipt.toLevel) || (boundary.state === 'GAME_OVER') !== !!receipt.gameOver) return;
  const id = /:revision:(\d+):frame:([0-9a-f]+)$/;
  const pre = id.exec(source.observationRef), post = id.exec(returned);
  if (!pre || !post || Number(pre[1]) + 1 !== Number(post[1]) ||
      (check?.boardFingerprint && check.boardFingerprint !== post[2])) return;
  const start: Board = { level: receipt.fromLevel, levelsCompleted: boundary.completed, state: boundary.fromState,
    frame: boards.before, frames: [] };
  const end: Board = { level: receipt.toLevel, levelsCompleted: boundary.total, state: boundary.state,
    frame: boards.after, frames: boards.frames };
  const prior = boards.previous;
  const earlier = prior && prior.returnedRef === source.observationRef &&
    prior.decisionRef.startsWith(receipt.sessionId + ':epoch:' + receipt.fromLevel + ':revision:') &&
    Number(id.exec(prior.decisionRef)?.[1]) + 1 === Number(pre[1])
    ? { start: { ...start, frame: prior.board }, end: start } : undefined;
  const point = receipt.clickPosition;
  const result = physicalReturn(choice, { id: receipt.command, ...(point && { data: { x: point[0], y: point[1] } }) },
    start, end, earlier) ?? verifiedStep(choice, receipt, start, end) ?? (!won && end.state === 'NOT_FINISHED'
    ? trackedReturn(choice, receipt.command, start.frame, end.frame)
      ?? locatedPieceReturn(choice, receipt.command, start.frame, end.frame)
      ?? inventorySlotReturn(choice, receipt.command, start.frame, end.frame, point)
    : undefined);
  if (!result) return;
  return { clause: result.clause, facts: { measured: result.facts, decisionRef: source.observationRef,
    returnRef: returned, ...(earlier && prior && choice.criterion.startsWith('material-route.')
      ? { previousDecisionRef: prior.decisionRef } : {}) } };
}
