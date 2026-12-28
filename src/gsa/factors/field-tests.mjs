import {indices,sameSequence,encoded,distinct,total} from './collections.mjs';
import {separation} from './opportunity.mjs';

export const occupancy=t=>t?.patch.tokens.map(v=>Number(!!v));
export const positions=v=>v.flatMap((x,i)=>x?[i]:[]);

// Infer a sequence of runs separated by an arbitrary displacement.
// A single observed run does not license an invented wrap. The support
// bounds are evidence, not a condition to wrap at the edge.
export function runSuccessor(points){
  if(points.length<3||new Set(points.map(encoded)).size!==points.length)return;
  const a=points[0],d=a.map((x,i)=>points[1][i]-x);
  if(!a.length||!points.every(p=>p.length===a.length&&p.every(Number.isFinite)))return;
  const guess=(n,w,q)=>a.map((x,i)=>x+(n%w)*d[i]+Math.floor(n/w)*q[i]);
  const width=points.findIndex((p,i)=>!sameSequence(p,a.map((x,k)=>x+i*d[k])));
  if(width===-1)return {point:a.map((x,i)=>x+points.length*d[i]),d,linear:true};
  if(width<2||points.length<width+2)return;
  const change=a.map((x,i)=>points[width][i]-x);
  if(!points.every((p,i)=>sameSequence(p,guess(i,width,change))))return;
  const point=guess(points.length,width,change);
  if(points.some(p=>sameSequence(p,point)))return;
  return {point,d,width,change,linear:false};
}

export function growth(xs){
  if(xs.length<4||xs.length>128||xs.some(t=>!t))return;
  const {a,b}=xs[0].patch;
  if(a*b>1024||!xs.every(t=>t.patch.a===a&&t.patch.b===b))return;
  const sets=xs.map(t=>positions(occupancy(t))),points=[];
  let old=[];
  for(const items of sets){
    if(old.some(i=>!items.includes(i)))return;
    const add=items.filter(i=>!old.includes(i));
    if(old.length&&add.length!==1)return;
    if(add.length===1)points.push([add[0]%a,Math.floor(add[0]/a)]);
    old=items;
  }
  const proposal=runSuccessor(points);
  if(!proposal)return;
  const [x,y]=proposal.point,j=y*a+x;
  if(x<0||x>=a||y<0||y>=b||old.includes(j))return;
  const predicted=occupancy(xs.at(-1));predicted[j]=1;
  const other=predicted.findIndex(v=>!v);
  return {points,...proposal,index:j,predicted,kept:old.length,
    alternative:other<0?null:predicted.with(j,0).with(other,1)};
}
export function rankedGrowth(xs,choices){
  if(!xs.length||xs.at(-1)!=null)return;
  const forecast=growth(xs.slice(0,-1));
  if(!forecast)return;
  const {a,b}=xs[0].patch;
  const allowed=choices.flatMap((t,i)=>t.patch.a===a&&t.patch.b===b&&
    sameSequence(occupancy(t),forecast.predicted)?[i]:[]);
  if(!allowed.length||allowed.length===choices.length)return;
  const checks=forecast.points.length-2;
  return {field:'occupancy',rule:'accumulation',meta:forecast,allowed,checks,cost:2,confidence:.5,
    strength:checks-2/xs.length};
}

// Compare an extrapolation by repetition with a fitted binary operation.
// Only an actual outcome can resolve the disagreement at a new input.
export function perturbation(fields,lag,table,combine){
  const n=fields.length;
  if(lag<3||lag>n-2||fields.some(x=>!x)||!fields.every((v,i)=>i<lag||sameSequence(v,fields[i-lag])))return;
  const a=fields[n-2],b=fields[n-1],base=fields[n-lag],size=a.length;
  if(size>512||!sameSequence(combine(a,b,table),base))return;
  let best;
  for(const term of [n-2,n-1])for(const j of indices(size)){
    const original=fields[term],edit=original.with(j,1-original[j]);
    const other=combine(term===n-2?edit:a,term===n-1?edit:b,table);
    const split=separation([encoded(base),encoded(other)]);
    if(split&&(!best||split>best.split))best={term,index:j,from:original[j],to:edit[j],
      split,unchanged:base,composed:other};
    if(split===.5)return {lag,table,common:base,probe:best,status:'open'};
  }
  return {lag,table,common:base,probe:best??null,status:'open'};
}
export function fieldContrasts(xs,choices,answer,combine){
  const chosen=choices[answer.index],v=occupancy(chosen),n=total(v);
  const rivals=choices.flatMap((t,j)=>{
    if(j===answer.index||t.patch.a!==chosen.patch.a||t.patch.b!==chosen.patch.b)return [];
    const u=occupancy(t);
    if(total(u)!==n||sameSequence(u,v))return [];
    return [{j,reassigned:u.filter((x,i)=>x&&!v[i]).length}];
  });
  const claims=answer.answers.filter(t=>t.allowed.includes(answer.index));
  const accumulation=claims.find(t=>t.rule==='accumulation')?.meta;
  const composed=claims.find(t=>t.rule==='composition');
  const periods=distinct(claims.filter(t=>t.rule==='period'&&['identity','shape'].includes(t.field)).map(t=>t.lag));
  const experiments=[];
  if(composed&&xs.every(Boolean))for(const lag of periods){
    const test=perturbation(xs.map(occupancy),lag,composed.meta.table,combine);
    if(test)experiments.push(test);
  }
  if(rivals.length||accumulation||experiments.length)return {n,rivals,accumulation,experiments};
}
