// Examiner only. The comparison checks the evidence that a pricing
// opportunity predates the decision and distinguishes search cost,
// successful projection and progress in the actual episode.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {paired,contrast,focus} from './survey.mjs';
import {execute,reference} from './matched.mjs';
import {by,contrastOf} from './impact.mjs';
import {general as earlier} from './successor-results.mjs';
import {prices} from './attainment-results.mjs';

const source='92b198df6c682aa5cb2d31a314b944f43b22ddb6';
const contrastSource='92b198df6c682aa5cb2d31a314b944f43b22ddb6';
const outputs=['cases','general','levels'].map(k=>'docs/unified/evidence/U911b-'+k+'.json.gz');
const previous='docs/unified/evidence/U910b-general.json.gz';
const read=e=>e?.review?.reads.find(t=>t.relation==='mobility');
const point=(a,b)=>contrastOf(a,b).first?.at;
const credits=r=>r.events.flatMap((e,i)=>e.review?.credit?[i+1]:[]);

function describe(d){
  if(!d)return null;
  assert(['compare applicable substitutes','comparison of simultaneous memberships'].includes(d.request.kind));
  assert(!Object.hasOwn(d.request,'producer'));
  const queries=d.queries?.map(q=>q.offers.map(v=>[v.source,v.state]))??[];
  return {direct:!!d.direct,selected:d.selected??[],withheld:d.suppressed??[],
    queries,reasoning:d.work??null,index:d.indexWork??null};
}
export function visits(r){
  return r.events.flatMap((e,i)=>{
    const row={at:i+1,level:r.steps[i]?.level??r.won+1,spent:e.proof.cost.spent,
      branches:e.proof.cost.branches,before:e.before,issued:e.proof.command??null,
      projection:e.proof.project?.steps.length??null,reading:read(e)?.status??null};
    const rows=[];
    const v=e.proof.acquisition?.distinction?.latent;
    if(v?.overlay&&(!i||r.events[i-1].review?.credit)){
      rows.push({...row,kind:'perception',...describe(v.proof),applied:v.applied,
        from:v.prior,to:v.possible,overlaid:v.overlay,extra:v.extra??[],
        readings:v.considered,evaluated:v.considered.length,forecasts:0});
    }
    for(const a of e.proof.attempts){
      const t=a.reliability??a.deferredActivation?.reliability;
      const d=t?.procedure;
      if(!d)continue;
      if(d.checked!=null)assert.equal(d.checked,true);
      rows.push({...row,kind:'procedure',...describe(d.proof),context:d.proof.context,
        applied:d.applied,sufficient:d.substitute,checked:d.checked??null,
        evaluated:t.evaluations,forecasts:t.projections,findings:t.evidence??[],
        expanded:a.expanded,cut:a.cut??null});
    }
    return rows;
  });
}
const pay=e=>(e.review?.cost??e.proof.cost).spent;
const usage=(r,first,last)=>Object.fromEntries(Object.keys(r.events[first-1].before).map(k=>[k,
  r.events.slice(first-1,last).reduce((n,e)=>n+pay(e)[k],0)]));


function audit(r){
  const calls=visits(r),role=calls.find(t=>t.kind==='perception');
  const activation=calls.find(t=>t.kind==='procedure'&&t.at===297);
  assert.deepEqual(activation.selected,['survey']);
  assert.equal(activation.forecasts,868);
  assert.equal(activation.findings.length,1);
  assert.deepEqual(role.selected,['beneath','consequence','support','compare']);
  assert.equal(role.at,321);assert.equal(role.from,2);assert.equal(role.to,3);
  assert.deepEqual(role.overlaid,[230]);
  assert.deepEqual(role.extra,[155]);
  const e=r.events[role.at-1],attempt=e.proof.attempts[0];
  assert.deepEqual(credits(r),[57,113,168,212,243,296,320]);
  assert.equal(r.won,7);
  return {calls,ends:attempt.demand.sites,cut:attempt.cut??null,
    budget:e.proof.cost,command:e.proof.command??null,stop:e.proof.lack};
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
  const effects={},interaction={},specialization={},adverse=[],verified=[];
  for(const code of focus){
    const row=k=>by(groups,k,code),base=row('combined');
    const y=k=>row(k).won;
    const set=Object.fromEntries(Object.keys(contrast).map(k=>{
      const r=row(k),delay=point(base,r)??null;
      return [k,{...counts(r),first:delay,calls:visits(r),priorities:prices(r),
        left:delay?[base,r].map(t=>t.events[delay-1]?.before??null):null}];
    }));
    effects[code]=set;
    specialization[code]={neither:y('previous'),certified:y('certified'),retained:y('retained'),
      combined:y('combined'),levels:y('combined')-y('certified')-y('retained')+y('previous')};
    for(const arm of ['withheld','projected','evidence','parent','inherited','inactive','noorigin',
      'immediate','noadvice','noaccess']){
      const failure=row(arm),index=point(base,failure);
      if(!index&&y(arm)===base.won)continue;
      const take=r=>({won:r.won,steps:r.steps.length,
        at:index,command:r.events[index-1]?.proof.command??null,hash:r.hash,
        spent:r.events[index-1]?pay(r.events[index-1]):null,
        cut:r.events[index-1]?.proof.attempts[0]?.cut??null});
      assert(index);
      adverse.push({code,arm,baseline:take(base),alternative:take(failure),last:set[arm].calls.at(-1)??null});
    }
    for(const k of ['direct','reverse','flat','plain','reduced','parent','evidence','retained']){
      assert.equal(base.hash,row(k).hash);
      assert.deepEqual(base.steps,row(k).steps);
    }
    const procedures=k=>set[k].calls.filter(t=>t.kind==='procedure');
    for(const [i,item]of procedures('combined').entries()){
      const ref=procedures('projected')[i];
      assert.equal(ref.at,item.at);
      assert.deepEqual(base.steps.slice(0,item.at-1),row('projected').steps.slice(0,item.at-1));
      assert.deepEqual(item.selected,ref.selected);
      if(!item.applied){
        assert.equal(item.forecasts,ref.forecasts);
        assert.deepEqual(item.findings,ref.findings);
        continue;
      }
      assert.equal(item.forecasts,0);
      assert.equal(ref.checked,true);assert.equal(ref.findings.length,0);
      verified.push({code,at:item.at,level:item.level,reason:item.selected[1],
        alternative:ref.forecasts,evaluations:ref.evaluated,spent:[item.spent,ref.spent],
        issued:[item.issued,ref.issued]});
    }
    assert.equal(procedures('combined').length,procedures('projected').length);
    interaction[code]={neither:y('alone'),only:y('only'),previous:y('previous'),
      combined:y('combined'),levels:y('combined')-y('only')-y('previous')+y('alone')};
  }
  const row=k=>by(groups,k,'SS18');
  const evidence=audit(row('combined')),s=effects.SS18;
  assert.equal(s.previous.first,321);
  assert.equal(s.certified.n,330);assert.equal(s.retained.n,320);
  assert.equal(s.combined.won,s.previous.won);
  assert.equal(evidence.cut,'search-budget');
  assert.equal(verified.length,22);
  assert.equal(verified.reduce((s,t)=>s+t.alternative,0),18004);
  assert.deepEqual(verified.filter(t=>!t.issued[1]&&t.issued[0]).map(t=>t.code),['SS07']);
  assert.equal(effects.SS07.projected.won,0);
  assert.equal(effects.SS07.withheld.won,0);
  Object.assign(report.combined,{evidence,effects,interaction,specialization,adverse,verified});
}
export function general(s){
  earlier(s);
  const {groups,report}=s;
  report.active.survey=audit(by(groups,'active','SS18'));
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
