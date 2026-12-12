import type { NativePoint as Point, NativeRows as Rows } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { MarkerChoiceFacts } from './choice-structure-rationales.ts';
import type { MarkerPlacementDisplay } from './choice-marker-placement-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { enhancedPhysicalResult } from './physical-results.ts';
import { action, count, noun, sentences, site, termList } from './reasoning-english.ts';

type Boards={before:Rows;after:Rows;frames?:readonly Rows[]};
const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
const key=([x,y]:Point)=>x+','+y;

// A marker has the same ink as the moving support. Require its translated
// preimage outside the assigned set, and explain every other sample in
// both directions. A marker mapped to another marker is indeterminate.
export function observedAssignedFit(c:CapturedChoiceRationale,r:DirectionalReturn,boards:Boards){
  const f=c.facts as unknown as MarkerChoiceFacts & {display?:MarkerPlacementDisplay};
  const a=f.assignment as {ink:number;sites:Point[]}|undefined, ink=f.display?.pieceInk;
  const {before,after,frames}=boards;
  if(c.criterion!=='marker_placement.follow_assigned_fit'||r.nativeCheck?.family!=='sic_verify_marker_placement'
    || r.gameOver || r.restart || r.clickPosition || !f.from || !f.next || !f.placement || !a
    || !f.display || f.display.unobservedSupportPixels!==0 || ink==null || a.ink!==ink || f.placement.ink!==ink
    || !Array.isArray(a.sites) || a.sites.length!==f.placement.markers || !a.sites.length
    || !a.sites.every(p=>Array.isArray(p)&&p.length===2&&p.every(n=>Number.isSafeInteger(n)&&n>=0)
      &&before[p[1]]?.[p[0]]===ink&&after[p[1]]?.[p[0]]===ink)
    || !Array.isArray(f.acquiredControls) || frames?.length!==1 || !same(frames[0],after)
    || same(f.next,f.placement.pose))return;
  const motion=enhancedPhysicalResult(r,c,false,boards);
  if(!motion)return;
  const marks=new Set(a.sites.map(key));
  const dx=f.next[0]-f.from[0],dy=f.next[1]-f.from[1];
  if(marks.size!==a.sites.length || a.sites.some(([x,y])=>marks.has(key([x+dx,y+dy]))))return;
  const samples=(rows:Rows,p:Point)=>rows.flatMap((row,y)=>row.flatMap((k,x)=>
    k===ink || (x===p[0]&&y===p[1]) ? [[x,y] as Point] : []));
  const old=samples(before,f.from), current=samples(after,f.next);
  const target=new Set(current.map(key)), source=new Set(old.map(key));
  if(old.some(([x,y])=>!marks.has(key([x,y]))&&!target.has(key([x+dx,y+dy])))
    || current.some(([x,y])=>!marks.has(key([x,y]))&&!source.has(key([x-dx,y-dy]))))return;
  const hits=a.sites.filter(([x,y])=>source.has(key([x-dx,y-dy])));
  if(!hits.length || hits.length===marks.size)return;
  const sites=hits.map(([x,y])=>site(x+1,y+1,'pixel'));
  return sentences(motion,action('cover',{subject:noun('pattern',{ink}),tense:'past',
    object:count('marker',hits.length,marks.size,'assigned'),location:sites.length===1?sites[0]:termList(...sites)}));
}
