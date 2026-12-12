import type { NativePoint as Point, NativeRows as Rows, NativeBox as Box } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale as Choice } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import type { TerminalTrial } from './terminal-contact.ts';
import { action, noun, site, sentences } from './reasoning-english.ts';

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const valid = (v: unknown): v is number => Number.isSafeInteger(v) && Number(v) >= 0;
const box = (v: unknown): v is Box => Array.isArray(v) && v.length === 4 && v.every(valid)
  && v[0]! < v[2]! && v[1]! < v[3]!;
const middle = ([x,y,u,v]: Box): Point => [x+u,y+v];
const point = ([x,y]: Point) => site(x/2+1,y/2+1,'pixel');
type Boards = { before: Rows; after: Rows; frames?: readonly Rows[] };

// A failed contact only bounds this recorded attempt. Verify the full returned
// board and every captured animation frame before locating the unchanged patch.
// No future decision or permanent rule is inferred from the absence of motion.
export function observedContactLimit(c: Choice, r: DirectionalReturn, {before,after,frames}: Boards) {
  const t = c.facts.terminal as TerminalTrial | undefined, g = r.nativeCheck, response = r.publicResponse;
  const a = t?.contactBoxes?.piece, b = t?.contactBoxes?.marker;
  if (c.criterion !== 'prepared.test_terminal_contact' || g?.family !== 'sic_test_prepared_effects'
    || g.reason !== 'measure_prepared_return' || g.matched !== null || r.gameOver || r.restart
    || r.fromLevel !== r.toLevel || r.clickPosition || r.changes?.totalPixels !== 0
    || response?.commandsUnchanged !== true || response.available.length || response.unavailable.length || response.transient
    || !frames?.length || frames.length !== r.frameCount || !same(before,after) || frames.some(f => !same(f,before))
    || !t?.witness || 'basis' in t.witness || !t.currentMotionWitness || t.distance !== 1
    || t.op !== 'ACTION'+r.command || c.facts.b !== t.op || t.before !== c.capturedAt.observationRef
    || !c.evidence.includes(t.before) || !c.evidence.includes(t.witness.before) || !c.evidence.includes(t.witness.after)
    || !box(a) || !box(b) || !same(middle(a),t.from) || !same(middle(b),t.to)
    || !same(t.to,t.goal) || !same(t.goal,t.site) || !Array.isArray(t.pitch) || !t.pitch.every(valid)) return;
  const dx = b[0]-a[0], dy = b[1]-a[1], span = Math.abs(dx)+Math.abs(dy);
  if (!span || dx*dy || r.command !== (dx ? dx>0 ? 4 : 3 : dy>0 ? 2 : 1)
    || dx !== b[2]-a[2] || dy !== b[3]-a[3] || span*2 !== t.pitch[dx ? 0 : 1]
    || span <= (dx ? a[2]-a[0] : a[3]-a[1])) return;
  const width = before[0]?.length ?? 0;
  if (!width || before.some(row => row.length !== width || row.some(v => !valid(v)))
    || Math.max(a[2],b[2]) >= width || Math.max(a[3],b[3]) >= before.length) return;
  const ink = before[a[1]]![a[0]], mark = before[b[1]]![b[0]];
  if (!valid(ink) || !valid(mark) || ink === mark) return;
  const filled = ([x,y,u,v]: Box, k: number) => before.slice(y,v+1).every(row => row.slice(x,u+1).every(z => z === k));
  if (!filled(a,ink) || !filled(b,mark)) return;
  return sentences(
    action('stay',{subject:noun('piece',{ink}),location:point(t.from),tense:'past'}),
    action('reach',{subject:noun('piece',{ink}),object:noun('mark',{ink:mark,location:point(t.site)}),tense:'past',negative:true}),
    action('advance',{subject:noun('level'),tense:'past',negative:true}),
    action('remain',{subject:noun('inputValue',{modifier:'available',plural:true}),state:'unchanged',tense:'past'})
  );
}
