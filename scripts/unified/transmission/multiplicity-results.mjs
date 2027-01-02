// Examiner only. The comparison checks the evidence that a proposed
// opportunity predates the decision and distinguishes search cost,
// successful projection and progress in the actual episode.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {paired,contrast,focus} from './multiplicity.mjs';
import {execute,reference} from './matched.mjs';
import {by,contrastOf} from './impact.mjs';
import {general as earlier} from './successor-results.mjs';
import {reportCost} from '../reconstruct.mjs';

const source='58f3e0163813f9af7a101b31284c94dda3c98b34';
const contrastSource='58f3e0163813f9af7a101b31284c94dda3c98b34';
const outputs=['cases','general','levels'].map(k=>'docs/unified/evidence/U917b-'+k+'.json.gz');
const previous='docs/unified/evidence/U914b-general.json.gz';
const read=e=>e?.review?.reads.find(t=>t.relation==='registration');
const point=(a,b)=>contrastOf(a,b).first?.at;
const credits=r=>r.events.flatMap((e,i)=>e.review?.credit?[i+1]:[]);

const dist=e=>e?.proof.acquisition?.distribution;
const count=(v,key)=>v.reduce((n,q)=>n+Number(q[key]),0);
const add=g=>g?g.inspected+g.links+g.comparisons+g.constraints+g.formed:0;
const applied=p=>!!(p.command&&p.requests.some(t=>t.rel==='registration'&&p.project?.scope.includes(t.id)));
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);

export function visits(r){
  return r.events.flatMap((e,i)=>{
    const {proof:p,review}=e,x=dist(e);
    if(!x)return [];
    const a=p.acquisition,f=x.forecast,c=x.capacity,t=read(e),q=x.effort;
    const issued=applied(p);
    const bill=reportCost(e);
    const consultation=c?.consultation?.query;
    if(issued){
      const match=p.project.basis.find(t=>t.operation==='fill-remaining-roles');
      assert.deepEqual(match.expected,f);
      assert.deepEqual(e.applied.actual,p.project.steps[0]);
      assert.equal(f.remaining,p.project.steps.length);
      assert.deepEqual(f.alternatives.map(a=>a.law),x.live);
    }
    return [{at:i+1,level:r.steps[i]?.level??null,
      size:x.scale,roles:x.roles,live:x.live,status:c?.status??null,
      considered:consultation?.offers.length??0,possible:consultation?.supported.length??0,
      hall:p.cost.calls.some(v=>v.term==='reasoning.constraints.hall'&&v.status==='found'),
      deficit:c?.optimistic?.deficit??null,
      restored:x.restored,expanded:q?.expanded??0,arcs:q?.arcs??0,
      occlusion:!!x.alignment,created:!!f,issued,commit:f?.remaining??null,change:p.command??null,
      authorized:!!f&&issued,revealed:t?.actual??null,receipt:t?.status??null,
      equal:!!t?.actual&&same(t.actual,f?.expected),observed:t?.kept??null,
      predictedCredit:!!f?.completion,credit:!!review?.credit,stop:a.stop??x.stop??null,
      sensing:add(a.sense),formation:add(a.formation),supply:add(c?.work),
      branches:bill.branches,spent:bill.spent}];
  });
}
function priorRoles(r){
  const samples=r.events.flatMap((e,i)=>{
    const obs=e.proof.acquisition?.recognition;
    return obs?.registered?[{at:i+1,matched:obs.matched,
      separate:obs.independent,transmitted:obs.transmitted,candidate:obs.candidate}]:[];
  });
  const first=k=>samples.find(t=>t[k])?.at??null;
  return {visits:samples.length,first:samples[0]?.at??null,separate:first('separate'),
    transmitted:first('transmitted'),candidate:first('candidate')};
}

export function prospective(r){
  const observations=visits(r),records=[];
  let start=0;
  for(const end of credits(r)){
    const n=end-start;
    const events=r.events.slice(start,end),p=events[0].proof,opening=dist(events[0]);
    if(!opening){start=end;continue}
    const rows=observations.filter(x=>x.at>start&&x.at<=end);
    assert.equal(rows.length,n);
    const plan=p.project?.steps;
    const exact=!!plan&&same(plan,events.map(x=>x.applied.actual));
    const reveal=rows.filter(x=>x.revealed).length,credit=count(rows,'credit');
    const rejection=rows.flatMap(x=>x.observed?x.live.filter(l=>!x.observed.includes(l))
      .map(law=>({at:x.at,law,kept:x.observed})):[]);
    const lengths=rows.filter(x=>x.observed).map(x=>x.observed.length);
    records.push({first:start+1,last:end,n,level:rows[0].level,opening:rows[0],
      obligations:opening.destinations,positions:opening.positions,visible:opening.obligations,
      shape:opening.alignment??null,expected:opening.forecast?.alternatives??null,exact,
      sanctioned:count(rows,'issued'),held:count(rows,'restored'),reveal,confirmed:count(rows,'equal'),
      rejection,unique:lengths.includes(1)?start+1+lengths.indexOf(1):null,
      credit,terminalPrediction:rows.at(-1).predictedCredit,terminalReading:!!rows.at(-1).revealed});
    start=end;
  }
  return {code:r.code,won:r.won,hash:r.hash,jobs:priorRoles(r),lengths:r.cost,claims:records,
    forecasts:count(observations,'created'),account:observations.reduce((n,q)=>n+q.spent.edges,0),
    projected:count(records,'n'),matched:count(records,'confirmed'),incomplete:count(records,'n')-
      count(records,'confirmed')-count(records,'credit'),credits:count(records,'credit'),
    saved:count(observations,'restored'),charged:count(observations,'expanded'),
    hall:count(observations,'hall'),max:Math.max(...r.events.map(e=>reportCost(e).branches))};
}

function decision(t,i){
  const e=t.events[i-1];
  if(!e)return null;
  const {proof:p}=e,x=dist(e);
  return {at:i,prior:e.before,action:p.command??null,selected:p.project?.effect??null,
    predicted:x?.forecast??null,available:x?.capacity?.confirmed??null,
    shortage:x?.capacity?.optimistic??null,actual:read(e)?.actual??null,
    measured:read(e)?.compatible??null,identification:p.acquisition?.recognition?.candidate??null,
    positions:x?.positions??null,aims:x?.destinations??null,why:p.acquisition?.stop??p.lack??null,
    spent:reportCost(e).spent};
}
function detail(r,base){
  const at=point(base,r)??null;
  const calls=visits(r);
  const firstBill=r.events.findIndex((t,i)=>!same(reportCost(t).spent,
    base.events[i]&&reportCost(base.events[i]).spent));
  const firstDistribution=r.events.findIndex((t,i)=>!same(dist(t),dist(base.events[i])));
  const cost=r.events.map(e=>reportCost(e));
  return {first:at,won:r.won,complete:+r.finished,n:r.steps.length,calls,
    firstBill:firstBill<0?null:firstBill+1,firstDistribution:firstDistribution<0?null:firstDistribution+1,
    jobs:priorRoles(r),claimed:count(calls,'issued'),verified:count(calls,'equal'),forecasts:count(calls,'created'),
    callsOfHall:count(calls,'hall'),spent:Object.fromEntries(Object.keys(cost[0].spent).map(k=>
      [k,cost.reduce((v,t)=>v+t.spent[k],0)])),peak:Math.max(...cost.map(v=>v.branches))};
}

function exposure(base,t){
  const at=point(base,t);
  if(!at)return;
  const entries=t.events.slice(at-1).map((e,i)=>decision(t,at+i));
  const lapse=entries.findIndex(q=>q.shortage?.possible===false);
  if(lapse<1)return {at,entries};
  const pre=entries[lapse-1],post=entries[lapse];
  const witnessed=!!pre.actual&&same(pre.actual,post.positions);
  const available=pre.shortage?.possible&&pre.predicted?.remaining>0;
  return {at,entries,closure:{lastOpportunity:pre.at,firstProof:post.at,
    measured:witnessed,possibleBefore:!!available,
    shortage:post.shortage,relocated:!same(pre.positions,post.positions),
    protected:false,classification:'prospective opportunity followed by a measured loss'}};
}

export function targeted({groups,report}){
  const effects={},interaction={},adverse=[];
  for(const code of focus){
    const row=k=>by(groups,k,code),base=row('combined');
    effects[code]=Object.fromEntries(Object.keys(contrast).map(k=>[k,detail(row(k),base)]));
    for(const arm of Object.keys(contrast)){
      const trial=row(arm),index=point(base,trial);
      if(!index&&trial.won===base.won)continue;
      assert(index);
      adverse.push({code,arm,at:index,delta:trial.won-base.won,
        baseline:decision(base,index),alternative:decision(trial,index)});
    }
    const y=k=>row(k).won;
    interaction[code]={neither:y('alone'),only:y('only'),previous:y('previous'),
      combined:y('combined'),levels:y('combined')-y('only')-y('previous')+y('alone')};
  }
  const row=k=>by(groups,k,'SKBN');
  const main=row('combined'),evidence=prospective(main);
  const opportunity=exposure(main,row('withheld'));
  assert.equal(evidence.jobs.candidate,8);
  assert.equal(evidence.claims.length,5);
  for(const c of evidence.claims){
    assert(c.exact&&c.sanctioned===c.n&&c.held===c.n-1);
    assert.equal(c.confirmed,c.n-1);
    assert.equal(c.credit,1);
    assert(c.terminalPrediction&&!c.terminalReading);
  }
  assert.equal(opportunity.at,25);
  assert.equal(opportunity.closure.lastOpportunity,27);
  assert(opportunity.closure.measured&&opportunity.closure.possibleBefore);
  assert.equal(opportunity.closure.shortage.deficit,1);
  assert.deepEqual(row('previous').steps,row('withheld').steps);
  for(const k of ['direct','plain','shortage','reverse','nocapacity'])
    assert.deepEqual(row(k).steps,main.steps);
  Object.assign(report.combined,{evidence,effects,interaction,adverse,opportunity});
}
export function general(s){
  earlier(s);
  const {groups,report}=s;
  report.active.multiplicity=prospective(by(groups,'active','SKBN'));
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
