// Inverse images of terminal contracts on graphs that can contain cycles.
// An observation may require a property without requiring a named survivor.
// Each edge denotes one control, including a change of focus.
import {encoded,distinct} from './collections.mjs';
import {avoidUse} from './exclusions.mjs';
import {backwardCosts} from './inverse-images.mjs';

export function closingGraph({initial,key,accept,successors},limit=6000){
  const nodes=[],goals=[],known=new Map();
  let edges=0;
  function visit(state){
    const id=key(state);
    if(known.has(id))return known.get(id);
    const v={id:nodes.length,state,incoming:[],out:[],goal:accept(state)};
    nodes.push(v);known.set(id,v);
    if(v.goal)goals.push(v);
    return v;
  }
  const root=visit(initial);
  for(const v of nodes){
    if(v.goal)continue;
    const issued=new Set();
    for(const edge of successors(v.state)){
      const cmd=encoded(edge.command);
      if(issued.has(cmd)||edge.cost!=null&&edge.cost!==1)
        return {complete:false,cause:'ambiguous or non-unit command',size:nodes.length};
      issued.add(cmd);
      const to=visit(edge.state);
      if(nodes.length>limit||++edges>limit*32)return {complete:false,cause:'limit',size:nodes.length};
      v.out.push({...edge,state:to});
      to.incoming.push(v);
    }
  }
  const backwards=seeds=>backwardCosts(seeds,v=>v.incoming).costs;
  const remaining=backwards(goals);
  const route=(v=root)=>{
    if(!remaining.has(v))return;
    const steps=[];
    while(!v.goal){
      const edge=v.out.find(t=>remaining.get(t.state)===remaining.get(v)-1);
      steps.push(edge);v=edge.state;
    }
    return steps;
  };
  const problem={initial:root,key:v=>v.id,successors:v=>v.out,accept:v=>v.goal};
  function exclude(steps,classes,remaining){
    return avoidUse(problem,steps,classes,{limit:nodes.length+1,remaining});
  }
  return {complete:true,nodes,goals,root,remaining,backwards,route,exclude,size:nodes.length,edges};
}
export function requirements(graph,read){
  if(!graph.complete||!graph.goals.length)return;
  const labels=graph.goals.map(v=>new Set(read(v.state)));
  const all=distinct(labels.flatMap(t=>[...t]));
  const yes=[],no=[];
  for(const t of all){
    yes.push(graph.backwards(graph.goals.filter((_,i)=>labels[i].has(t))));
    no.push(graph.backwards(graph.goals.filter((_,i)=>!labels[i].has(t))));
  }
  return (v=graph.root)=>{
    if(!graph.remaining.has(v))return;
    const possible=[],needed=[];
    for(const [i,t]of all.entries()){
      if(yes[i].has(v))possible.push(t);
      if(!no[i].has(v))needed.push(t);
    }
    return {distance:graph.remaining.get(v),possible,needed};
  };
}
