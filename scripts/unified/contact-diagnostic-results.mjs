// Examiner. Reconcile anticipated partitions, forecasts and public readings.
import {identify} from '../../src/gsa/factors/processes.mjs';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {read,save,digest} from './harness.mjs';
import {frozenBatch} from './open-batches.mjs';
import {asset as previous,memberships} from './membership-results.mjs';
import {outcomes} from './surface-attribution.mjs';
import {reviews} from './decision-account.mjs';
import {policies,names} from './contact-study.mjs';

export const source='73103d968cfa8dcb513913572996157ade339863';
export const asset='docs/unified/evidence/U832b-native.json.gz';

export function auditExperiment(event,prior){
  const {proof:p,review:r,applied:a}=event;
  const q=p.project;
  if(q?.constraint!=='discriminate-motion'||!p.command)return;
  const query=p.attempts.find(t=>t.effectQuery)?.effectQuery;
  assert(query);
  const need=p.requests.find(t=>t.test==='compare-contact'&&q.scope.includes(t.id));
  assert(need);
  assert.equal(query.alternatives,need.information.alternatives);
  assert.equal(q.done.flat().length,0);
  assert.deepEqual(q.steps,[p.command]);
  const prediction=p.forecasts.find(t=>t.change==='pooled-contact');
  assert(prediction&&prediction.ways.length>1);
  const m=q.measurement,images=q.basis[0].image;
  assert.equal(images.length,query.alternatives);
  assert.deepEqual(images.slice().sort(),prediction.ways.flatMap(
    t=>t.models.map(()=>identify(t.state))).sort());
  const count=v=>images.filter(t=>t===v).length;
  assert.equal(m.after,Math.max(...images.map(count)));
  assert(m.after<m.before);
  const resumed=query.resumed;
  assert.equal(q.exercise,!resumed);
  assert.equal(!!q.furtherTest,resumed);
  assert.equal(a.cost.spent.probes,p.cost.spent.probes+1);
  assert.equal(a.cost.spent.investigations,p.cost.spent.investigations+Number(!resumed));
  if(resumed){
    assert(prior?.review?.continued&&!prior.review.credit);
    const last=prior.review.reads.find(t=>t.relation==='mobility');
    assert(last?.reduced&&last.status==='confirmed');
    assert.equal(identify(prediction.from),last.outcome);
    const branch=prior.proof.project.experiment.find(t=>t.observation===last.outcome);
    assert.equal(branch.laws.length,last.left);
    const selected=branch.tests.find(t=>t.op===p.command.d);
    assert.deepEqual(selected.image,images);
  }
  const o=r.reads.find(t=>t.relation==='mobility');
  const row={resumed,why:query.why,op:p.command.d,before:images.length,worst:m.after,
    plans:query.operations,prepared:q.experiment?.length??0,outcome:r.outcome,credit:r.credit};
  if(!o?.actual)return row;
  const actual=identify(o.actual);
  assert.equal(actual,o.outcome);
  const matches=count(actual);
  if(o.status==='confirmed'){
    assert.equal(o.prior,images.length);
    assert.equal(o.left,matches);
    assert(o.left>0&&o.reduced&&o.prior>o.left);
  }
  return {...row,left:o.left,status:o.status,unchanged:identify(prediction.from)===actual,
    revision:o.revision,carried:r.continued};
}

export function experiments(batch){
  const table={},summary={};
  for(const {arm,result:r}of batch.items){
    const rows=[];
    for(const [i,e]of r.events.entries()){
      const p=e.proof,tasks=p.requests.filter(t=>t.test==='compare-contact');
      const attempt=p.attempts.find(t=>t.effectQuery);
      const active=auditExperiment(e,r.events[i-1]);
      if(!tasks.length&&!attempt&&!active)continue;
      rows.push({at:i+1,level:r.steps[i]?.level??r.won+1,asks:tasks.length,activated:!!attempt,
        transitions:attempt?.transitions,active});
    }
    const contents=table[arm]??={};
    if(rows.length)contents[r.code]=rows;
  }
  for(const [arm,contents]of Object.entries(table)){
    const rows=Object.values(contents).flat(),acts=rows.map(t=>t.active).filter(Boolean);
    summary[arm]={games:Object.keys(contents),asks:rows.length,attempts:rows.filter(t=>t.activated).length,
      paid:acts.length,continued:acts.filter(t=>t.resumed).length,still:acts.filter(t=>t.unchanged).length,
      confirmed:acts.filter(t=>t.status==='confirmed').length,isolated:acts.filter(t=>t.left===1).length};
  }
  return {table,summary};
}
export function changes(batch,arms,control){
  const compare={};
  for(const arm of arms){
    const rows=batch.items.filter(x=>x.arm===arm).map(t=>t.result);
    const account=reviews(rows.flatMap(t=>t.events));
    const matching=[],gain=[],loss=[],actions=[];
    for(const r of rows){
      const old=batch.items.find(t=>t.arm===control&&t.origin.code===r.code).result;
      assert.equal(old.opening,r.opening);
      if(old.hash===r.hash)matching.push(r.code);
      else{
        let i=0;
        while(i<Math.min(old.steps.length,r.steps.length)&&
          digest(old.events[i].proof.command)===digest(r.events[i].proof.command))i++;
        actions.push({code:r.code,delta:r.steps.length-old.steps.length,
          at:i+1,level:r.steps[i]?.level??old.steps[i]?.level,
          commands:[old,r].map(v=>v.events[i]?.proof.command??null)});
      }
      if(old.won!==r.won)(old.won>r.won?loss:gain).push([r.code,r.won-old.won]);
    }
    compare[arm]={matching,gain,loss,actions,account};
  }
  return compare;
}
export function report(batch){
  const base=outcomes(batch,{source,previous,names,policies,control:'prior'});
  const contact=experiments(batch),membership=memberships(batch);
  assert.equal(contact.summary.prior.asks,0);
  assert.equal(contact.summary.myopic.continued,0);
  assert.equal(contact.summary.observe.paid,0);
  return {...base,contact,membership,compare:changes(batch,names,'prior')};
}
// An informative detour may make a valid route more expensive.
export function tails(items,arm,control){
  const rows=[];
  for(const t of items.filter(t=>t.arm===arm)){
    const b=t.result,a=items.find(v=>v.arm===control&&v.origin.code===b.code).result;
    if(a.hash===b.hash)continue;
    const work=r=>r.events.reduce((m,t)=>{
      const p=(t.review??t.proof).cost.spent;
      return [m[0]+p.search,m[1]+p.edges];
    },[0,0]);
    let count=0;
    while(count<Math.min(a.steps.length,b.steps.length)&&
      digest(a.steps.at(-1-count))===digest(b.steps.at(-1-count)))count++;
    rows.push([b.code,count,...work(a),...work(b)]);
  }
  return rows;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const root=process.argv[2];
  if(root)assert(!existsSync(asset));
  const batch=root?{...frozenBatch(root,names),linkage:read(root+'/linked.json.gz')}:read(asset);
  const summary=report(batch);
  if(root)save(asset,{...batch,report:summary});
  assert.equal(digest(read(asset).report),digest(summary));
  for(const arm of names){
    const {complete,won,steps,maxBranches}=summary.data[arm].all;
    const t=summary.contact.summary[arm];
    console.log(arm,complete,won,steps,maxBranches,t.asks,t.paid,t.continued,t.confirmed,t.isolated);
  }
  console.log('equal suffix and work',tails(batch.items,'adjacent','prior'));
  console.log('verified',summary.total,digest(summary));
}