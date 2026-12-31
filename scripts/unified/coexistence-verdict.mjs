// Evidence collector. Replaying is never a substitute for playing, and a
// collection of best separate results is not used as a controller.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {arms} from '../../src/gsa/knowledge/atlas/coexistence.mjs';
import {frozenBatch} from './open-batches.mjs';
import {openCode,registry} from './discovery-roster.mjs';
import {digest,read,save,check,sum} from './harness.mjs';
import {distribution} from './project-occasions.mjs';

export const file='docs/unified/evidence/U723b-coexistence.json.gz';
const unique=t=>[...new Set(t)].sort();
const totals=rows=>({
  games:rows.length,finished:sum(rows,t=>+t.finished),won:sum(rows,t=>t.won),levels:sum(rows,t=>t.levels),
  steps:sum(rows,t=>t.steps.length),first:sum(rows,r=>+(r.won>0)),
  noMove:sum(rows,t=>+!t.steps.length),peak:Math.max(0,...rows.map(t=>t.data.peak)),
  options:sum(rows,t=>t.events.filter(e=>Object.keys(e.offered).length>1).length),
  occasions:sum(rows,t=>t.events.length),cpuUs:sum(rows,t=>t.cpuUs),wallMs:sum(rows,t=>t.elapsedMs),
  spent:Object.fromEntries(Object.keys(rows[0].data.spent).map(k=>[k,sum(rows,t=>t.data.spent[k])])),
  clock:distribution(rows.flatMap(t=>t.times)),
  ...Object.fromEntries(['interest','used','inProof','alignedProof'].map(k=>[k,unique(rows.flatMap(t=>t.data[k]))]))
});
export function table(items){
  return Object.fromEntries(arms.map(arm=>{
    const rows=items.filter(t=>t.arm===arm).map(t=>t.result);
    assert.deepEqual(rows.map(t=>t.code).sort(),registry.map(t=>t.code).sort());
    return [arm,Object.fromEntries(['A','B','both'].map(k=>[k,totals(rows.filter(t=>
      k==='both'||openCode(t.code).population===k))]))];
  }));
}
export function compare(a,b){
  const different=a.events.findIndex((e,i)=>digest([e.actual,e.host])!==
    digest([b.events[i]?.actual,b.events[i]?.host]));
  assert.equal(a.opening,b.opening);
  if(a.hash===b.hash)return;
  const j=different<0?Math.min(a.events.length,b.events.length):different;
  assert.equal(a.events[j]?.input,b.events[j]?.input);
  return {code:a.code,at:j+1,old:a.won,new:b.won,choices:[a,b].map(r=>{
    const {winner,actual,reasons,start,left,branches}=r.events[j]??{};
    return {winner,actual,reasons,start,left,branches};
  })};
}
export function verify(t){
  const {index,items}=t;
  assert.deepEqual(index.arms,arms);
  assert.equal(items.length,arms.length*registry.length);
  assert.equal(items.length,index.plan.length);assert.equal(items.length,index.receipts.length);
  for(const [i,r]of items.entries()){
    const {result:z,arm}=r;
    assert.deepEqual(r.origin,openCode(z.code));
    assert.deepEqual(index.plan[i],{arm,code:z.code});
    assert.equal(r.seal,digest(z));assert.equal(r.seal,index.receipts[i]);
    assert.equal(r.policy,index.policy);assert.equal(r.source,index.source);
    assert.equal(r.node,index.node);
    check(z);
    assert.equal(z.view,'native');
    assert.equal(z.proof.count,z.steps.length);
    assert.equal(z.proof.hash,z.hash);
    assert.equal(z.proof.won,z.won);assert.equal(z.data.won,z.won);
    assert.equal(z.data.actual,z.steps.length);
    assert.equal(z.data.events,z.events.length);assert.equal(z.times.length,z.events.length);
    assert.equal(z.data.decisions,digest(z.events));
    assert.equal(z.data.peak,Math.max(...z.events.map(t=>t.branches)));
    assert(z.data.peak<=32);
    for(const [j,s]of z.steps.entries()){
      const event=z.events[j],d=event.actual;
      assert.equal(d.d,s.action);
      if(d.p)assert.deepEqual(d.p,[s.point.x,s.point.y]);
      assert.equal(digest(d),digest(event.offered[event.winner]));
      assert.equal(event.credit,z.proof.reached.includes(j+1));
    }
  }
  const summary=table(items);
  const changes=[];
  for(const {code}of registry){
    const row=k=>items.find(t=>t.arm===k&&t.origin.code===code).result;
    const a=row('pool'),b=row('reversed'),c=row('relay');
    for(const [tag,from,to]of [['reverse',a,b],['eager',c,a],['extra',row('embedded'),c]]){
      const comparison=compare(from,to);
      if(comparison)changes.push({tag,...comparison});
    }
  }
  return {summary,changes};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [dest=file,root]=process.argv.slice(2);
  if(root){
    const blob=frozenBatch(root,arms);verify(blob);save(dest,blob);
  }
  const {summary,changes}=verify(read(dest));
  for(const [arm,{A,B,both:t}]of Object.entries(summary))
    console.log(arm,t.finished,A.won,B.won,t.won,t.steps,t.noMove,t.options,t.peak,
      t.interest.length,t.used.length,t.inProof.length);
  for(const c of changes)console.log(c.tag,c.code,c.at,c.old,c.new);
}
