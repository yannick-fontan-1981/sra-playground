import type { NativePoint as Point, NativeRows } from '../logos-engine/v6-native-types.ts';
import { geometricComponents, rotateMask, type GeometricComponent as Part } from '../logos-engine/v6-native-observer.ts';
import { symbolicDigest } from '../logos-engine/v6-hash.ts';
import { poseFamilyKey } from './pose-families.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import type { ReadOffer } from './witnessed-preview-transfer.ts';
import { readPreparedReturn } from './prepared-return.ts';
import { action, check, count, input, noun, reference, relate, sentences, site, such, type Clause, type Term } from './reasoning-english.ts';

type Offer = Pick<ReadOffer, 'basis'|'command'|'from'|'indicated'|'peers'|'witness'>;
const same = (a: unknown,b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const natural = (n: number) => Number.isSafeInteger(n) && n >= 0;
const point = (p: Point) => Array.isArray(p) && p.length === 2 && p.every(natural);
const center = ({bbox:[l,t,r,b]}: Part): Point => [l+r,t+b];
const pixel = ([x,y]: Point) => site(1+x/2,1+y/2,'pixel');
const valid = (b: readonly number[],[x,y]: Point) => Array.isArray(b) && b.length===4 && b.every(natural)
  && b[0]!<=b[2]! && b[1]!<=b[3]! && b[0]!+b[2]! ===x && b[1]!+b[3]! ===y;
const covers = (b: readonly number[],[x,y]: Point) => 2*b[0]!<=x && x<=2*b[2]! && 2*b[1]!<=y && y<=2*b[3]!;
const role = (p: Part) => poseFamilyKey({mask:p.mask,bbox:p.bbox,palette_value:p.color});

// A trip can turn a horizontal outline into a vertical one. Require a complete
// measured mask in a rigid orientation, including its original scale and ink.
function witnessed(p: Part, signature: string, box?: readonly number[]) {
  return [0,1,2,3].some(turn => {
    const mask = rotateMask(p.normalized,turn);
    if (box && ((1+Math.max(...mask.map(q=>q[0])))*p.scale!==1+box[2]!-box[0]!
      || (1+Math.max(...mask.map(q=>q[1])))*p.scale!==1+box[3]!-box[1]!)) return false;
    return symbolicDigest({area:p.area,normalized_mask:mask,palette_value:p.color,scale:p.scale})===signature;
  });
}
function locate(p: Part, head:'marker'|'outline'|'shape') {
  const at=center(p), [x,y]=p.mask[0]!;
  // For a half-pixel center, give a real pixel on the mask as a landmark.
  return noun(head,{ink:p.color,...(at.some(v=>v%2)
    ? {containing:site(1+p.bbox[0]+x,1+p.bbox[1]+y,'pixel')} : {location:pixel(at)})});
}
function trial(c: CapturedChoiceRationale, command: number, before: NativeRows) {
  if (c.criterion!=='prepared.recheck_witnessed_preview' || c.invalid || !c.capturedAt || c.continuation
    || c.capturedAt.stepIndex!==0 || c.facts.contrast || c.facts.offset!==0 || c.facts.phase!=='witnessedPreview'
    || c.facts.rule!=='subject_reaches_visible_indicator' || !Array.isArray(c.evidence)) return;
  const p=c.facts.preview as Offer|undefined, w=p?.witness, at=c.capturedAt;
  if (!p || !w || ![1,2,3,4].includes(command) || p.command!=='ACTION'+command || w.command!==p.command
    || c.facts.a!==p.command || c.facts.b!==p.command || !Array.isArray(p.peers) || !same(w.peers,[])
    || ![p.from,p.indicated,w.from,w.indicated,w.arrived,...p.peers].every(point)
    || !valid(w.fromBox,w.from) || !valid(w.arrivedBox,w.arrived) || covers(w.fromBox,w.indicated)
    || !covers(w.arrivedBox,w.indicated) || !natural(w.epoch) || !w.epoch || w.epoch>at.level
    || p.basis!==(w.epoch===at.level?'observed_here':'observed_in_previous_level')
    || !same(c.goal,check(action('reach',{subject:noun('piece'),object:pixel(p.indicated)})))
    || ![w.before,w.after,at.observationRef].every(v=>c.evidence.includes(v))) return;
  const cover=action('cover',{subject:noun('piece',{location:pixel(p.from)}),object:pixel(p.indicated)});
  const stable=p.peers.length ? action('stay',{subject:count('piece',p.peers.length,undefined,'matching'),manner:'in place'})
    : action('stay',{subject:noun('count',{of:noun('piece',{modifier:'matching',plural:true})}),state:'unchanged'});
  if (!same(c.expected,check(relate('while',cover,stable))) && (p.peers.length || !same(c.expected,check(cover)))) return;
  const parse=(s:string)=>/^(.+):epoch:(\d+):revision:(\d+):frame:([a-f0-9]{16})$/.exec(s);
  const a=parse(w.before), b=parse(w.after), here=parse(at.observationRef);
  if (!a || !b || !here || a[1]!==here[1] || b[1]!==here[1] || Number(a[2])!==w.epoch || Number(b[2])!==w.epoch
    || Number(here[2])!==at.level || Number(a[3])+1!==Number(b[3]) || Number(b[3])>=Number(here[3])
    || a[4]===b[4] || !before[0]?.length || before.some(row=>row.length!==before[0]!.length || !row.every(natural))
    || here[4]!==symbolicDigest(before).slice(0,16)) return;
  const parts=geometricComponents(before).filter(part=>part.area*12<=before.length*before[0]!.length);
  const origins=parts.filter(v=>same(center(v),p.from) && witnessed(v,w.subjectForm,w.arrivedBox));
  const marks=parts.filter(v=>same(center(v),p.indicated) && witnessed(v,w.indicatorForm));
  if (origins.length!==1 || marks.length!==1 || role(origins[0]!)===role(marks[0]!)) return;
  const source=origins[0]!, marker=marks[0]!;
  const peers=parts.filter(v=>v!==source && v.color===source.color && v.area===source.area && role(v)===role(source));
  if (p.peers.length!==peers.length || new Set(p.peers.map(q=>q.join())).size!==peers.length
    || p.peers.some(q=>peers.filter(part=>same(center(part),q)).length!==1)) return;
  return {p,source,marker,peers,session:here[1],revision:Number(here[3])};
}

function reading(c: CapturedChoiceRationale, t: NonNullable<ReturnType<typeof trial>>, after: NativeRows, r: DirectionalReturn) {
  const {p,source,marker,peers}=t, at=c.capturedAt, g=r.nativeCheck;
  if (g?.family!=='sic_test_prepared_effects' || g.matched!==null || g.reason!=='measure_prepared_return'
    || r.command!==Number(p.command.slice(6)) || r.sessionId!==t.session
    || r.publicBoundary?.fromState!=='NOT_FINISHED' || r.publicBoundary.state!=='NOT_FINISHED'
    || r.publicBoundary.completed!==r.publicBoundary.total || r.clickPosition
    || r.sequence!==at.sequence+1 || r.fromLevel!==at.level || r.toLevel!==at.level || r.gameOver || r.restart
    || g.observationRef!==t.session+':epoch:'+at.level+':revision:'+(t.revision+1)+':frame:'+symbolicDigest(after).slice(0,16)) return;
  const f=readPreparedReturn(g.observationFacts,at.observationRef,g.observationRef);
  if (f?.schema!=='sic.preview-return.v1'
    || !same(f.from,p.from) || !same(f.indicated,p.indicated) || f.peers!==peers.length) return;
  const matches=geometricComponents(after).filter(v=>v.color===source.color && v.area===source.area && role(v)===role(source));
  // A measured miss and a loss of identity have different consequences.
  if (g.experimentVerdict==='refuted' && f.status==='contradicted' && f.actual && !same(f.actual,p.indicated)) {
    const actual=f.actual;
    const atReturn=matches.filter(v=>same(center(v),actual));
    if (atReturn.length!==1 || matches.length!==peers.length+1) return;
    const observed=atReturn[0]!;
    if (covers(observed.bbox,p.indicated)) return;
    const unchanged=same(p.from,actual);
    if (unchanged && (r.changes?.totalPixels!==0 || !same(observed.mask,source.mask))) return;
    return sentences(unchanged
      ? action('stay',{subject:locate(source,'shape'),manner:'in place',tense:'past'})
      : action('match',{subject:locate(observed,'shape'),object:locate(source,'shape'),tense:'past'}),
      action('reach',{subject:such('it'),object:noun('position',{modifier:'predicted',location:pixel(p.indicated)}),negative:true,tense:'past'}),
      action('contradict',{subject:noun('return',{article:'this'}),object:noun('prediction'),tense:'past'}));
  }
  if (g.experimentVerdict!=='undecided' || f.status!=='unobserved' || f.actual!==null || f.counts ||
    matches.length===1+peers.length) return;
  const changed=(v:Part)=>v.mask.filter(([dx,dy])=>after[v.bbox[1]+dy]![v.bbox[0]+dx]!==v.color).length;
  const measurements:Clause[]=[];
  const compare=(v:Part,where:Term)=>{
    const n=changed(v), subject=v.area===1?where:count('pixel',n||v.area,v.area);
    measurements.push(action(n?'change':'keep',{subject,object:n?noun('color',{article:undefined}):such('the same color'),
      tense:'past',...(v.area>1?{destination:{preposition:'in',term:where}}:{})}));
  };
  compare(source,locate(source,'outline'));
  if (peers.length) {
    const total=peers.reduce((n,v)=>n+v.area,0), n=peers.reduce((s,v)=>s+changed(v),0);
    if (!n) return;
    measurements.push(action('change',{subject:count('pixel',n,total),tense:'past',object:noun('color',{article:undefined}),
      destination:{preposition:peers.length>1?'across':'in',term:count('outline',peers.length,undefined,'other')}}));
  }
  compare(marker,locate(marker,'marker'));
  const tracking=peers.length ? action('lose',{subject:such('SIC'),object:noun('track',{article:undefined,of:noun('piece')}),tense:'past'})
    : action('show',{subject:noun('board',{modifier:'settled'}),object:matches.length
      ? count('shape',matches.length,undefined,'matching') : noun('shape',{article:'no',modifier:'matching'})});
  return sentences(...measurements,relate('so',tracking,action('remain',{subject:noun('arrival',{modifier:'predicted'}),state:'unconfirmed'}),'comma'));
}

export function indicatorTrial(choice:CapturedChoiceRationale,command:{id:number},before:NativeRows,
  after?:NativeRows,receipt?:DirectionalReturn): {reason?:Clause;expectation?:Clause;result?:Clause}|undefined {
  const t=trial(choice,command.id,before);
  if (!t) return;
  const {p,source,marker}=t, w=p.witness;
  const piece=locate(source,'shape'), target=locate(marker,'marker');
  const prior=same(w.arrived,w.indicated) && !w.arrived.some(v=>v%2)
    ? action('show',{subject:reference('level',w.epoch),tense:'past',
      content:action('move',{subject:input(command.id),object:noun('shape',{article:'a',modifier:'matching'}),tense:'past',
        destination:{preposition:'to',term:noun('marker',{location:pixel(w.arrived)})}})})
    : action('predict',{subject:noun('marker',{article:'a',modifier:'matching'}),object:noun('landing'),tense:'past',
      destination:{preposition:'in',term:reference('level',w.epoch)}});
  const retry=action('repeat',{subject:such('SIC'),object:input(command.id),
    purpose:check(action('reach',{subject:piece,object:noun('center',{of:target})}))});
  const stable=p.peers.length ? action('stay',{subject:count('shape',p.peers.length,undefined,'other'),manner:'in place'})
    : action('stay',{subject:noun('count',{of:noun('shape',{modifier:'matching',plural:true})}),state:'unchanged'});
  const expectation=sentences(action('follow',{object:piece,destination:{preposition:'after',term:input(command.id)}}),
    check(relate('while',action('cover',{subject:such('it'),object:noun('center',{of:target})}),stable)));
  const result=receipt && after && after.length===before.length && after.every(row=>row.length===before[0]!.length && row.every(natural))
    ? reading(choice,t,after,receipt) : undefined;
  return {reason:sentences(prior,retry),expectation,result};
}
