// Examiner-side worlds. The worker gets only the two readings of
// visible groups, the outcome of an old intervention, and later the
// actual outcome of one elected operation. No family or level tags.
import assert from 'node:assert/strict';
import {digest} from '../harness.mjs';

export const families=['loads','interlock','dispatch'];
export function random(seed){
  let h=parseInt(digest(seed).slice(0,8),16);
  return n=>{h=(Math.imul(1664525,h)+1013904223)>>>0;return Math.floor(n*h/2**32)};
}
export function permuted(a,pick){
  const r=a.slice();
  for(let i=a.length-1;i>0;i--){
    const j=pick(i+1);
    [r[i],r[j]]=[r[j],r[i]];
  }
  return r;
}
function display(row,pick,hide,compact){
  const start=[pick(30),pick(30),pick(30)];
  const step=start.map(()=>[1,-1,2,-2,3,-3][pick(6)]);
  const landmarks=start.map((v,i)=>[v,v+step[i]]);
  const mapped=permuted(row,pick).map(a=>a.map((v,i)=>start[i]+step[i]*v));
  const parts=[];
  for(const v of mapped){
    if(!parts.length||!compact&&pick(2))parts.push([]);
    parts.at(-1).push(v);
  }
  if(hide!==null)landmarks[hide]=null;
  return {parts,landmarks};
}

// Physical rule for loads. Every separated unit needs an unoccupied
// hook at its station able to bear the material. Equal paint does not
// establish a match. Remove actual hooks as they are assigned.
function lifts(left,hooks,identity=false){
  const free=hooks.slice();
  for(const [place,material,paint]of left){
    const i=free.findIndex(([p,m,a])=>place===p&&material===m&&(!identity||a===paint));
    if(i<0)return false;
    free.splice(i,1);
  }
  return true;
}
// A switch that still receives enough current prevents passage.
// Each contact contributes one to exactly one pipe and phase.
function opens(locks,supply){
  const current=Array.from({length:8},()=>Array(8).fill(0));
  for(const [,p,s]of supply)current[p][s]++;
  for(const [,p,s]of locks)if(--current[p][s]<0)return true;
  return false;
}
// Alternative tasks on a schedule. They can use different workers.
// Exhaustive matching, with an extra veto for saturated work areas.
function scheduled(jobs,crew,saturated=false){
  if(!jobs.length)return !saturated||!crew.length;
  const [time,,site]=jobs[0],rest=jobs.slice(1);
  return crew.some(([slot,,place],i)=>slot===time&&place===site&&
    scheduled(rest,crew.filter((_,k)=>k!==i),saturated));
}

export function run(domain,a,b,exception=''){
  if(domain==='loads')return lifts(a,b,exception==='identity');
  if(domain==='interlock')return opens(a,b);
  if(domain==='dispatch')return scheduled(a,b,exception==='saturated');
  throw Error('Unknown physics');
}
export const ignore={loads:2,interlock:0,dispatch:1};
export const designs=['as-is','split','spare','exchange','drop','duplicate','wrong','replace','surplus','weave'];
export function instance(seed,domain,design,mode='ordinary'){
  const r=random(seed),irrelevant=ignore[domain];
  const relevant=[0,1,2].filter(v=>v!==irrelevant);
  const n=3+r(3),key=()=>[r(4),r(4),r(4)];
  const rows=Array.from({length:n},key);
  const hidden=mode==='masked'||mode==='cosmetic'?mode==='masked'?relevant[r(2)]:irrelevant:null;
  const at=r(n),j=(at+1)%n;
  const move=(a,i)=>{a[i]=(a[i]+1+r(3))%4};
  if(design==='duplicate')rows[j]=rows[at].slice();
  const now=rows.map(t=>t.slice());
  if(design==='split'||design==='exchange'||design==='spare'||design==='replace')
    for(const item of now)move(item,irrelevant);
  if(design==='spare')now.push(key());
  if(design==='exchange')now.push(now[at].slice());
  if(design==='drop'||design==='duplicate')now.splice(at,1);
  if(design==='wrong')move(now[at],relevant[r(2)]);
  if(design==='replace'){
    // Keep all one-dimensional totals. Only the pairing may change.
    const i=relevant[r(2)];
    [now[at][i],now[j][i]]=[now[j][i],now[at][i]];
  }
  if(design==='surplus')now.push(key());
  if(design==='weave'){
    // A change whose every two-field projection agrees. It tests
    // whether retaining one more distinction ever makes a difference.
    const offset=[r(3),r(3),r(3)];
    const parts=[[],[]];
    for(let i=0;i<8;i++){
      const v=offset.map((base,j)=>base+((i>>j)&1));
      parts[(v[0]+v[1]+v[2])%2].push(v);
    }
    rows.splice(0,rows.length,...parts[0]);
    now.splice(0,now.length,...parts[1]);
  }
  const old=run(domain,rows,rows,mode),actual=run(domain,rows,now,mode);
  const before=display(rows,r,null,design==='split');
  const view=display(now,r,hidden,design==='as-is');
  const publicView={before,now:view,old};
  return {publicView,actual,held:actual===old,design,mode,domain,rows,now};
}

// Contact opportunities precede the query and are independent of it.
// Generate lossy, structural and nuisance contrasts in every lineage.
export function offers(seed,domain,mode='ordinary'){
  const r=random([seed,'offer']);
  const pool=permuted(['split','drop','wrong','duplicate','spare','replace'],r);
  const mix=permuted([...pool.slice(0,4),'weave','surplus'],r);
  return mix.map((type,i)=>instance([seed,i],domain,type,mode));
}
export function lessons(seed,domain,mode='ordinary'){
  return Array.from({length:12+designs.length},(_,i)=>{
    const test=i>=12;
    const pool=test?[instance([seed,'holdout',i],domain,designs[i-12],mode)]:
      offers([seed,'lesson',i],domain,mode);
    return {test,pool};
  });
}
export function cases(seed,domain,mode='ordinary',batches=2){
  const rows=[];
  for(let j=0;j<batches;j++)for(const design of designs){
    const key=[seed,j,design];
    const query=instance([key,'apply'],domain,design,mode);
    // A silent break has the exact calibration prefix of the usual
    // convention. The examiner, never the reader, changes the physics.
    if(mode==='shift'){
      query.actual=run(domain,query.rows,query.now,domain==='loads'?'identity':'saturated');
      query.held=query.actual===query.publicView.old;
    }
    const systems=Array.from({length:4},(_,i)=>offers([key,i],domain,
      mode==='shift'||mode==='masked'||mode==='cosmetic'?'ordinary':mode));
    assert(systems.every(a=>a.every(t=>t.publicView.old===query.publicView.old)));
    rows.push({query,systems});
  }
  return rows;
}
