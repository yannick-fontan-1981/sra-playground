import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {acceptMotion,bindMotion} from '../../src/gsa/knowledge/common/motion-message.mjs';
import {canonical} from '../../src/gsa/knowledge/common/knowledge.mjs';
import {read,save,digest,check} from './harness.mjs';
import {frozenBatch} from './open-batches.mjs';
import {registry,openCode} from './discovery-roster.mjs';
import {asset as earlier} from './crossing-realization-verdict.mjs';
import {history} from './capability-projects-verdict.mjs';
import {plan,names,settings} from './motion-disclosures.mjs';

export const source='4506891810f64d50c1785e3f75587b2465fd8e84';
export const asset='docs/unified/evidence/U786b-isolated.json.gz';

export function causalRecord(row){
  const last=row.events.at(-1);
  const prior=history(row,plan.model.surface);
  if(!row.announcement){assert(!last?.proof?.lack);return []}
  assert(row.stopped==='abstention'&&last.proof.lack&&!last.proof.command);
  const {message,ms}=row.announcement;
  assert(Number.isFinite(ms)&&ms>=0);
  assert.deepEqual(message,acceptMotion(message));
  const claims=last.recall?.filter(t=>t.applied)??[];
  const used=prior.uses.filter(v=>v.at===row.events.length);
  assert.equal(used.length,claims.length);
  const out=[];
  for(const {sign,rule}of bindMotion(message,message.population,new Map())){
    const index=claims.findIndex(t=>t.law===canonical(rule));
    assert(index>=0);
    const claim=claims.splice(index,1)[0];
    const evidence=prior.learned.find(t=>t.source===claim.source);
    assert(evidence&&evidence.scope<last.proof.scope&&evidence.at<=row.steps.length);
    assert(row.events.slice(evidence.at).some(t=>t.proof.scope===evidence.scope&&t.review?.credit));
    assert(used.some(t=>t.from===evidence.at&&!t.action&&t.actor===claim.actor));
    out.push({sign,from:evidence.at,support:claim.support,at:row.events.length,law:claim.law});
  }
  return out;
}
export function results({items,index,linkage}){
  const v=read(earlier);
  assert.equal(index.source,source);
  assert.equal(index.policy,digest(settings(digest(linkage))));
  assert.deepEqual(index.arms,names);
  assert.equal(items.length,registry.length);
  const changes=Object.keys(linkage).filter(t=>!v.linkage[t]||linkage[t].hash!==v.linkage[t].hash);
  assert.deepEqual(changes,['gsa/knowledge/common/motion-message.mjs','gsa/knowledge/common/surface-inquiry.mjs']);
  assert(Object.keys(v.linkage).every(k=>linkage[k]));
  const used={},times=[];
  let steps=0,credits=0,complete=0;
  for(const [j,t]of items.entries()){
    const {result:r,arm}=t;check(r);
    assert.equal(arm,'model');
    assert.equal(t.source,index.source);
    assert.equal(t.policy,index.policy);
    assert.equal(t.node,index.node);
    assert.equal(t.seal,index.receipts[j]);assert.equal(t.seal,digest(r));
    assert.deepEqual(t.origin,openCode(r.code));
    assert.deepEqual(index.plan[j],{arm,code:r.code});
    assert.equal(r.code,registry[j].code);
    assert.equal(r.linkage,digest(linkage));
    const old=v.items.find(i=>i.origin.code===r.code&&i.arm===arm);
    assert.equal(old.seal,digest(old.result));
    assert.equal(r.hash,old.result.hash);
    assert.equal(r.seal,digest(r.events));assert.equal(r.seal,digest(old.result.events));
    assert.deepEqual(r.steps,old.result.steps);
    assert.equal(r.proof.hash,r.hash);assert.equal(r.proof.count,r.steps.length);
    const record=causalRecord(r);
    if(record.length)used[r.code]=record;
    if(r.announcement)times.push(r.announcement.ms);
    steps+=r.steps.length;credits+=r.won;complete+=Number(r.finished);
  }
  const a=times.toSorted((a,b)=>a-b),p=k=>a[Math.ceil(a.length*k)-1];
  return {steps,credits,complete,changes,used,declines:times.length,
    cost:{p50:p(.5),p95:p(.95),max:p(1),total:a.reduce((s,y)=>s+y,0)}};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out=asset,root]=process.argv.slice(2);
  if(root)assert(!existsSync(out));
  const batch=root?{...frozenBatch(root,names),linkage:read(root+'/linked.json.gz')}:read(out);
  const report=results(batch);
  if(root)save(out,{...batch,report});
  assert.deepEqual(read(out).report,report);
  console.log(report);
}