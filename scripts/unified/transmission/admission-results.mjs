// Examiner only. The comparison checks the evidence that a pricing
// opportunity predates the decision and distinguishes search cost,
// successful projection and progress in the actual episode.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {paired,contrast,focus} from './admission.mjs';
import {execute,reference} from './matched.mjs';
import {by,contrastOf} from './impact.mjs';
import {general as earlier} from './successor-results.mjs';
import {prices} from './attainment-results.mjs';

const source='dd8041887fea7b97e880137cc58fa26e4bad1250';
const contrastSource='dd8041887fea7b97e880137cc58fa26e4bad1250';
const outputs=['cases','general','levels'].map(k=>'docs/unified/evidence/U908b-'+k+'.json.gz');
const previous='docs/unified/evidence/U906b-general.json.gz';
const read=e=>e?.review?.reads.find(t=>t.relation==='mobility');
const point=(a,b)=>contrastOf(a,b).first?.at;
const credits=r=>r.events.flatMap((e,i)=>e.review?.credit?[i+1]:[]);

function describe(d){
  if(!d)return null;
  assert(['comparison of simultaneous memberships','priority of outstanding access'].includes(d.request.kind));
  assert(!Object.hasOwn(d.request,'producer'));
  const queries=d.queries?.map(q=>q.offers.map(v=>[v.source,v.state]))??[];
  return {direct:!!d.direct,selected:d.selected??[],withheld:d.suppressed??[],
    queries,reasoning:d.work??null,index:d.indexWork??null};
}

export function visits(r){
  // A retained reading is carried as evidence, not acquired again.
  return r.events.flatMap((e,i)=>{
    const level=r.steps[i]?.level??r.won+1;
    const item=(kind,t,n,fields)=>({kind,at:i+1,level,...describe(t.proof),
      assumed:t.proof.context,evaluated:n,applied:t.applied,
      spent:e.proof.cost.spent,branches:e.proof.cost.branches,before:e.before,
      issued:e.proof.command??null,projection:e.proof.project?.steps.length??null,
      reading:read(e)?.status??null,...fields});
    const rows=[];
    const m=e.proof.acquisition?.distinction?.latent;
    if(m&&(!i||r.events[i-1].review?.credit))
      rows.push(item('membership',m,m.considered.length,{prior:m.prior,possible:m.possible,
        readings:m.considered,left:m.extra??[]}));
    for(const a of e.proof.attempts){
      const t=a.admission??a.deferredActivation?.indirect;
      if(!t)continue;
      rows.push(item('crossing',t,t.evaluations,{variants:t.variants,routes:t.routes,
        deferred:!!a.deferredActivation?.indirect,justified:t.justified,
        expanded:a.expanded,transitions:a.transitions,cut:a.cut??null}));
    }
    return rows;
  });
}
const pay=e=>(e.review?.cost??e.proof.cost).spent;
const usage=(r,first,last)=>Object.fromEntries(Object.keys(r.events[first-1].before).map(k=>[k,
  r.events.slice(first-1,last).reduce((n,e)=>n+pay(e)[k],0)]));
function audit(r){
  const calls=visits(r);
  const [members,first,second]=calls;
  assert.deepEqual(calls.map(t=>t.at),[244,244,284]);
  assert.deepEqual(members.selected,['whole','consequence','connection','compare']);
  assert.equal(members.prior,1);
  assert.equal(members.possible,3);
  assert.deepEqual(members.left,[68]);
  assert.deepEqual(members.readings.map(u=>[u.links,u.shared]),[[4,2],[4,3]]);
  assert.deepEqual(first.selected,['partition','invert','reconfigure','align','prior','stage']);
  assert.deepEqual(second.selected,['partition','invert','stationary','align','maintain','stage']);
  assert.deepEqual([first.projection,second.projection],[40,13]);
  assert.deepEqual([first.evaluated,second.evaluated],[183,356]);
  assert(first.deferred&&!second.deferred);
  const resolve=p=>first.routes.find(t=>t.goal===p);
  assert.equal(resolve(28).j,resolve(237).j);
  assert.notEqual(resolve(28).at,resolve(237).at);
  assert.deepEqual(resolve(302).before,[237,28]);
  assert.deepEqual(second.routes[0].preserve,[237,28]);

  const before=n=>r.events[n-1].proof,after=n=>read(r.events[n-1]);
  for(const [at,end]of [[244,283],[284,296]]){
    const plan=before(at).project;
    assert.deepEqual(r.events.slice(at-1,end).map(e=>e.review.actual),plan.steps);
    assert.deepEqual(plan.ending.agents.slice().sort((a,b)=>a-b),[28,237,302]);
  }
  assert.deepEqual(before(283).forecasts[0].ways.map(t=>t.state.agents),[[237,28,302]]);
  assert.deepEqual(after(283).actual,after(282).actual);
  assert.equal(after(283).revision,'revised-condition');
  assert.equal(before(284).command.d,4);
  assert.equal(after(244).actual.agents[1],68);
  assert.equal(after(251).actual.agents[1],28);
  assert.equal(after(267).actual.mirrors[0],231);
  assert.equal(after(273).actual.agents[0],237);
  assert.deepEqual(after(288).actual.agents,[211,28,237]);
  assert.deepEqual(after(290).actual.mirrors,[251,307]);
  const timeline=[];
  for(let n=244;n<=296;n++){
    const e=r.events[n-1],v=read(e),plan=e.proof.project;
    assert.equal(v.status,n===296?'unmeasured':n===283?'contradicted':'confirmed');
    assert.deepEqual(e.review.actual,e.proof.command);
    if(n>=273&&v.actual)for(const p of [28,237])assert(v.actual.agents.includes(p));
    timeline.push({n,command:e.review.actual,status:v.status,actual:v.actual??null,
      revised:v.revision??null,horizon:plan.legs.length,credit:e.review.credit});
  }
  assert.deepEqual(credits(r),[57,113,168,212,243,296]);
  assert(timeline.at(-1).credit);
  return {calls,timeline,usage:usage(r,244,296),
    needed:[244,284].map(n=>({at:n,project:before(n).project.steps,basis:before(n).project.basis,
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
    specialization[code]={neither:y('previous'),membership:y('ordinary'),link:y('uncounted'),
      both:y('combined'),levels:y('combined')-y('ordinary')-y('uncounted')+y('previous')};
    if(y('broad')<y('combined')){
      const failure=row('broad'),index=point(base,failure);
      const take=r=>({won:r.won,steps:r.steps.length,
        at:index,command:r.events[index-1]?.proof.command??null,hash:r.hash,
        spent:r.events[index-1]?pay(r.events[index-1]):null,
        cut:r.events[index-1]?.proof.attempts[0]?.cut??null});
      assert(index);
      adverse.push({code,baseline:take(base),broad:take(failure),parent:take(row('broadparent')),
        priced:take(row('price')),last:set.broad.calls.at(-1)});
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
    const n=m.levels[5],start=m.levels.slice(0,5).reduce((a,b)=>a+b,0);
    const e=n!=null?q.events[start]:null;
    return {arm,first:m.first,sixth:n??null,start:e?start+1:null,
      spent:e?usage(q,start+1,start+n+(q.won<6?1:0)):null,
      command:e?.proof.command??null,project:e?.proof.project?.steps??[],
      last:q.events.at(-1).proof.lack??null};
  });
  assert.equal(s.combined.won-s.previous.won,1);
  assert.equal(s.previous.first,244);
  for(const k of ['unpaid','uncounted','ordinary','unordered','unchanged','constant'])
    assert.equal(s[k].won,5);
  assert.deepEqual(row('previous').events[243].proof.command,{d:4});
  assert.deepEqual(row('combined').events[243].proof.command,{d:5});
  assert.deepEqual(row('constant').steps.slice(0,283),row('combined').steps.slice(0,283));
  assert.deepEqual(row('constant').events[283].proof.command,{d:5});
  assert.deepEqual(row('combined').events[283].proof.command,{d:4});
  assert.equal(s.constant.first,284);
  assert.equal(specialization.SS18.levels,1);
  assert.deepEqual(adverse.map(t=>t.code).sort(),['SS05','SS07','SS09']);
  Object.assign(report.combined,{evidence,effects,interaction,specialization,reach,adverse});
}
export function general(s){
  earlier(s);
  const {groups,report}=s;
  report.active.admission=audit(by(groups,'active','SS18'));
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
