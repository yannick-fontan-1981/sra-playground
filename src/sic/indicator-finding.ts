import type { NativeBox, NativeRows } from '../logos-engine/v6-native-types.ts';
import { sha256Bytes } from '../logos-engine/v6-hash.ts';
import { firstSceneChange } from './completion-evidence.ts';
import type { NativeResolution } from './native-resolution.ts';
import type { DirectionalReturn } from './directional-return.ts';
import type { OccurrenceDisplayFacts } from './choice-occurrence-clarity.ts';
import { action, color, count, noun, pair, reference, relate, sentences, site, such, type Clause } from './reasoning-english.ts';

type Revision = {key:string; kind:'supported'|'excluded'; candidates:number; count?:number};
type Meter = {
  schema:'sic.indicator-observation.v1'; beforeRef:string; afterRef:string;
  boxes:NativeBox[]; colors:number[]; changed:number; ink:number; frame:number|null; revision?: Revision;
};
type Boards = {before:NativeRows;after:NativeRows;frames?:readonly NativeRows[]};
const natural = (n:number) => Number.isSafeInteger(n) && n>=0;
const digest = (rows:NativeRows) => sha256Bytes(new TextEncoder().encode(JSON.stringify(rows))).slice(0,16);
const same = (a:unknown,b:unknown) => JSON.stringify(a) === JSON.stringify(b);
const middle = ([l,t,r,b]:NativeBox) => [Math.floor((l+r)/2),Math.floor((t+b)/2)] as const;

/** Recheck each indicator at the registered position. The native measurement
 * handles occlusion. A single sample pixel never establishes the colour. */
function visible(board: NativeRows, box:NativeBox, ink:number) {
  const [l,t,r,b] = box;
  if (b>=board.length || r>=(board[0]?.length??0)) return false;
  const full = board.slice(t,b+1).map(row => row.length>r && row.slice(l,r+1).every(pixel=>pixel===ink));
  return (full[0] || full.at(-1)) && full.filter(Boolean).length > full.length/2;
}

function lesson(revision:Revision): Clause | undefined {
  const parsed = /^([12]):(chosen|previous|seen|unchosen):(true|false)$/.exec(revision.key);
  if (!parsed || !natural(revision.candidates)) return;
  const target = parsed[2]==='chosen' ? noun('piece',{modifier:'selected',of:noun('board',{modifier:'earlier'})})
    : parsed[2]==='seen' ? noun('piece',{article:'a',modifier:'remembered'})
    : noun('piece',{article:'a',...(parsed[2]==='unchosen'?{modifier:'unselected' as const}:{}),of:noun('board',{modifier:'earlier'})});
  const feature = parsed[3]==='true'
    ? pair(noun('shape'),noun('color',{of:target})) : noun('shape',{of:target});
  if (revision.kind==='supported' && revision.candidates===1 && revision.count===Number(parsed[1])) {
    return sentences(action('match',{subject:noun('rule',{article:'a'}),object:feature}),
      action('identify',{subject:such('it'),object:noun('click',{modifier:'successful'}),
        destination:{preposition:'on',term:count('board',revision.count!)},tense:'past'}));
  }
  if (revision.kind==='excluded' && revision.candidates===0) return relate('but',
    action('match',{subject:noun('piece',{article:'no'}),object:feature,tense:'past'}),
    action('advance',{subject:noun('sequence'),tense:'past'}),'comma');
}

/** The bar is identified by the source calibration, never by fixed pixels,
 * a fixed segment count, the action number or the shape of the next scene. */
export function indicatorFinding(r:DirectionalReturn, plan:NativeResolution|null, won:boolean, boards?:Boards):Clause|undefined {
  const c=r.nativeCheck, choice=plan?.resolutionEvidence?.choice;
  if (!choice?.criterion.startsWith('occurrence_detail.') || !boards || !c
    || plan?.family!=='sic_verify_occurrence_from_feedback' || c.family!==plan.family
    || !r.sessionId || r.restart || r.gameOver || r.command!==6 || !r.clickPosition) return;
  const {before,after,frames}=boards, a=choice.capturedAt;
  const facts=choice.facts as unknown as {mode:string;display:OccurrenceDisplayFacts};
  const f=c.observationFacts as unknown as Meter|undefined, d=facts.display;
  if (!f || f.schema!=='sic.indicator-observation.v1' || !d?.indicatorRange || !same(d.chosen?.point,r.clickPosition)
    || a.sequence+1!==r.sequence || a.level!==r.fromLevel || !Array.isArray(f.boxes) || f.boxes.length<3
    || !Array.isArray(f.colors) || !f.colors.every(natural) || f.colors.length!==f.boxes.length
    || f.boxes.length!==d.indicatorCount || !natural(f.changed) || f.changed>=f.boxes.length
    || !natural(f.ink) || f.colors[f.changed]===f.ink
    || !f.boxes.every(b=>Array.isArray(b)&&b.length===4&&b.every(natural))) return;
  const revision=Number(/:revision:(\d+):frame:/.exec(f.beforeRef)?.[1]);
  const ref=(level:number,n:number,hash:string)=>r.sessionId+':epoch:'+level+':revision:'+n+':frame:'+hash;
  if (!natural(revision) || f.beforeRef!==a.observationRef || f.afterRef!==c.observationRef
    || f.beforeRef!==ref(a.level,revision,digest(before)) || c.boardFingerprint!==digest(after)
    || f.afterRef!==ref(r.toLevel,revision+1,c.boardFingerprint)) return;
  let returned=after;
  if (won) {
    if (c.reason!=='official_boundary' || c.matched===false || ![a.level,a.level+1].includes(r.toLevel)
      || !frames?.length || r.frameCount!==frames.length || f.frame===null || !natural(f.frame)
      || f.frame>=frames.length || f.revision) return;
    const cut=firstSceneChange(before,frames);
    if (cut>=0 && f.frame>=cut) return;
    returned=frames[f.frame]!;
    if (r.toLevel!==a.level && digest(returned)===c.boardFingerprint) return;
  } else if (f.frame!==null || c.reason!=='one_visible_indicator_changed' || c.matched!==true || r.toLevel!==a.level) return;
  if (returned.length!==before.length || before.some((row,i)=>row.length!==returned[i]?.length)) return;
  const [left,top,right,bottom]=f.boxes[0]!;
  const width=right-left+1, height=bottom-top+1, pitch=f.boxes[1]![0]-left;
  if (height<2 || width<=height || pitch<width || pitch>2*width
    || !same(d.indicatorRange,[middle(f.boxes[0]!),middle(f.boxes.at(-1)!)])
    || !f.boxes.every((box,i)=>same(box,[left+i*pitch,top,right+i*pitch,bottom])
      && visible(before,box,f.colors[i]!) && visible(returned,box,i===f.changed?f.ink:f.colors[i]!))) return;
  const [x,y]=middle(f.boxes[f.changed]!);
  const change=action('change',{subject:reference('indicator',f.changed+1),origin:color(f.colors[f.changed]!),
    destination:{preposition:'to',term:color(f.ink)},location:site(x+1,y+1,'pixel'),tense:'past'});
  const clauses:Clause[]=[
    f.frame===null ? change : action('show',{subject:reference('frame',f.frame+1),content:change,tense:'past'}),
    action('keep',{subject:count('indicator',f.boxes.length-1,undefined,'other'),object:noun('color',{article:'their',plural:true}),tense:'past'}),
  ];
  if (won) clauses.push(action('complete',{subject:such('SIC'),object:reference('level',a.level),tense:'past'}));
  else if (f.revision) {
    const updated=lesson(f.revision);
    if (!updated) return;
    clauses.push(updated);
  } else if (d.total===1 && (facts.mode==='framed'||facts.mode==='transferred_start')) {
    clauses.push(action('advance',{subject:noun('click',{location:site(r.clickPosition[0]+1,r.clickPosition[1]+1,'pixel')}),
      object:noun('sequence'),tense:'past'}));
  } else if (facts.mode==='scale_test' || facts.mode==='rotation_test') {
    if (!d.reference || !d.referenceRef || !choice.evidence.includes(d.referenceRef)
      || !(facts.mode==='scale_test'?d.scaleAllowed:d.rotationAllowed)) return;
    clauses.push(relate('although',action('advance',{subject:noun('sequence'),tense:'past'}),
      action('have',{subject:noun('piece',{modifier:'matching'}),object:noun(facts.mode==='scale_test'?'size':'orientation',
        {article:'a',modifier:'different'}),tense:'past'})));
  }
  return sentences(...clauses);
}
