import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,evidence,save,digest} from './harness.mjs';
import {distances} from '../../src/gsa/factors/obligation-tours.mjs';
import {reserveQuestions} from '../../src/gsa/factors/question-order.mjs';
import {examine,instance,optimum} from './question-costs.mjs';
export function measure(test){
  const near=examine(test,1),order=examine(test,7),best=optimum(test);
  const {graph,start,questions,allowance}=test;
  const plan=reserveQuestions(graph,start,questions,allowance);
  const covered=new Set();
  let left=allowance,position=start;
  for(const q of plan?.sequence??[]){
    const path=distances(graph,position).get(q.from);
    assert(path&&!covered.has(q.name));
    left-=path.length+1;
    assert(left>=0);
    position=q.from;covered.add(q.name);
  }
  const both=new Set(order.order.map(t=>t.receiver));
  for(const q of near.order)both.add(q.receiver);
  assert((plan?.elapsed??0)===allowance-left);
  for(const q of near.order)assert(covered.has(q.receiver));
  const constrained=optimum(test,near.order.map(t=>t.receiver));
  assert(covered.size<=constrained&&constrained<=best);
  return {prior:near.solved,other:order.solved,ideal:best,constrained,both:both.size,protected:covered.size,
    effort:plan?.tested??0,changed:Number(!!plan?.changed),
    impossibleUnion:Number(both.size>best),truncated:Number(!!plan?.cut)};
}
export function study(){
  const xs=[];
  for(const topology of ['path','tree','arcs'])for(const n of [4,6,8])
    for(const allowance of [6,10,16])for(let s=1;s<=24;s++){
      xs.push(measure(instance(s*71271+n,topology,n,allowance)));
    }
  const totals=Object.fromEntries(Object.keys(xs[0]).map(k=>[k,xs.reduce((s,t)=>s+t[k],0)]));
  return {scope:'Closed unlabelled alternatives under paid, stationary refusals only.',
    output:digest(xs),cases:xs.length,totals};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const q=study(),file=evidence+'U369c-preserve.json',before=read(evidence+'U369b-graphs.json').total;
  assert.equal(q.totals.prior,before.near);
  assert.equal(q.totals.other,before.order);
  assert.equal(q.totals.ideal,before.available);
  console.log(JSON.stringify(q));
  if(process.argv.includes('--save'))save(file,q);
  else assert.deepEqual(read(file),q);
}
