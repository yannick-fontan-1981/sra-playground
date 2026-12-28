// Experimental model interface. An application can vary the scale and
// run one condition, or choose successive probes while their outcomes
// are still unknown. No inventory of expected answers is used here.
import {cells,trialSequence} from '../variation-programs.mjs';
export const questions=["abstraction","substitution","quantification","reciprocity","inversion","composition","decomposition","conditionality","temporality","variability","controllability","scale","transposition","recursion"];
const registry=new Map();
export function register(axis,variants){
  if(!questions.includes(axis)||registry.has(axis))throw Error('Unknown or duplicate question');
  const group=new Map();
  for(const [key,run] of Object.entries(variants)){
    const index=Number(key);
    if(!Number.isSafeInteger(index)||index<1||index>100||group.has(index)||
      typeof run!=='function'||!run.name)throw Error('Invalid procedure '+axis+'/'+key);
    group.set(index,run);
  }
  registry.set(axis,group);
}
export const variantsFor=axis=>new Map(registry.get(axis));
export function observe(axis,index,cell,{size=3,context={}}={}){
  const op=registry.get(axis)?.get(index);
  if(!op||!Number.isInteger(cell)||!cells[cell])throw Error('Unknown intervention');
  if(!Number.isInteger(size)||size<2||size>8)throw Error('Out of laboratory bounds');
  const [a,b]=cells[cell];
  const row=op(a,b,size,context);
  if(!row||row.value!==0&&row.value!==1||typeof row.label!=='string'||
      row.actual===undefined||row.expected===undefined)throw Error('Missing measurement '+axis+'/'+index);
  return {name:op.name,input:cell,...row};
}
export function investigate(axis,index,settings={}){
  const explore=cell=>observe(axis,index,cell,settings).value;
  return trialSequence(explore,settings);
}
