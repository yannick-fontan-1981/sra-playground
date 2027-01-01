// Examiner only. Check which predictions changed, what was actually
// measured, and whether a later plan uses the changed population.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {read,save,digest} from './harness.mjs';
import {frozenBatch} from './open-batches.mjs';
import {asset as previous} from './term-verdict.mjs';
import {outcomes} from './surface-attribution.mjs';
import {reviews} from './decision-account.mjs';
import {policies,names} from './membership-study.mjs';

export const source='9b9f7f0c1855976374da01ba6bdb4991adee931b';
export const asset='docs/unified/evidence/U831b-native.json.gz';
export function controlReading(e){
  const {proof:p,review:r}=e;
  const f=p.forecasts.find(t=>t.change==='control-recipient');
  if(!f||!p.command)return;
  const o=r.reads.find(t=>t.relation==='mobility');
  assert.equal(p.command.d,6);assert.notEqual(f.from,f.site);
  assert.deepEqual(f.readings,[f.from,f.site]);
  assert.deepEqual(f.alternatives.map(t=>t.active),f.readings);
  assert(!r.credit&&o);
  const base={test:p.project.constraint==='identify-control',status:o.status,
    from:f.from,site:f.site,positions:p.command.p,
    prior:f.alternatives[0].population,pre:p.cost.spent,post:r.cost.spent};
  if(o.status==='unmeasured')return {...base,reason:o.stop};
  assert(o.measured);assert.equal(o.site,f.site);assert.equal(o.from,f.from);
  assert.equal(o.prior,2);assert.equal(o.left,1);
  assert(f.readings.includes(o.active));
  const arrived=o.active===f.site;
  const people=f.alternatives[Number(arrived)].population;
  assert(people.includes(o.active));
  assert.equal(o.actual.agents[o.actual.turn],o.active);
  assert.deepEqual(o.actual.agents,o.membership);
  const removed=o.released??[],added=o.joined??[];
  assert.deepEqual(o.membership,people.filter(s=>!removed.includes(s)));
  assert.deepEqual(added,people.filter(s=>!base.prior.includes(s)));
  if(removed.length)assert(!removed.includes(o.active));
  if(added.length)assert(arrived&&added.includes(f.site));
  return {...base,arrived,revision:o.revision??null,removed,added,population:o.membership,
    active:o.active,link:o.link??null};
}
export function auditContrast(sequence,reading,questions){
  if(!reading?.population)return [];
  const evidence=sequence.concat(reading);
  for(const removed of reading.removed){
    const refused=evidence.find(t=>!t.arrived&&t.site===removed);
    const supported=evidence.find(t=>t.arrived&&reading.population.includes(t.site)&&
      questions.some(q=>q.signal===removed&&q.siblings.includes(t.site)||
        q.signal===t.site&&q.siblings.includes(removed)));
    assert(refused&&supported,'a released role needs both observations on related marks');
  }
  return evidence;
}
export function investigate(r){
  const rows=[];
  let history=[],questions=[];
  for(const [i,e]of r.events.entries()){
    const {proof:p}=e;
    const tasks=p.requests.filter(t=>t.test==='observe-control');
    const reading=controlReading(e);
    if(!i||r.events[i-1].review?.credit||!reading){history=[];questions=[]}
    if(!tasks.length&&!reading)continue;
    for(const t of tasks)questions.push({signal:t.missing[0],siblings:t.information.alternatives});
    history=auditContrast(history,reading,questions);
    const claim=p.project?.constraint==='identify-control';
    const a=p.attempts.find(t=>t.inquiry)?.inquiry;
    if(claim){
      assert(a);assert.equal(a.models,2**p.project.basis[0].class.length);
      assert(p.project.scope.every(id=>tasks.some(t=>t.id===id)));
      assert(p.project.done.flat().length===0);
      if(p.command){
        assert(reading?.test);assert.equal(reading.site,p.project.measurement.signal);
        assert.equal(e.applied.cost.spent.probes,p.cost.spent.probes+1);
        assert.equal(e.applied.cost.spent.investigations,p.cost.spent.investigations+1);
      }
    }
    const next=r.events[i+1]?.proof;
    const visible=next?.forecasts.find(t=>t.change==='pooled-contact')?.from;
    if(reading?.population&&visible)assert.deepEqual(visible.agents,reading.population);
    rows.push({at:i+1,level:r.steps[i]?.level??r.won+1,claim,reading,
      tasks:tasks.map(t=>t.end),questions:a,options:p.candidates.map(t=>t.first),
      action:p.command,after:next?.command,following:next?.project?.constraint,
      used:!!(reading?.population&&visible)});
  }
  return rows;
}
export function memberships(batch){
  const table={};
  for(const {result:r,arm}of batch.items){
    const results=investigate(r);
    const group=table[arm]??={};
    if(results.length)group[r.code]=results;
  }
  const summary=Object.fromEntries(Object.entries(table).map(([arm,rows])=>{
    const all=Object.values(rows).flat();
    const count=f=>all.filter(f).length;
    return [arm,{active:Object.keys(rows),choices:all.length,asked:count(t=>t.tasks.length),
      selected:count(t=>t.claim),paid:count(t=>t.reading?.test),observed:count(t=>t.reading?.population),
      retained:count(t=>t.reading?.arrived===false),received:count(t=>t.reading?.arrived),
      joined:count(t=>t.reading?.added?.length),released:count(t=>t.reading?.removed?.length),
      subsequentProjection:count(t=>t.used)}];
  }));
  return {table,summary};
}
export function report(batch){
  const base=outcomes(batch,{source,previous,names,policies,control:'prior'});
  const {table,summary}=memberships(batch);
  assert.equal(summary.prior.choices,0);assert.equal(summary.sensor.choices,0);
  assert.equal(summary.watch.selected,0);
  const compare={};
  for(const arm of names){
    const rows=batch.items.filter(x=>x.arm===arm).map(t=>t.result);
    const account=reviews(rows.flatMap(t=>t.events));
    const matching=[],gain=[],loss=[],actions=[];
    for(const r of rows){
      const old=batch.items.find(t=>t.arm==='prior'&&t.origin.code===r.code).result;
      assert.equal(old.opening,r.opening);
      if(old.hash===r.hash)matching.push(r.code);
      else actions.push([r.code,r.steps.length-old.steps.length]);
      if(old.won!==r.won)(old.won>r.won?loss:gain).push([r.code,r.won-old.won]);
    }
    compare[arm]={matching,gain,loss,actions,account};
  }
  return {...base,membership:{summary,table},compare};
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
    const t=summary.membership.summary[arm];
    console.log(arm,complete,won,steps,maxBranches,t.asked,t.paid,t.received,t.joined,t.released);
  }
  console.log('verified',summary.total,digest(summary));
}