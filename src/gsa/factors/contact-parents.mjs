// The preferred law and the alternatives worth testing are different
// objects. Local evidence precedes a transferred tie-break. If every
// child disagrees with a measurement, revisit the common assumptions.
import {probe} from './inquiry-methods.mjs';
import {valueOfTests} from './decision-value.mjs';

const distinct=a=>[...new Set(a)];
export function updateSupport(loss,outputs,reply){
  if(reply==null)return 'unknown';
  if(loss.length!==outputs.length||outputs.some(v=>v==null))return 'unknown';
  if(!outputs.includes(reply))return 'outside';
  if(outputs.every(x=>x===reply))return 'common';
  for(const [i,v]of outputs.entries())if(v!==reply)loss[i]++;
  return 'informative';
}
export function alive(loss){
  const min=Math.min(...loss);
  return loss.flatMap((n,i)=>n===min?[i]:[]);
}
export function preferred(hypotheses,prior){
  let best=hypotheses[0];
  if(prior)for(const i of hypotheses)if(prior[i]>prior[best])best=i;
  return best;
}
export function extraQuestion(table,hypotheses,strategy='active',remaining=2){
  if(remaining<2||hypotheses.length<2)return;
  const proposals=table.filter(t=>hypotheses.every(h=>t.world[h]!=null)&&
    new Set(hypotheses.map(h=>t.world[h])).size>1);
  if(!proposals.length)return;
  if(strategy==='first')return proposals[0].input;
  const choices=proposals.map((_,input)=>({input,cost:1,restore:1}));
  const observe=(h,q)=>proposals[q.input].world[h];
  if(strategy==='active'){
    const representatives=new Map();
    for(const h of hypotheses){
      const key=JSON.stringify(proposals.map(t=>t.world[h]));
      if(!representatives.has(key))representatives.set(key,h);
    }
    const selected=probe({choices,hypotheses:[...representatives.values()],project:observe,remaining:remaining-1});
    if(selected)return proposals[selected.choice.input].input;
  }
  if(strategy==='decision'){
    const targets=proposals.map(t=>distinct(hypotheses.map(h=>t.actor[h])));
    const achieves=(h,answer,i)=>proposals[i].actor[h]===answer;
    const {best}=valueOfTests({hypotheses,targets,probes:choices,observe,achieves,remaining});
    if(best)return proposals[best.probe.input].input;
  }
}
