// Candidate for projectResolutionReasoning, next to observedFieldReturn.
// Read only the captured plan and the public images of this command.
import type { NativeRows } from '../../../../../src/logos-engine/v6-native-types.ts';
import { sha256Bytes } from '../../../../../src/logos-engine/v6-hash.ts';
import type { DirectionalReturn } from '../../../../../src/sic/directional-return.ts';
import type { CapturedChoiceRationale } from '../../../../../src/sic/choice-rationale.ts';
import type { FieldRepairFacts } from '../../../../../src/sic/choice-spatial-rationales.ts';
import { firstSceneChange } from '../../../../../src/sic/completion-evidence.ts';
import { action, color, count, noun, reference, sentences, site, such, type Clause } from '../../../../../src/sic/reasoning-english.ts';

type Field = { xs: number[]; ys: number[]; size: [number, number]; values: [string, number][] };
type Boards = { before: NativeRows; after: NativeRows; frames?: readonly NativeRows[] };
const digest = (grid: NativeRows) => sha256Bytes(new TextEncoder().encode(JSON.stringify(grid))).slice(0, 16);
const natural = (n: number) => Number.isSafeInteger(n) && n >= 0;
const gridOK = (grid: NativeRows) => grid.length > 0 && (grid[0]?.length ?? 0) > 0
  && grid.every(row => row.length === grid[0]!.length && row.every(natural));

export function repairResult(receipt: DirectionalReturn, choice: CapturedChoiceRationale, won: boolean,
  boards: Boards): Clause | undefined {
  const c = receipt.nativeCheck, a = choice.capturedAt;
  if (choice.criterion !== 'field-repair.model-consensus-and-independent-rewrite.v1'
    || c?.family !== 'sic_field_repair' || !receipt.sessionId || receipt.restart || receipt.gameOver
    || receipt.command !== 6 || !receipt.clickPosition || !receipt.clickPosition.every(natural)
    || a.sequence + 1 !== receipt.sequence || a.level !== receipt.fromLevel
    || (won ? c.matched !== null || c.reason !== 'official_boundary' || ![a.level, a.level + 1].includes(receipt.toLevel)
      : c.matched !== true || c.reason !== 'local_correspondence_restored' || a.level !== receipt.toLevel)) return;
  const { before, after, frames } = boards;
  if (!gridOK(before) || !gridOK(after)) return;
  const revision = Number(/:revision:(\d+):frame:/.exec(a.observationRef)?.[1]);
  const ref = (level: number, index: number, id: string) =>
    receipt.sessionId + ':epoch:' + level + ':revision:' + index + ':frame:' + id;
  if (!natural(revision) || a.observationRef !== ref(a.level, revision, digest(before))
    || c.boardFingerprint !== digest(after) || c.observationRef !== ref(receipt.toLevel, revision + 1, c.boardFingerprint)) return;

  const f = choice.facts as unknown as FieldRepairFacts;
  const fields = (f.modelInputs as { fields?: Field[] } | undefined)?.fields;
  if (!Array.isArray(fields) || fields.length !== 1 || !Array.isArray(f.point) || f.point.length !== 2
    || !f.point.every(natural) || !natural(f.before) || !natural(f.expected) || f.before === f.expected) return;
  const [x, y] = f.point as [number, number], [cx, cy] = receipt.clickPosition;
  const field = fields[0];
  if (!field || !Array.isArray(field.size) || field.size.length !== 2 || !field.size.every(n => natural(n) && n > 0)
    || !Array.isArray(field.values)) return;
  const [w,h] = field.size;
  const axis = (xs: number[], value: number, size: number, end: number) => Array.isArray(xs)
    && xs.includes(value) && xs.every((v,i) => natural(v) && v + size <= end && (!i || xs[i-1]! + size <= v));
  if (!axis(field.xs,x,w,before[0]!.length) || !axis(field.ys,y,h,before.length)
    || cx < x || cx >= x + w || cy < y || cy >= y + h) return;
  const cells = new Map(field.values);
  if (cells.size !== field.values.length || cells.size !== field.xs.length * field.ys.length || cells.size < 2
    || cells.get(x + ',' + y) !== f.before) return;
  for (const yy of field.ys) for (const xx of field.xs) {
    const value = cells.get(xx + ',' + yy);
    for (let j=yy; j<yy+h; j++) for (let i=xx; i<xx+w; i++) if (before[j]![i] !== value) return;
  }
  // Other cells AND separators within the field must remain intact. Count outside changes separately.
  function compare(grid: NativeRows) {
    if (grid.length !== before.length || !gridOK(grid) || grid[0]!.length !== before[0]!.length) return;
    let outside = 0;
    for (const [j,row] of before.entries()) for (const [i,value] of row.entries()) {
      const actual = grid[j]![i]!;
      if (i < field!.xs[0]! || i >= field!.xs.at(-1)! + w || j < field!.ys[0]! || j >= field!.ys.at(-1)! + h) {
        if (actual !== value) outside++;
      } else if (actual !== (i >= x && i < x+w && j >= y && j < y+h ? f.expected : value)) return;
    }
    return outside;
  }
  let index: number | undefined, extra: number | undefined;
  if (won) {
    if (!frames?.length || receipt.frameCount !== frames.length) return;
    const cut = firstSceneChange(before,frames);
    for (const [i,frame] of frames.entries()) {
      if (cut >= 0 && i >= cut) break;
      if (receipt.toLevel !== receipt.fromLevel && digest(frame) === c.boardFingerprint) break;
      extra = compare(frame);
      if (extra !== undefined) { index = i; break; }
    }
  } else extra = compare(after);
  if (extra === undefined) return;
  const change = action('change', { subject: noun('cell',{location:site(x+1,y+1,'pixel')}), tense:'past',
    origin:color(f.before), destination:{preposition:'to',term:color(f.expected)} });
  return sentences(index === undefined ? change : action('show',{subject:reference('frame',index+1), content:change, tense:'past'}),
    action('stay',{subject:noun('rest',{of:noun('pattern')}),state:'unchanged',tense:'past'}),
    ...(extra ? [action('change',{subject:count('pixel',extra),tense:'past',destination:{preposition:'outside',term:noun('pattern')}})] : []),
    ...(won ? [action('complete',{subject:such('SIC'),object:reference('level',a.level),tense:'past'})] : []));
}
