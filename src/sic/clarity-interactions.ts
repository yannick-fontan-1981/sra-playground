import type { NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { action, color, count, noun, pair, reference, sentences, site, such, type Clause } from './reasoning-english.ts';

type Boards = { readonly before: NativeRows; readonly after: NativeRows; readonly frames?: readonly NativeRows[] };
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const index = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0;
const point = (v: unknown): v is NativePoint => Array.isArray(v) && v.length === 2 && v.every(index);
const cell = ([x,y]: NativePoint) => site(x+1,y+1);
const pixel = ([x,y]: NativePoint) => site(x+1,y+1,'pixel');
const atFrame = (frame: number) => ({ preposition:'in' as const, term:reference('frame',frame+1) });
const completed = (level: number) => action('complete',{subject:such('SIC'),object:reference('level',level),tense:'past'});

/** Consume only what the native reader measured on this return. In particular
 * the next board, the planned destination and an official boundary do not
 * establish an arrival or a colour change in the finishing animation. */
export function interactionFinding(r:DirectionalReturn,c:CapturedChoiceRationale,won:boolean,boards:Boards):Clause|undefined {
  const check = r.nativeCheck, m = check?.observationFacts, f = c.facts;
  if (!check?.observationRef || !m || !c.evidence.length || c.invalid || r.sequence !== c.capturedAt.sequence+1
    || r.fromLevel !== c.capturedAt.level || c.capturedAt.observationRef !== m.beforeRef
    || m.afterRef !== check.observationRef || m.beforeRef === m.afterRef
    || !m.beforeRef.startsWith(r.sessionId+':epoch:') || !check.observationRef.startsWith(r.sessionId+':epoch:')) return;
  const frames = boards.frames ?? [];
  if (won && (check.reason !== 'official_boundary' || !index(m.frame) || !frames[m.frame])) return;

  if (m.schema === 'sic.label-progress.v1' && c.criterion === 'labels.measured_rule_consensus'
    && r.command === 6 && point(f.controlPoint) && same(f.controlPoint,r.clickPosition)
    && index(m.ink) && m.ink === f.label && index(m.marks) && m.marks >= 3 && index(m.filled)
    && m.filled > 0 && m.filled <= m.marks && won === (m.filled === m.marks)
    && Array.isArray(m.bounds) && m.bounds.length === 4 && m.bounds.every(index)) {
    const old = f.progress as {observationRef?: string; marks?:number; filled?:number; bounds?:unknown} | undefined;
    if (old ? old.observationRef !== m.beforeRef || old.marks !== m.marks || old.filled !== m.filled - 1
      || !same(old.bounds,m.bounds) : m.filled !== 1) return;
    if (!won && (check.reason !== 'observe_next_submission_context' || check.experimentVerdict !== 'supported'
      || r.fromLevel !== r.toLevel)) return;
    const frame = won && index(m.frame) ? frames[m.frame] : boards.after;
    const [l,t,right,bottom] = m.bounds as [number,number,number,number];
    if (!frame || right < l || bottom < t || right >= (boards.before[0]?.length ?? 0) || bottom >= boards.before.length) return;
    let changed = 0;
    for(let y=t; y<=bottom; y++) for(let x=l; x<=right; x++){
      if (boards.before[y]?.[x] === frame[y]?.[x]) continue;
      if (frame[y]?.[x] !== m.ink) return;
      changed++;
    }
    if (!changed) return;
    return sentences(
      action('become',{subject:noun('mark',{modifier:won?'last':'next'}),object:color(m.ink),tense:'past',
        ...(won && index(m.frame) ? {destination:atFrame(m.frame)} : {})}),
      action('be',{subject:count('mark',m.filled,m.marks),state:'filled'}),
      won ? completed(r.fromLevel) : action('show',{subject:noun('board'),object:noun('sequence',{modifier:'next'})}));
  }

  if (!won && m.schema === 'sic.crossing-wait.v1' && check.matched === true && check.reason === 'verify_stationary_control_return'
    && c.criterion === 'grid_detail.hold_observed_period' && f.kind === 'wait' && f.command === 'ACTION'+r.command
    && m.changed === true && point(m.from) && same(m.from,m.to) && same(m.from,f.from) && point(m.crossing)
    && same(m.crossing,f.target) && index(m.charges) && m.charges === f.charges && typeof m.occupied === 'boolean') {
    const crossing = noun('crossing',{location:cell(m.crossing)});
    return sentences(action('stay',{subject:noun('piece',{modifier:'controlled'}),location:cell(m.from),tense:'past'}),
      m.occupied ? action('remain',{subject:crossing,state:'occupied',tense:'past'})
        : action('leave',{subject:noun('obstacle'),object:crossing,tense:'past'}),
      action('remain',{subject:noun('reserve'),destination:{preposition:'at',term:count('pulse',m.charges)},tense:'past'}));
  }

  if (m.schema === 'sic.marker-landing.v1' && !won && c.criterion.startsWith('grid_detail.')
    && check.experimentVerdict === 'supported' && f.command === 'ACTION'+r.command
    && index(m.frame) && index(m.entryFrame) && m.entryFrame < m.frame && frames[m.entryFrame] && frames[m.frame]
    && point(m.entry) && point(m.landing) && point(m.next) && same(f.entry,m.entry) && m.available === false
    && !same(m.entry,m.landing) && Math.abs(m.next[0]-m.landing[0])+Math.abs(m.next[1]-m.landing[1])===1) {
    return sentences(action('enter',{subject:noun('piece'),object:noun('marker',{location:cell(m.entry)}),
      tense:'past',destination:atFrame(m.entryFrame)}),
      action('slide',{subject:such('it'),destination:{preposition:'to',term:cell(m.landing)},tense:'past'}),
      action('require',{subject:noun('route',{modifier:'new'}),object:noun('check',{article:'a',of:noun('cell',{modifier:'next',location:cell(m.next)})})}));
  }

  if (m.schema === 'sic.meeting.v1' && c.criterion === 'recall.compartment_connect' && won && m.kind === 'meeting'
    && point(m.gate) && same(m.gate,r.clickPosition) && same(m.gate,f.gate)
    && index(m.grower) && m.grower===f.grower && index(m.reference) && m.reference!==m.grower && index(m.frame)) {
    return sentences(action('open',{subject:noun('passage',{location:pixel(m.gate)}),tense:'past'}),
      action('share',{subject:pair(noun('piece',{ink:m.grower}),noun('piece',{ink:m.reference})),
        object:noun('compartment',{article:'a'}),tense:'past',destination:atFrame(m.frame)}),completed(r.fromLevel));
  }

  if (!won || !index(m.frame) || check.matched !== true) return;
  if (m.schema === 'sic.exit-arrival.v1' && c.criterion.startsWith('grid_detail.') && f.command === 'ACTION'+r.command
    && point(m.from) && point(m.exit) && same(f.from,m.from) && same(f.target,m.exit) && same(f.exit,m.exit)
    && !same(m.from,m.exit)) return sentences(
      action('reach',{subject:noun('piece',{modifier:'controlled'}),object:noun('exit',{modifier:'marked',location:cell(m.exit)}),
        tense:'past',destination:atFrame(m.frame)}),completed(r.fromLevel));
  if (m.schema === 'sic.catalogue-closure.v1' && c.criterion === 'catalogue_detail.shortest_unvisited_configuration'
    && r.command === 6 && point(f.controlPoint) && same(f.controlPoint,r.clickPosition)
    && index(m.visited) && m.visited>0 && m.visited===f.visited && m.total===m.visited+1 && m.total===f.total
    && index(m.factor) && f.factor===m.factor && index(f.toSwatch) && f.toSwatch>0 && f.immediateAlreadyVisited===false
    && Array.isArray(m.expected) && same(m.expected,f.expected) && same(f.expected,f.target)) return sentences(
      action('reach',{subject:reference('control',m.factor+1),object:reference('swatch',f.toSwatch),tense:'past'}),
      action('become',{subject:noun('combination',{modifier:'last'}),state:'active',tense:'past',destination:atFrame(m.frame)}),
      action('show',{subject:count('card',m.visited,undefined,'other'),object:noun('visit',{article:'a',modifier:'recorded'}),tense:'past'}),
      completed(r.fromLevel));
  if (m.schema === 'sic.receivers-full.v1' && c.criterion.startsWith('reception_detail.') && index(m.total) && m.total>0
    && f.command === 'ACTION'+r.command) return sentences(
      action('hold',{subject:m.total===1?noun('receiver'):count('receiver',m.total,m.total),
        object:m.total===1?noun('piece',{article:'a',with:noun('color',{modifier:'required'})}):noun('piece',{article:undefined,plural:true,with:noun('color',{modifier:'required',plural:true})}),tense:'past',destination:atFrame(m.frame)}),
      completed(r.fromLevel));
}
