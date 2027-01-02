// Examiner only. The comparison checks the evidence that a proposed
// opportunity predates the decision and distinguishes search cost,
// successful projection and progress in the actual episode.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {paired,contrast,focus} from './release.mjs';
import {execute,reference} from './matched.mjs';
import {by,contrastOf} from './impact.mjs';
import {general as earlier} from './successor-results.mjs';
import {prices} from './attainment-results.mjs';

const source='71987147b4a709b7dcf863ac9d20df5023914074';
const contrastSource='71987147b4a709b7dcf863ac9d20df5023914074';
const outputs=['cases','general','levels'].map(k=>'docs/unified/evidence/U914b-'+k+'.json.gz');
const previous='docs/unified/evidence/U913b-general.json.gz';
const read=e=>e?.review?.reads.find(t=>t.relation==='mobility');
const point=(a,b)=>contrastOf(a,b).first?.at;
const credits=r=>r.events.flatMap((e,i)=>e.review?.credit?[i+1]:[]);

function consultations(proofs){
  const total={opened:0,screened:0,deferred:0,queries:0};
  for(const proof of proofs.filter(Boolean)){
    for(const v of proof.queries??[]){
      total.queries++;
      total.opened+=v.offers.length;
      total.screened+=v.disqualified?.length??0;
      total.deferred+=v.unopened??0;
    }
  }
  return total;
}
export function visits(r){
  return r.events.flatMap((e,i)=>e.proof.attempts.flatMap((a,j)=>{
    const t=a.cooperation;
    if(!t)return [];
    const early=e.proof.acquisition?.distinction;
    assert.equal(t.proof.request.kind,'maintain the outstanding conditions during arrival');
    assert(!Object.hasOwn(t.proof.request,'producer'));
    const work=consultations([early?.latent?.proof,...(early?.recoveries??[]).map(t=>t.proof),t.proof]);
    return [{at:i+1,attempt:j+1,posts:t.posts,stock:t.stock,far:t.far,assignment:t.assignment??null,
      preference:t.preference??[],reconsidered:t.deferred??0,stages:t.stages,used:t.proposed??0,
      applied:t.applied,selected:t.proof.selected,work,queries:t.proof.queries?.length??0,
      issued:e.proof.command??null,reading:read(e)?.status??null,
      simple:!!t.proof.direct,binding:t.binding??null,cut:a.cut??null,
      start:t.start,end:t.end??null,spent:e.proof.cost.spent,
      remaining:e.proof.cost.left,authorized:e.proof.project?.steps?.length??0}];
  }));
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
  const [t]=calls,at=t.at,initial=r.events[at-1];
  assert.equal(at,331);
  assert(t.applied);assert.equal(t.used,80);
  assert.deepEqual(t.selected,['reserve','reconnect','delegate']);
  const rest=r.events.slice(at-1),steps=initial.proof.project.steps;
  assert.equal(rest.length,80);assert.equal(steps.length,80);
  for(const [i,event] of rest.entries()){
    assert.deepEqual(event.proof.command,steps[i]);
    assert.deepEqual(event.proof.project.steps,steps.slice(i));
    if(i)assert(event.proof.attempts[0].resumed);
    assert.equal(read(event)?.status,i===rest.length-1?'unmeasured':'confirmed');
  }
  assert.equal(r.won,8);
  assert(r.finished&&r.proof.state==='WIN');
  assert.deepEqual(credits(r),[57,113,168,212,253,306,330,410]);
  const spent=Object.fromEntries(Object.keys(t.spent).map(k=>[k,
    rest.reduce((n,e)=>n+(e.review?.cost??e.proof.cost).spent[k],0)]));
  return {calls,proposal:opening(r,at),credits:credits(r),spent,replay:r.proof,
    completion:read(rest.at(-1))?.status??null};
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


function economies(effects){
  const vertices=['eager','prescreen','predelay','preassign','all','screen','delay','combined'];
  const cube=vertices.map(name=>{
    const t=effects[name],c=t.calls[0];
    return {name,won:t.won,at:t.first,steps:t.n,opening:c?.at??null,
      available:c?.start.remainingBranches??null,formed:c?.used??0,
      searches:c?.stages.map(s=>s.expanded)??[],cut:c?.cut??null,
      opened:c?.work.opened??0,screened:c?.work.screened??0,pending:c?.work.deferred??0};
  });
  const interactions=[];
  const y=i=>cube[i].won;
  for(const [a,b]of [[1,2],[1,4],[2,4]])for(const base of [0,7-a-b]){
    const values=[base,base+a,base+b,base+a+b].map(y);
    interactions.push({a,b,base,values,interaction:values[3]-values[2]-values[1]+values[0]});
  }
  return {cube,interactions,third:y(7)-y(3)-y(5)-y(6)+y(1)+y(2)+y(4)-y(0)};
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
    interaction[code]={neither:y('alone'),only:y('only'),previous:y('previous'),
      combined:y('combined'),levels:y('combined')-y('only')-y('previous')+y('alone'),
      economies:economies(set)};
  }
  const row=k=>by(groups,k,'SS18');
  const evidence=audit(row('combined')),s=effects.SS18;
  assert.equal(s.previous.first,331);
  const terminal=Object.fromEntries(Object.keys(contrast).filter(k=>row(k).events.length>=331)
    .map(k=>[k,opening(row(k),331)]));
  const t=row('walk'),p=t.events[330];
  const last=t.events.at(-1);
  const late={first:opening(t,331),last:opening(t,t.events.length),
    spent:t.events.slice(330).reduce((n,e)=>n+(e.review?.cost??e.proof.cost).spent.edges,0),
    same:JSON.stringify(p.proof.project?.steps)===JSON.stringify(row('combined').events[330].proof.project.steps),
    remaining:last.proof.cost.left};
  assert.equal(s.walk.won,7);assert.equal(late.first.proposed,80);
  assert.equal(s.walk.n,390);assert.equal(late.last.cut,'surface-budget');assert.equal(late.remaining.edges,659);
  for(const k of ['order','freedom','release','first','eager','prescreen','predelay',
    'preassign','all','screen','delay'])assert.equal(s[k].won,7);
  for(const k of ['direct','unit','arrival'])assert.deepEqual(row(k).steps,row('combined').steps);
  Object.assign(report.combined,{evidence,effects,interaction,adverse,terminal,late});
}
export function general(s){
  earlier(s);
  const {groups,report}=s;
  report.active.release=audit(by(groups,'active','SS18'));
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
