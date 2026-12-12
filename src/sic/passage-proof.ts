import type { NativeBox, NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import { cropReturn } from '../logos-engine/v6-public-return-visuals.ts';
import { sha256Bytes } from '../logos-engine/v6-hash.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { observedControlTest } from './observed-control-test.ts';
import type { ResolutionStep } from './resolution-summary.ts';

type Actor = { cell: NativePoint; ink: number };
type Gate = { cell: NativePoint; before: boolean; after: boolean };
type Closeup = { cell: NativePoint; box: NativeBox; window: NativeBox; before: NativeRows; after: NativeRows };
const hash = (rows: NativeRows) => sha256Bytes(new TextEncoder().encode(JSON.stringify(rows))).slice(0, 16);

// A gate can change several pixels. Do not select one of them as its centre
// just because both actor centres happen to have the right ink. An unchanged
// partner must fit its tile, with a centred extent and a clear one-pixel rim.
function anchored(actor: Actor, l: number, t: number, pitch: number, before: NativeRows, after: NativeRows) {
  const x = l + actor.cell[0] * pitch, y = t + actor.cell[1] * pitch;
  let left = pitch, right = -1, top = pitch, bottom = -1;
  for (let j = -1; j <= pitch; j++) for (let i = -1; i <= pitch; i++) {
    const present = before[y + j]?.[x + i] === actor.ink;
    if (present !== (after[y + j]?.[x + i] === actor.ink)) return false;
    if (!present) continue;
    if (i < 0 || j < 0 || i === pitch || j === pitch) return false;
    left = Math.min(left, i); right = Math.max(right, i);
    top = Math.min(top, j); bottom = Math.max(bottom, j);
  }
  return right >= 0 && left + right === pitch - 1 && top + bottom === pitch - 1;
}

// Only supplement the immediate, measured test. Do not replace the earlier
// decision crop or the animation proof. A later release supplies no evidence.
export function capturePassages(step: ResolutionStep, receipt: DirectionalReturn,
  before?: NativeRows, after?: NativeRows): Closeup[] | undefined {
  const { choice, reasoning } = step, check = receipt.nativeCheck, facts = check?.observationFacts;
  if (!choice || choice.criterion !== 'actors.test_control_link' || !reasoning?.observation
    || step.count !== 1 || step.completed || step.action !== receipt.sequence || step.latest !== step.action
    || receipt.sequence !== choice.capturedAt.sequence + 1 || step.command !== receipt.command
    || receipt.fromLevel !== choice.capturedAt.level || receipt.toLevel !== receipt.fromLevel
    || receipt.restart || !before?.length || !after || before.length !== after.length
    || !check?.observationRef || check.observationRef !== reasoning.evidenceRef || facts?.kind !== 'relay_pair') return;
  const w = before[0]?.length ?? 0, h = before.length;
  if (!w || [...before, ...after].some(row => row.length !== w)
    || !choice.capturedAt.observationRef.endsWith(':frame:' + hash(before))
    || !check.observationRef.endsWith(':frame:' + hash(after))) return;
  const clause = observedControlTest(choice, receipt, { before, after });
  if (!clause || JSON.stringify(clause) !== JSON.stringify(reasoning.observation)) return;

  // Recover a unique grid from both poses and *all* readable gates, including
  // the stable ones. The centre of a tile is an independent visual check.
  const prior = facts.prior as Actor[], pieces = facts.pieces as Actor[], gates = facts.gates as Gate[];
  const still = prior.filter(a => pieces.some(b => a.ink === b.ink && a.cell[0] === b.cell[0] && a.cell[1] === b.cell[1]));
  const sites = [...prior, ...pieces, ...gates];
  const cols = 1 + Math.max(...sites.map(p => p.cell[0])), rows = 1 + Math.max(...sites.map(p => p.cell[1]));
  let result: Closeup[] | undefined;
  for (let pitch = 3; pitch * cols <= w && pitch * rows <= h; pitch += 2) {
    const mid = Math.floor(pitch / 2);
    for (let l = 0; l < pitch && l + pitch * cols <= w; l++) for (let t = 0; t < pitch && t + pitch * rows <= h; t++) {
      const sample = ([x, y]: NativePoint, board: NativeRows) => board[t + y * pitch + mid]![l + x * pitch + mid];
      if (prior.some(a => sample(a.cell, before) !== a.ink) || pieces.some(a => sample(a.cell, after) !== a.ink)
        || gates.some(g => (sample(g.cell, before) !== sample(g.cell, after)) !== (g.before !== g.after))) continue;
      if (!still.some(a => anchored(a, l, t, pitch, before, after))) continue;
      if (result) return;
      result = gates.filter(g => !g.before && g.after).map(({ cell }) => {
        const x = l + cell[0] * pitch, y = t + cell[1] * pitch;
        const window: NativeBox = [Math.max(0, x - pitch), Math.max(0, y - pitch),
          Math.min(w, x + 2 * pitch) - 1, Math.min(h, y + 2 * pitch) - 1];
        const i = x - window[0], j = y - window[1];
        return { cell, window, box: [i, j, i + pitch - 1, j + pitch - 1] as NativeBox,
          before: cropReturn(before, window, 1), after: cropReturn(after, window, 1) };
      });
    }
  }
  return result;
}
