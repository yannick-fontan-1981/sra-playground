// Constructed consistency and fault-injection checks. These inputs
// are generated from the proposed laws and are never native evidence.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {catalogue,shortlist,proofKey,unpack} from './variation-selection.mjs';
import {linkedExperiment} from '../../src/gsa/factors/linked-experiments.mjs';

export function requirements(transmission){
  const rules=JSON.parse(readFileSync('docs/unified/distillation/variations/feasibility.json','utf8'));
  assert.deepEqual(Object.keys(rules).sort(),Object.keys(transmission.types).sort());
  const texts=new Set();
  for(const record of Object.values(rules))for(const field of ['identity','off','on']){
    const t=record[field];
    assert(typeof t==='string'&&t.length>=32&&!texts.has(t));
    texts.add(t);
  }
  return rules;
}

// Use the interventions and raw binary tables, not either of the
// forecast arrays under audit. Construct both counterfactual branches.
export function specimen({source,target,left,right,negative}){
  const result=(bits,input)=>({input,access:true,observed:Number(bits[input])});
  const condition=i=>Number(source[2*left+i])^Number(negative);
  const arms=[0,1].map(i=>({
    source:result(source,2*left+i),
    primary:result(target,2*right+condition(i)),
    fixed:result(target,2*right+condition(0)),
    boundary:result(target,2*(1-right)+condition(i))
  }));
  return {shared:true,held:true,arms};
}
export function qualify(catalog,selection){
  const {summary,blocks,proofs,transmission}=selection;
  const guards=requirements(transmission);
  const digest=createHash('sha256'),totals={consistent:0,open:0,blocked:0,refuted:0,incompatible:0};
  const examine=(proof,experiment,status,stage,i)=>{
    const outcome=linkedExperiment(proof,experiment);
    if(outcome.status!==status||stage!==undefined&&(outcome.stage!==stage||outcome.arm!==i))
      throw Error(JSON.stringify({status,stage,i,outcome}));
    totals[status]++;
  };
  const byType={};
  for(const {w,z,codes,role,start} of blocks){
    const {out,neg}=catalog.entries[w].p;
    assert.equal(catalog.entries[z].p.accept,out);
    assert(guards[out]);
    byType[out]=(byType[out]??0)+codes.length;
    for(const [j,n] of codes.entries()){
      const [a,b]=unpack(n),source=catalog.map.get(a).bits,target=catalog.map.get(b).bits;
      const proof=proofs[proofKey(source,target,neg,role)];
      const {left,right}=proof;
      const specimenData=specimen({source,target,left,right,negative:neg});
      examine(proof,specimenData,'consistent');
      digest.update(JSON.stringify([start+j,w,z,role,out,n,specimenData]));
      for(const [i,arm] of specimenData.arms.entries())for(const stage of ['source','primary','fixed','boundary']){
        const trial=arm[stage],{observed,input}=trial;
        trial.observed=null;
        examine(proof,specimenData,'open',stage,i);
        trial.access=false;
        examine(proof,specimenData,'blocked',stage,i);
        trial.access=true;
        trial.observed=1-observed;
        examine(proof,specimenData,'refuted',stage,i);
        trial.observed=observed;
        trial.input=input^1;
        examine(proof,specimenData,'incompatible',stage,i);
        trial.input=input;
      }
    }
  }
  assert.deepEqual(byType,summary.stats.byType);
  return {scope:'Constructed interventions only. No observations gathered from the native panel.',
    selection:summary.selection,requirements:createHash('sha256').update(JSON.stringify(guards)).digest('hex'),
    constructedArms:summary.stats.retained*8,totals,byType,inputs:digest.digest('hex')};
}
if(import.meta.main){
  const [mode,name]=process.argv.slice(2);
  assert(['--save','--check'].includes(mode));
  assert.match(name,/^U\d+[a-z]*$/);
  const path='docs/unified/evidence/'+name+'-feasibility.json';
  const catalog=catalogue(),result=qualify(catalog,shortlist({catalog}));
  if(mode==='--save')writeFileSync(path,JSON.stringify(result,null,2)+'\n',{flag:'wx'});
  else assert.deepEqual(result,JSON.parse(readFileSync(path,'utf8')));
  console.log(result.totals,result.inputs);
}
