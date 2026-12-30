// Preserve role counts, the full numeric vocabulary, and the identity
// exclusions. Shuffle one label per provider, never one per offer.
import assert from 'node:assert/strict';
import {subjects} from './variation-book.mjs';
import {read,save,digest,evidence} from './harness.mjs';
import {plan} from './produce-parameters.mjs';
import {ports,convention} from '../../src/gsa/factors/relation-signatures.mjs';
import {indices,total} from '../../src/gsa/factors/collections.mjs';

export function sequence(seed){
  let r=seed>>>0;
  return n=>{
    r^=r<<13;r^=r>>>17;r^=r<<5;
    return Math.floor((r>>>0)/4294967296*n);
  };
}
export function shuffle(labels,groups,random){
  const next=labels.slice();
  for(const a of groups){
    for(let i=a.length-1;i>0;i--){
      const j=random(i+1),x=a[i],y=a[j];
      [next[x],next[y]]=[next[y],next[x]];
    }
    assert.deepEqual(a.map(i=>next[i]).sort(),a.map(i=>labels[i]).sort());
  }
  return next;
}
export function tier(choices,labels){
  let best=3;
  for(const t of choices){
    for(const u of t.sources){
      if(u.rank>=best)break;
      if(labels[u.index]!==t.goal)continue;
      if(t.approaches){
        const w=t.approaches.find(v=>v.index!==u.index&&v.rank<best&&labels[v.index]===t.wanted);
        if(!w)continue;
        best=Math.max(u.rank,w.rank);
      }else best=u.rank;
      if(!best)return 0;
    }
  }
  return best;
}
export function evaluate(tasks,labels){
  const counts=[0,0,0,0];
  for(const choices of tasks)counts[tier(choices,labels)]++;
  return {sample:counts[0],law:counts[0]+counts[1],complete:tasks.length-counts[3]};
}
export function permutationAudit(tasks,labels,groups,target,{seed,trials}){
  const random=sequence(seed);
  const draws=indices(trials).map(()=>evaluate(tasks,shuffle(labels,groups,random)));
  const summary={};
  for(const [name,observed]of Object.entries(target)){
    const values=draws.map(t=>t[name]).sort((a,b)=>a-b);
    const mean=total(values)/values.length;
    summary[name]={observed,mean,min:values[0],median:values[Math.floor(values.length/2)],max:values.at(-1),
      atLeast:values.filter(v=>v>=observed).length};
  }
  return {summary,draws};
}
export function main(){
  const book=subjects(),original=read(evidence+'U478b-routes.json'),config=read(evidence+'U478a-protocol.json');
  const protocol=read(evidence+'U478c-protocol.json'),earlier=read(evidence+'U473b-conditions.json.gz');
  const data=read(evidence+'U456b-interactions.json.gz');
  assert.equal(original.source,digest(earlier.records));assert.equal(data.summary.proof,digest(data.records));
  const map=new Map();
  const capture=({i,j,rule,slot,input,sources,approaches})=>{
    const id=[i,j,rule].join('/');
    if(!map.has(id))map.set(id,[]);
    const others=a=>a.filter(t=>t.index!==i).map(({index,rank})=>({index,rank}));
    map.get(id).push({goal:ports.indexOf(slot.role),sources:others(sources),
      ...input&&{wanted:ports.indexOf(input.role),approaches:others(approaches)}});
  };
  const result=plan(book,data.records,earlier.records,config,capture);
  assert.equal(digest(result.records),original.proof);
  const tasks=[...map.values()];
  const labels=book.map(t=>ports.indexOf(t.contract.to));
  assert(!labels.includes(-1));assert.equal(tasks.length,original.all.untyped.questions);
  const target=evaluate(tasks,labels);
  for(const [k,v]of Object.entries(target))assert.equal(v,original.all[k].questions);
  const run=key=>{
    const groups=Object.values(Object.groupBy(indices(book.length),i=>key(book[i].contract.formula)));
    return permutationAudit(tasks,labels,groups,target,protocol);
  };
  const format=run(f=>convention(f).output),formula=run(f=>f);
  const draws={format:format.draws,formula:formula.draws};
  const summary={source:original.proof,protocol:digest(protocol),table:digest(tasks),proof:digest(draws),
    tasks:tasks.length,target,format:format.summary,formula:formula.summary};
  save(evidence+'U478d-controls.json.gz',{summary,draws});
  save(evidence+'U478d-controls.json',summary);
  console.log(JSON.stringify(summary));
}
if(import.meta.main)main();
