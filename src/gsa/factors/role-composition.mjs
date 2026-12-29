// Operate on addresses designated by the caller (ports, graph nodes,
// commands, resources). The observed relation is not its symmetric closure.
import {stepRole} from './variations/abstraction.mjs';
import {counterpartGraph,outlets} from './variations/reciprocity.mjs';
import {sameEncoding as equal} from './collections.mjs';

export function substituteOutcome(incidence,entry,reverse=true){
  const {observed,paired=[]}=incidence;
  const direct=outlets(observed,entry);
  // Q04.028. An identity is also evidence. Never complete the reciprocal
  // over an observed one-way branch or a divergent set of destinations.
  if(direct.length){
    if(!direct.every(x=>equal(x,direct[0])))return {status:'conflict'};
    const exit=direct[0];
    if(equal(exit,entry))return {status:'local'};
    const role=stepRole(entry,observed);
    return {status:'measured',role,entry,exit};
  }
  if(!reverse)return;
  const candidates=paired.filter(([source,target])=>equal(target,entry)&&
    !equal(source,target)&&outlets(observed,source).length&&
    outlets(observed,source).every(x=>equal(x,target)));
  const graph=counterpartGraph(candidates,true);
  if(stepRole(entry,graph)!=='transit')return;
  const proposals=outlets(graph,entry);
  if(!proposals.length||!proposals.every(x=>equal(x,proposals[0])))return {status:'ambiguous'};
  return {status:'proposed',role:'transit',entry,exit:proposals[0]};
}

export const extrapolationCounts=()=>({encounters:0,misses:0,distant:0,paired:0,blocked:0,local:0,
  invalid:0,hypotheses:0,alternatives:0,disagreed:0,compatible:0,installed:0,
  plans:0,immediate:0,usedMeasured:0,usedProposed:0,checked:0,correct:0,wrong:0,
  testReverse:0,yesReverse:0,noReverse:0,credit:0,unknown:0});

export class OutcomeGraph{
  constructor(){
    this.observed=[];
    this.paired=[];
  }
  record(entry,exit,{pair=false}={}){
    // Do not multiply a conclusion by repeatedly sampling the same edge.
    if(entry==null||exit==null)return;
    if(!this.observed.some(([a,b])=>equal(a,entry)&&equal(b,exit)))
      this.observed.push([entry,exit]);
    if(pair&&!equal(entry,exit)&&!this.paired.some(([a,b])=>equal(a,entry)&&equal(b,exit)))
      this.paired.push([entry,exit]);
    return this.predict(entry);
  }
  predict(entry,reverse=true){
    return substituteOutcome(this,entry,reverse);
  }
}
