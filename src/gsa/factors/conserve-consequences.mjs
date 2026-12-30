// Let the last paid response supply a whole example. Alternatively
// admit substitutions for some of its parts, with or without making
// the rest of the response more likely. Never infer a public credit
// just from a physical change.
import {compileEffects,hits,materialize,regular} from './compose-consequences.mjs';

const key=facts=>JSON.stringify([...new Set(facts)].sort());
function frequent(offers){
  const groups=Map.groupBy(offers,key);
  let best=[];
  for(const g of groups.values())if(g.length>best.length)best=g;
  return best[0];
}
export function imagineChange(offers,measured,{group='family',weight='regular',limit=720}={}){
  if(!offers.length)throw Error('No seed hypotheses');
  const first=frequent(offers),priority=[],extra=[];
  if(measured!==undefined){
    const n=weight==='regular'?Math.max(1,offers.filter(regular).length):
      weight==='all'?offers.length:weight==='one'?1:0;
    if(!n)throw Error('Invalid support');
    priority.push(measured);
    for(let i=0;i<n;i++)extra.push(measured);
  }
  if(!priority.length||key(first)!==key(measured))priority.push(first);
  const program=compileEffects(offers.concat(extra),group,limit);
  const pinned=priority.map(facts=>({facts,key:key(facts),rank:program.evaluate(facts)}));
  return {program,pinned};
}
// Move the reserved signatures to the head of a ranking, without
// charging them a second time. Votes split uniformly at the last tie.
export function adjustedRank({program,pinned},facts){
  const rank=program.evaluate(facts),tag=key(facts),i=pinned.findIndex(t=>t.key===tag);
  if(i>=0)return {rank,kept:{better:i,equal:1}};
  if(rank.miss||rank.below)return {rank,kept:rank};
  let {better,equal}=rank;
  better+=pinned.length;
  for(const t of pinned){
    if(t.rank.below||t.rank.miss)continue;
    if(t.rank.better<rank.better)better--;
    if(t.rank.better===rank.better)equal--;
  }
  return {rank,kept:{better,equal}};
}
export function proposals({program,pinned},budget){
  const initial=pinned.slice(0,budget).map(t=>t.facts);
  const seen=new Set(initial.map(key));
  for(const {facts}of materialize(program,budget)){
    if(initial.length===budget)break;
    if(!seen.has(key(facts)))initial.push(facts);
  }
  return initial;
}
export function scoreChange(candidate,truth,budgets){
  if(budgets.some(b=>b>candidate.program.limit))throw Error('Beyond prepared rank');
  const {rank,kept}=adjustedRank(candidate,truth);
  return {raw:budgets.map(b=>hits(rank,b)),held:budgets.map(b=>hits(kept,b)),possible:!rank.miss};
}
