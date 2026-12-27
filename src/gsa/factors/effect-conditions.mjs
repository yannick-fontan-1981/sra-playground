// Infer whether order, argument choice or omission matters. Observations
// come from the reference plan only. The state BEFORE the affected action
// is the source of all colour/region equivalence claims about its argument.
import {encode,predict} from './induction.mjs';
import {historyEffects,learnMasks} from './plan-contrasts.mjs';
import {taxicab} from './scene.mjs';

const point=Array.isArray;
const kind=a=>point(a)?'point':a>=1&&a<=4?'move':a;
const same=(a,b)=>a!=null&&b!=null&&(point(a)&&point(b)?a[0]===b[0]&&a[1]===b[1]:a===b);
const contains=(frame,p)=>frame&&point(p)&&p[0]>=0&&p[1]>=0&&p[0]<frame.w&&p[1]<frame.h;
const pixel=(frame,p)=>contains(frame,p)?frame.rows[p[1]][p[0]]:null;

export function dependencyKind(plan,edits){
  if(edits.length!==1)return;
  const [[start,n,...args]]=edits;
  if(start<1||start-1+n>plan.length||args.some(a=>typeof a==='string'))return;
  const sequence=plan.slice(start-1,start-1+n);
  if(sequence.some(a=>typeof a==='string'))return;
  if(!args.length&&n>0&&n<=2)return 'omit';
  if(n===1&&args.length===1)return 'replace';
  if(n===2&&args.length===2&&same(sequence[0],args[1])&&same(sequence[1],args[0]))return 'swap';
}

function component(s,p){
  if(!contains(s,p))return;
  const key=p[0]+s.w*p[1];
  s.areas??=new Map();
  if(s.areas.has(key))return s.areas.get(key);
  const tone=pixel(s,p),region=new Set([key]);
  for(const j of region){
    const x=j%s.w,y=j/s.w|0;
    const add=(x,y)=>{if(s.rows[y]?.[x]===tone)region.add(x+y*s.w)};
    add(x-1,y);add(x+1,y);add(x,y-1);add(x,y+1);
  }
  for(const i of region)s.areas.set(i,region);
  return region;
}
const common=(u,v)=>u&&v&&u.size&&v.size&&[...u].some(i=>v.has(i));
const changes=(a,b,p)=>contains(a,p)&&contains(b,p)&&pixel(a,p)!==pixel(b,p);

// Neither the menus nor the outcome of an alternative are available here.
export function knownPlan(plan,frames=[]){
  if(frames.length&&frames.length!==plan.length)throw Error('One pre-action scene per command expected');
  return {plan,frames,effects:historyEffects(frames)};
}
export function conditions(episode,edits){
  const {plan,frames,effects}=episode,task=dependencyKind(plan,edits);
  if(!task)throw Error('Unsupported question');
  const [[start,n,...args]]=edits,i=start-1;
  const x=plan[i],y=task==='replace'?args[0]:plan[i+1],before=plan[i-1],next=plan[i+n];
  const a=frames[i],b=frames[i+1],c=frames[i+2];
  const u=effects[i],v=effects[i+1];
  const addressed=component(a,x),alternative=component(a,y);
  const pts=point(x)&&point(y);
  let restores=0;
  if(u&&v)for(const j of u.pixels){
    const k=j/a.w|0,m=j%a.w;
    if(a.rows[k][m]===c.rows[k][m])restores++;
  }
  return {
    initial:!i,terminal:i+n===plan.length,longer:n>1,mixed:kind(x)!==kind(y),
    point:point(x),otherPoint:point(y),trigger:x===5||y===5,arrows:kind(x)==='move'&&kind(y)==='move',
    repeat:same(x,before)||same(x,next)||same(y,before)||same(y,plan[i+2]),
    return:same(x,y),near:pts&&taxicab(x,y)<=1,aligned:pts&&(x[0]===y[0]||x[1]===y[1]),
    mentioned:plan.some((t,j)=>j!==i+1&&j!==i&&same(t,y)),
    visible:!!u,quiet:!!u&&!u.changed,nextQuiet:!!v&&!v.changed,
    peripheral:!!u&&!u.pixels.size,newMark:u?.novel||v?.novel,
    sameHue:pts&&!!a&&pixel(a,x)===pixel(a,y),
    sameRegion:!!addressed&&addressed===alternative,
    targetVisible:!!addressed&&addressed.size<a.w*a.h/4,
    changesHere:changes(a,b,x),changesThere:changes(a,b,y),
    modifiesArgument:common(u?.pixels,alternative),
    mutual:changes(b,c,x)&&changes(a,b,y),nextResponds:changes(b,c,y),
    overlap:common(u?.pixels,v?.pixels),separate:u?.pixels.size&&v?.pixels.size&&!common(u.pixels,v.pixels),
    compensates:restores>0,closes:restores>0&&restores===u?.pixels.size
  };
}
const template=knownPlan([1,2,3]);
export const effectTerms=Object.freeze(Object.keys(conditions(template,[[2,1]])));
export const actionTerms=effectTerms.slice(0,effectTerms.indexOf('visible'));
export const effectMask=(episode,edits)=>encode(conditions(episode,edits),effectTerms);
export const capabilities=['omit','replace','swap'];
export function learnEffects(groups,terms=effectTerms){
  return Object.fromEntries(capabilities.map(k=>[k,
    learnMasks(groups.map(g=>g.filter(e=>e.task===k)),effectTerms,terms)]));
}
export function forecastEffect(forest,task,mask){
  const proof=[],chance=predict(forest[task],mask,proof,effectTerms);
  return {chance,proof};
}
