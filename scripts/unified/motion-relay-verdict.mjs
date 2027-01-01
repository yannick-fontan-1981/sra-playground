// Closed native diagnostic, with and without a learned correspondence.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {frozenBatch} from './open-batches.mjs';
import {openCode} from './discovery-roster.mjs';
import {arms,codes,settings} from './motion-relay.mjs';
import {verify} from './role-relay-verdict.mjs';
import {asset as live} from './motion-disclosures-verdict.mjs';
import {digest,read,save,sum} from './harness.mjs';
import {divergence} from './reconstruction-verdict.mjs';

export const asset='docs/unified/evidence/U786d-motion.json.gz';
export const source='0943b60bbdd8ab55aff4931aa6476b2561e8c78b';
const same=(a,b)=>{
  assert.equal(a.hash,b.hash);
  assert.equal(a.history.questions,b.history.questions);
  assert.equal(a.history.decisions,b.history.decisions);
  assert.deepEqual(a.steps,b.steps);
};
function versus(a,b){
  const i=a.history.notes.findIndex((t,j)=>t.question!==b.history.notes[j]?.question);
  return {firstQuestion:i<0?null:i+1+a.modelSteps,firstAction:divergence(a,b),
    commands:a.steps.length-b.steps.length,delta:a.won-b.won};
}
// The new reader receives a level opening. Align by public observation,
// even when the two agents spent different numbers of gestures earlier.
function against(r,h){
  const i=r.modelSteps,m=sum(h.cost.slice(0,r.modelCredits));
  assert.equal(r.hand.used,0);
  assert.equal(r.hand.received,h.steps[m-1]?.after??h.opening);
  let j=0;
  while(r.steps[i+j]&&h.steps[m+j]){
    const t=r.steps[i+j],v=h.steps[m+j];
    if(t.action!==v.action||digest([t.point])!==digest([v.point]))break;
    assert.equal(t.after,v.after);
    j++;
  }
  return {same:j,first:r.steps[i+j]?.action??null,other:h.steps[m+j]?.action??null};
}
export function audit({items,index},k,cold,h){
  assert.deepEqual(codes,Object.keys(k.report.used));
  assert.equal(index.source,source);
  assert.equal(index.policy,digest(settings));
  assert.deepEqual(index.arms,arms);
  for(const t of [items,index.plan,index.receipts])assert.equal(t.length,arms.length*codes.length);
  const pool=new Map(codes.map(c=>[c,{}]));
  for(const [i,item]of items.entries()){
    const {origin,arm,result:r}=item,{code}=origin;
    const a=pool.get(code);
    assert(a&&arms.includes(arm)&&!a[arm]);
    assert.deepEqual(origin,openCode(r.code));
    assert.deepEqual(index.plan[i],{code,arm});
    for(const key of ['policy','source','node'])assert.equal(item[key],index[key]);
    assert.equal(item.seal,digest(r));
    assert.equal(index.receipts[i],item.seal);
    const known=k.items.find(t=>t.origin.code===code&&t.arm==='model');
    assert.equal(known.seal,digest(known.result));
    const ref=h.run.records.find(t=>t.code===code);
    verify(r,{actor:'model',allow:false},known.result,ref,h.seals.find(t=>t.code===code));
    const msg=known.result.announcement.message;
    assert.deepEqual(r.retention.claims.motion,msg);
    const out=r.history.stats.received;
    assert(out.consulted&&out.branches===msg.effects.length&&out.branches<=32);
    assert(out.checks>=out.branches&&out.bindingMs>=0);
    assert.equal(out.applied.length,arm==='vetoed'?0:out.applicable.length);
    if(arm==='retained'||arm==='direct')assert.deepEqual(out.applied,out.applicable);
    if(arm==='simple')for(const {rule}of out.applied)assert.deepEqual(rule,
      {from:[1,0],to:[2,0],translation:true,permute:false,axial:true});
    a[arm]=r;
  }
  const cases={},counts={};
  for(const [code,r]of pool){
    const original=cold.items.find(t=>t.origin.code===code&&t.arm==='model');
    assert.equal(original.seal,digest(original.result));
    same(r.vetoed,original.result);
    same(r.retained,r.direct);
    const v=r.retained.history.stats.received;
    for(const t of Object.values(r))assert.deepEqual(t.history.stats.received.applicable,v.applicable);
    const historic=h.run.records.find(t=>t.code===code);
    cases[code]={handoff:r.retained.hand.at,learned:v.applied.length,
      omitted:versus(r.retained,r.vetoed),simple:versus(r.retained,r.simple),
      opening:Object.fromEntries(arms.map(a=>[a,against(r[a],historic)])),
      commands:arms.map(a=>r[a].steps.length),levels:arms.map(a=>r[a].won)};
  }
  for(const arm of arms){
    const list=items.filter(t=>t.arm===arm),rs=list.map(t=>t.result);
    const actions=rs.flatMap(t=>t.steps);
    const a=rs.map(t=>t.history.stats.received);
    const ev=rs.flatMap(t=>t.events);
    counts[arm]={won:sum(rs,t=>t.won),full:rs.filter(t=>t.finished).length,steps:actions.length,
      undo:actions.filter(t=>t.action==='undo').length,reset:actions.filter(t=>t.action==='reset').length,
      elapsedMs:sum(list,t=>t.elapsedMs),prefixMs:sum(rs,t=>t.wall),
      workerCpuMs:sum(list,t=>t.cpuUs)/1000,childCpuMs:sum(rs,t=>t.history.stats.cpu.user+t.history.stats.cpu.system)/1000,
      workerKiB:Math.max(...list.map(t=>t.peakKiB)),childKiB:Math.max(...rs.map(t=>t.history.stats.peakKiB)),
      checks:sum(a,t=>t.checks),peakBranches:Math.max(...ev.map(t=>t.branches)),bindMs:sum(a,t=>t.bindingMs),
      applied:sum(a,t=>t.applied.length)};
  }
  return {cases,counts};
}
export function results(data){
  return audit(data,read(live),read('docs/unified/evidence/U785b-relay.json.gz'),
    read('docs/unified/evidence/U722b-intact.json.gz'));
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out=asset,root]=process.argv.slice(2);
  if(root)assert(!existsSync(out));
  const data=root?frozenBatch(root,arms,codes):read(out);
  const report=results(data);
  if(root)save(out,{...data,report});
  assert.deepEqual(read(out).report,report);
  for(const [code,q]of Object.entries(report.cases))console.log(code,q.learned,
    q.omitted.firstQuestion,q.omitted.firstAction?.at,q.commands,q.levels);
  console.log(report.counts);
}
