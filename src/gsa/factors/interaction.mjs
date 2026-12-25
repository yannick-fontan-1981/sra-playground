// The type of operation is a hypothesis in its own right. In particular,
// a plausible recipient of a point is not evidence that pointing is needed.
import {unit,move,displacements,locus,by,taxicab,key} from './scene.mjs';
import {predict,encode} from './induction.mjs';

export const family=d=>move(d)?'direction':d===6?'point':d===5?'activate':undefined;
export const offers=menu=>[...new Set(menu.map(family).filter(Boolean))];
const initial=()=>({trials:0,clear:0,directed:0,misses:0,stalled:0});
export const context=()=>({last:undefined,before:undefined,repeat:0,kinds:new Map(),evidence:new Map()});
const stats=(h,f)=>h.kinds.get(f)??initial();
export function consequence(s,n,c,delta=displacements(s,n),edits){
  const {pairs,lost,gain}=delta;
  const f=family(c.d),hit=c.p&&locus(s,c.p);
  const motions=pairs.filter(({old,now,d})=>{
    if(f!=='direction'||d[0]*unit[c.d][1]||d[1]*unit[c.d][0])return false;
    return taxicab(old.p,now.p)<=Math.max(old.scale*3,Math.min(s.w,s.h)/5);
  });
  const spans=by(motions,t=>key(t.d)),directed=motions.some(t=>t.d[0]*unit[c.d][0]+t.d[1]*unit[c.d][1]>0);
  const addressed=!!hit&&lost.some(t=>t.i===hit.i);
  // Marginal activity is recorded separately. A recurring debit or an
  // animation can persist even if the subject did not move at all.
  let central=edits?.core??0,border=edits?edits.indices.length-central:0;
  if(!edits){
    const rim=Math.min(s.w,s.h)/16;
    for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++){
      if(s.rows[y][x]===n.rows[y]?.[x])continue;
      if(Math.min(x,y,s.w-x-1,s.h-y-1)<rim)border++;else central++;
    }
  }
  const changed=central+border>0;
  const clear=!!central||directed&&motions.some(t=>t.old.margin>0);
  const coupled=[...spans.values()].some(a=>a.length>1);
  return {kind:f,changed,central,border,clear,directed,coupled,addressed,
    multiple:motions.length>1,peripheral:changed&&!central,loss:lost.length,growth:gain.length};
}
export function update(h,o){
  if(!o.kind)return;
  const t=stats(h,o.kind);
  t.trials++;
  t.directed+=+o.directed;
  t.clear+=+o.clear;
  t.misses+=+!o.clear;
  t.stalled=o.clear?0:t.stalled+1;
  h.kinds.set(o.kind,t);
  h.repeat=h.last?.kind===o.kind?h.repeat+1:1;
  h.before=h.last;h.last=o;
}
export function environment(s){
  const dots=s.objects.filter(t=>t.area===1);
  const body=s.objects.filter(t=>t.margin>0&&t.area>1);
  const fields=body.filter(t=>t.encloses.length>0);
  return {crowd:body.some(t=>t.copies>=body.length/3&&t.copies>=4),
    correspondents:body.some(t=>t.copies===2),
    symbols:body.some(t=>t.repeats>=3&&t.repeats>t.copies),
    dominant:body.some(t=>t.area*15>s.h*s.w),
    nested:fields.length>1,mostlyDots:dots.length>body.length,
    irregular:body.filter(t=>!t.rectangular).length>body.length/2,
    multiple:body.filter(t=>t.count===1).length>1};
}
export const vocabulary=['direction','point','activate','hasMotion','hasPoint','hasActivation',
  'first','tried','seenEffect','seenMovement','failed','repeatedFailure',
  'afterPoint','afterMotion','afterActivation','continuation','persistence',
  'shift','cohort','answered','onSubject','periphery',
  'crowd','correspondents','symbols','dominant','nested','mostlyDots','irregular','multiple'];
export function concepts(h,scene,menu){
  const kinds=offers(menu),{last}=h,local=environment(scene);
  return kinds.map(f=>{
    const t=stats(h,f);
    const attributes={direction:f==='direction',point:f==='point',activate:f==='activate',
      hasMotion:kinds.includes('direction'),hasPoint:kinds.includes('point'),hasActivation:kinds.includes('activate'),
      first:!last,tried:t.trials>0,seenEffect:t.clear>0,seenMovement:t.directed>0,
      failed:t.stalled>0,repeatedFailure:t.stalled>1,
      afterPoint:last?.kind==='point',afterMotion:last?.kind==='direction',afterActivation:last?.kind==='activate',
      continuation:last?.kind===f,persistence:h.repeat>1,
      shift:last?.directed,cohort:last?.coupled,answered:last?.clear,onSubject:last?.addressed,periphery:last?.peripheral,
      ...local};
    return {f,mask:encode(attributes,vocabulary)};
  });
}
export function suitability(h,s,menu,tree){
  const candidates=concepts(h,s,menu);
  return new Map(candidates.map(({f,mask})=>{
    const proof=[],likelihood=predict(tree,mask,proof,vocabulary),t=stats(h,f);
    const prior=h.evidence.get(f)??0;
    const trials=t.trials,signal=(t.clear+.5*t.directed-t.misses)/(trials+2);
    // A refusal of one direction says little about other directions.
    const stalled=f==='direction'?Math.floor(t.stalled/3):t.stalled;
    const reliability=.28*signal-.22*Math.min(3,stalled)+.12*Math.min(2,prior);
    const score=candidates.length===1?0:likelihood-.5+reliability;
    return [f,{likelihood,proof,trials,effect:t.clear,stalled,prior,score}];
  }));
}
