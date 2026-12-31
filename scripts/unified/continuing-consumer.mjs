// Isolated child. No environment, draw, score, previous evaluation,
// trajectory of a reference or filesystem memory is imported here.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {detached} from './detached-model.mjs';

const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const cpu=(start)=>{
  const d=process.cpuUsage(start);
  return (d.user+d.system)/1000;
};
const check=(o,ks)=>assert.deepEqual(Object.keys(o).sort(),ks.slice().sort());
const now=()=>performance.now();
const zero=now(),started=process.cpuUsage();
const {createCommon,receipt}=await detached('acquisition');
const forbidden=['inventory-reader','protect-schedule','inherited','common-coverage','possibility-family'];
assert(!Object.keys(receipt).some(path=>forbidden.some(k=>path.endsWith('/'+k+'.mjs'))));
let current,packet,settings,active,proof,initial,cost,ticks=0,uses,seen,totals;
function report(){
  const begin=now();
  const publicUse=current.experience();
  const save=now()-begin;
  const end={measurements:publicUse.measurements.length,stamp:digest(publicUse),
    ...(active?{experience:publicUse}:{}),cost:{load:initial,agent:cost,seal:save,totalCPU:cpu(uses),
      peak:process.resourceUsage().maxRSS},totals};
  current=undefined;proof=undefined;
  return end;
}
function configured(o){
  check(o,['packet','settings','active','checksum']);
  assert(current==null&&typeof o.active==='boolean');
  assert.equal(digest(o.packet),o.checksum);
  const t=now();
  packet=structuredClone(o.packet);
  settings=structuredClone(o.settings);
  active=o.active;
  return {packet:digest(packet),load:now()-t};
}
function sum(kg,row){for(const [k,v]of Object.entries(row))kg[k]=(kg[k]??0)+v}
function begin(){
  assert(!current&&settings);
  uses=process.cpuUsage();const t=now();
  current=createCommon({...settings,packet});
  cost=0;initial=now()-t;ticks=0;seen=false;
  totals={timings:{},bills:{},cuts:0,branches:0,queries:0,profile:0,extension:0,misses:0,
    answers:0,offered:0,selected:0,actuated:0,beliefs:0,decisions:0,options:0,
    revision:0,known:0,correct:0,terminal:0,holds:0};
  return true;
}
const receiptOf=x=>({left:x.left,branches:x.branches,cuts:x.cuts,spent:x.spent,
  calls:x.calls.map(t=>[t.term,t.status])});
function record(u,b){
  sum(totals.timings,u);
  sum(totals.bills,b.spent);
  totals.branches=Math.max(totals.branches,b.branches);
  totals.cuts+=b.cuts;
  assert(b.branches<=32);
}
function before(obs){
  check(obs,['frame','menu','remaining']);assert(current&&!proof);
  const t=now();
  const result=current.consider(obs);
  const elapsed=now()-t;
  cost+=elapsed;
  const trace=current.trace();
  const p=trace.proof,d=p.decision;
  const item=p.attempts.find(t=>t.queries);
  const action=result?.command??null;
  const priced=receiptOf(p.cost);
  const index=d.chosen;
  totals.decisions++;
  totals.options+=Number(new Set(p.candidates.map(row=>digest(row.first))).size>=2);
  totals.actuated+=Number(!!action);
  totals.beliefs+=p.requests.length;
  totals.queries+=item?.queries.length??0;
  totals.profile+=item?.queries.filter(t=>t.kind==='local').length??0;
  totals.extension+=item?.queries.filter(t=>t.kind==='projected').length??0;
  totals.misses+=item?.queries.filter(t=>t.kind==='unavailable').length??0;
  totals.offered+=item?.attempts.filter(t=>t.active&&!t.reason).length??0;
  totals.selected+=Number(!!p.project?.conditioned);
  const choices=p.candidates.map(c=>[c.first,c.length]);
  const summary={action,elapsed,branches:priced.branches,cuts:priced.cuts,
    need:item?.need?.needs??p.requests[0]?.effect??null,scope:item?.kind??null,
    preferred:d.preferred??null,selected:index??null,offered:choices.length,
    options:new Set(choices.map(([c])=>digest(c))).size,
    veto:p.lack??null,estimate:p.forecasts.find(t=>t.change.includes('settlement'))?.forecast??null,
    guided:!!p.project?.conditioned,
    expense:digest(priced),projects:digest(choices),proposed:digest([d.preferred,p.candidates]),
    basis:digest([p.requests,p.attempts,p.project,p.forecasts,d.chosen])};
  // Save the first complete prior independently of its eventual outcome.
  if(ticks===0||!seen&&p.project?.conditioned){
    summary.evidence={facts:p.inputs,claims:p.requests,project:p.project??null,tests:p.forecasts,
      admission:item??null,decisive:d,price:priced};
  }
  if(item?.contested?.length){
    summary.disputes=item.contested;
    summary.invested=p.project?.measurement??null;
  }
  if(item?.clocks){
    summary.clock={schedules:item.clocks,remaining:item.remaining,
      outcomes:item.attempts.map(a=>[a.first,a.active,a.at??null,a.reason])};
  }
  if(p.project?.conditioned)seen=true;
  ticks++;
  if(!action){record(trace.usage,priced);return summary}
  const c=now();
  const sealed=current.commit({command:action});
  cost+=now()-c;
  assert(sealed.aligned);
  summary.forecast=digest(sealed.forecasts);
  proof=summary.forecast;
  return summary;
}
function after(response){
  check(response,response.credit?['credit']:['credit','frame','menu']);assert(proof);
  const start=now();
  const feedback=current.receive(response);
  cost+=now()-start;
  const trace=current.trace(),t=feedback.reads.find(t=>t.relation==='commitment');
  record(trace.usage,feedback.cost);
  totals.answers+=feedback.reads.length;
  totals.revision+=Number(t?.status==='contradicted');
  totals.terminal+=Number(!!t?.terminal);
  totals.holds+=Number(t?.revision==='outstanding-intermediate');
  if(typeof t?.forecast==='boolean'&&typeof t.signal==='boolean'){
    totals.known++;totals.correct+=Number(t.forecast===t.signal);
  }
  const confirmed={forecast:proof,after:digest(feedback.reads),result:t??null,
    time:Object.values(trace.usage).reduce((a,b)=>a+b,0),width:feedback.cost.branches};
  proof=undefined;
  return confirmed;
}
const operations={configured,begin,before,after,report};
process.on('message',message=>{
  try{
    check(message,['op','body']);
    assert(Object.hasOwn(operations,message.op));
    const data=operations[message.op](message.body);
    process.send({data});
  }catch(error){process.send({error:error.stack})}
});
process.send({data:{receipt,elapsed:now()-zero,cpu:cpu(started),pid:process.pid}});
