// Measurements can be shared by supervision, active probes and a
// subsequent model revision. They are computed only after the prediction.
import {move,displacements,unit,by,key,taxicab} from './scene.mjs';
import {consequence} from './interaction.mjs';

export function editWitness(a,b){
  const indices=[],tones=new Set();
  let core=0;
  const rim=Math.min(a.w,a.h)/16;
  if(a.w!==b.w||a.h!==b.h)return;
  for(let y=0;y<a.h;y++)for(let x=0;x<a.w;x++)if(a.rows[y][x]!==b.rows[y][x]){
    indices.push([x,y]);tones.add(b.rows[y][x]);
    core+=+(Math.min(x,y,a.w-x-1,a.h-y-1)>=rim);
  }
  const novel=[...tones].some(v=>!a.inks.has(v));
  return {indices,core,novel};
}

// The actual intervention belongs to the episode. No reasoning
// procedure owns it. A decomposition can change matches between objects
// but never the visible pixel difference or the input.
export function transition(old,command,next,ref){
  if(!next)return;
  const edits=editWitness(old,next);
  function compare(a,b){
    const delta=displacements(a,b);
    const effect=consequence(a,b,command,delta,edits);
    return {delta,effect};
  }
  const {delta,effect}=compare(old,next);
  const first=old.raw??old,last=next.raw??next;
  const view=first===old&&last===next?{delta,effect}:compare(first,last);
  const facts=measurements(first,last,command,view.delta,view.effect);
  return {old,command,next,ref,edits,delta,effect,public:{...view,facts}};
}

function changes(a,b){
  let more=false,less=false;
  for(const [k,v] of a)if((b.get(k)?.length??0)<v.length)less=true;
  for(const [k,v] of b)if((a.get(k)?.length??0)<v.length)more=true;
  return {more,less};
}
export function measurements(s,n,c,delta=displacements(s,n),o=consequence(s,n,c,delta)){
  const {lost,gain,pairs}=delta;
  const remaining=lost.length-pairs.length;
  const colors=changes(s.inks,n.inks);
  const oldShapes=new Set(lost.map(t=>t.shape+'@'+t.p));
  const oldBoxes=new Set(lost.map(t=>t.bbox.join()));
  const moved=new Set(pairs.map(t=>t.old.i));
  const vectors=by(pairs,t=>key(t.d));
  const different=t=>!moved.has(t.i);
  const inner=t=>t.margin>0;
  const valid=pairs.filter(({old,now})=>old.margin>0||now.margin>0);
  const carried=valid.some(({old,now})=>old.container&&now.container&&moved.has(old.container.i));
  const line=move(c.d)&&unit[c.d];
  const forward=({d})=>line&&!(d[0]*line[1])&&!(d[1]*line[0])&&d[0]*line[0]+d[1]*line[1]>0;
  const backward=({d})=>line&&d[0]*line[0]+d[1]*line[1]<0;
  const target=c.p&&valid.find(t=>taxicab(t.now.p,c.p)<taxicab(t.old.p,c.p));
  const responding=c.p&&lost.some(t=>taxicab(t.p,c.p)<=t.scale);
  const distant=c.p&&lost.some(t=>taxicab(t.p,c.p)>Math.max(t.scale,Math.min(s.w,s.h)/4));
  const erased=lost.filter(different);
  return {
    region:o.clear,periphery:o.border>0,
    both:o.central>0&&o.border>0,
    pointEffect:c.p?o.addressed:undefined,
    vicinity:c.p?responding:undefined,remote:c.p?distant:undefined,
    towards:c.p?!!target:undefined,
    arrival:c.p?valid.some(t=>taxicab(t.now.p,c.p)<=t.now.scale*.5):undefined,
    shifted:!!valid.length,group:valid.length>1,rigid:o.coupled,carried:!!carried,
    divergent:vectors.size>1,
    ahead:line?valid.some(forward):undefined,
    contrary:line?valid.some(backward):undefined,
    offAxis:line?valid.some(({d})=>!!(d[0]*line[1]||d[1]*line[0])):undefined,
    newParts:gain.length>pairs.length,missingParts:remaining>0,
    unseen:gain.some(t=>!s.kinds.has(t.kind)),extinct:erased.some(t=>!n.kinds.has(t.kind)),
    numberUp:n.objects.length>s.objects.length,numberDown:n.objects.length<s.objects.length,
    populationUp:colors.more,populationDown:colors.less,lossInField:erased.some(inner),
    boundary:erased.some(t=>!inner(t)),
    recolor:gain.some(t=>oldShapes.has(t.shape+'@'+t.p)),
    replacement:gain.some(t=>oldBoxes.has(t.bbox.join())),
  };
}
