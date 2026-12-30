import assert from 'node:assert/strict';
import {subjects} from './variation-book.mjs';
import {read,save,evidence,digest,sum} from './harness.mjs';
import {ports,convention} from '../../src/gsa/factors/relation-signatures.mjs';
import {derive} from '../../src/gsa/factors/finite-relations.mjs';
import {indices,sameEncoding as same} from '../../src/gsa/factors/collections.mjs';
import {orbit} from '../../src/gsa/factors/input-orbit.mjs';
import {interventions,sharedContexts,change} from '../../src/gsa/factors/shared-conditions.mjs';
import {indexProducers,slotTransition,combine} from '../../src/gsa/factors/parameter-supply.mjs';
import {investigations,chooseInvestigation} from '../../src/gsa/factors/relational-staging.mjs';
import {reconsider} from '../../src/gsa/factors/contrast-experiments.mjs';

function replay(items,contracts,recipient,rule,j,t){
  const test=(p,target)=>{
    assert.notEqual(p.index,recipient);
    const {formula,to}=contracts[p.index],b=items[p.index].anchors[p.j];
    assert.equal(to,target.role);
    assert.equal(convention(formula).output,target.type);
    const outputs=[p.origin,p.n].map(i=>derive(formula,b.values[i],b.rules[p.k]));
    assert.deepEqual(outputs,[target.start,target.end]);
  };
  test(t.producer,t.slot);
  if(t.via){
    assert.notEqual(t.via.index,t.producer.index);
    test(t.via,t.input);
  }
  const {method,formula}=contracts[recipient],a=items[recipient].anchors[j];
  const x=t.input?.end??a.values[0];
  const laws=[a.rules[0],a.rules[rule]];
  assert.deepEqual(derive(formula,x,laws[0]),derive(formula,x,laws[1]));
  const updated=laws.map(h=>change(h,t.delta));
  const price=2+Number(!!t.via),budget=price+Number(method==='restore');
  const available=investigations(formula,updated,[{values:x}],price);
  const q=chooseInvestigation(available,method,budget);
  assert(q);assert.equal(chooseInvestigation(available,method,budget-1),undefined);
  assert.equal(reconsider(q,q.before),'stationary');
  assert.equal(reconsider(q,q.after),'changed');
  assert.equal(reconsider(q,undefined),'unknown');
  return {x,price,budget,before:q.before,after:q.after};
}
function one(contracts,items,index,config,i,j,question,nodes,generate,capture){
  const {formula,from}=contracts[i],{rules,values}=items[i].anchors[j];
  const {rule}=question,a=rules[0],b=rules[rule];
  const type=convention(formula).input;
  const result={j,rule,contrast:false,slot:false,untyped:false,producer:false,complete:false};
  const counts=new Set();
  if(!question.witness)return {...result,shifts:[]};
  result.contrast=true;
  for(const c of sharedContexts(a,b,generate)){
    const slot=slotTransition(config.fields,formula,a,c.left,c.delta);
    if(!slot||!same(slot,slotTransition(config.fields,formula,b,c.right,c.delta)))continue;
    const sources=index.get(slot);
    for(const [n,t]of nodes.entries()){
      const left=derive(formula,t.values,c.left),right=derive(formula,t.values,c.right);
      if(!left||!right||same(left,right))continue;
      result.slot=true;
      if(!sources.length)break;
      const input=n?{type,role:from,start:values[0],end:t.values}:undefined;
      const approaches=n?index.get(input):[];
      const {free,matched,shifts}=combine(ports,i,sources,slot,input,approaches);
      if(matched)result.producer=true;
      if(free){
        result.untyped=true;
        capture?.({i,j,rule,slot,input,sources,approaches});
      }
      for(const k of shifts.keys())counts.add(k);
      const v=shifts.get(0);
      if(!v)continue;
      result.complete=true;
      const quality=Math.max(v.producer.rank,v.via?.rank??0);
      const score=quality*2+Number(!!n);
      if(!result.witness||score<result.witness.score)
        result.witness={slot,delta:c.delta,input,...v,quality,score};
    }
  }
  if(result.witness)result.receipt=replay(items,contracts,i,rule,j,result.witness);
  assert(!result.complete||result.untyped&&result.producer&&result.slot);
  return {...result,shifts:[...counts].sort((a,b)=>a-b)};
}
export function plan(book,items,old,config,capture){
  const contracts=book.map(r=>r.contract);
  const {size,simulations,offers,get}=indexProducers(contracts,items);
  const records=old.map(({id,formula,method,pending,results},i)=>{
    assert.equal(id,book[i].id);
    const questions=[];
    for(const [j,t]of items[i].anchors.entries()){
      const list=results.filter(r=>r.reason==='same'&&r.j===j);
      if(!list.length)continue;
      const {nodes}=orbit(formula,book[i].samples,j,t.values,config.limits);
      const generate=interventions(formula,book[i].samples,j);
      for(const r of list)questions.push(one(contracts,items,{get},config,i,j,r,nodes,generate,capture));
    }
    return {id,pending,formula,method,questions};
  });
  return {size,simulations,offers,records};
}
export function summarize(records){
  const a=records.flatMap(t=>t.questions);
  const count=f=>{const r=records.filter(t=>t.questions.some(f));
    return {questions:a.filter(f).length,cards:r.length,previouslyHidden:r.filter(t=>t.pending).length,
      methods:new Set(r.map(t=>t.method)).size,formulas:new Set(r.map(t=>t.formula)).size}};
  const fields=['contrast','slot','producer','untyped','complete'];
  const shifts=indices(ports.length).map(i=>a.filter(t=>t.shifts.includes(i)).length);
  return {all:count(()=>true),...Object.fromEntries(fields.map(k=>[k,count(t=>t[k])])),
    sample:count(t=>t.witness?.quality===0),law:count(t=>t.witness?.quality<=1),
    fixedInput:count(t=>t.witness&&!t.witness.via),newInput:count(t=>t.witness?.via),
    shifts,control:{mean:sum(shifts.slice(1),x=>x)/(shifts.length-1),max:Math.max(...shifts.slice(1)),
      atLeast:shifts.slice(1).filter(x=>x>=shifts[0]).length}};
}
export function main(){
  const book=subjects(),data=read(evidence+'U456b-interactions.json.gz');
  const old=read(evidence+'U473b-conditions.json.gz'),config=read(evidence+'U478a-protocol.json');
  assert.equal(data.summary.source,digest(book.map(s=>[s.id,s.contract,s.samples])));
  assert.equal(digest(data.records),data.summary.proof);
  assert.equal(digest(old.records),old.summary.proof);
  for(const [name]of Object.values(config.fields))assert(ports.includes(name));
  const {records,...cost}=plan(book,data.records,old.records,config);
  const summary={protocol:digest(config),proof:digest(records),source:old.summary.proof,cost,
    all:summarize(records),initial:summarize(records.filter(t=>Number(t.id.slice(1))<=207))};
  for(const key of ['all','initial']){
    assert.equal(summary[key].contrast.questions,old.summary[key].closed.success.questions);
    assert.equal(summary[key].shifts[0],summary[key].complete.questions);
  }
  save(evidence+'U478b-routes.json.gz',{summary,records});
  save(evidence+'U478b-routes.json',summary);
  console.log(JSON.stringify(summary.cost));console.log(JSON.stringify(summary.all));
}
if(import.meta.main)main();
