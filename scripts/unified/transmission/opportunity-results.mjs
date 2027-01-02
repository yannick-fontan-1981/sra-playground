// Examiner only. The comparison checks the evidence that a pricing
// opportunity predates the decision and distinguishes search cost,
// successful projection and progress in the actual episode.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {paired,contrast,focus} from './opportunity.mjs';
import {execute,reference} from './matched.mjs';
import {by,contrastOf} from './impact.mjs';
import {general as earlier} from './successor-results.mjs';
import {prices} from './attainment-results.mjs';

const source='dfb5274dabfc37a3066ca03c388d76311a38019f';
const contrastSource='dfb5274dabfc37a3066ca03c388d76311a38019f';
const outputs=['cases','general','levels'].map(k=>'docs/unified/evidence/U906b-'+k+'.json.gz');
const previous='docs/unified/evidence/U904b-general.json.gz';
const read=e=>e?.review?.reads.find(t=>t.relation==='mobility');
const point=(a,b)=>contrastOf(a,b).first?.at;
const credits=r=>r.events.flatMap((e,i)=>e.review?.credit?[i+1]:[]);

function describe(d){
  if(!d)return null;
  assert.equal(d.request.kind,'exposure to diversion');
  assert(!Object.hasOwn(d.request,'producer'));
  const queries=d.queries?.map(q=>q.offers.map(v=>[v.source,v.state]))??[];
  return {direct:!!d.direct,selected:d.selected??[],withheld:d.suppressed??[],
    queries,reasoning:d.work??null,index:d.indexWork??null};
}
export function visits(r){
  return r.events.flatMap((e,i)=>e.proof.attempts.flatMap(a=>{
    const t=a.opportunity;
    if(!t)return [];
    return [{at:i+1,level:r.steps[i]?.level??r.won+1,...describe(t.proof),
      evidence:t.evidence,assumed:t.proof.context,provisions:a.provisions,
      evaluated:t.count,applied:t.applied,expanded:a.expanded,transitions:a.transitions,
      before:e.before,spent:e.proof.cost.spent,branches:e.proof.cost.branches,cut:a.cut??null,
      issued:e.proof.command??null,projection:e.proof.project?.steps.length??null,
      reading:read(e)?.status??null}];
  }));
}
const usage=(r,first,last)=>Object.fromEntries(Object.keys(r.events[first-1].before).map(k=>[k,
  r.events.slice(first-1,last).reduce((n,e)=>n+(e.review?.cost??e.proof.cost).spent[k],0)]));
function audit(r){
  const calls=visits(r);
  const start=calls.find(t=>t.applied);
  assert(start);
  assert.equal(start.at,213);
  assert.deepEqual(start.selected,['required','supply','provide','independent','settle','opportunity']);
  assert.equal(start.queries.length,6);
  assert.equal(start.projection,8);
  assert.equal(start.evaluated,43);
  assert(start.provisions.tested&&start.provisions.expanded);
  const {needAt:{at,origin,goal,rear,participant},sample}=start.evidence;
  const before=n=>r.events[n-1].proof,after=n=>read(r.events[n-1]);
  assert.deepEqual(before(213).command,{d:4});
  assert.equal(after(213).actual.agents[participant],rear);
  assert.equal(after(214).actual.agents[participant],origin);
  assert(!after(214).actual.crates.includes(origin)&&after(214).actual.bridges.includes(at));
  assert.equal(after(215).actual.agents[participant],at);
  assert.equal(after(216).actual.agents[participant],goal);
  assert(after(220).actual.agents.includes(sample));
  assert.equal(after(221).revision,'revised-condition');
  assert.deepEqual(before(223).project.ending.agents.slice().sort((a,b)=>a-b),[48,277,343]);
  const timeline=[];
  for(let n=213;n<=243;n++){
    const e=r.events[n-1],v=read(e),plan=e.proof.project;
    assert.equal(v.status,n===243?'unmeasured':'confirmed');
    assert.deepEqual(e.review.actual,e.proof.command);
    if(n>=216&&v.actual)assert.equal(v.actual.agents[participant],goal);
    timeline.push({n,command:e.review.actual,status:v.status,actual:v.actual??null,
      revised:v.revision??null,horizon:plan.legs.length,credit:e.review.credit});
  }
  for(const [n,end]of [[213,220],[223,243]]){
    const preview=before(n).project.steps;
    assert.deepEqual(r.events.slice(n-1,end).map(e=>e.review.actual),preview);
  }
  assert.deepEqual(credits(r),[57,113,168,212,243]);
  assert(timeline.at(-1).credit);
  return {calls,timeline,usage:usage(r,213,243),
    needed:[213,221,223].map(n=>({at:n,project:before(n).project.steps,basis:before(n).project.basis,
      growth:before(n).attempts[0].expanded,spent:before(n).cost.spent}))};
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
  const effects={},interaction={};
  for(const code of focus){
    const row=k=>by(groups,k,code),base=row('combined');
    const y=k=>row(k).won;
    const set=Object.fromEntries(Object.keys(contrast).map(k=>{
      const r=row(k),delay=point(base,r)??null;
      return [k,{...counts(r),first:delay,calls:visits(r),priorities:prices(r),
        left:delay?[base,r].map(t=>t.events[delay-1]?.before??null):null}];
    }));
    effects[code]=set;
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
    const q=row(arm),cost=m.levels[4];
    const j=m.levels.slice(0,4).reduce((s,n)=>s+n,0);
    const e=cost==null?undefined:q.events[j],a=e?.proof.attempts?.[0];
    return {arm,first:m.first,opening:e?j+1:null,fifth:cost??null,
      spent:e?usage(q,j+1,j+cost+(q.won<5?1:0)):null,
      command:e?.proof.command??null,project:e?.proof.project?.steps??[],nearest:a?.nearest??null,
      provisions:a?.provisions??null,last:q.events.at(-1).proof.lack??null};
  });
  assert.equal(s.combined.won-s.previous.won,1);
  assert.equal(s.previous.first,213);
  for(const k of ['parent','withheld','unused']){
    assert.equal(row('previous').hash,row(k).hash);
    assert.equal(s[k].won,4);
  }
  assert.deepEqual(row('previous').events[212].proof.command,{d:6,p:[42,51]});
  assert.deepEqual(row('previous').events[228].review.reads.find(t=>t.relation==='mobility').actual.crates,[312]);
  assert.deepEqual(row('previous').events[212].proof.project.basis[0].sites,
    row('combined').events[212].proof.project.basis[0].sites);
  const early=by(groups,'unfiltered','SS07'),late=by(groups,'combined','SS07');
  const debit=(r,i)=>r.events[i-1].proof.cost.spent.edges;
  const failure={first:point(late,early),extraAtStart:debit(early,432)-debit(late,432),
    filtered:debit(late,432),unfiltered:debit(early,432),demand:early.events[431].proof.attempts[0].demand,
    credit:[early.won,late.won],before:early.events[549].before,
    status:read(early.events[549]).stop,after:early.events[550].before};
  assert.equal(failure.first,551);
  assert.deepEqual(failure.credit,[7,8]);
  assert.equal(failure.extraAtStart,15240);
  assert.equal(failure.status,'measurement-budget');
  Object.assign(report.combined,{evidence,effects,interaction,reach,failure});
}
export function general(s){
  earlier(s);
  const {groups,report}=s;
  report.active.opportunity=audit(by(groups,'active','SS18'));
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
