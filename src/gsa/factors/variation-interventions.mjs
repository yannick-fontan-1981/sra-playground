// Couple two executable, otherwise independent models. The presence
// and the polarity of their connection are experimental assumptions.
// They are never facts about a game. Each model retains its own inputs.
import {sameEncoding as equal} from './collections.mjs';
import {observe} from './variations/collection.mjs';
import {distinguish,reconsider} from './contrast-experiments.mjs';

export const edges=[[0,1],[2,3],[0,2],[1,3]].map(Object.freeze);
export function prepareIntervention(axis,index,{size=3,context={}}={}){
  const readings=[0,1,2,3].map(cell=>observe(axis,index,cell,{size,context}));
  return {axis,index,size,context,readings};
}
export function predictControls(binding,experiment,{negative=false}={}){
  const states=experiment.readings.map(t=>binding.apply(t.value^Number(negative)));
  const edgesToCheck=edges.map(([i,j],slot)=>({slot,i,j,before:states[i],after:states[j]}));
  return {states,edges:edgesToCheck};
}
export function proposeIntervention(method,predictions,{reversed=false,...options}={}){
  const tests=reversed?predictions.edges.slice().reverse():predictions.edges;
  const choice=distinguish(method,tests,options);
  if(!choice)return;
  return {method,slot:choice.slot,input:choice.j,control:choice.i,
    before:choice.before,after:choice.after};
}
export function measureIntervention(binding,experiment,proposal,{negative=false,freeze=false,available=true}={}){
  if(!proposal)return;
  if(!available)return {verdict:'unknown'};
  const {axis,index,size,context}=experiment;
  const meter=observe(axis,index,freeze?proposal.control:proposal.input,{size,context});
  const observed=binding.apply(meter.value^Number(negative));
  return {observed,verdict:reconsider(proposal,observed)};
}
// Reverse the direction of explanation. Does changing the upstream
// state or rule make a downstream instrument able to separate it?
// The result is the material reading, not a thresholded pass/fail.
export function exposeEffect(binding,experiment,{negative=false}={}){
  const anchor=binding.apply(0),outputs=[anchor,binding.apply(1)];
  if(anchor==null||outputs[1]==null||equal(anchor,outputs[1]))return;
  const activation=outputs.map(t=>Number(!equal(t,anchor))^Number(negative));
  const readings=experiment.readings;
  const contrasts=[0,1].map(b=>{
    const i=2*b+activation[0],j=2*b+activation[1];
    return {slot:b,i,j,before:[readings[i].actual],after:[readings[j].actual]};
  });
  return {outputs,edges:contrasts};
}
