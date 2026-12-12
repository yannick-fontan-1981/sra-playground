import type { NativePoint as Point, NativeRows as Rows } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { MarkerChoiceFacts } from './choice-structure-rationales.ts';
import type { MarkerPlacementDisplay } from './choice-marker-placement-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { action, color, count, input, noun, relate, sentences, site, termList, type Clause } from './reasoning-english.ts';

type Boards = {before: Rows; after: Rows; frames?: readonly Rows[]};
type Facts = MarkerChoiceFacts & {display?: MarkerPlacementDisplay};
const same = (a:unknown,b:unknown) => JSON.stringify(a)===JSON.stringify(b);
const valid = (n:number) => Number.isSafeInteger(n) && n>=0;
const pixel = ([x,y]:Point) => site(x+1,y+1,'pixel');

// Each position is a visible sample, never a persistent object identifier.
// For a complete partition both sets of residual positions must coincide.
// Otherwise count only pairs where the ink vanished and appeared at the
// measured offset. Never infer that unmatched positions stayed in place.
function support(before: Rows, after: Rows, from: Point, to: Point, highlight: number) {
  const w=before[0]!.length, [x,y]=from, [u,v]=to, dx=u-x, dy=v-y;
  const src = new Map<number,Set<number>>(), dst = new Map<number,Set<number>>();
  for(const [rows,map] of [[before,src],[after,dst]] as const){
    rows.forEach((row,j)=>row.forEach((ink,i)=>{
      if(!map.has(ink))map.set(ink,new Set());
      map.get(ink)!.add(j*w+i);
    }));
  }
  const matches=[], edges=[];
  for(const [ink,a] of src){
    const b=dst.get(ink);
    if(!b || ink===highlight || a.size*2>=w*before.length || b.size*2>=w*before.length)continue;
    const common:number[]=[], fixed:number[]=[], pairs:number[]=[];
    for(const p of a){
      const i=p%w, q=p+dx+dy*w;
      if(i+dx>=0 && i+dx<w && b.has(q)){
        common.push(p);
        if(!b.has(p) && !a.has(q))pairs.push(p);
      }else fixed.push(p);
    }
    // The support must surround the initial highlight, not be an
    // unrelated matching pair elsewhere on the board.
    const surrounds=(ps:number[])=>ps.some(p=>p%w<x)&&ps.some(p=>p%w>x)
      && ps.some(p=>Math.floor(p/w)<y)&&ps.some(p=>Math.floor(p/w)>y);
    const complete=a.size===b.size && fixed.every(p=>b.has(p) && !common.some(k=>k+dx+dy*w===p))
      && common.some(p=>!b.has(p)) && surrounds(common);
    if(!complete && !surrounds(pairs)){
      // A long horizontal or vertical bar may have no visible interior
      // changes. Only report endpoint pairs on both sides of the cursor.
      const across=pairs.map(p=>dx?Math.floor(p/w)-y:p%w-x);
      if(across.some(n=>n<0) && across.some(n=>n>0))
        edges.push({ink,number:pairs.length,fixed:[],partial:true});
      continue;
    }
    matches.push({ink,partial:false,number:complete?common.length:pairs.length,
      fixed:complete?fixed.map(p=>[p%w,Math.floor(p/w)] as Point):[]});
  }
  if(matches.length)return matches.length===1 ? matches[0] : undefined;
  return edges.length===1 ? edges[0] : undefined;
}

export function observedHighlight(choice:CapturedChoiceRationale, r:DirectionalReturn,
  {before,after,frames}:Boards):Clause|undefined {
  const guard=r.nativeCheck, f=choice.facts as unknown as Facts, ink=f.display?.highlightInk;
  if(guard?.family!=='sic_verify_marker_placement' || guard.reason!=='compare_frozen_joint_supports'
    || guard.matched!==null || !choice.expected || !choice.evidence.includes(choice.capturedAt.observationRef)
    || r.fromLevel!==r.toLevel || r.restart || r.gameOver || r.clickPosition || f.command!=='ACTION'+r.command
    || !Array.isArray(f.cursor) || f.cursor.length!==2 || !f.cursor.every(valid) || ink===undefined || !valid(ink)
    || !Array.isArray(f.acquiredControls) || !Array.isArray(f.unmeasured) || !before[0]?.length
    || before.length!==after.length || frames?.length!==1 || !same(frames[0],after)
    || [...before,...after].some(row=>row.length!==before[0]!.length || !row.every(valid)))return;
  const locate=(rows:Rows)=>rows.flatMap((row,y)=>row.flatMap((k,x)=>k===ink?[[x,y] as Point]:[]));
  const start=locate(before), end=locate(after);
  if(start.length!==1 || end.length!==1 || !same(start[0],f.cursor) || same(start,end))return;
  const [x,y]=f.cursor, to=end[0]!, [u,v]=to, button=input(r.command);
  const mark=noun('highlight',{ink});
  const moved=action('move',{subject:button,object:mark,tense:'past',origin:pixel(f.cursor),
    destination:{preposition:'to',term:pixel(to)}});
  if(f.mode==='cycle'){
    if(!['marker_placement.test_selector','marker_placement.reuse_selector'].includes(choice.criterion)
      || f.active===null || !valid(f.active) || !same(f.cursor,f.from) || f.acquisitionProjection)return;
    const changes=before.reduce((n,row,j)=>n+row.filter((k,i)=>k!==after[j]![i]).length,0);
    const reused=choice.criterion==='marker_placement.reuse_selector' && f.knownSelector
      && !f.unmeasured.includes(f.command);
    const trial=choice.criterion==='marker_placement.test_selector' && !f.knownSelector
      && f.unmeasured.includes(f.command) && !f.acquiredControls.some(c=>c[0]===f.command) && r.frameCount===1;
    if(changes===3 && (reused || trial)){
      // Separate *locations*, not causes. The third change must be outside
      // both neighbourhoods and share neither endpoint colour. No HUD mask.
      const extra=before.flatMap((row,j)=>row.flatMap((a,i)=>{
        const b=after[j]![i]!;
        return a!==b && a!==ink && b!==ink ? [{i,j,a,b}] : [];
      }));
      const z=extra[0], endpoints=[after[y]![x],before[v]![u]];
      if(extra.length!==1 || !z || endpoints.includes(z.a) || endpoints.includes(z.b)
        || Math.max(Math.abs(z.i-x),Math.abs(z.j-y))<=1 || Math.max(Math.abs(z.i-u),Math.abs(z.j-v))<=1)return;
      return sentences(moved,action('change',{subject:pixel([z.i,z.j]),tense:'past',
        origin:color(z.a),destination:{preposition:'to',term:color(z.b)}}),
        action('mark',{subject:mark,tense:'may',object:noun('piece',{modifier:'selected',location:pixel(to)})}));
    }
    if(changes!==2)return;
    return sentences(moved,action('change',{subject:{...count('pixel',changes),quantity:'exactly'},tense:'past'}),
      action('mark',{subject:mark,tense:'may',object:noun('piece',{modifier:'selected',location:pixel(to)})}));
  }
  const acquiring=f.mode==='acquire', projected=f.acquisitionProjection;
  if(acquiring ? f.active!==null : f.mode!=='calibrate' || f.active===null || !valid(f.active) || !same(f.from,f.cursor))return;
  const criterion=projected?'distinguish_following_pixels':f.oppositeUnmeasured?'measure_missing_opposite':
    acquiring?'identify_highlight_support':'measure_remaining_control';
  if(choice.criterion!=='marker_placement.'+criterion || (x!==u && y!==v))return;
  const known=f.acquiredControls.filter(c=>Array.isArray(c)&&c[0]===f.command);
  if(projected ? !same(projected,to) || !same(known,[[f.command,[u-x,v-y]]]) || f.unmeasured.includes(f.command)
    : known.length || !f.unmeasured.includes(f.command))return;
  const evidence=support(before,after,f.cursor,to,ink);
  if(!evidence || (!acquiring && evidence.ink!==f.display?.pieceInk))return;
  const positions=(n:number)=>({...count('pixel',n),ink:evidence.ink});
  const match=action('match',{subject:positions(evidence.number),tense:'past',object:noun('shift',{modifier:'same'})});
  const fixed=evidence.fixed;
  const motion=fixed.length ? relate('while',match,action('stay',{subject:positions(fixed.length),tense:'past',
    ...(fixed.length<=4?{location:termList(...fixed.map(pixel))}:{manner:'in place'})}),'comma') : match;
  const clauses:Clause[]=[moved];
  if(projected)clauses.push(action('match',{subject:noun('position',{modifier:'new'}),tense:'past',object:noun('prediction')}));
  clauses.push(motion);
  if(evidence.partial)clauses.push(action('be',{subject:noun('movement',{of:noun('piece')}),state:'unconfirmed'}));
  else if(acquiring)clauses.push(action('mark',{subject:noun('pattern',{ink:evidence.ink}),tense:'may',
    object:noun('piece',{modifier:'controlled'})}));
  return sentences(...clauses);
}
