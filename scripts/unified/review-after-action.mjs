import assert from 'node:assert/strict';
import {digest,evidence,read,save,sum} from './harness.mjs';
import {exclusions} from './partition.mjs';
import {include} from './predict-order.mjs';
import {revise} from './order-measurements.mjs';
import {orientation,reviewFirst,relevance} from '../../src/gsa/factors/review-first.mjs';
import {assessOrders,fitOrders} from '../../src/gsa/factors/order-contrast.mjs';

export function bundle(worlds,data){
  return worlds.map(w=>{
    const cache=data.find(d=>d.code===w.code);
    const examples=[];
    for(const x of w.examples){
      const t=cache.items.find(t=>t.i===x.i);
      if(!t.sides)continue;
      const real=revise(x.record,t.sides,'open');
      examples.push({...x,record:real,forecast:x.record,sides:t.sides});
    }
    return {code:w.code,examples,pre:w.weights,weights:assessOrders(examples)};
  });
}
const avg=a=>a.length?sum(a)/a.length:0;
export function learn(pool,p){
  const before=fitOrders(pool.map(t=>t.pre),p.stabilizer);
  const weights=fitOrders(pool.map(t=>t.weights),p.stabilizer);
  const group=new Map();
  for(const w of pool){
    const items=Map.groupBy(w.examples.filter(t=>t.required),t=>t.record.kind);
    for(const [kind,cases]of items){
      const value=avg(cases.flatMap(x=>x.sides.map(t=>relevance(weights,kind,t.measured))));
      if(!group.has(kind))group.set(kind,[]);group.get(kind).push(value);
    }
  }
  return {before,weights,means:new Map([...group].map(([k,v])=>[k,avg(v)]))};
}
const methods=['start','simulated','zero','mean','predicted','both'];
function initialGuesses(score,mode){
  if(mode==='uniform'||!score)return [-1,1];
  return [Math.sign(score)];
}
export function ask(model,x,p,mode){
  const {before,weights,means}=model;
  const {kind}=x.record;
  const {preference,forecast}=orientation(before,x.forecast);
  const steps=initialGuesses(preference,mode);
  return steps.map(first=>{
    const observed=x.sides[first===1?0:1].measured;
    const rival=x.sides[first===1?1:0];
    const unseen=rival.models.map(k=>rival.predicted.find(t=>t.model===k)?.delta??[]);
    const inputs={weights,kind,initial:first*preference,observed,margin:p.reviewMargin};
    const mean=means.get(kind)??0;
    const choices={start:false,simulated:first*forecast< -1e-9,
      zero:reviewFirst(inputs).reverse,mean:reviewFirst({...inputs,mean}).reverse,
      predicted:reviewFirst({...inputs,mean,unseen}).reverse};
    // A separate measurement-heavy control. Not passed to any preceding decision.
    choices.both=reviewFirst({...inputs,unseen:[rival.measured]}).reverse;
    return {first,mass:1/steps.length,choices};
  });
}
export function assess(worlds,sets,p){
  const reports=[];
  for(const w of worlds){
    const donors=worlds.filter(t=>!sets.get(w.code).has(t.code));
    const model=learn(donors,p);
    const answers=w.examples.map(x=>{
      const prior=ask(model,x,p,'prior'),uniform=ask(model,x,p,'uniform');
      return {i:x.i,kind:x.record.kind,required:x.required,sign:x.sign,prior,uniform};
    });
    reports.push({code:w.code,donors:donors.map(t=>t.code),answers});
  }
  return reports;
}
export function evaluate(cases,mode){
  const all=cases.flatMap(t=>t[mode].map(k=>({...k,required:t.required,
    correct:k.first===t.sign})));
  const count=f=>sum(all.filter(f),q=>q.mass);
  const initial=count(t=>!t.required||t.correct),n=count(t=>t.required);
  if(mode==='uniform')assert.equal(initial,cases.length-n/2);
  const metrics={};
  for(const method of methods){
    const value=t=>t.choices[method];
    const switches=count(value);
    const gains=count(t=>value(t)&&t.required&&!t.correct);
    const harms=count(t=>value(t)&&t.required&&t.correct);
    const total=initial+gains-harms;
    const extra=['start','simulated'].includes(method)?0:switches*2;
    metrics[method]={switches,gains,harms,net:gains-harms,total,
      requiredPoints:total-cases.length+n,extra};
  }
  return {n:cases.length,ordered:n,initial,metrics};
}
export function statistics(results){
  const q=results.flatMap(t=>t.answers);
  const worlds={};
  for(const method of methods){
    const diffs=results.map(t=>evaluate(t.answers,'prior').metrics[method].net);
    worlds[method]={better:diffs.filter(n=>n>0).length,worse:diffs.filter(n=>n<0).length};
  }
  return {prior:evaluate(q,'prior'),uniform:evaluate(q,'uniform'),worlds,
    byChannel:Object.fromEntries([...Map.groupBy(q,t=>t.kind)].map(([k,v])=>[k,evaluate(v,'prior')]))};
}
export function main(){
  const p=read(evidence+'U500a-protocol.json');
  const a=read(evidence+'U496b-readings.json.gz'),b=read(evidence+'U493c-adjacent.json.gz');
  const r=read(evidence+'U499b-material.json.gz');
  assert.deepEqual([digest(a.records),digest(b.all)],r.summary.parents);
  assert.equal(digest(r.data),r.summary.proof);
  const {sets}=exclusions(read(evidence+'U28-bank.json.gz').identities);
  const records=assess(bundle(include(a.records,b.all),r.data),sets,p);
  const summary={protocol:digest(p),parent:r.summary.proof,proof:digest(records),...statistics(records)};
  if(process.argv.includes('--save')){
    save(evidence+'U500b-review.json.gz',{summary,records});save(evidence+'U500b-review.json',summary);
  }
  console.log(JSON.stringify(summary.prior));
}
if(import.meta.main)main();
