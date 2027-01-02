// Generic development post-run verifier. The row catalogue, motion
// hypotheses and ablation identities stay entirely within this examiner.
import './closed.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {digest,openCode,sum} from './admissions.mjs';
const {audit}=await import('../transmission/trial.mjs');
const {reportCost}=await import('../reconstruct.mjs');
export const read=p=>JSON.parse(gunzipSync(readFileSync(p)));
export const assoc=(ks,f)=>Object.fromEntries(ks.map(k=>[k,f(k)]));
export function collect({scratch,plan}){
  const load=name=>read(scratch+name+'.json.gz');
  return {manifest:load('manifest'),done:load('done'),cases:plan.map((_,i)=>load(i))};
}
export function align(batch,{plan,rooms,rev,chamber}){
  const {manifest:m,done,cases}=batch;
  assert.equal(m.stamp,rev);assert.equal(m.config,digest(rooms));assert.deepEqual(m.plan,plan);
  assert.equal(m.room.seal,chamber);assert.equal(digest(m.room.listing),chamber);
  assert.equal(m.node,'v24.22.1');assert.equal(done.seal,digest(m));
  assert.equal(cases.length,plan.length);assert.equal(done.checks.length,plan.length);
  const grid={};
  for(const [j,t]of plan.entries()){
    const {i,result:r,seal,receipt}=cases[j];
    assert.equal(i,j);assert.equal(seal,done.seal);assert.equal(done.checks[i],receipt);
    assert.equal(receipt,digest([seal,i,r]));assert.equal(r.code,t.code);assert.equal(r.room,chamber);
    openCode(t.code);audit(r);
    const entry=grid[r.code]??={};
    assert(!entry[t.arm]);entry[t.arm]=r;
  }
  for(const v of Object.values(grid))assert.deepEqual(Object.keys(v).sort(),Object.keys(rooms).sort());
  return grid;
}
export function decision(r){
  const n=r.cost[0],second=r.events.slice(n);
  const costs=r.events.map(e=>reportCost(e));
  const discoveries=r.events.slice(0,n).flatMap((e,i)=>
    (e.review?.reads??[]).filter(t=>t.discovery).map(t=>({at:i+1,
      measured:t.status,from:t.prior,to:t.left,command:e.proof.command,...t.discovery})));
  const checks=r.events.flatMap((e,i)=>e.proof.attempts
    .filter(a=>a.reconsidered).map(a=>({at:i+1,...a.reconsidered})));
  const peak=Math.max(...costs.map(t=>t.branches));
  assert(peak<=32);
  return {won:r.won,full:r.finished,steps:r.steps.length,cost:r.cost,hash:r.hash,seal:r.seal,
    discoveries,checks,peak,spent:assoc(Object.keys(costs[0].spent),k=>sum(costs,t=>t.spent[k])),
    levelTwo:second.slice(0,8).map(t=>({command:t.proof.command??null,
      targets:t.proof.attempts[0]?.activation?.sites,expanded:t.proof.attempts[0]?.expanded,
      price:reportCost(t).spent})),cpu:r.session.state.cpu.user+r.session.state.cpu.system};
}
export function compare(a,b,level=1){
  assert.equal(a.code,b.code);
  const start=r=>r.cost.slice(0,level-1).reduce((p,n)=>p+n,0);
  assert(a.cost.length>=level&&b.cost.length>=level);
  const i=start(a),j=start(b);
  assert.deepEqual(a.events[i].before,b.events[j].before);
  assert.equal(i?a.steps[i-1].after:a.opening,j?b.steps[j-1].after:b.opening);
  const x=a.events.slice(i),y=b.events.slice(j);
  let first=null,price=null,prior=null,common=0;
  for(let n=0;n<Math.min(x.length,y.length);n++){
    const p=x[n],q=y[n];
    const from=p.proof.command??null,to=q.proof.command??null;
    if(!price&&digest(reportCost(p).spent)!==digest(reportCost(q).spent))price=n+1;
    if(!prior&&digest(p.proof)!==digest(q.proof))prior=n+1;
    if(digest(from)!==digest(to)){
      first={at:n+1,turn:q.proof.at+1,from,to,level:b.steps[j+n]?.level??a.steps[i+n]?.level,
        sameBudget:digest(p.before)===digest(q.before)};
      break;
    }
    if(from){assert.deepEqual(a.steps[i+n],b.steps[j+n]);common++}
  }
  if(!first)assert.deepEqual(a.steps.slice(i),b.steps.slice(j));
  return {first,common,price,prior,delta:b.won-a.won,steps:b.steps.length-a.steps.length};
}
export function rights(control,active){
  for(let i=0;i<Math.min(control.events.length,active.events.length);i++){
    const x=control.events[i],y=active.events[i];
    assert.deepEqual(x.before,y.before);
    const get=e=>e.proof.attempts.find(a=>a.reconsidered?.valid)?.reconsidered;
    const a=get(x),b=get(y);
    if(a&&b&&b.allowed&&!a.allowed){
      assert.deepEqual({...a,allowed:true},b);
      return {at:i+1,turn:y.proof.at+1,left:y.before,transitions:b.transitions};
    }
    assert.deepEqual(x.proof.command,y.proof.command);
    assert.deepEqual(reportCost(x),reportCost(y));
    assert.deepEqual(x.review,y.review);
  }
  assert.equal(control.hash,active.hash);
  return null;
}
