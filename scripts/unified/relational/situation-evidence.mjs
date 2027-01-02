// Retrospective examiner. First make a record of what the current event
// had committed to before a reply. Read the return only in a second pass.
// Earlier reasoning can itself have caused these records to exist.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from '../harness.mjs';
const root='docs/unified/evidence/';

const statuses=a=>Object.fromEntries(['established','unknown','contradicted'].map(h=>[
  h,Object.entries(a??{}).flatMap(([name,v])=>v===h?[name]:[]).sort()]));
const tagOf=v=>digest(v??null).slice(0,16);

export function declared(proof,opening){
  const a=proof.acquisition??{},b=a.planned?.expected,d=a.distinction;
  const plans=[];
  if(Array.isArray(b?.alternatives)&&Array.isArray(b.values)){
    const options=b.alternatives.map(x=>({
      law:x.rule,signature:tagOf(x.expected),scope:x.affected.length}));
    const classes=new Set(options.map(t=>t.signature)).size;
    plans.push({kind:'scope',opening,settings:b.setting,projected:tagOf(b.values),
      changesSetting:!options.length,options,classes,
      ...(a.contrast?.best&&{opportunity:{
        participants:[a.contrast.best.first,a.contrast.best.second],
        cases:a.contrast.considered,distinct:a.contrast.best.distinct,
        counts:a.contrast.best.possibility,setting:a.contrast.best.setting,
        pressure:a.unresolved,applied:a.contrast.influence}})});
  }
  if(opening)for(const t of d?.recoveries??[]){
    const reason=t.reason;
    plans.push({kind:'attribute',sequence:t.proof.selected,actor:t.actor,attempted:t.applied,
      evidence:t.support,measured:t.area,source:t.source,
      demand:t.demand.map(u=>({count:u.sites.length,required:u.required,
        residual:u.shortfall,flexible:u.free})),availability:reason?{
        known:reason.available?.length??null,missing:reason.unmet?.length??null,
        basis:reason.kind,ordinary:reason.ordinary??null,risk:reason.unsafe?.length??null}:null,
      request:t.proof.request.kind,premises:statuses(t.proof.context)});
  }
  for(const t of proof.attempts??[]){
    const v=t.cooperation;
    if(!v?.proof?.work||v.proof.work.tag!=='reserve-and-release')continue;
    plans.push({kind:'preservation',request:v.proof.request.kind,units:v.stock.length,
      roles:v.posts.length,far:v.far.length,premises:statuses(v.proof.context),
      atStart:v.start.remainingBranches,affordances:v.preference?.map(rows=>
        rows.map(w=>({ready:w.ready,load:w.duties,selected:w.selected})))??[],
      availableAfter:v.end?.remainingBranches??null,trial:v.proposed??null});
  }
  return plans;
}

export function readBack(plan,review){
  const response=review?.reads?.find(t=>t.relation===(plan.kind==='scope'?'registration':'mobility'));
  const result={status:response?.status??'missing'};
  if(plan.kind!=='scope'||!response?.actual?.values)return result;
  const measured=tagOf(response.actual.values);
  const retained=plan.options.filter(t=>t.signature===measured).map(t=>t.law);
  if(plan.options.length&&response.actual.live){
    assert.deepEqual(retained.slice().sort(),response.actual.live.slice().sort());
  }
  return {...result,retained,visible:response.actual.changed.length,
    blocked:response.revision?.retained===0,original:measured===plan.projected};
}

// Only use the accounts of projects actually visible in the ordinary
// comparison. Multiple models need not have reached that comparison.
export function inventory(e){
  const {proof:p}=e;
  const chosen=p.project;
  const branches=chosen?.evidence?.tree?.after??[];
  const trials=chosen?.experiment??[];
  const alternatives=branches.length?branches.map(t=>({
    outcome:tagOf(t.reading),next:t.then?.command?tagOf(t.then.command):null
  })):trials.map(t=>({outcome:tagOf(t.observation),tests:t.tests?.length??null,
    next:null}));
  const first=p.candidates?.map(t=>t.first).filter(Boolean)??[];
  return {emitted:!!p.command,remaining:p.remaining??null,
    hasComparison:!!p.decision,offerCount:p.plans??null,eligible:p.eligible??null,
    differentFirst:new Set(first.map(tagOf)).size,
    exclusion:p.refusals?.map(t=>t.cause??'unspecified')??[],
    rejected:p.decision?.rejected?.length??null,
    lack:p.lack??null,
    split:branches.length?'reading':trials.length?'outcome':null,alternatives,
    revalidated:!!chosen?.revalidated,
    distinctNext:new Set(alternatives.map(t=>t.next).filter(Boolean)).size,
    directContinuation:chosen?.steps?.length??null,
    // An unobserved reply and an executable recovery with a remaining
    // budget are separate claims. This version records neither guarantee.
    certified:null};
}
function fingerprint(t){
  return {
    choices:digest(t.events.map(e=>[e.proof.command??null,e.applied?.actual??null])),
    predictions:digest(t.events.map(e=>[e.proof.forecasts??null,e.applied?.forecasts??null])),
    prices:digest(t.events.map(e=>[e.before,e.proof.cost,e.applied?.cost??null,e.review?.cost??null]))
  };
}
function survey(t,focus=false){
  const prefix=t.events.map((e,j)=>({
    standing:inventory(e),evidence:declared(e.proof,j===0||!!t.events[j-1]?.review?.credit)
  }));
  const before=digest(prefix);
  const log=[],inquiries=[],exceptions=[];
  const counts={decisions:0,stopped:0,without:0,single:0,multiple:0,different:0,passed:0,
    unknown:0,refusals:0,refuted:0,withConditional:0,multipleReadings:0,continued:0,exhausted:0};
  const exclusions={};
  for(const [i,event]of t.events.entries()){
    const {standing:v,evidence}=prefix[i];
    const status=event.review?.reads?.map(y=>y.status)??[];
    const denied=status.includes('contradicted');
    counts[v.emitted?'decisions':'stopped']++;
    counts[v.offerCount==null?'unknown':!v.offerCount?'without':v.offerCount===1?'single':'multiple']++;
    counts.different+=Number(v.differentFirst>1);
    counts.passed+=Number(v.eligible>0);
    counts.refusals+=v.exclusion.length;
    counts.refuted+=Number(denied);
    counts.exhausted+=Number(v.lack==='capacity');
    for(const cause of v.exclusion)exclusions[cause]=(exclusions[cause]??0)+1;
    if(!v.emitted)exceptions.push({at:i+1,stop:v.lack,refusals:v.exclusion,
      opportunities:v.eligible,left:event.proof.cost.left});
    if(v.split){
      counts.withConditional++;
      counts.multipleReadings+=Number(v.alternatives.length>1);
      counts.continued+=Number(event.review?.continued===true);
      inquiries.push({at:i+1,before:v,after:{status,continued:!!event.review?.continued,
        next:tagOf(t.events[i+1]?.proof?.command??null)}});
    }
    for(const plan of evidence)log.push({at:i+1,plan,response:readBack(plan,event.review)});
    if(denied){
      const next=t.events[i+1]?.proof;
      exceptions.push({at:i+1,options:v.alternatives.length,certified:v.certified,retained:!!event.review?.continued,
        credit:!!event.review?.credit,stopped:!next?.command,
        costIfReopened:next?.cost?.spent?.search??null,expected:v.directContinuation,
        newLength:next?.project?.steps?.length??null});
    }
  }
  assert.equal(digest(prefix),before);
  const views=t.events.map(e=>e.review?.reads??[]).flat();
  const reception={};
  for(const v of views){
    const key=v.relation+'/'+v.status;
    reception[key]=(reception[key]??0)+1;
  }
  const out={reception,code:t.code,won:t.won,commands:t.steps.length,count:t.events.length,counts,exclusions,
    evidence:log,conditional:inquiries,exceptions,before};
  if(focus)out.commitment=fingerprint(t);
  return out;
}

export function compareArms(a,b){
  assert.equal(a.opening,b.opening);
  assert.equal(a.code,b.code);
  const first=f=>{
    for(let i=0;i<Math.max(a.events.length,b.events.length);i++){
      const x=a.events[i],y=b.events[i];
      if(!x||!y||digest(f(x)??null)!==digest(f(y)??null))return i+1;
    }
    return null;
  };
  const at=first(e=>e.proof.command);
  const common=(at??a.steps.length+1)-1;
  assert.deepEqual(a.steps.slice(0,common),b.steps.slice(0,common));
  const inspect=t=>{
    const e=at?t.events[at-1]:null;
    const entries=e?declared(e.proof,true):[];
    return {levels:t.won,gestures:t.steps.length,
      price:e?.before,atChoice:e?.proof.cost?.spent,remaining:e?.proof.cost?.left,
      gesture:e?.proof.command??null,unavailable:e?.proof.lack??null,
      reasons:e?.proof.refusals,entries};
  };
  const previous=inspect(a),current=inspect(b);
  return {common,at,atForecast:first(e=>e.proof.forecasts),
    atBudget:first(e=>e.before),atCalculation:first(e=>e.proof.cost?.spent),
    comparable:!!previous.price&&digest(previous.price)===digest(current.price??null),
    previous,current};
}

const totals=all=>Object.fromEntries(Object.keys(all[0].counts).map(k=>[
  k,all.reduce((n,v)=>n+v.counts[k],0)]));
const get=(packet,code,arm)=>packet.items.find(v=>v.arm===arm&&v.result.code===code).result;
function active(){
  const packet=read(root+'U914b-general.json.gz'),records=[];
  for(const {result:r,arm}of packet.items){
    if(arm!=='active')continue;
    const before=fingerprint(r);
    const row=survey(r,true);
    assert.deepEqual(row.commitment,before);
    assert.deepEqual(row.commitment,fingerprint(get(packet,r.code,'restart')));
    records.push(row);
  }
  assert.equal(new Set(records.map(t=>t.code)).size,40);
  const measure=records.find(t=>t.code==='HOLE').evidence;
  const display=measure.filter(p=>p.plan.options.length);
  const scope={
    changedSetting:measure.length-display.length,
    laws:display.reduce((a,{plan:{options,classes}})=>{
      const k=options.length+'-to-'+classes;
      a[k]=(a[k]??0)+1;return a;
    },{}),forks:measure.filter(p=>p.plan.classes>1).map(v=>v.at)};
  return {records,total:totals(records),scope};
}
function reconsidered(r,at){
  const e=r.events[at-1],following=r.events[at];
  const offer=inventory(e);
  const received=e.review.reads.find(v=>v.status==='contradicted');
  assert.ok(received);
  return {at,offer,forecast:e.proof.forecasts[0],gesture:e.proof.command,
    measured:received.actual,revision:received.revision,resumed:e.review.continued,
    after:following.proof.command,spent:following.proof.cost.spent,
    newLength:following.proof.project?.steps.length??null,
    levels:r.won,gestures:r.steps.length};
}

function match(id){
  const v=read(root+'U'+id+'b-cases.json.gz');
  const select=(code,arm='combined')=>get(v,code,arm);
  const pair=(code,x,y='combined')=>compareArms(select(code,x),select(code,y));
  switch(id){
    case 864:return {
      tree:survey(select('HOLE'),true).evidence.slice(52,56),
      receipt:reconsidered(select('HOLE'),56),
      used:pair('HOLE','unfiltered'),chosen:pair('HOLE','nochoice'),
      requested:pair('HOLE','shadow')};
    case 908:return reconsidered(select('SS18'),283);
    case 912:return {
      scarce:pair('SS09','combined','earlysimple'),
      apparent:pair('SS18','combined','earlysimple')};
    case 913:return {
      contact:pair('SS09','contact'),premature:pair('SS18','interest'),
      cautious:pair('SS18','geometry'),original:pair('SS18','previous')};
    case 914:return {
      preserve:pair('SS18','previous'),calculation:pair('SS18','walk'),
      sequence:select('SS18').events.slice(330).map((e,i)=>({
        at:331+i,left:e.review.cost.left.edges,
        atChoice:e.proof.cost.spent.edges,after:e.review.cost.spent.edges
      }))};
  }
}
export function audit(){
  const current=active(), paired={};
  for(const v of [864,908,912,913,914])paired[v]=match(v);
  const registration=current.records.find(t=>t.code==='HOLE');
  assert.deepEqual(registration.evidence.slice(52,56),paired[864].tree);
  assert.deepEqual(paired[864].tree[0].plan.opportunity.counts,
    paired[864].tree[3].plan.options.map(t=>t.scope));
  return JSON.parse(JSON.stringify({version:1,observation:'archive',current,paired}));
}

// Same stream of public commands does not establish that an intention
// survived its revision. Compare the promise, announced update and result.
export function persistence(events,i){
  const e=events[i],n=events[i+1]?.proof,prior=e.proof.project?.steps;
  const reply=e.review?.reads?.find(t=>t.status==='contradicted');
  if(!reply)return null;
  const sameLevel=!e.review.credit;
  const tail=prior?.slice(1)??[];
  const promised=tail.length&&sameLevel?tail:null;
  const match=(a,b)=>a!=null&&b!=null&&digest(a)===digest(b);
  let prefix=0,credited=false;
  if(promised)for(let j=0;j<promised.length;j++){
    const other=events[i+1+j];
    if(!match(promised[j],other?.proof.command))break;
    prefix++;
    if(other.review?.credit){credited=true;break;}
  }
  return {at:i+1,regarding:reply.relation,
    continued:e.review.continued??null,credit:e.review.credit??null,
    promised:promised?.length??null,matched:promised?prefix:null,
    preserved:promised?match(promised,n?.project?.steps):null,
    usedWhole:promised?prefix===promised.length:null,credited:promised?credited:null,
    payment:e.review.cost.spent,replanned:sameLevel?n?.cost.spent??null:null,
    ...(e.review.continued?{before:e.proof.forecasts,actual:reply.actual,
      from:e.proof.command,then:promised?.[0]??null}:{}),
    recomputedCertificate:null};
}
export function traceRepairs(){
  const packet=read(root+'U914b-general.json.gz');
  const runs=packet.items.filter(v=>v.arm==='active').map(({result:r})=>{
    const expenses={};
    let branches=0;
    for(const e of r.events){
      const paid=e.review?.cost??e.applied?.cost??e.proof.cost;
      branches=Math.max(branches,paid.branches);
      for(const [k,n] of Object.entries(paid.spent))expenses[k]=(expenses[k]??0)+n;
    }
    return {origin:r.code,expenses,branches,
      broken:r.events.map((_,j)=>persistence(r.events,j)).filter(Boolean)};
  });
  const cases=runs.flatMap(t=>t.broken);
  const summary={cases:cases.length,peak:Math.max(...runs.map(t=>t.branches)),
    expenses:Object.fromEntries(Object.keys(runs[0].expenses).map(k=>[
      k,runs.reduce((s,v)=>s+v.expenses[k],0)])),
    committed:cases.filter(t=>t.promised).length,
    continued:cases.filter(t=>t.continued).length,
    prefix:cases.filter(t=>t.matched).length,
    same:cases.filter(t=>t.preserved).length,
    full:cases.filter(t=>t.usedWhole).length,
    credited:cases.filter(t=>t.credited).length};
  return JSON.parse(JSON.stringify({runs,summary}));
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const extra=root+'U915b-continuations.json.gz',traces=traceRepairs();
  if(process.argv.includes('--continuations')){
    assert.ok(!existsSync(extra),'already archived');save(extra,traces);
  }
  assert.deepEqual(read(extra),traces);console.log(traces.summary);
  const file=root+'U915b-circumstances.json.gz',value=audit();
  if(process.argv.includes('--write')){
    assert.ok(!existsSync(file),'already archived');save(file,value);
  }
  assert.deepEqual(read(file),value);
  const {current,paired}=value;
  console.log('digest',digest(value),current.total,current.scope);
  for(const id of [864,912,913,914])for(const [key,t]of Object.entries(paired[id]))
    if(t.previous)console.log(id,key,t.at,t.atForecast,t.atBudget,t.atCalculation,
      t.comparable,t.previous.levels,t.current.levels);
}
