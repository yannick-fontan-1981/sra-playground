// A query is chosen without access to the actual response. Several
// hypotheses may make the same prediction. Pay for a new preparation
// for every experiment, even when it reuses an upstream rule.
import {indices,total,encoded} from './collections.mjs';
import {partitionBy} from './opportunity.mjs';
import {probe,verify,revise} from './inquiry-methods.mjs';

const pairs=n=>n*(n-1)/2;
const split=(worlds,predictions)=>{
  if(worlds.some(i=>verify({predicted:predictions[i],observed:predictions[i]})!==true))return;
  const r=partitionBy(worlds,i=>encoded(predictions[i]),{members:true});
  return {groups:[...r.buckets.values()],separated:r.separated};
};
export function branch(query,observed,worlds){
  const {retained,unresolved,refuted}=revise({hypotheses:worlds,
    record:[{observed}],project:h=>query.results[h]});
  return {retained,unresolved,refuted:refuted.map(t=>t.hypothesis)};
}
function options(worlds,queries,budget){
  const r=[];
  for(const [index,q]of queries.entries()){
    if(q.available===false||!Number.isFinite(q.cost)||q.cost<1||
      (q.reserve??0)<0||q.cost+(q.reserve??0)>budget)continue;
    const t=split(worlds,q.results);
    if(!t?.separated)continue;
    r.push({...t,index,cost:q.cost});
  }
  return r;
}
// With the first intervention fixed, maximize remaining pairwise
// discrimination within the budget. Compare a single fixed second
// experiment to choosing one conditional on the first answer.
export function investigation(n,queries,budget){
  if(!Number.isInteger(n)||n<2||!Number.isFinite(budget)||budget<0)throw Error('Invalid task');
  if(queries.some(q=>q.results.length!==n))throw Error('Different hypothesis counts');
  const all=indices(n);
  const first=probe({choices:options(all,queries,budget),hypotheses:all,
    project:(i,t)=>queries[t.index].results[i],remaining:budget})?.choice;
  const available=pairs(n);
  const measure=groups=>({separated:available-total(groups.map(g=>pairs(g.length))),
    identified:groups.filter(g=>g.length===1).length,left:Math.max(...groups.map(g=>g.length))});
  const initial=measure(first?.groups??[all]);
  if(!first)return {size:n,available,initial,fixed:initial,adaptive:initial};
  const left=budget-first.cost-(queries[first.index].reserve??0);
  const data=first.groups.map(group=>{
    const choices=group.length===1?[]:options(group,queries,left);
    choices.sort((a,b)=>b.separated-a.separated||a.cost-b.cost||a.index-b.index);
    return {group,choice:choices[0],by:new Map(choices.map(t=>[t.index,t]))};
  });
  const groups=data.flatMap(t=>t.choice?.groups??[t.group]);
  const adaptive=measure(groups);
  // A fixed test is valid only for all unresolved branches, including
  // branches on which it is harmless but cannot split any further.
  const open=data.filter(t=>t.group.length>1);
  let fixed=initial,shared;
  for(const index of new Set(open.flatMap(t=>[...t.by.keys()]))){
    if(open.some(t=>!t.by.has(index)&&!split(t.group,queries[index].results)))continue;
    const m=measure(data.flatMap(t=>t.by.get(index)?.groups??[t.group]));
    if(m.separated>fixed.separated||m.separated===fixed.separated&&shared!=null&&
      queries[shared].cost>queries[index].cost){fixed=m;shared=index}
  }
  return {size:n,available,initial,fixed,adaptive,first:first.index,shared,
    paths:data.map(t=>({group:t.group,second:t.choice?.index}))};
}
