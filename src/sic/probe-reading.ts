import type { NativeRows, NativePoint } from '../logos-engine/v6-native-types.ts';
import { coupledClarityRationale, type CoupledClarityFacts } from './choice-coupled-clarity.ts';
import type { CapturedChoiceRationale as Choice } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { readPressureResponse, verifyPressureFrame, type PressureField } from './pressure-coupled-route.ts';
import { publicActionLabels } from './public-command-label.ts';
import { action, count, input, noun, pair, reference, sentences, site, type Clause } from './reasoning-english.ts';

const equal = (a:unknown,b:unknown) => JSON.stringify(a) === JSON.stringify(b);
const natural = (v:number) => Number.isSafeInteger(v) && v >= 0;
const unit = (p:NativePoint) => Array.isArray(p) && p.length === 2 && p.every(Number.isInteger)
  && Math.abs(p[0])+Math.abs(p[1]) === 1;
const order = ['ACTION1','ACTION2','ACTION3','ACTION4'];

// A test order is evidence for why the input comes next. It is not evidence
// for the direction either member will move on this board.
function probe(c:Choice) {
  if (c.criterion !== 'coupled_clarity.measure_direction' || c.invalid || c.continuation
    || !c.capturedAt || !c.evidence?.includes(c.capturedAt.observationRef)) return;
  const f = c.facts as unknown as CoupledClarityFacts, s = f.sites;
  const b = f.field as PressureField | undefined, pending = f.untested;
  const samples = f.samples as Record<string,NativePoint[]> | undefined;
  if (!b || !s || f.kind !== 'probe' || !s.matchingAppearance || s.unit !== 'cell' || s.projected || s.meeting
    || !Array.isArray(f.route) || f.route.length || f.remaining || !pending?.length || f.input !== pending[0]
    || !samples || !equal(pending,order.slice(order.indexOf(f.input)))
    || !equal(Object.keys(samples).sort(),order.slice(0,order.indexOf(f.input)))
    || !Object.values(samples).every(v => Array.isArray(v) && v.length === 2 && v.every(unit))
    || ![b.width,b.height,b.unit,b.paint,b.floor].every(natural) || !b.width || !b.height || !b.unit
    || b.paint === b.floor || !Array.isArray(b.origin) || b.origin.length !== 2 || !b.origin.every(natural)
    || b.terrain?.length !== b.width*b.height || b.gateOf?.length !== b.terrain.length
    || !Array.isArray(f.previous) || f.previous.length !== 2 || !f.previous.every(natural)
    || !Array.isArray(b.relations) || !b.relations.length) return;
  const previous = f.previous as [number,number], [a,z] = previous;
  const row = Math.floor(a/b.width);
  if (a >= z || row !== Math.floor(z/b.width) || row >= b.height
    || !equal(s.pieces,previous.map(i => [i%b.width,row]))
    || previous.some(n => b.terrain[n] !== b.floor)
    || b.relations.some((v,i) => !v.plates?.length || !v.gates?.length
      || v.gates.some(n => b.gateOf[n] !== i)
      || [...v.plates,...v.gates].some(n => !natural(n) || b.terrain[n] == null || previous.includes(n)))) return;
  const original = coupledClarityRationale(f,c.evidence);
  if (!original || !equal(original.clause,c.clause) || !equal(original.expected,c.expected) || original.criterion !== c.criterion) return;
  return {b, previous, row, command: order.indexOf(f.input)+1, pending, samples};
}

export function probeReading(c:Choice, field:'reason'|'expectation'):string|undefined {
  const data = probe(c);
  if (!data) return;
  const {b,previous,row,command,pending,samples} = data;
  const [left,right] = previous.map(i => i%b.width+1);
  const label = publicActionLabels[pending[0]!]!;
  if (field === 'expectation') {
    return `Watch columns ${left} and ${right} on row ${row+1}. Which way does each piece move, if at all, and how far? If either steps on or off a plate, check the matching passage.`;
  }
  const last = samples[order[command-2]!];
  const prior = last && last[0]![1] === last[1]![1]
    ? `${publicActionLabels[order[command-2]!]!} ${last[0]![0] === last[1]![0] ? 'left the spacing unchanged' :
      last[0]![0] > last[1]![0] ? 'brought the pieces closer' : 'moved the pieces apart'}. ` : '';
  const why = command === 1 ? `${label} comes first in the test order`
    : pending.length === 1 ? `${label} is the last untested direction here`
      : `${label} is next in the test order, before ${publicActionLabels[pending[1]!]}`;
  return prior + why + `. To plan where the matching pieces can meet, SIC tests how ${label} moves them from columns ${left} and ${right} on row ${row+1}.`;
}

export function probeReturn(c:Choice, r:DirectionalReturn,
  {before,after,frames}:{before:NativeRows;after:NativeRows;frames?:readonly NativeRows[]}):Clause|undefined {
  const trial = probe(c), guard = r.nativeCheck;
  if (!trial || !guard?.observationRef || guard.family !== 'sic_verify_coupled_route' || guard.matched !== null
    || guard.reason !== 'measure_both_displacements_on_the_current_board'
    || r.command !== trial.command || r.fromLevel !== r.toLevel || r.fromLevel !== c.capturedAt.level
    || r.sequence !== c.capturedAt.sequence+1 || r.clickPosition || r.gameOver || r.restart
    || r.frameCount !== 1 || frames?.length !== 1 || !equal(frames[0],after)) return;
  const {b,previous} = trial;
  if (before.length !== after.length || !before[0]?.length ||
    [before,after].some(rows => rows.length < b.origin[1]+b.height*b.unit || rows.some(row =>
      row.length !== before[0]!.length || row.length < b.origin[0]+b.width*b.unit))) return;
  if (!verifyPressureFrame(before,b,previous) || !equal(readPressureResponse(before,b,previous)?.positions,previous)) return;
  const observed = readPressureResponse(after,b,previous);
  if (!observed || !observed.vectors.every(unit)) return;
  const [l,h] = observed.positions;
  if (l >= h || Math.floor(l/b.width) !== Math.floor(h/b.width)
    || observed.positions.some(i => b.terrain[i] !== b.floor || b.relations.some(v => v.plates.includes(i) || v.gates.includes(i)))) return;
  const places = ([x,y]:[number,number]) => pair(site(x%b.width+1, Math.floor(x/b.width)+1),reference('column',y%b.width+1));
  const gap = previous[1]-previous[0], next = h-l;
  return sentences(
    action('move',{subject:input(r.command),object:count('piece',2,2),origin:places(previous),
      destination:{preposition:'to',term:places([l,h])},tense:'past'}),
    gap === next ? action('stay',{subject:noun('spacing'),state:'unchanged',tense:'past'})
      : action(next < gap ? 'narrow' : 'increase',{subject:noun('separation'),origin:count('cell',gap),
        destination:{preposition:'to',term:count('cell',next)},tense:'past'}),
    action('stay',{subject:noun('passage',{plural:true}),state:'unchanged',tense:'past'})
  );
}
