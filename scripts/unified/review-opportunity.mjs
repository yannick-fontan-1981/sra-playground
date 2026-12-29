// Matched interventions from the admitted histories only. The exercise
// presents each best prior choice once as the initial suggestion. This
// avoids disclosing the historical selection through the order of options.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,evidence} from './harness.mjs';
import {approved,stream} from './semantic-choice-audit.mjs';
import {SuccessGrammar,describeEvent,sequenceSupport,resolveOpportunity} from '../../src/gsa/factors/success-grammar.mjs';
import {features,assess,nextContext} from '../../src/gsa/factors/response-learning.mjs';
import {fixed} from './history-grammar.mjs';

const measures=()=>({comparisons:0,positive:0,top:0,offeredTerminal:0,found:0,gains:0,losses:0,
  better:0,worse:0,changed:0,terminalGained:0,terminalLost:0});
export function compareOpportunity(r,prior,rows,values,limit){
  const high=Math.max(...values),best=Math.max(...prior);
  if(high===Math.min(...values))return;
  const pool=rows.map((q,i)=>i).filter(i=>prior[i]===best);
  if(pool.length<2)return;
  const scores=rows.map(sequenceSupport);
  r.comparisons++;r.positive+=Number(best>.5);r.offeredTerminal+=Number(high===2);
  for(const i of pool){
    const available=pool.filter(j=>j===i||rows[j].depthSeen&&scores[j]-scores[i]>.22&&
      (!limit||resolveOpportunity(best,rows[i],rows[j])));
    const max=Math.max(...available.map(j=>scores[j]));
    const selected=available.filter(j=>scores[j]===max);
    const weight=1/pool.length/selected.length;
    for(const j of selected){
      r.changed+=weight*Number(i!==j);r.top+=weight*Number(values[j]===high);
      r.found+=weight*Number(values[j]===2);
      r.gains+=weight*Number(values[i]!==high&&values[j]===high);
      r.losses+=weight*Number(values[i]===high&&values[j]!==high);
      r.better+=weight*Number(values[i]<values[j]);r.worse+=weight*Number(values[i]>values[j]);
      r.terminalGained+=weight*Number(values[i]!==2&&values[j]===2);
      r.terminalLost+=weight*Number(values[i]===2&&values[j]!==2);
    }
  }
}
export function measure(cases){
  const free=measures(),protectedResponse=measures();
  for(const item of cases){
    const grammar=new SuccessGrammar(),lesson=fixed(item.source.code);
    let previous;
    stream(item,true,({v,options,n,credit})=>{
      if(!v.previous){previous=undefined;grammar.boundary()}
      const contexts=options.map(t=>features(v.scene,t.c,previous));
      const values=options.map(t=>t.value);
      if(grammar.witnesses&&Math.max(...values)>Math.min(...values)){
        const prior=contexts.map(t=>assess(lesson,undefined,t).fixed);
        const memory=options.map(t=>grammar.forecast(describeEvent(v,t.c,t.claims)));
        compareOpportunity(free,prior,memory,values,false);
        compareOpportunity(protectedResponse,prior,memory,values,true);
      }
      const a=options[0];
      grammar.observe(v,a.c,a.claims,n,credit,a.value===-1);
      previous=nextContext(contexts[0],a.value>0,previous);
    });
  }
  return {scope:'Ties on paired, admitted interventions after credit. No access to decision costs.',free,protectedResponse};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const r=measure(approved()),file=evidence+'U362a-choices.json';
  console.log(JSON.stringify(r));
  if(process.argv.includes('--save'))save(file,r);
  else assert.deepEqual(read(file),r);
}
