// Reconstruct the region and the local penalty from the actual prefix.
import assert from 'node:assert/strict';
import { compare } from './contrasts.mjs';
import { study } from './treatments.mjs';
import { replay } from './replay.mjs';
import { evidence, read, sum } from './harness.mjs';
import { inspect } from './panel.mjs';
import { bankKeys,treatment } from './restrict.mjs';
import { forPilot } from './registry.mjs';
import { flatten, regions } from '../../src/gsa/interaction-evidence.mjs';

const spec=study('reliability'),label='U59h-controls';
function describe(r){
  return {tests:r.lessons.map(l=>{
    const i=Number(l.ticket.split('/').at(-1))-1;
    const {changed,point}=r.steps[i];
    assert.equal(r.unified.decisions[i].strategy,'taught-inquiry');
    return {i,changed,point,...l};
  })};
}
await compare(label,spec.cases,spec.reference,spec.groups,describe,{allTraces:true});
const dir=evidence+label;
const report=read(dir+'.json'),proof=read(dir+'-replay.json.gz');
for(const [j,packet]of read(dir+'.json.gz').entries()){
  const r=inspect(packet),table=await forPilot(treatment(r.policy,true),r.code);
  const {contrastWhenStill:contrast}=table[bankKeys.effects];
  const trials=report.trace[j].tests;
  let samples=[];
  const result=await replay(r,(before,after,i,step)=>{
    if(i&&r.steps[i-1].level!==step.level)samples=[];
    const lesson=trials.find(t=>t.i===i);
    if(step.point){
      const {labels,parts}=regions(flatten(before.frame));
      const features=parts[labels[step.point.x+before.frame[0].length*step.point.y]].features;
      if(lesson){
        assert.deepEqual(features,lesson.features);
        const overlaps=samples.map(xs=>features.filter(x=>xs.includes(x)).length/features.length);
        assert.equal(lesson.overlap??0,contrast?Math.max(0,...overlaps):0);
      }
      if(!step.changed)samples.push(features);
    }
    if(step.changed)samples=[];
  });
  assert.equal(result.physical,proof.runs[j].physical);
  console.log(r.code,r.view,r.policy,r.won,r.steps.length,
    trials.filter(t=>t.overlap).length,trials.filter(t=>t.point&&t.changed).length);
}
console.log(proof.records,proof.distinct,proof.steps,proof.executed,sum(report.comparisons,x=>x.ms),
  Math.round(sum(report.comparisons,x=>x.cpuMs)));
