// Examiner only. The comparison checks the evidence that a pricing
// opportunity predates the decision and distinguishes search cost,
// successful projection and progress in the actual episode.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {paired,contrast,focus} from './reliability.mjs';
import {execute,reference} from './matched.mjs';
import {by,contrastOf} from './impact.mjs';
import {general as earlier} from './successor-results.mjs';
import {prices} from './attainment-results.mjs';

const source='1e4721f0a50f7851e4e5a5420a5fa2a64858f97d';
const contrastSource='1e4721f0a50f7851e4e5a5420a5fa2a64858f97d';
const outputs=['cases','general','levels'].map(k=>'docs/unified/evidence/U910b-'+k+'.json.gz');
const previous='docs/unified/evidence/U908b-general.json.gz';
const read=e=>e?.review?.reads.find(t=>t.relation==='mobility');
const point=(a,b)=>contrastOf(a,b).first?.at;
const credits=r=>r.events.flatMap((e,i)=>e.review?.credit?[i+1]:[]);

function describe(d){
  if(!d)return null;
  assert(['exposure to a contested capability'].includes(d.request.kind));
  assert(!Object.hasOwn(d.request,'producer'));
  const queries=d.queries?.map(q=>q.offers.map(v=>[v.source,v.state]))??[];
  return {direct:!!d.direct,selected:d.selected??[],withheld:d.suppressed??[],
    queries,reasoning:d.work??null,index:d.indexWork??null};
}
export function visits(r){
  return r.events.flatMap((e,i)=>e.proof.attempts.flatMap(a=>{
    const t=a.reliability??a.deferredActivation?.reliability;
    if(!t)return [];
    // Activation and subsequent search can share one paid computation.
    if(a.deferredActivation?.reliability&&a.reliability)
      assert.deepEqual(a.reliability,a.deferredActivation.reliability);
    const action=describe(t.proof)??{selected:[],direct:false,control:t.flat?'flat':'deficit'};
    return [{at:i+1,level:r.steps[i]?.level??r.won+1,...action,
      context:t.proof?.context??null,applied:t.applied,evaluated:t.evaluations,
      forecasts:t.projections,short:t.short??null,evidence:t.evidence??[],price:t.debit,
      deferred:!!a.deferredActivation?.reliability,
      spent:e.proof.cost.spent,branches:e.proof.cost.branches,before:e.before,
      issued:e.proof.command??null,projection:e.proof.project?.steps.length??null,
      reading:read(e)?.status??null,expanded:a.expanded,transitions:a.transitions,cut:a.cut??null}];
  }));
}
const pay=e=>(e.review?.cost??e.proof.cost).spent;
const usage=(r,first,last)=>Object.fromEntries(Object.keys(r.events[first-1].before).map(k=>[k,
  r.events.slice(first-1,last).reduce((n,e)=>n+pay(e)[k],0)]));

function audit(r){
  const calls=visits(r),first=calls.find(t=>t.at===297);
  assert.equal(calls.filter(t=>t.applied).length,1);
  assert.deepEqual(first.selected,['absence','replacement','contrast','lifetime','reserve']);
  assert.deepEqual(first.price,[0,4,0]);
  assert(first.deferred&&first.evaluated>0&&first.forecasts>0);
  const [w]=first.evidence;
  assert(w.shared);
  assert.equal(w.option.possible,1);assert.equal(w.option.total,5);
  assert.equal(w.substitute.possible,w.substitute.total);
  const project=r.events[first.at-1].proof.project;
  const timeline=[];
  for(let n=297;n<=320;n++){
    const e=r.events[n-1],v=read(e),plan=e.proof.project;
    const j=n-first.at;
    assert.equal(v.status,n===320?'unmeasured':'confirmed');
    assert.deepEqual(e.review.actual,e.proof.command);
    assert.deepEqual(plan.steps,project.steps.slice(j));
    assert.deepEqual(e.review.actual,project.steps[j]);
    timeline.push({n,command:e.review.actual,status:v.status,actual:v.actual??null,
      revised:v.revision??null,horizon:plan.legs.length,credit:e.review.credit});
  }
  assert.deepEqual(credits(r),[57,113,168,212,243,296,320]);
  assert(timeline.at(-1).credit);
  const observed=n=>timeline[n-first.at].actual;
  const a=w.option.i,b=w.substitute.i;
  assert.equal(observed(301).agents[a],observed(302).agents[b]);
  assert.equal(observed(301).agents[b],observed(302).agents[a]);
  const held=observed(313).agents[b];
  assert(!observed(313).crates.includes(held));
  for(let n=314;n<320;n++)assert(observed(n).crates.includes(held));
  return {calls,project:project.steps,basis:project.basis,timeline,held,usage:usage(r,297,320)};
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
  const effects={},interaction={},specialization={},adverse=[];
  for(const code of focus){
    const row=k=>by(groups,k,code),base=row('combined');
    const y=k=>row(k).won;
    const set=Object.fromEntries(Object.keys(contrast).map(k=>{
      const r=row(k),delay=point(base,r)??null;
      return [k,{...counts(r),first:delay,calls:visits(r),priorities:prices(r),
        left:delay?[base,r].map(t=>t.events[delay-1]?.before??null):null}];
    }));
    effects[code]=set;
    // Price and deferral are two separate uses of the same diagnosis.
    specialization[code]={neither:y('price'),price:y('isolated'),deferral:y('deferred'),
      both:y('combined'),levels:y('combined')-y('isolated')-y('deferred')+y('price')};
    for(const arm of ['broad','broaddeferred','broadisolated','gap','gapdeferred','gapisolated']){
      const failure=row(arm),index=point(base,failure);
      if(!index&&y(arm)===base.won)continue;
      const take=r=>({won:r.won,steps:r.steps.length,
        at:index,command:r.events[index-1]?.proof.command??null,hash:r.hash,
        spent:r.events[index-1]?pay(r.events[index-1]):null,
        cut:r.events[index-1]?.proof.attempts[0]?.cut??null});
      assert(index);
      adverse.push({code,arm,baseline:take(base),alternative:take(failure),last:set[arm].calls.at(-1)??null});
    }
    for(const k of ['direct','reverse','flat','plain']){
      assert.equal(base.hash,row(k).hash);
      assert.deepEqual(base.steps,row(k).steps);
    }
    interaction[code]={neither:y('alone'),only:y('only'),previous:y('previous'),
      combined:y('combined'),levels:y('combined')-y('only')-y('previous')+y('alone')};
  }
  const row=k=>by(groups,k,'SS18');
  const evidence=audit(row('combined')),s=effects.SS18;
  const reach=Object.entries(s).map(([arm,m])=>{
    const q=row(arm);
    const n=m.levels[6],start=m.levels.slice(0,6).reduce((a,b)=>a+b,0);
    const e=n!=null?q.events[start]:null;
    return {arm,first:m.first,seventh:n??null,start:e?start+1:null,
      spent:e?usage(q,start+1,start+n+(q.won<7?1:0)):null,
      command:e?.proof.command??null,project:e?.proof.project?.steps??[],
      last:q.events.at(-1).proof.lack??null};
  });
  assert.equal(s.combined.won-s.previous.won,1);
  assert.equal(s.previous.first,300);
  for(const k of ['unpaid','parent','withheld','price','isolated','immediate'])
    assert.equal(s[k].won,6);
  assert.equal(row('previous').events[299].proof.command.d,6);
  assert.deepEqual(row('combined').events[299].proof.command,{d:4});
  assert.equal(s.deferred.won,7);
  assert.equal(s.deferred.levels[6],28);
  assert.equal(s.combined.levels[6],24);
  assert.equal(specialization.SS18.levels,0);
  Object.assign(report.combined,{evidence,effects,interaction,specialization,reach,adverse});
}
export function general(s){
  earlier(s);
  const {groups,report}=s;
  report.active.reliability=audit(by(groups,'active','SS18'));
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
