import type { NativePoint as Point, NativeRows as Rows } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { MarkerChoiceFacts } from './choice-structure-rationales.ts';
import type { MarkerPlacementDisplay } from './choice-marker-placement-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { enhancedPhysicalResult } from './physical-results.ts';
import { action, count, input, noun, relate, sentences, site, termList } from './reasoning-english.ts';

type Boards={before:Rows;after:Rows;frames?:readonly Rows[]};
const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
const key=([x,y]:Point)=>x+','+y;
const pixel=([x,y]:Point)=>site(x+1,y+1,'pixel');

// A clipped translation certifies visible correspondences only. Every missing
// forward sample must leave the board; an occlusion inside it stays ambiguous.
// Neither a later action nor a completed placement participates in this reader.
export function observedClippedFit(c:CapturedChoiceRationale,r:DirectionalReturn,boards:Boards){
  const f=c.facts as unknown as MarkerChoiceFacts & {display?:MarkerPlacementDisplay};
  const a=f.assignment as {ink:number;sites:Point[]}|undefined, d=f.display;
  const {before,after,frames}=boards, ink=d?.pieceInk;
  if(c.criterion!=='marker_placement.follow_assigned_fit'||!d||ink==null||!a||!f.from||!f.next||!f.placement
    ||d.unobservedSupportPixels===undefined||!Number.isSafeInteger(d.unobservedSupportPixels)||d.unobservedSupportPixels<1
    ||a.ink!==ink||f.placement.ink!==ink||!Array.isArray(a.sites)||!a.sites.length
    ||a.sites.length!==f.placement.markers||same(f.next,f.placement.pose)
    ||frames?.length!==1||!same(frames[0],after)||r.frameCount!==1
    ||!enhancedPhysicalResult(r,c,false,boards))return;
  const h=before.length,w=before[0]?.length??0;
  if(!w||after.length!==h||[...before,...after].some(row=>row.length!==w))return;
  const inside=([x,y]:Point)=>x>=0&&x<w&&y>=0&&y<h;
  if(!a.sites.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isSafeInteger)&&inside(p)
    &&before[p[1]]?.[p[0]]===ink&&after[p[1]]?.[p[0]]===ink))return;
  const marks=new Set(a.sites.map(key)),dx=f.next[0]-f.from[0],dy=f.next[1]-f.from[1];
  if(marks.size!==a.sites.length||a.sites.some(([x,y])=>marks.has(key([x+dx,y+dy]))))return;
  const samples=(rows:Rows,p:Point)=>rows.flatMap((row,y)=>row.flatMap((k,x)=>
    k===ink||(x===p[0]&&y===p[1])?[[x,y] as Point]:[]));
  const old=samples(before,f.from),current=samples(after,f.next);
  const source=new Set(old.map(key)),target=new Set(current.map(key));
  const moving=old.filter(p=>!marks.has(key(p)));
  const outside=moving.filter(([x,y])=>!inside([x+dx,y+dy]));
  if(outside.length!==d.unobservedSupportPixels
    ||moving.some(([x,y])=>inside([x+dx,y+dy])&&!target.has(key([x+dx,y+dy])))
    ||current.some(([x,y])=>!marks.has(key([x,y]))&&!source.has(key([x-dx,y-dy]))))return;
  const hits=a.sites.filter(([x,y])=>!marks.has(key([x-dx,y-dy]))&&source.has(key([x-dx,y-dy])));
  if(!hits.length||hits.length===marks.size)return;
  return sentences(
    action('move',{subject:input(r.command),object:noun('highlight',{ink:d.highlightInk}),tense:'past',
      origin:pixel(f.from),destination:{preposition:'to',term:pixel(f.next)}}),
    relate('and',action('match',{subject:noun('outline',{modifier:'visible',of:noun('pattern',{ink})}),tense:'past',object:noun('shift',{modifier:'measured'})}),
      action('cover',{tense:'past',object:count('marker',hits.length,marks.size,'assigned'),
        location:hits.length===1?pixel(hits[0]!):termList(...hits.map(pixel))})),
    action('extend',{subject:count('pixel',outside.length,undefined,'projected'),
      destination:{preposition:'beyond',term:noun('board',{modifier:'visible'})}}),
    action('remain',{subject:noun('outline',{modifier:'complete'}),state:'unconfirmed'}));
}
