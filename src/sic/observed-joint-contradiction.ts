import type { NativeBox as Box, NativePoint as Point, NativeRows as Rows } from '../logos-engine/v6-native-types.ts';
import type { transportContactChoice } from './choice-access-rationales.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import type { NativeResolution } from './native-resolution.ts';
import { action, input, noun, relate, renderTerm, sentences, site, such, type Clause } from './reasoning-english.ts';

const point = (p: unknown): p is Point => Array.isArray(p) && p.length===2 && p.every(n=>Number.isSafeInteger(n) && n>=0);
const eq = (p:Point,q:Point) => p[0]===q[0] && p[1]===q[1];
const cell = ([x,y]:Point) => site(x+1,y+1);
const center = ([x,y,r,b]:Box):Point => [Math.floor((x+r)/2),Math.floor((y+b)/2)];

// A failed joint guard alone cannot say which object broke the forecast.
// Bind the first projected move and push stance to the captured boxes.
// Require exact, unique copies of both patches and vacated source cells.
export function observedJointContradiction(c:CapturedChoiceRationale, r:DirectionalReturn, plan:NativeResolution,
  {before,after}:{before:Rows;after:Rows}):Clause|undefined {
  const g=r.nativeCheck, f=c.facts as unknown as Parameters<typeof transportContactChoice>[0];
  const paths=plan.resolutionEvidence?.projectedPaths?.paths, path=paths?.[0];
  if (g?.matched!==false || g.reason!=='joint_occupation_contradicted' || r.gameOver
    || c.criterion!=='transport-contact.push-stance-and-joint-occupation.v1' || c.invalid
    || c.capturedAt.stepIndex!==0 || !c.evidence.includes(c.capturedAt.observationRef)
    || plan.steps?.[0]?.action!==renderTerm(input(r.command)) || plan.guard!=='current_transport_scope_bound'
    || !f || f.push!==false || !f.nextPush || !point(f.stance) || !point(f.from) || !point(f.to)
    || paths?.length!==1 || !path || !Number.isSafeInteger(f.movesToPush) || f.movesToPush<2
    || path.length<=f.movesToPush+1 || !path.slice(0,f.movesToPush+2).every(point)) return;
  const {stance,from,to}=f, start=path[0]!, first=path[1]!, push=path[f.movesToPush+1]!;
  const dx=stance[0]-from[0], dy=stance[1]-from[1];
  if (Math.abs(dx)+Math.abs(dy)!==1 || from[0]-to[0]!==dx || from[1]-to[1]!==dy) return;
  const pitch=Math.abs(first[0]-start[0])+Math.abs(first[1]-start[1]);
  if (pitch<2 || first[0]-start[0]!==pitch*dx || first[1]-start[1]!==pitch*dy) return;
  const locate = ([x,y]:Point):Point => [from[0]+(x-push[0])/pitch,from[1]+(y-push[1])/pitch];
  const cells=path.slice(0,f.movesToPush+2).map(locate);
  if (!cells.every(point) || !eq(cells[f.movesToPush]!,stance) || eq(cells[1]!,stance)
    || cells.slice(0,-1).some((p,i)=>eq(p,from)
      || Math.abs(cells[i+1]![0]-p[0])+Math.abs(cells[i+1]![1]-p[1])!==1)) return;

  const read = (at:Point) => {
    const boxes=plan.subjects?.map(s=>s.box).filter(b=>Array.isArray(b) && b.length===4
      && b.every(n=>Number.isSafeInteger(n) && n>=0) && eq(center(b),at));
    if (boxes?.length!==1) return;
    const [x,y,right,bottom]=boxes[0]!;
    if (right-x+1!==pitch || bottom-y+1!==pitch || bottom>=before.length || right>=before[0]!.length) return;
    const sprite=before.slice(y,bottom+1).map(row=>row.slice(x,right+1));
    const ink=before[at[1]]?.[at[0]];
    if (ink===undefined || new Set(sprite.flat()).size<2 || sprite.some(row=>row.length!==pitch)) return;
    const unique = (rows:Rows,left:number,top:number) => {
      let found=false;
      for (let j=0;j<=rows.length-pitch;j++) for (let i=0;i<=rows[j]!.length-pitch;i++) {
        if (rows[j]![i]!==sprite[0]![0] || !sprite.every((row,v)=>row.every((a,u)=>rows[j+v]?.[i+u]===a))) continue;
        if (i!==left || j!==top) return false;
        found=true;
      }
      return found;
    };
    if (!unique(before,x,y) || !unique(after,x+pitch*dx,y+pitch*dy)) return;
    const floor=before[y+pitch*dy]?.[x+pitch*dx];
    if (floor===undefined || floor===ink || !sprite.every((row,v)=>row.every((_,u)=>
      before[y+pitch*dy+v]?.[x+pitch*dx+u]===floor && after[y+v]?.[x+u]===floor))) return;
    return ink;
  };
  const active=read(start), body=read(push);
  if (active===undefined || body===undefined || active===body) return;
  return sentences(
    action('reach',{subject:noun('piece',{ink:active}),object:noun('position',{modifier:'projected',location:cell(cells[1]!)}),tense:'past'}),
    action('expect',{subject:such('SIC'),tense:'past',content:action('stay',{
      subject:noun('piece',{ink:body}),location:cell(from),tense:'would'})}),
    action('move',{subject:such('it'),destination:{preposition:'to',term:cell(stance)},tense:'past'}),
    relate('because',action('cancel',{subject:such('SIC'),object:noun('route',{modifier:'planned'}),tense:'past'}),
      action('require',{subject:noun('push',{modifier:'next'}),object:noun('piece',{ink:active}),location:cell(stance),tense:'past'})));
}
