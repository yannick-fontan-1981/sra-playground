import assert from 'node:assert/strict';
import {digest,read,evidence,save,sum} from './harness.mjs';
import {subjects} from './variation-book.mjs';
import {plan} from './compare-focus.mjs';
import {sameEncoding as same} from '../../src/gsa/factors/collections.mjs';
import {derive} from '../../src/gsa/factors/finite-relations.mjs';
import {orbit} from '../../src/gsa/factors/input-orbit.mjs';
import {interventions,sharedContexts} from '../../src/gsa/factors/shared-conditions.mjs';
import {squares} from '../../src/gsa/factors/joint-conditions.mjs';
import {consultations,screen,interleave} from '../../src/gsa/factors/consulted-parameters.mjs';

const labels=['unread','inactive','incomplete','activated','dependent','other'];
const positive=labels.slice(3);
const histogram=()=>Object.fromEntries(labels.map(k=>[k,0]));
const methods=['screened','activated','mixed'];
function result(sequence,hits,limit){
  let n=0;
  for(const id of sequence){
    n++;if(hits[id])return n;
    if(n>=limit)break;
  }
  return null;
}
export function trial(f,a,b,nodes,generate,limit){
  const choices=sharedContexts(a,b,generate),pairs=[...squares(choices,generate)];
  const {ids,priority}=plan(a,b,nodes,pairs,choices);
  const width=nodes.length,capacity=width*pairs.length;
  const matches=new Uint8Array(capacity),kinds=new Uint8Array(capacity);
  const data={capacity,controls:0,reads:0,totals:histogram(),success:histogram(),
    active:0,inactive:0,inactiveHits:0,became:0,count:0,kept:0};
  const check=(out,x,h)=>assert.deepEqual(out,derive(f,x,h));
  if(capacity)for(const [i,t]of nodes.entries()){
    const x=t.values,trace=consultations(f,x,[a,b],choices,check);
    data.controls+=trace.calls;data.reads+=trace.reads;
    assert(trace.root.comparable);
    for(const [j,{both}]of pairs.entries()){
      const id=j*width+i;
      const label=screen(trace,...ids[j]);
      data.totals[label]++;
      kinds[id]=labels.indexOf(label);
      if(positive.includes(label))data.kept++;
      if(trace.root.focus)data.active++;else data.inactive++;
      const y=derive(f,x,both.left),z=derive(f,x,both.right);
      if(label==='incomplete'||!y||!z||same(y,z))continue;
      data.count++;data.success[label]++;
      if(!trace.root.focus)data.inactiveHits++;
      if(label==='activated')data.became++;
      assert(positive.includes(label),'Screen would lose a qualified distinction');
      matches[id]=1;
    }
  }
  const buckets=labels.map(()=>[]),sameOrder=[];
  for(const i of priority.inputs)for(const j of priority.pairs){
    const id=j*width+i;
    const k=kinds[id];
    if(k<3)continue;
    if(buckets[k].length<limit)buckets[k].push(id);
    if(sameOrder.length<limit)sameOrder.push(id);
  }
  const ordered=buckets.flat();
  return {...data,ranks:{
    screened:result(sameOrder,matches,limit),activated:result(ordered,matches,limit),
    mixed:result(interleave(ordered,sameOrder),matches,limit)}};
}
export function stats(rows,p){
  const total=k=>sum(rows,t=>t[k]);
  const by=k=>Object.fromEntries(labels.map(name=>[name,sum(rows,t=>t[k][name])]));
  const tests=p.budgets.map(budget=>{
    const hit=(t,k)=>t.ranks[k]&&t.ranks[k]<=budget;
    return {budget,...Object.fromEntries(methods.map(k=>{
      const selected=rows.filter(t=>hit(t,k));
      const used=sum(rows,t=>Math.min(t.ranks[k]??Infinity,budget,t.kept));
      return [k,{found:selected.length,gains:selected.filter(t=>!hit(t,'screened')).length,
        losses:rows.filter(t=>!hit(t,k)&&hit(t,'screened')).length,
        need:selected.filter(t=>t.neededInput).length,additional:used*2,full:total('controls')+used*2}];
    }))};
  });
  return {cases:rows.length,solvable:rows.filter(t=>t.count).length,
    ...Object.fromEntries(['capacity','controls','reads','active','inactive','inactiveHits','became','count','kept']
      .map(k=>[k,total(k)])),totals:by('totals'),success:by('success'),
    gainedUse:rows.filter(t=>t.became).length,neverUsedInitially:rows.filter(t=>t.count&&t.inactiveHits===t.count).length,
    tests};
}
export function main(){
  const p=read(evidence+'U490a-protocol.json'),book=subjects();
  const old=read(evidence+'U488b-focus.json.gz'),data=read(evidence+'U456b-interactions.json.gz');
  assert.equal(digest(old.records),old.summary.proof);
  assert.equal(data.summary.source,digest(book.map(t=>[t.id,t.contract,t.samples])));
  assert.equal(digest(data.records),data.summary.proof);
  const records=old.records.map(({id,formula,queries},i)=>{
    assert.equal(id,book[i].id);
    const output=[];
    for(const [j,t]of data.records[i].anchors.entries()){
      const list=queries.filter(q=>q.j===j);
      if(!list.length)continue;
      const {nodes,stop}=orbit(formula,book[i].samples,j,t.values,p.limits);
      assert.equal(stop,'closed');
      for(const q of list){
        const gen=interventions(formula,book[i].samples,j);
        const r=trial(formula,t.rules[0],t.rules[q.rule],nodes,gen,p.budgets.at(-1));
        assert.equal(r.count,q.count);assert.equal(r.capacity,q.capacity);
        output.push({j,rule:q.rule,neededInput:q.neededInput,...r});
      }
    }
    return {id,formula,output};
  });
  const all=records.flatMap(t=>t.output);
  const result={protocol:digest(p),parent:old.summary.proof,proof:digest(records),
    all:stats(all,p),initial:stats(records.filter(t=>Number(t.id.slice(1))<=207).flatMap(t=>t.output),p),
    byFormula:Object.fromEntries([...new Set(records.map(t=>t.formula))].map(f=>
      [f,stats(records.filter(t=>t.formula===f).flatMap(t=>t.output),p)]))};
  assert.equal(result.all.solvable,old.summary.all.solvable);
  assert.equal(result.all.capacity,old.summary.all.combinations);
  assert.equal(result.all.count,old.summary.all.contrasts);
  if(process.argv.includes('--save')){
    save(evidence+'U490b-reads.json',result);
    save(evidence+'U490b-reads.json.gz',{result,records});
  }
  console.log(JSON.stringify(result.all));
}
if(import.meta.main)main();
