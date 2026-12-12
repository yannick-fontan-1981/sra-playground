import { sha256Bytes } from '../logos-engine/v6-hash.ts';
import type { NativePoint as Point, NativeRows } from '../logos-engine/v6-native-types.ts';
import { measureChangedRegions, previewChangedRegions } from '../logos-engine/v6-public-return-visuals.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { readPreparedReturn } from './prepared-return.ts';
import { publicActionLabels } from './public-command-label.ts';
import { action, check, count, input, noun, reference, sentences, site, type Clause } from './reasoning-english.ts';
import type { ReadOffer } from './witnessed-preview-transfer.ts';

type Preview = Pick<ReadOffer, 'from' | 'indicated' | 'command' | 'basis' | 'peers' | 'witness'>;
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const natural = (v: number) => Number.isSafeInteger(v) && v >= 0;
const point = (p: Point) => Array.isArray(p) && p.length === 2 && p.every(natural);
const pixel = ([x,y]: Point) => site(x / 2 + 1, y / 2 + 1, 'pixel');
const mark = ([x,y]: Point) => `pixel (${x / 2 + 1}, ${y / 2 + 1})`;
const center = ([x,y]: Point) => x % 2
  ? `in row ${y / 2 + 1}, between columns ${(x + 1) / 2} and ${(x + 3) / 2}`
  : `in column ${x / 2 + 1}, between rows ${(y + 1) / 2} and ${(y + 3) / 2}`;
const ref = (s: string) => /^(.+):epoch:(\d+):revision:(\d+):frame:([a-f0-9]{16})$/.exec(s);
const centered = (b: readonly number[], p: Point) => Array.isArray(b) && b.length === 4 && b.every(natural)
  && b[0]! <= b[2]! && b[1]! <= b[3]! && b[0]! + b[2]! === p[0] && b[1]! + b[3]! === p[1];
const covers = (b: readonly number[], [x,y]: Point) => 2*b[0]! <= x && x <= 2*b[2]! && 2*b[1]! <= y && y <= 2*b[3]!;

// Coordinates in the offer are doubled. The old mark fell within the arriving
// shape, not necessarily at its center. Only compare the same relative offset.
function transferred(c: CapturedChoiceRationale) {
  if (c.criterion !== 'prepared.recheck_witnessed_preview' || c.invalid || !c.capturedAt
    || c.capturedAt.stepIndex !== 0 || c.continuation || !Array.isArray(c.evidence)) return;
  const p = c.facts.preview as Preview | undefined, w = p?.witness;
  if (!p || !w || c.facts.phase !== 'witnessedPreview' || c.facts.rule !== 'subject_reaches_visible_indicator'
    || c.facts.offset !== 0 || c.facts.a !== p.command || c.facts.b !== p.command
    || p.basis !== 'observed_in_previous_level' || !/^ACTION[1-4]$/.test(p.command)
    || w.command !== p.command || !same(p.peers, []) || !same(w.peers, [])
    || !w.indicatorForm || !w.subjectForm || w.indicatorChanged !== true
    || ![p.from,p.indicated,w.from,w.arrived,w.indicated].every(point)
    || p.from[0] % 2 === p.from[1] % 2 || p.indicated.some(v => v % 2)
    || !centered(w.fromBox,w.from) || !centered(w.arrivedBox,w.arrived)
    || covers(w.fromBox,w.indicated) || !covers(w.arrivedBox,w.indicated)) return;
  const here = ref(c.capturedAt.observationRef), before = ref(w.before), after = ref(w.after);
  if (!here || !before || !after || !natural(w.epoch) || w.epoch < 1 || w.epoch >= c.capturedAt.level
    || Number(here[2]) !== c.capturedAt.level || Number(before[2]) !== w.epoch || Number(after[2]) !== w.epoch
    || here[1] !== before[1] || here[1] !== after[1] || before[4] === after[4]
    || Number(before[3]) + 1 !== Number(after[3]) || Number(after[3]) >= Number(here[3])
    || ![w.before,w.after,c.capturedAt.observationRef].every(v => c.evidence.includes(v))) return;
  const dx = w.arrived[0] - w.from[0], dy = w.arrived[1] - w.from[1];
  const command = dx ? (dx > 0 ? 4 : 3) : (dy > 0 ? 2 : 1);
  if ((!dx && !dy) || (dx && dy) || p.command !== 'ACTION'+command
    || w.fromBox.some((v,i) => v + (i%2 ? dy : dx)/2 !== w.arrivedBox[i])
    || p.indicated.some((v,i) => v - p.from[i]! !== w.indicated[i]! - w.from[i]!)
    || !same(c.goal,check(action('reach',{subject:noun('piece'),object:pixel(p.indicated)})))) return;
  return {p,command,here};
}

export function previewReading(c: CapturedChoiceRationale, field: 'reason'|'expectation'): string|undefined {
  const trial = transferred(c);
  if (!trial) return;
  const {p,command} = trial, label = publicActionLabels[p.command]!;
  const destination = pixel(p.indicated);
  if (field === 'expectation') {
    const coverage = check(action('cover',{subject:noun('piece',{location:pixel(p.from)}),object:destination}));
    if (!same(c.expected,coverage)) return;
    return `Watch the shape centered ${center(p.from)}. After ${label}, does it cover ${mark(p.indicated)} when the board settles?`;
  }
  if (field !== 'reason' || !same(c.clause,sentences(
    action('predict',{subject:noun('indicator',{modifier:'matching'}),object:noun('arrival',{article:'a'}),tense:'past',
      destination:{preposition:'in',term:noun('level',{article:'a',modifier:'earlier'})}}),
    action('mark',{subject:noun('indicator',{modifier:'current'}),object:destination}),
    action('test',{subject:input(command),object:noun('rule',{modifier:'observed'}),
      destination:{preposition:'at',term:noun('arrangement',{modifier:'current'})},tense:'can'})))) return;
  return `In level ${p.witness.epoch}, ${label} moved a shape over a similar mark. SIC tries ${label} again to see whether the mark at ${mark(p.indicated)} can guide the move here.`;
}

type Flash = {frame:number; pixels:number; areas:number; box:readonly number[]};
function settled(p: Preview, flash:Flash) {
  const [x,y,u,v] = flash.box;
  return sentences(
    action('change',{subject:noun('board'),manner:'temporarily',tense:'past'}),
    action('be',{subject:noun('shape',{modifier:'tracked'}),location:pixel(p.from),tense:'past',
      destination:{preposition:'after',term:noun('animation')}}),
    action('cover',{subject:noun('shape',{modifier:'tracked'}),object:noun('mark',{location:pixel(p.indicated)}),
      negative:true,tense:'past',destination:{preposition:'on',term:noun('board',{modifier:'settled'})}}),
    action('remain',{subject:noun('inputValue',{modifier:'available',plural:true}),state:'unchanged',tense:'past'}),
    action('change',{subject:count('pixel',flash.pixels),origin:site(x!+1,y!+1,'pixel'),tense:'past',
      destination:{preposition:'to',term:site(u!+1,v!+1,'pixel')}}),
    action('change',{subject:count('region',flash.areas),tense:'past',
      destination:{preposition:'on',term:reference('frame',flash.frame)}})
  );
}

// Distinguish a transient animation from the settled evidence. The first
// highlighted frame alone cannot establish what persisted after the command.
export function previewReturn(c: CapturedChoiceRationale, r: DirectionalReturn,
  {before,after,frames}: {before: NativeRows; after: NativeRows; frames?: readonly NativeRows[]}): Clause|undefined {
  const trial = transferred(c), g = r.nativeCheck, response = r.publicResponse, transient = response?.transient;
  if (!trial || !g?.observationRef || g.family !== 'sic_test_prepared_effects'
    || g.reason !== 'measure_prepared_return' || g.matched !== null || g.experimentVerdict !== 'refuted'
    || r.fromLevel !== c.capturedAt.level || r.toLevel !== r.fromLevel || r.command !== trial.command
    || r.sessionId !== trial.here[1] || r.sequence !== c.capturedAt.sequence + 1
    || r.gameOver || r.restart || r.clickPosition || r.changes?.totalPixels !== 0
    || !response?.commandsUnchanged || response.available.length || response.unavailable.length
    || !transient || !frames?.length || frames.length !== r.frameCount || !same(before,after)
    || !same(frames.at(-1),after)) return;
  const {p,here} = trial, end = ref(g.observationRef);
  const f = readPreparedReturn(g.observationFacts,c.capturedAt.observationRef,g.observationRef);
  if (!end || end[1] !== here[1] || end[2] !== here[2] || Number(end[3]) !== Number(here[3])+1
    || end[4] !== here[4] || here[4] !== sha256Bytes(new TextEncoder().encode(JSON.stringify(before))).slice(0,16)
    || f?.schema !== 'sic.preview-return.v1' || f.status !== 'contradicted' || f.peers !== 0
    || !same(f.actual,p.from) || !same(f.from,p.from) || !same(f.indicated,p.indicated)) return;
  const width = before[0]?.length ?? 0, height = before.length;
  if (!width || [p.from,p.indicated].some(([x,y]) => x > 2*(width-1) || y > 2*(height-1))
    || [before,...frames].some(frame => !Array.isArray(frame) || frame.length !== height
      || frame.some(row => !Array.isArray(row) || row.length !== width || !row.every(natural)))) return;
  const index = frames.findIndex(frame => !same(before,frame));
  if (index < 0 || transient.frame !== index+1) return;
  const frame = frames[index]!, delta = measureChangedRegions(before,frame);
  if (!delta.totalPixels || !same(previewChangedRegions(before,frame,delta),transient.changes)) return;
  const {pixels,box} = delta.regions[0]!;
  return settled(p,{pixels,box,frame:index+1,areas:delta.regions.length});
}

export function previewResultText(c: CapturedChoiceRationale, clause: Clause): string|undefined {
  const trial = transferred(c);
  if (!trial || clause?.kind !== 'sentences') return;
  const patch = clause.clauses[4], extent = clause.clauses[5];
  if (patch?.kind !== 'action' || extent?.kind !== 'action' || patch.subject?.kind !== 'count'
    || extent.subject?.kind !== 'count' || patch.origin?.kind !== 'site'
    || patch.destination?.term.kind !== 'site' || extent.destination?.term.kind !== 'reference') return;
  const start = patch.origin, end = patch.destination.term;
  const frame = extent.destination.term.index, pixels = patch.subject.count, areas = extent.subject.count;
  const box = [start.column-1,start.row-1,end.column-1,end.row-1];
  if (![frame,pixels,areas].every(n => natural(n) && n>0) || !box.every(natural)
    || !same(clause,settled(trial.p,{frame,pixels,areas,box}))) return;
  const detail = pixels === 1 ? 'one pixel' :
    `${pixels} connected pixels spanning (${start.column}, ${start.row}) to (${end.column}, ${end.row})`;
  const others = areas === 1 ? '' : ` and ${areas-1} other ${areas===2?'area':'areas'}`;
  const {p} = trial;
  return `The changes in frame ${frame} were temporary (${detail}${others}). The shape ended where it started, ${center(p.from)}. The mark at ${mark(p.indicated)} did not predict a lasting move here. The available commands stayed the same.`;
}
