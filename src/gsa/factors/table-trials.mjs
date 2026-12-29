import {sameSequence as same} from './collections.mjs';
import {residue,trim} from './cyclic-controls.mjs';

// The transducer is supplied by the caller to avoid an import cycle.
// Record locally complete parses even if the next stage rejects them.
export function parses(items,route,read,execute,limit=1024){
  if(!route.length)return;
  const first=execute(items,route.slice(0,1),read,{limit});
  if(first.cut)return {cut:true};
  const trials=[];
  let work=first.work;
  for(const answer of first.answers){
    const next=execute(answer.word,route.slice(1),read,{limit:limit-work});
    if(next.cut)return {cut:true};
    work+=next.work;
    trials.push({boundaries:answer.visits[0].map(t=>[t.input,t.output]),intermediate:answer.word,
      continuation:next.answers.map(t=>t.word)});
  }
  return {trials,work,cut:false};
}
export function wholeWord(parts,expected){
  if(!parts||parts.cut)return;
  const accept=[],reject=[];
  for(const [i,t]of parts.trials.entries()){
    if(t.continuation.length&&t.continuation.every(w=>same(w,expected)))accept.push(i);
    else reject.push(i);
  }
  return {accept,reject,ambiguous:accept.length>1};
}
export function typed(route,read){
  return route.map(({x,y,edges},i)=>({x,y,connected:!i||route[i-1].y===x,
    lengths:edges.map(([a,b])=>[read(a).length,read(b).length])}));
}
export function substituteStage(items,route,index,alternative,read,execute){
  const t=route[index];
  if(!t||t.x!==alternative.x||t.y!==alternative.y)return;
  const changed=route.with(index,alternative);
  if(!typed(changed,read).every(step=>step.connected))return;
  const result=execute(items,changed,read);
  if(!result.cut)return result.answers.map(t=>t.word);
}
export function separateCosts(cycles,steps,acquired){
  const reduced=trim(cycles,steps);
  if(!reduced)return;
  const phase=n=>cycles.map(c=>residue(c,n));
  const equivalent=same(phase(steps),phase(reduced.retain));
  const oneLess=reduced.retain>0&&same(phase(steps),phase(reduced.retain-1));
  return {discovery:acquired,execution:steps,reduced:reduced.retain,equivalent,oneLess};
}
export function symmetry(rows){
  if(!rows.length)return;
  const columns=rows[0].flatMap((w,i)=>w.flatMap((_,j)=>{
    const values=rows.map(r=>r[i][j]);
    return new Set(values).size>1?[{slot:[i,j],values}]:[];
  }));
  const equal=[];
  for(const [i,t]of columns.entries())for(const u of columns.slice(i+1)){
    if(same(t.values,u.values))equal.push([t.slot,u.slot]);
  }
  return {columns,equal};
}
export function witness(rows,reciprocal){
  const backwards=rows.filter((_,j)=>reciprocal[j]);
  const all=symmetry(rows),both=symmetry(backwards);
  const bank=both?.columns.length?both:all;
  if(!bank)return;
  const probes=bank.columns.map(t=>({slot:t.slot,partitions:new Set(t.values).size}));
  probes.sort((a,b)=>b.partitions-a.partitions);
  return {forward:rows.length,reverse:backwards.length,equalities:bank.equal,query:probes[0],
    restricted:!!both?.columns.length};
}
export function compatiblePhases(assignments,domains){
  return assignments.length===domains.length&&assignments.every(({word},i)=>
    domains[i].some(t=>same(t.word,word)));
}
export function priceWitness(rows,domains,price){
  const choices=[];
  for(const [i,assignments]of rows.entries()){
    if(!compatiblePhases(assignments,domains))continue;
    const travel=price?.(assignments)??0,edits=assignments.reduce((n,t)=>n+t.cost,0);
    if(Number.isFinite(travel+edits))choices.push({i,travel,edits,total:travel+edits});
  }
  return choices.sort((a,b)=>a.total-b.total||a.edits-b.edits);
}
