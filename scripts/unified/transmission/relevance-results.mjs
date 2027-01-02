// Examiner only. The comparison checks the evidence that a proposed
// opportunity predates the decision and distinguishes search cost,
// successful projection and progress in the actual episode.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {paired,contrast,focus} from './relevance.mjs';
import {execute,reference} from './matched.mjs';
import {by,contrastOf} from './impact.mjs';
import {general as earlier} from './successor-results.mjs';
import {prices} from './attainment-results.mjs';

const source='aeda0c93894cf126dc7e9449e01148ebc69bec70';
const contrastSource='aeda0c93894cf126dc7e9449e01148ebc69bec70';
const outputs=['cases','general','levels'].map(k=>'docs/unified/evidence/U913b-'+k+'.json.gz');
const previous='docs/unified/evidence/U912b-general.json.gz';
const read=e=>e?.review?.reads.find(t=>t.relation==='mobility');
const point=(a,b)=>contrastOf(a,b).first?.at;
const credits=r=>r.events.flatMap((e,i)=>e.review?.credit?[i+1]:[]);

export function visits(r){
  return r.events.flatMap((e,i)=>{
    if(i&&!r.events[i-1].review?.credit)return [];
    return (e.proof.acquisition?.distinction?.recoveries??[]).map(t=>{
      const record=r.events.slice(0,i).findIndex(v=>read(v)?.discovery?.source===t.source);
      assert(record>=0);
      assert(r.events.slice(record,i).some(u=>u.review?.credit));
      const discovery=read(r.events[record]).discovery;
      assert.equal(JSON.parse(discovery.law).area,t.area);
      assert.equal(t.proof.request.kind,'estimate a temporarily unobserved effect');
      assert(!Object.hasOwn(t.proof.request,'producer'));
      return {at:i+1,level:r.steps[i]?.level??r.won+1,from:record+1,original:discovery.actor,
        actor:t.actor,support:t.support,area:t.area,prior:t.prior,applied:t.applied,
        demand:t.demand,reason:t.reason??null,
        coverage:e.proof.acquisition?.distinction?.scope?.find(u=>u.actor===t.actor)??null,
        direct:!!t.proof.direct,context:t.proof.context,selected:t.proof.selected,
        rejected:t.proof.suppressed??[],queries:t.proof.queries?.length??0,
        handoff:t.proof.work??null,lookup:t.proof.indexWork??null,
        issued:e.proof.command??null,spent:e.proof.cost.spent,reading:read(e)?.status??null};
    });
  });
}
function opening(r,at){
  const e=r.events[at-1],p=e.proof,a=p.attempts[0]??{},steps=p.project?.steps??[];
  const sequence=r.events.slice(at-1,at+steps.length-1);
  const match=sequence.findIndex((q,i)=>JSON.stringify(q.proof.command)!==JSON.stringify(steps[i]));
  return {at,branches:p.cost.branches,counters:p.cost.spent,cut:a.cut??null,ends:a.demand?.sites??null,
    gesture:p.command??null,proposed:steps.length,common:match<0?sequence.length:match,
    stop:p.lack??null,purpose:a.demand?.balance??null};
}
function audit(r){
  const calls=visits(r);
  assert.deepEqual(calls.map(t=>t.at),[60,88,137]);
  for(const [i,t]of calls.entries()){
    assert(t.applied);
    assert.equal(t.support,i+1);
    assert(!t.demand.some(d=>d.shortfall));
    assert.deepEqual(t.selected,['restrict','temporary','missing-stance','reconsider']);
    assert.equal(t.reason.kind,'pressure');
    assert(t.reason.ordinary<t.reason.unmet.length);
    assert.equal(t.coverage.projected,t.area);
    assert.equal(t.coverage.measured,t.area);
  }
  assert.equal(calls[0].from,14);
  assert.equal(r.won,5);
  assert.deepEqual(credits(r),[59,87,136,196,223]);
  const start=opening(r,60);
  assert.deepEqual(start.gesture,{d:1});
  assert.equal(start.proposed,28);
  assert.equal(start.common,28);
  return {calls,start,ends:credits(r),last:opening(r,224)};
}
function counts(r){
  const points=f=>r.events.flatMap((e,i)=>f(e)?[i+1]:[]);
  const charges=k=>r.events.reduce((n,e)=>n+(e.review?.cost??e.proof.cost).spent[k],0);
  return {won:r.won,n:r.steps.length,levels:r.cost,
    branches:Math.max(...r.events.map(e=>(e.review?.cost??e.proof.cost).branches)),
    cuts:points(e=>e.review?.cost.cuts||e.proof.cost.cuts),
    contradictions:points(e=>read(e)?.status==='contradicted'),
    confirmed:points(e=>read(e)?.status==='confirmed'),unmeasured:points(e=>read(e)?.status==='unmeasured'),
    stop:r.events.at(-1)?.proof.lack??null,
    probes:charges('probes'),investigations:charges('investigations'),
    all:charges('search'),walks:charges('walks'),edges:charges('edges'),tests:charges('tests')};
}


export function targeted({groups,report}){
  const effects={},interaction={},adverse=[];
  for(const code of focus){
    const row=k=>by(groups,k,code),base=row('combined');
    const y=k=>row(k).won;
    const set=Object.fromEntries(Object.keys(contrast).map(k=>{
      const r=row(k),delay=point(base,r)??null;
      return [k,{...counts(r),first:delay,calls:visits(r),priorities:prices(r),
        left:delay?[base,r].map(t=>t.events[delay-1]?.before??null):null}];
    }));
    effects[code]=set;
    for(const arm of Object.keys(contrast)){
      const trial=row(arm),index=point(base,trial);
      if(!index&&trial.won===base.won)continue;
      assert(index);
      adverse.push({code,arm,at:index,delta:trial.won-base.won,
        baseline:opening(base,index),alternative:opening(trial,index)});
    }
    for(const k of ['direct','reverse','plain','flat'])
      assert.deepEqual(base.steps,row(k).steps);
    for(const k of ['withheld','parent','unpaid'])
      assert.deepEqual(row('previous').steps,row(k).steps);
    interaction[code]={neither:y('alone'),only:y('only'),previous:y('previous'),
      combined:y('combined'),levels:y('combined')-y('only')-y('previous')+y('alone')};
  }
  const row=(k,c='SS09')=>by(groups,k,c);
  const evidence=audit(row('combined')),s=effects.SS09;
  const terminal=Object.fromEntries(['previous','parent','withheld','combined','contact','less','more','direct','repeat']
    .map(k=>[k,opening(row(k),60)]));
  assert.equal(terminal.previous.gesture,null);
  assert.equal(s.previous.first,60);
  assert.equal(s.combined.won-s.previous.won,4);
  assert.equal(s.contact.won,1);
  assert.equal(s.more.won,3);
  for(const [name,n]of [['contact',0],['less',1],['more',3]]){
    const measured=s[name].calls[0];
    assert.equal(measured.coverage.measured,2);
    assert.equal(measured.coverage.projected,n);
    assert.deepEqual(measured.reason,evidence.calls[0].reason);
  }
  const other=k=>row(k,'SS18'),r=effects.SS18;
  const diff=r.geometry.first;
  assert(diff);
  const cost={diff,original:opening(other('geometry'),213),adjusted:opening(other('combined'),213),
    originalEnd:credits(other('geometry')),adjustedEnd:credits(other('combined')),
    loose:opening(other('anywhere'),169)};
  assert.equal(r.combined.won,7);
  assert.equal(r.geometry.won,r.combined.won);
  assert.equal(r.combined.n-r.geometry.n,10);
  assert.equal(r.anywhere.won,3);
  assert.deepEqual(other('geometry').steps,other('previous').steps);
  assert.equal(r.combined.calls[0].reason.unsafe.length,3);
  Object.assign(report.combined,{evidence,effects,interaction,adverse,terminal,cost});
}
export function general(s){
  earlier(s);
  const {groups,report}=s;
  report.active.relevance=audit(by(groups,'active','SS09'));
  const before=reference(previous);
  const changes=groups.get('active').filter(t=>t.hash!==before.get(t.code).hash);
  report.active.changed=changes.map(t=>({code:t.code,from:before.get(t.code).won,to:t.won,
    old:before.get(t.code).cost,now:t.cost,first:point(t,before.get(t.code))??null}));
  for(const r of groups.get('active')){
    const old=before.get(r.code);
    if(old.hash===r.hash)assert.deepEqual(r.steps,old.steps);
  }
  const empty=reference(previous,'empty');
  for(const t of groups.get('empty')){
    const old=empty.get(t.code);
    assert.equal(t.hash,old.hash);
    assert.deepEqual(t.steps,old.steps);
  }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  execute({source,contrastSource,outputs,previous,paired,contrast,focus,targeted,general});
