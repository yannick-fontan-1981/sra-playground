import type { NativePoint as Point, NativeRows as Rows } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { MarkerChoiceFacts } from './choice-structure-rationales.ts';
import type { MarkerPlacementDisplay } from './choice-marker-placement-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { action, color, input, noun, sentences, site } from './reasoning-english.ts';

const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
const valid=(n:number)=>Number.isSafeInteger(n)&&n>=0;
const pixel=([x,y]:Point)=>site(x+1,y+1,'pixel');

// The old highlight is absent from the public frame. A producer's remembered
// cursor cannot supply its visible origin. Describe appearance, never travel.
export function observedHighlightAppearance(c:CapturedChoiceRationale,r:DirectionalReturn,
  {before,after,frames}:{before:Rows;after:Rows;frames?:readonly Rows[]}){
  const f=c.facts as unknown as MarkerChoiceFacts & {display?:MarkerPlacementDisplay};
  const ink=f.display?.highlightInk,g=r.nativeCheck,w=before[0]?.length;
  if(c.criterion!=='marker_placement.reuse_selector'||f.mode!=='cycle'||!f.knownSelector
    ||f.active===null||!valid(f.active)||ink===undefined||!valid(ink)||!c.expected
    ||!c.evidence.includes(c.capturedAt.observationRef)||!Array.isArray(f.unmeasured)||f.unmeasured.includes(f.command)
    ||f.command!=='ACTION'+r.command||g?.family!=='sic_verify_marker_placement'
    ||g.reason!=='compare_frozen_joint_supports'||g.matched!==null||r.fromLevel!==r.toLevel
    ||r.restart||r.gameOver||r.clickPosition||frames?.length!==1||r.frameCount!==1||!same(frames[0],after)
    ||!w||before.length!==after.length||[...before,...after].some(row=>row.length!==w||!row.every(valid)))return;
  const locate=(rows:Rows)=>rows.flatMap((row,y)=>row.flatMap((k,x)=>k===ink?[[x,y] as Point]:[]));
  const start=locate(before),end=locate(after);
  if(start.length||end.length!==1)return;
  const [x,y]=end[0]!,old=before[y]![x];
  const changes=before.flatMap((row,j)=>row.flatMap((a,i)=>a===after[j]![i]?[]:[{i,j,a,b:after[j]![i]!}]));
  const extras=changes.filter(z=>z.i!==x||z.j!==y),z=extras[0];
  if(changes.length!==2||!z||z.a===old||z.b===old||z.a===ink||z.b===ink
    ||Math.max(Math.abs(z.i-x),Math.abs(z.j-y))<=1)return;
  return sentences(
    action('be',{subject:noun('highlight',{article:'no',ink}),state:'visible',tense:'past',
      destination:{preposition:'before',term:input(r.command)}}),
    action('appear',{subject:noun('highlight',{article:'a',ink}),tense:'past',location:pixel(end[0]!)}),
    action('change',{subject:pixel([z.i,z.j]),tense:'past',origin:color(z.a),destination:{preposition:'to',term:color(z.b)}}),
    action('mark',{subject:noun('highlight',{ink}),tense:'may',object:noun('piece',{modifier:'selected',location:pixel(end[0]!)})}));
}
