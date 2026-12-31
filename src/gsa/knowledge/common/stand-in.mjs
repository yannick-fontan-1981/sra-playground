// Propose roles from a repeated body, its local neighbours and a separate
// homogeneous population. The same geometry extractor is used on returns.
// These are perceptual hypotheses only. No component implies a renewal.
import {inside} from '../../factors/scene.mjs';
import {canonical} from './knowledge.mjs';

const same=(p,q)=>canonical(p)===canonical(q);
const greatest=(xs,measure)=>xs.toSorted((a,b)=>measure(b)-measure(a));
const gap=(a,b)=>Math.max(a.x-b.r,b.x-a.r,a.y-b.s,b.y-a.s,0);
const axis=t=>Math.sign(t.a-t.b);
const aligned=(a,b)=>a.p.some((v,i)=>v===b.p[i]);
const close=(a,b)=>gap(a,b)<=Math.max(b.a,b.b);
const across=(group)=>group.some(a=>group.some(b=>a!==b&&axis(a)!==axis(b)));
function incidence(v,neighbor){
  if(v.rectangular)return 'convex';
  if(!inside(neighbor.bbox,v.bbox))return 'distributed';
  const rim=v.area===2*(v.a+v.b-2)&&
    v.mask.every(([x,y])=>!x||!y||x===v.a-1||y===v.b-1);
  return rim?'enclosed':'recessed';
}
const relations=(v,neighbor,group,unit)=>({
  aligned:aligned(v,neighbor),
  parallel:axis(v)&&axis(neighbor)?axis(v)===axis(neighbor):null,
  echo:neighbor.color===unit.color,
  companion:group.length>1,
  mixed:across(group),
  compact:neighbor.rectangular,
  equal:neighbor.area===unit.area,
  along:axis(v)&&axis(unit)?axis(v)===axis(unit):null,
  same:neighbor.color===v.color,
  center:inside(neighbor.bbox,v.bbox),
  wide:v.a>v.b
});

function segment(scene,signature,cost){
  const outer=greatest(scene.all.filter(o=>!o.bounded),t=>t.area);
  if(!outer.length||outer[1]?.area===outer[0].area)return {lack:'uncertain-field'};
  const background=outer[0].color;
  const items=scene.objects.filter(o=>o.color!==background);
  if(!items.length||items.length>56||signature&&signature.background!==background)
    return {lack:'untracked-objects'};
  const scale=signature?.scale??Math.max(...items.map(t=>t.scale));
  const large=items.filter(t=>t.scale===scale),small=items.filter(t=>t.scale<scale);
  if(large.length<(signature?1:2)||large.length>10||small.length<large.length||
    large.length+small.length!==items.length||
    Math.min(...large.map(t=>t.area))<=Math.max(...small.map(t=>t.area)))return {lack:'no-repeated-argument'};
  if(!cost.assess(0,items.length+large.length*small.length*3))return {lack:'segmentation-limit'};
  const groups=large.map(()=>[]),loose=[];
  for(const n of small){
    const compatible=large.flatMap((t,i)=>close(t,n)?[i]:[]);
    if(compatible.length>1)return {lack:'ambiguous-ownership'};
    if(compatible.length)groups[compatible[0]].push(n);
    else loose.push(n);
  }
  const unit=signature?.unit??loose[0];
  if(!unit||loose.some(t=>t.area!==unit.area||t.color!==unit.color||t.shape!==unit.shape))
    return {lack:'undetermined-quantity'};
  const jobs=[];
  for(const [i,job]of large.entries()){
    const members=greatest(groups[i],t=>t.area);
    if(!members.length||members[0].area===members[1]?.area)return {lack:'unbound-neighbor'};
    const bearer=members[0];
    const facts=relations(job,bearer,members,unit);
    jobs.push({p:job.p,domain:incidence(job,bearer),facts,
      local:bearer.p,others:members.slice(1).map(t=>t.p)});
  }
  return {signature:signature??{scale,background,unit:{
    a:unit.a,b:unit.b,area:unit.area,color:unit.color,shape:unit.shape}},
    jobs,quantity:loose.length};
}

const stable=(job,prior)=>same(job,prior);
export function observePositions(scene,signature,cost){
  return segment(scene,signature,cost);
}
export function recognizeMeans(state,menu,cost){
  if(!menu.includes(6))return;
  const view=segment(state.scene,null,cost);
  if(view.lack||!view.quantity||!cost.assess(1,view.jobs.length*12)){
    state.missing.commitment=view.lack??'no-usable-endowment';return;
  }
  const {signature,jobs,quantity}=view;
  const report={relation:'commitment',jobs,quantity,staged:null,last:null,observed:[],
    open:jobs.map((_,i)=>i),durations:[],spent:[],blocked:[],canUndo:false};
  state.available.set(report.relation,{signature,report});
}
export function comparePositions(item,scene,cost){
  const p=segment(scene,item.signature,cost);
  if(p.lack)return p;
  const jobs=item.report.jobs;
  const ids=p.jobs.map(t=>jobs.findIndex(j=>stable(t,j))).sort((a,b)=>a-b);
  if(ids.some(i=>i<0)||new Set(ids).size!==ids.length)return {lack:'lost-identity'};
  return {open:ids,quantity:p.quantity};
}
