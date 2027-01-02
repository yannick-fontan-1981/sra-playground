// Examiner only. The comparison checks the evidence that a proposed
// opportunity predates the decision and distinguishes search cost,
// successful projection and progress in the actual episode.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {paired,contrast,focus} from './revival.mjs';
import {execute,reference} from './matched.mjs';
import {by,contrastOf} from './impact.mjs';
import {general as earlier} from './successor-results.mjs';
import {prices} from './attainment-results.mjs';

const source='b33e3bb1eb0547aceb25bee2cafedc4b08b0dff2';
const contrastSource='b33e3bb1eb0547aceb25bee2cafedc4b08b0dff2';
const outputs=['cases','general','levels'].map(k=>'docs/unified/evidence/U912b-'+k+'.json.gz');
const previous='docs/unified/evidence/U911b-general.json.gz';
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
        demand:t.demand,direct:!!t.proof.direct,context:t.proof.context,selected:t.proof.selected,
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
  assert.equal(calls.length,1);
  const [t]=calls;
  assert.equal(t.from,222);assert.equal(t.at,321);assert.equal(t.support,4);
  assert.deepEqual(t.selected,['restrict','temporary','extend']);
  assert.equal(t.prior,5);assert(t.applied);
  assert.equal(t.demand.length,1);
  assert.equal(t.demand[0].shortfall,4);
  assert.equal(t.demand[0].free,0);
  assert.equal(r.won,7);
  assert.deepEqual(credits(r),[57,113,168,212,243,296,320]);
  return {calls,end:opening(r,321)};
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
    for(const arm of ['early','earlydirect','earlywithdrawn','earlysimple','nooverlay']){
      const trial=row(arm),index=point(base,trial);
      if(!index&&trial.won===base.won)continue;
      assert(index);
      adverse.push({code,arm,at:index,delta:trial.won-base.won,
        baseline:opening(base,index),alternative:opening(trial,index)});
    }
    for(const k of ['previous','direct','reverse','plain','flat','withheld','parent','unpaid','single','noestimate'])
      assert.deepEqual(base.steps,row(k).steps);
    interaction[code]={neither:y('alone'),only:y('only'),previous:y('previous'),
      combined:y('combined'),levels:y('combined')-y('only')-y('previous')+y('alone')};
  }
  const row=(k,c='SS18')=>by(groups,k,c);
  const evidence=audit(row('combined')),s=effects.SS18;
  const terminal=Object.fromEntries(['previous','parent','withheld','combined','single','direct','noestimate']
    .map(k=>[k,opening(row(k),321)]));
  const weakened=row('early');
  const harmful={original:opening(row('combined'),169),always:opening(weakened,169),
    before:weakened.events[203].before,loss:read(weakened.events[203])?.stop??null,
    action:weakened.events[203].proof.command,remaining:weakened.events[203].review.cost.left};
  assert.equal(harmful.loss,'measurement-budget');
  assert.equal(s.early.first,205);assert.equal(s.early.won,3);
  assert.equal(harmful.always.proposed,44);
  assert.deepEqual(row('early').events[168].proof.project.steps,row('combined').events[168].proof.project.steps);
  const other=k=>row(k,'SS09'),opening2=k=>opening(other(k),60);
  const transfer={original:opening2('combined'),repeated:opening2('early'),unrestricted:opening2('earlysimple'),
    ends:credits(other('earlysimple')),stopped:opening(other('earlysimple'),224)};
  assert.equal(transfer.original.gesture,null);
  assert.deepEqual(transfer.unrestricted.gesture,{d:1});
  assert.deepEqual(transfer.ends,[59,87,136,196,223]);
  assert.equal(effects.SS09.earlysimple.first,60);
  assert.equal(effects.SS09.earlysimple.won-effects.SS09.combined.won,4);
  assert.equal(effects.SS18.earlysimple.won-effects.SS18.combined.won,-4);
  Object.assign(report.combined,{evidence,effects,interaction,adverse,terminal,harmful,transfer});
}
export function general(s){
  earlier(s);
  const {groups,report}=s;
  report.active.revival=audit(by(groups,'active','SS18'));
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
