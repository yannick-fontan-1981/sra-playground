/** Compare the former single-plate representation and an adaptive conditional witness. */
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { compatibleConditions, conditionOutput, discriminatingConditionProbe } from '../src/sic/condition-composition.ts';
import { verifyWiring, wirings } from './sic-compositional-level-grid.mjs';
import { loadRosterPhysics } from './sic-roster-worlds.mjs';

const destination=process.argv[2];
assert.ok(destination,'Usage: node scripts/measure-sic-condition-composition.mjs receipt.json');
const core=await loadRosterPhysics();
const assignments=Array.from({length:16},(_,i)=>i);
const coverage=[];
const cache=new Map();

function learn(outputs) {
  const records=[];
  let laws=compatibleConditions(4,records);
  while(laws.length>1){
    const probe=discriminatingConditionProbe(laws,assignments);
    assert.ok(probe);
    const inputs=probe.inputs;
    records.push({inputs,output:outputs[inputs],reference:'measured-assignment-'+inputs});
    laws=compatibleConditions(4,records);
  }
  assert.equal(laws.length,1);
  const untouched=assignments.filter(input=>!records.some(row=>row.inputs===input));
  assert.ok(untouched.length);
  assert.ok(untouched.every(input=>conditionOutput(laws[0],input)===outputs[input]));
  const contradicted=compatibleConditions(4,[...records,{inputs:records[0].inputs,
    output:!records[0].output,reference:'later-contrary-return'}]);
  assert.equal(contradicted.length,0);
  const unary=compatibleConditions(4,[]);
  return {probes:records.length,heldOut:untouched.length,
    singleton:unary.some(law=>(law.mask&(law.mask-1))===0&&assignments.every(input=>conditionOutput(law,input)===outputs[input]))};
}

for(let actors=1;actors<=5;actors++){
  const stat={actors,scenes:0,effects:0,singletonRepresentable:0,compoundRecovered:0,
    probes:0,maxProbes:0,heldOut:0,contradictionsRejected:0};
  for(const columns of wirings(actors)){
    const {truth}=verifyWiring(core,actors,columns);
    stat.scenes++;
    for(let i=0;i<actors;i++)for(const polarity of [true,false]) {
      const outputs=truth.map(mask=>polarity===Boolean(mask&(1<<i)));
      const signature=outputs.map(Number).join('');
      let learned=cache.get(signature);
      if(!learned){learned=learn(outputs);cache.set(signature,learned);}
      stat.effects++;
      stat.singletonRepresentable+=Number(learned.singleton);
      stat.compoundRecovered+=Number(!learned.singleton);
      stat.probes+=learned.probes;
      stat.maxProbes=Math.max(stat.maxProbes,learned.probes);
      stat.heldOut+=learned.heldOut;
      stat.contradictionsRejected++;
    }
  }
  coverage.push(stat);
}
const totals=Object.fromEntries(['scenes','effects','singletonRepresentable','compoundRecovered','probes','heldOut','contradictionsRejected']
  .map(key=>[key,coverage.reduce((sum,row)=>sum+row[key],0)]));
const receipt={coverage,totals,uniqueTruthTables:cache.size};
await writeFile(destination,JSON.stringify(receipt,null,2)+'\n');
console.log(JSON.stringify({totals,uniqueTruthTables:cache.size,maxProbes:Math.max(...coverage.map(row=>row.maxProbes))}));
