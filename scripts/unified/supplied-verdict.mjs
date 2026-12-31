import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {frozenBatch} from './open-batches.mjs';
import {check,save,read,digest,sum} from './harness.mjs';
import {registry,openCode} from './discovery-roster.mjs';
import {arms,parameters,sources,verifySupply} from './supplied-comparison.mjs';
import {breakdown,divergence,file as basis} from './reconstruction-verdict.mjs';
import {reportCost} from './reconstruct.mjs';
import {detached} from './detached-model.mjs';

export const file='docs/unified/evidence/U733b-programmes.json.gz';
const source='f1f54b5847a710cc26a7dd24fa85ad6264a7c904',names=Object.keys(arms);
const distinct=xs=>[...new Set(xs.map(digest))];
const receipt=xs=>digest(JSON.parse(JSON.stringify(xs,(k,t)=>k==='calls'?undefined:t)));

function actual(e){
  const rows=new Set(e.proof.decision.rows.map(t=>t.index));
  const valid=e.proof.candidates.filter(c=>rows.has(c.index));
  return distinct(valid.map(c=>c.first)).length;
}
function metrics(list){
  const data=breakdown(list);
  const events=list.flatMap(t=>t.result.events),used=events.filter(x=>x.applied);
  const count=fn=>used.filter(fn).length;
  return {...data,verifiedMulti:events.filter(e=>actual(e)>1).length,
    actualMulti:count(e=>actual(e)>1),noChoice:count(e=>actual(e)===1),
    incoming:count(e=>!!e.proof.project.alternative),
    packets:list[0].arm==='model'?0:sum(events,t=>t.proof.attempts.length),
    packetsPaid:sum(used,t=>t.proof.attempts.filter(a=>a.accepted>0).length)};
}
function compare(a,b){
  const d=divergence(a,b);
  if(!d)return null;
  const sides=[a,b].map(r=>{
    const e=r.events[d.at-1];
    if(!e)return null;
    return {press:e.proof.command??null,decline:e.proof.lack??null,admissible:actual(e),
      predicted:e.proof.forecasts,requires:e.proof.requests.map(q=>q.end),plans:e.proof.plans,
      split:e.proof.project?.shared??null};
  });
  return {at:d.at,prior:d.prior,sides,delta:d.delta};
}
export function validate({index,items,isolated,supplied}){
  const link={arms,linkage:digest(supplied),isolated:digest(isolated)};
  assert.equal(index.source,source);assert.equal(index.policy,digest(link));
  assert.deepEqual(index.arms,names);
  for(const t of ['legacy-schedules','inspect-schedules','supplied']){
    assert(supplied['common/'+t]);
    assert(!isolated['gsa/knowledge/common/'+t+'.mjs']);
  }
  for(const a of [items,index.plan,index.receipts])assert.equal(a.length,registry.length*names.length);
  const seen=new Map(registry.map(t=>[t.code,{}]));
  for(const [i,{arm,origin,policy,source:id,node,seal,result:r}]of items.entries()){
    const {code}=origin;
    assert.deepEqual(origin,openCode(code));assert.equal(id,source);assert.equal(node,index.node);
    assert.equal(policy,index.policy);assert.equal(seal,index.receipts[i]);assert.equal(seal,digest(r));
    assert(names.includes(arm));assert(!seen.get(code)[arm]);seen.get(code)[arm]=r;
    assert.deepEqual(index.plan[i],{arm,code});
    assert.equal(r.linkage,arm==='model'?link.isolated:link.linkage);
    assert.equal(r.code,code);assert.equal(r.view,'native');check(r);
    assert.equal(r.proof.hash,r.hash);assert.equal(r.proof.count,r.steps.length);
    assert.equal(r.events.length,r.steps.length+Number(r.stopped==='abstention'));
    assert.equal(r.seal,digest(r.events));assert.equal(r.events.length,r.times.length);
    for(const [j,e]of r.events.entries()){
      if(arm!=='model')verifySupply(e.proof);
      if(j&&!r.events[j-1].review.credit)assert.deepEqual(e.before,reportCost(r.events[j-1]).left);
      assert(reportCost(e).branches<=32);
      if(!r.steps[j]){assert(e.proof.lack&&!e.applied);continue}
      const s=r.steps[j];
      const c={d:s.action,...s.point&&{p:[s.point.x,s.point.y]}};
      assert.deepEqual(e.proof.command,c);assert.deepEqual(e.applied.actual,c);assert.deepEqual(e.review.actual,c);
      assert.deepEqual(e.applied.forecasts,e.proof.forecasts);
    }
  }
  const stats={};
  for(const arm of names){
    stats[arm]={};
    for(const p of ['all','A','B'])
      stats[arm][p]=metrics(items.filter(t=>t.arm===arm&&(p==='all'||t.origin.population===p)));
  }
  const earlier=read(basis).items.filter(t=>t.arm==='model');
  const pairs=[],contrasts={},alignments=[];
  for(const [code,x] of seen){
    const {provided:o,raw,linked,shared,model:k,direct,permuted}=x;
    const old=earlier.find(t=>t.origin.code===code).result;
    assert.equal(k.hash,old.hash);assert.equal(k.seal,old.seal);
    const p={code,identical:!divergence(k,o),direct:!divergence(o,direct),
      proof:receipt(o.events)===receipt(direct.events),permutation:o.hash===permuted.hash&&o.seal===permuted.seal};
    alignments.push(p);
    assert(p.permutation,code+' / permuted');
    const row={};
    for(const [name,r]of Object.entries(x)){
      if(r===o)continue;
      const d=compare(o,r);
      if(d)row[name]=d;
    }
    if(Object.keys(row).length)contrasts[code]=row;
    const interaction=o.won-shared.won-linked.won+raw.won;
    pairs.push({code,base:raw.won,prepared:shared.won,connected:linked.won,together:o.won,interaction,
      exclusive:Math.max(0,o.won-Math.max(raw.won,shared.won,linked.won)),
      loss:Math.max(0,Math.min(raw.won,shared.won,linked.won)-o.won)});
  }
  return {stats,pairs,contrasts,alignments};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [output=file,root]=process.argv.slice(2);
  if(root)assert(!existsSync(output));
  const t=root?{...frozenBatch(root,names),isolated:(await detached()).receipt,supplied:sources()}:read(output);
  if(root)assert.equal(t.index.policy,digest(await parameters()));
  const result=validate(t);
  if(root)save(output,{...t,result});
  assert.deepEqual(read(output).result,JSON.parse(JSON.stringify(result)));
  for(const [a,{all:r}]of Object.entries(result.stats))
    console.log(a,r.complete,r.won,r.steps,r.actualMulti,r.incoming,r.maxBranches,r.cuts,r.duration.p95,r.driverCpuMs);
  console.log('Interaction',result.pairs.filter(t=>t.interaction||t.exclusive||t.loss));
  console.log('Deltas',result.alignments.filter(t=>!t.identical||!t.proof||!t.direct));
}
