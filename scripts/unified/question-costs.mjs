// Independent abstract information-cost problem. Exactly one of the
// visible questions can give credit. Until it does, all refusals give
// the same feedback. The hidden answer is never passed to the planner.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {evidence,read,save,digest} from './harness.mjs';
import {schedule} from '../../src/gsa/factors/question-order.mjs';
import {distances} from '../../src/gsa/factors/obligation-tours.mjs';

const integer=seed=>{
  let t=seed;
  return size=>{t=(Math.imul(1664525,t)+1013904223)>>>0;return Math.floor(t*size/4294967296)};
};
export function instance(seed,topology,n,allowance){
  const next=integer(seed),locations=10+next(10);
  const graph=new Map(Array.from({length:locations},(_,i)=>[i,[]]));
  function add(a,b){
    if(a!==b&&!graph.get(a).some(e=>e.to===b))graph.get(a).push({action:b,to:b});
  }
  for(let i=1;i<locations;i++){
    const p=topology==='path'?i-1:next(i);
    add(p,i);add(i,p);
  }
  if(topology==='arcs')for(let i=0;i<locations;i++)add(i,next(locations));
  const questions=Array.from({length:n},(_,name)=>({name,from:next(locations)}));
  const start=next(locations);
  return {seed,graph,start,questions,allowance};
}
export function examine({graph,start,questions,allowance},depth){
  let node=start,cost=0,examined=0;
  const left=new Map(questions.map(q=>[q.name,q]));
  const order=[];
  while(left.size&&cost<allowance){
    const plan=schedule(graph,node,[...left.values()],allowance-cost,{depth});
    if(!plan)break;
    const {first}=plan;
    examined+=plan.tested;
    const distance=distances(graph,node).get(first.from)?.length;
    assert(Number.isInteger(distance));
    cost+=distance+1;assert(cost<=allowance);
    assert(left.delete(first.name));order.push({receiver:first.name,paid:cost});
    node=first.from;
  }
  let solved=0,spent=0;
  for(const hidden of questions){
    const finish=order.find(q=>q.receiver===hidden.name);
    solved+=Number(!!finish);spent+=finish?.paid??cost;
  }
  return {solved,spent,examined,order};
}
// A separate breadth-first search pays for individual edges, including
// one for a question at the current node. It never assumes the answer.
export function optimum({graph,start,questions,allowance},required=[]){
  const must=required.reduce((m,k)=>m|1<<k,0);
  const indices=new Map();
  for(const {name,from}of questions)indices.set(from,(indices.get(from)??0)|(1<<name));
  const front=[{node:start,mask:0,depth:0,count:0}],seen=new Set();
  let best=0;
  for(const t of front){
    if((t.mask&must)===must)best=Math.max(best,t.count);
    if(best===questions.length||t.depth>=allowance)continue;
    const code=t.node+';'+t.mask;
    if(seen.has(code))continue;
    seen.add(code);
    const depth=t.depth+1;
    for(const e of graph.get(t.node))front.push({node:e.to,mask:t.mask,depth,count:t.count});
    let available=(indices.get(t.node)??0)&~t.mask;
    while(available){
      const bit=available&-available;
      front.push({node:t.node,mask:t.mask|bit,depth,count:t.count+1});
      available^=bit;
    }
  }
  return best;
}
function count(rows){
  const total={instances:rows.length,possibilities:0,near:0,order:0,available:0,
    same:0,gains:0,losses:0,nearEffort:0,orderEffort:0,nearCost:0,orderCost:0};
  for(const {n,near,order,best}of rows){
    assert(near.solved<=best&&order.solved<=best);
    total.possibilities+=n;
    total.near+=near.solved;total.order+=order.solved;total.available+=best;
    total.nearEffort+=near.examined;total.orderEffort+=order.examined;
    total.nearCost+=near.spent;total.orderCost+=order.spent;
    for(let i=0;i<n;i++){
      const a=near.order.some(t=>t.receiver===i),b=order.order.some(t=>t.receiver===i);
      total[a===b?'same':a?'losses':'gains']++;
    }
  }
  return total;
}
export function study(){
  const rows=[],families=['path','tree','arcs'];
  for(const topology of families)for(const n of [4,6,8])
    for(const allowance of [6,10,16])for(let s=1;s<=24;s++){
      const seed=s*71271+n;
      const test=instance(seed,topology,n,allowance);
      const near=examine(test,1),order=examine(test,7),best=optimum(test);
      rows.push({seed,topology,n,allowance,near,order,best});
    }
  return {scope:'Generated abstract control, all possible hidden recipients. Some graphs share prefixes.',
    output:digest(rows),total:count(rows),
    groups:Object.fromEntries(families.map(k=>[k,count(rows.filter(t=>t.topology===k))]))};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const result=study(),file=evidence+'U369b-graphs.json';
  console.log(JSON.stringify(result.total));
  if(process.argv.includes('--save'))save(file,result);
  else assert.deepEqual(read(file),result);
}
