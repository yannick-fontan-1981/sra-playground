import { outlineReturn } from './outline-reading.ts';
import { routeReturn } from './object-route-reading.ts';
import { transferReturn } from './transfer-probe-reading.ts';
import { pairReturn } from './gravity-pair-reading.ts';
import { passageReturn } from './passage-count-reading.ts';
import { squareReturn } from './repeated-square-reading.ts';
import { supportReturn } from './support-transfer-reading.ts';
import { isolatedReturn } from './isolated-readings.ts';
import { previewReturn } from './witness-preview-reading.ts';
import { probeReturn } from './probe-reading.ts';
import { observedTerminalMark } from './observed-terminal-mark.ts';
import { observedContactLimit } from './observed-contact-limit.ts';
import { observedAssignedFit } from './observed-assigned-fit.ts';
import { observedClippedFit } from './observed-clipped-fit.ts';
import { observedReceiverSites } from './observed-receiver-sites.ts';
import { observedJointContradiction } from './observed-joint-contradiction.ts';
import { observedControlTest } from './observed-control-test.ts';
import { observedReorder } from './observed-reorder.ts';
import { observedCarryReset } from './observed-carry-reset.ts';
import { observedHighlight } from './observed-highlight.ts';
import { observedHighlightAppearance } from './observed-highlight-appearance.ts';
import { observedMotion } from './observed-motion.ts';
import { observedCarry } from './observed-carry.ts';
import type { NativeRows } from '../logos-engine/v6-native-types.ts';
import { sha256Bytes } from '../logos-engine/v6-hash.ts';
import type { DirectionalReturn } from './directional-return.ts';
import type { NativeResolution } from './native-resolution.ts';
import type { Clause } from './reasoning-english.ts';
import { observedPair } from './observed-relay-pose.ts';

type Boards = { readonly entry?:NativeRows; readonly before:NativeRows; readonly after:NativeRows; readonly frames?:readonly NativeRows[] };
const fingerprint = (rows:NativeRows) =>
  sha256Bytes(new TextEncoder().encode(JSON.stringify(rows))).slice(0,16);

// An alternative, never a replacement for an already certified finding.
// Live summaries and projections of earlier receipts use the same reader.
export function measuredObservation(receipt:DirectionalReturn, plan:NativeResolution|null, won:boolean,
  boards?:Boards):Clause|undefined {
  const choice=plan?.resolutionEvidence?.choice, guard=receipt.nativeCheck;
  if(!boards || !plan?.family || !choice?.capturedAt || choice.invalid || !choice.evidence.length
    || !guard?.observationRef || plan.family!==guard.family
    || receipt.sequence!==choice.capturedAt.sequence+1 || receipt.fromLevel!==choice.capturedAt.level
    || (!won && receipt.toLevel!==receipt.fromLevel))return;
  const observation=guard.matched===false
    ? (won ? undefined : observedCarryReset(choice,receipt,boards) ?? observedJointContradiction(choice,receipt,plan,boards)
      ?? transferReturn(choice,receipt,boards)
      ?? passageReturn(choice,receipt,boards))
    : (won ? undefined : observedControlTest(choice,receipt,boards))
    ?? observedPair(choice,receipt,won,boards.frames?.length??0,true)
    ?? observedCarry(choice,receipt,boards,won)
    ?? (won ? undefined : observedMotion(choice,receipt,boards)
      ?? observedHighlight(choice,receipt,boards) ?? observedHighlightAppearance(choice,receipt,boards) ?? observedReorder(choice,receipt,boards)
      ?? observedAssignedFit(choice,receipt,boards) ?? observedClippedFit(choice,receipt,boards) ?? observedReceiverSites(choice,receipt,boards)
      ?? probeReturn(choice,receipt,boards) ?? previewReturn(choice,receipt,boards)
      ?? observedTerminalMark(choice,receipt,boards) ?? observedContactLimit(choice,receipt,boards)
      ?? squareReturn(choice,receipt,boards) ?? supportReturn(choice,receipt,boards) ?? passageReturn(choice,receipt,boards)
      ?? pairReturn(choice,receipt,boards)
      ?? transferReturn(choice,receipt,boards)
      ?? routeReturn(choice,receipt,boards)
      ?? outlineReturn(choice,receipt,boards)
      ?? isolatedReturn(choice,receipt,boards));
  if(!observation)return;
  const prefix=receipt.sessionId+':epoch:';
  const before=choice.capturedAt.observationRef, after=guard.observationRef;
  if(!before.startsWith(prefix) || !after.startsWith(prefix))return;
  const parse=(ref:string)=>/^(\d+):revision:(\d+):frame:([a-f0-9]{16})$/.exec(ref.slice(prefix.length));
  const a=parse(before), b=parse(after);
  if(!a || !b || Number(a[1])!==receipt.fromLevel || Number(b[1])!==receipt.toLevel
    || Number(b[2])!==Number(a[2])+1 || a[3]!==fingerprint(boards.before) || b[3]!==fingerprint(boards.after))return;
  return observation;
}
