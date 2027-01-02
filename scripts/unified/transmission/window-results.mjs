// Examiner only. The comparison checks the evidence that a pricing
// opportunity predates the decision and distinguishes search cost,
// successful projection and progress in the actual episode.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {paired,contrast,focus} from './windows.mjs';
import {execute,reference} from './matched.mjs';
import {by,contrastOf} from './impact.mjs';
import {general as earlier} from './successor-results.mjs';
import {prices} from './attainment-results.mjs';

const source='df8374982a36ccf1bb0faf7ee8affb887a9921f9';
const outputs=['cases','general','levels'].map(k=>'docs/unified/evidence/U901b-'+k+'.json.gz');
const previous='docs/unified/evidence/U900b-general.json.gz';
const read=e=>e?.review?.reads.find(t=>t.relation==='mobility');
const point=(a,b)=>contrastOf(a,b).first?.at;
const positions=e=>read(e)?.actual?.agents;
const credits=r=>r.events.flatMap((e,i)=>e.review?.credit?[i+1]:[]);

// The instantaneous reading and the prediction embedded in a project
// may disagree. Both precede the chosen intervention.
export function visits(r){
  return r.events.flatMap((e,i)=>e.proof.attempts.flatMap(a=>{
    const t=a.windows;
    if(!t)return [];
    const offers=t.opportunities.map(q=>{
      const d=q.discovery;
      if(!d){assert(a.cut||e.proof.cost.cuts);return {target:q.target,incomplete:true}}
      assert.equal(d.request.kind,'remaining access');
      assert(!Object.hasOwn(d.request,'producer'));
      const incompatible=d.queries?.flatMap(v=>v.offers.filter(z=>z.state!=='supported')
        .map(z=>[z.source,z.state]))??[];
      return {target:q.target,direct:!!d.direct,selected:d.selected,
        withheld:d.suppressed??[],queries:d.queries?.length??0,incompatible,
        available:q.available??null,active:q.active??[]};
    });
    return [{at:i+1,level:r.steps[i]?.level??r.won+1,offers,requirements:t.requirements,
      evaluations:t.count,expanded:a.expanded,transitions:a.transitions,
      spent:e.proof.cost.spent,branches:e.proof.cost.branches,cut:a.cut??null,
      issue:e.proof.command??null,reading:read(e)?.status??null}];
  }));
}
const actors=after=>after.split('\uffff')[0].slice(1).split('').map(v=>v.charCodeAt(0));
function claims(e){
  const p=e.proof.project;
  const observed=read(e);
  const prediction=p?.legs[0]?.after;
  const now=e.applied?.forecasts.find(q=>q.change==='pooled-contact');
  return {projected:prediction?actors(prediction):null,
    immediate:now?.ways.map(q=>q.state.agents)??[],source:now?.from.agents??null,
    actual:observed?.actual?.agents??null,
    agreed:observed?.outcome&&prediction?observed.outcome===prediction:null,
    status:observed?.status??null,planned:p?.steps.length??null,
    revalidated:p?.revalidated??false,continuity:e.proof.acquisition?.continuity??[],
    issued:e.proof.command??null};
}
function audit(r){
  assert.equal(r.hash,r.proof.hash);
  assert.deepEqual(credits(r),[57,113]);
  const calls=visits(r);
  assert.deepEqual(calls.map(t=>t.at),[65]);
  const [first]=calls;
  const prediction=r.events[first.at-1].proof.project;
  assert.deepEqual(first.offers.map(t=>t.target),[207,208]);
  for(const offer of first.offers){
    assert.equal(offer.queries,5);
    assert.deepEqual(offer.selected,['deficit','conjugate','approach','indirect','temporary']);
    assert.deepEqual(offer.incompatible,[['walk','inhibited'],['transient','incompatible']]);
    assert.equal(offer.available,7);
    assert.equal(offer.active.length,2);
  }
  const order=first.requirements.find(t=>t.predecessors.length);
  assert.equal(order.threshold,157);
  assert.deepEqual(order.predecessors,[156]);
  assert.equal(order.requires,false);
  assert(first.requirements.find(t=>t.threshold===order.predecessors[0]).requires);
  assert.equal(prediction.legs.length,49);
  const path=prediction.legs.map((p,j)=>{
    const at=first.at+j,e=r.events[at-1],step=claims(e),response=read(e);
    assert.deepEqual(prediction.steps[j],step.issued);
    assert.deepEqual(e.proof.project.steps,prediction.steps.slice(j));
    assert.equal(e.proof.project.legs[0].after,p.after);
    if(j)assert(step.revalidated);
    if(!e.review.credit){
      assert.equal(response.outcome,p.after);
      assert.deepEqual(step.actual,step.projected);
    }else{
      assert.equal(at,113);
      assert.equal(response.status,'unmeasured');
      assert.equal(step.actual,null);
    }
    return {at,...step,rest:response.actual?.crates??null,reached:!!e.review.credit};
  });
  const moves=path.filter(q=>q.issued.d===5);
  assert.deepEqual(moves.map(q=>[q.at,...q.rest]),[[65,208],[68,151],[82,207],[89,150],[90,207]]);
  const exceptions=path.filter(t=>t.status==='contradicted');
  assert.equal(exceptions.length,1);
  const clash=exceptions[0];
  assert.equal(clash.at,90);
  assert.equal(clash.source[1],157);
  assert.equal(clash.immediate[0][1],157);
  assert.equal(clash.actual[1],158);
  assert(clash.continuity.some(v=>v.i===157&&v.use&&v.former&&!v.inferred));
  assert(path.find(q=>q.at===91).continuity.some(v=>v.i===157&&v.agrees));
  assert.equal(r.events.at(-1).proof.lack,'capacity');
  return {calls,path,credits:credits(r)};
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
  const challenge=['combined','immediate'].map(k=>{
    const v=row(k),e=v.events[89];
    return {arm:k,step:claims(e),next:claims(v.events[90]),balance:v.events[90].before,
      spent:e.proof.cost.spent};
  });
  const [a,b]=challenge;
  assert.equal(s.previous.first,65);
  assert.equal(s.immediate.first,91);
  assert.equal(b.step.projected[1],157);
  assert.equal(b.step.agreed,false);
  assert.equal(b.balance.walks,0);
  assert.equal(b.next.issued,null);
  assert(a.next.issued);
  assert.equal(a.step.agreed,true);
  for(const attr of ['immediate','issued','actual'])assert.deepEqual(a.step[attr],b.step[attr]);
  assert.deepEqual(row('combined').steps.slice(0,90),row('immediate').steps);
  assert.deepEqual(row('combined').steps,row('quartet').steps);
  for(const k of ['parent','withheld','unused','noantecedent','notemporal','concurrent']){
    assert.equal(row(k).hash,row('previous').hash);
  }
  assert.deepEqual(s.withheld.calls[0].offers[0].withheld,s.combined.calls[0].offers[0].selected);
  assert.equal(row('immediate').hash,row('novisibility').hash);
  assert.equal(row('nocredit').won,0);
  assert.equal(s.combined.won-s.previous.won,1);
  assert.equal(interaction.SS18.levels,1);
  for(const [k,loss]of [['SS05',2],['SS07',1]]){
    const r=effects[k];
    assert.equal(r.combined.won-r.indiscriminate.won,loss);
    assert.equal(r.indiscriminate.first,r.indiscriminate.n+1);
    assert.equal(r.combined.first,null);
    assert(r.indiscriminate.left[0].edges>r.indiscriminate.left[1].edges);
  }
  const contact=effects.SS08;
  assert.equal(contact.combined.won,contact.persistent.won);
  assert.equal(contact.previous.n+2,contact.combined.n);
  assert.deepEqual(by(groups,'previous','SS08').steps,by(groups,'persistent','SS08').steps);
  assert.equal(contact.combined.priorities.length,0);
  assert.equal(contact.persistent.priorities.length,2);
  assert(contact.persistent.priorities.every(t=>t.witnesses.every(q=>q.follows)));
  Object.assign(report.combined,{evidence,effects,interaction,challenge});
}

export function general(s){
  earlier(s);
  const {groups,report}=s;
  report.active.windows=audit(by(groups,'active','SS18'));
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
  execute({source,outputs,previous,paired,contrast,focus,targeted,general});
