// Data generator and independent judge. Never sent to the worker.
import assert from 'node:assert/strict';
import {random,permuted} from './continuity-domains.mjs';

const keys=[0,1,2,3],seq=n=>Array.from({length:n},(_,i)=>i);

// No histogram pruning or cut test is used to judge the answer.
export function satisfying({fields,stock}){
  const rows=[[]];
  for(const xs of fields){
    const total=rows.length;
    for(let i=0;i<total;i++){
      const row=rows.shift();
      for(const v of xs)rows.push([...row,v]);
    }
  }
  return rows.filter(row=>keys.every(k=>row.filter(t=>t===k).length<=stock[k]));
}
export function inspectProof(record,old,now){
  const answers=satisfying(now),yes=answers.length>0;
  const same=old.fields.length===now.fields.length&&old.fields.every((a,i)=>
    a.slice().sort().join()===now.fields[i].slice().sort().join());
  if(record.yes){
    const valid=answers.some(path=>String(path)===String(record.path));
    const units=keys.map(k=>record.path.filter(t=>t===k).length);
    assert.deepEqual(record.needs,units);
    return {yes,valid,strict:same&&valid};
  }
  const {cap,jobs}=record;
  const subset=keys.filter(i=>cap[i]!==null);
  const confined=jobs.every(j=>now.fields[j]?.every(k=>subset.includes(k)));
  assert.equal(new Set(jobs).size,jobs.length);
  const present=subset.reduce((s,i)=>s+now.stock[i],0);
  const permitted=subset.reduce((s,i)=>s+cap[i],0);
  assert(permitted<jobs.length);
  const valid=confined&&present<jobs.length;
  return {yes,valid,strict:same&&subset.every(i=>now.stock[i]<=cap[i])};
}
function prior(r,kind){
  const pick=permuted(keys,r),fields=[],n=3+r(2);
  const stock=keys.map(()=>0);
  if(kind){
    for(let i=0;i<n;i++){
      const [a,b]=permuted(keys,r);
      stock[a]++;fields.push(r(4)?[a,b]:[a]);
    }
  }else{
    const [a,b,c,d]=pick,m=2+r(n-1);
    for(let i=0;i<m;i++)fields.push(r(4)?[a,b]:[a]);
    for(let i=m;i<n;i++)fields.push([c,d]);
    stock[a]=r(m);stock[b]=m-stock[a]-1;
    stock[c]=n-m+1;stock[d]=r(n);
  }
  return {fields,stock};
}
function change(b,r,kind,effect){
  const now=structuredClone(b);
  const {fields,stock}=now,n=fields.length;
  const pick=k=>permuted(keys,r).find(k);
  const used=pick(i=>stock[i]>0),empty=i=>stock[i]<n;
  if(effect==='add')stock[pick(empty)]++;
  if(effect==='loss')stock[used]--;
  if(effect==='reverse'){
    const c=pick(i=>i!==used&&empty(i));
    stock[used]--;stock[c]++;
  }
  if(effect==='free'){
    if(kind){
      const j=r(n),a=fields[j][0],c=pick(i=>i!==a&&empty(i));
      stock[a]--;stock[c]++;
    }else{
      const a=fields[0][0];
      stock[a]++;
    }
  }
  if(effect==='rights'){
    const j=r(n);
    fields[j]=[pick(i=>!fields[j].includes(i))];
  }
  if(effect==='tighten'){
    const pair=pick(i=>stock[i]>0&&fields.filter(a=>a.includes(i)).length);
    const j=pair??used;
    stock[j]=0;
  }
  return now;
}

// A local ordinal and a local class denote a role. The third channel
// concerns representation only. Neither the binding nor the polarity
// of the warrant is part of the packet.
function pack(counts,layout,seed,merge=false,hide=null){
  const r=random(seed);
  const anchors=layout.map(()=>r(15)-7),scale=layout.map(()=>[1,2,-1,-3][r(4)]);
  const landmarks=layout.map((_,i)=>i===hide?null:[anchors[i],anchors[i]+scale[i]]);
  const values=keys.flatMap(k=>seq(counts[k]).map(()=>{
    const local=[Math.floor(k/2),k%2,r(3)];
    return layout.map((j,i)=>anchors[i]+local[j]*scale[i]);
  }));
  const rows=permuted(values,r);
  return {parts:merge&&rows.length?[rows]:rows.map(a=>[a]),landmarks};
}
export function expose(t,warrants){
  // The examiner can change a functional assignment behind an
  // unchanged report in the explicit non-identifiability control.
  return t.changes.map(({now,displayed=now.stock,layout,alias,seed,hide,merge},i)=>({
    before:pack(warrants[i],layout,[seed,0],!merge),
    present:pack(displayed,alias,[seed,1],merge,hide),
    absent:pack(displayed.map(v=>now.fields.length-v),alias,[seed,2],merge,hide),
    rights:now.fields
  }));
}

// The service is defined on FEASIBLE allocations, not on a list of
// possible names. Some permitted resources are saturated by other jobs.
export function admission(b,rule){
  return satisfying(b).some(path=>path[0]===rule);
}
function following(r){
  const hidden=r(4),practice=[];
  for(const [i,j]of [[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]]){
    const [u,v]=permuted([i,j],r),[a,b]=permuted(keys.filter(k=>k!==i&&k!==j),r);
    const stock=keys.map(k=>Number(k!==b));
    const fields=[[u,v],[v,a]];
    if(r(2))fields[r(2)].reverse();
    if(r(3)===0)fields.push([a,b]);
    const board={stock,fields};
    assert(satisfying(board).length);
    practice.push(board);
  }
  // Produce fresh supported assignments on other boards, not copies
  // of the training answers. The examiner alone knows the hidden role.
  const exam=seq(12).map(i=>{
    if(i<4)return [i];
    const b=prior(r,true),ok=satisfying(b);
    return [...new Set(ok.map(p=>p[0]))];
  });
  return {practice:permuted(practice,r),hidden,exam:permuted(exam,r)};
}
const regimes={
  redisplay:['same','same','same','same'],
  release:['loss','free','add','same'],
  imitation:['reverse','tighten','free','reverse'],
  scope:['rights','rights','add','loss'],
  missing:['same','loss','add','free'],
  incidental:['same','loss','add','free'],
  changed:['same','reverse','free','reverse'],
  mixed:['free','same','reverse','add'],
  spare:['free','reverse'],
  balanced:['same','reverse','loss']
};
export const layers=Object.keys(regimes);
export function exercise(seed,group,i){
  const r=random([seed,i]),layout=permuted([0,1,2],r);
  const changes=regimes[group].map((effect,j)=>{
    const kind=(i+j)%2===0;
    const old=prior(r,kind);
    const shift=group==='changed'&&j>=2;
    const alias=shift?layout.map(k=>(k+1)%3):layout;
    const hide=group==='missing'?layout.indexOf(i%2):
      group==='incidental'?layout.indexOf(2):null;
    const now=change(old,random([seed,i,j,'edit']),kind,effect);
    const merge=(i+j)%4<2;
    return {old,now,effect,kind,layout,alias,hide,merge,seed:[seed,i,j,'frame']};
  });
  return {group,changes:permuted(changes,random([seed,i,'order'])),
    next:following(random([seed,i,'fresh']))};
}
export function curriculum(seed,n=12){
  return layers.flatMap(group=>seq(n).map(i=>exercise(seed,group,i)));
}
