// Matched interventions on a teaching prefix. The control changes only the
// relation learned on the last step, or the state offered for planning.
// An empty result is evidence about this bounded search, never impossibility.
import assert from 'node:assert/strict';
import {read,save,digest,game} from './harness.mjs';
import {prompt} from './teaching-cycle.mjs';
import {reference,archive} from './teaching-sources.mjs';
import {Projection,initialMemory} from './teaching-motion.mjs';
import {bridgePlan} from '../../src/gsa/factors/relay.mjs';
import {wins} from '../../src/gsa/factors/processes.mjs';
import {decode} from './distill-records.mjs';

function without(g,removed){
  return {...g,
    conditions:g.conditions.map(c=>({...c,linked:c.linked.filter(t=>!removed.has(t.i))})),
    barrier:g.barrier.map((v,i)=>removed.has(i)?undefined:v),
    gates:g.gates.filter(t=>!removed.has(t.i))};
}
function plan(probe,removed,left,restart){
  const {scene,state,menu,confirmed}=probe;
  const g=removed?without(scene,removed):scene;
  const start=restart?g.base:state;
  const rules=g.tones.map(c=>confirmed.get(c));
  assert(rules.every(Boolean));
  const cost={expanded:0};
  const budget=left-Number(restart);
  const result=bridgePlan(g,start,rules,budget,menu,{cost});
  let at=start;
  const path=result?.path.map(({command:d,edge})=>{
    const gesture=d<0?g.cells[at.agents[-1-d]].source:d;
    at=edge.state;return gesture;
  });
  if(path)assert(wins(g,at)&&path.length<=budget);
  return {memory:!removed,restart,budget,start:digest(start),rules:digest(rules),
    expanded:cost.expanded,found:!!path,path,spec:result?.spec};
}
export function restoring(test){
  const {source:r,trace}=test,c=r.code;
  const simulator=new Projection(initialMemory(c));
  let last,first=0;
  const trials=[];
  for(const [i,step]of r.steps.entries()){
    const b=prompt(test,i);b.alternatives=[];
    if(!i||step.level!==r.steps[i-1].level)first=i;
    const f=simulator.start(b),current=trace.events[i];
    const next={alternatives:[],credit:current.credit,
      frame:!current.credit&&decode(trace.events[i+1].frame,current.w)};
    if(f.reset){
      const x=simulator.probe;
      const removed=new Set(last?.feedback?.revealed);
      assert(removed.size&&x.recent);
      const links=x.scene.conditions.flatMap(c=>c.linked.filter(t=>removed.has(t.i))
        .map(t=>({from:c.plates,to:t.i})));
      assert.equal(links.length,removed.size);
      const left=game.get(c).budgets[b.level-1]-(i-first);
      const observations=[];
      for(const memory of [false,true])for(const reset of [false,true])
        observations.push(plan(x,memory?undefined:removed,left,reset));
      assert.equal(new Set(observations.map(t=>t.rules)).size,1);
      for(const restart of [false,true])
        assert.equal(new Set(observations.filter(t=>t.restart===restart).map(t=>t.start)).size,1);
      const offer=x.recovery({canReset:true,left},{hash:prompt(test,first).before});
      const candidate=observations.at(-1);
      assert.equal(offer?.host,'reset');
      assert.deepEqual(offer.question.relay,candidate.spec);
      const result=simulator.finish(b,next,f);
      assert.equal(f.opening,result.reset);
      assert.equal(step.after,prompt(test,first).before);
      const actual=r.steps.slice(i+1).filter(t=>t.level===b.level);
      assert.deepEqual(candidate.path,actual.map(t=>t.point?[t.point.x,t.point.y]:t.action));
      assert(trace.events[i+actual.length].credit);
      const [a,d,e,h]=observations.map(t=>Number(t.found));
      trials.push({index:i+1,level:b.level,gesture:i-first+1,links,observations,
        agreement:actual.length,restored:step.after,decision:b.before,interaction:h-e-d+a});
      break;
    }
    last=simulator.finish(b,next,f);
  }
  return {source:r.hash,code:c,trials};
}
if(import.meta.main){
  const [mode,code]=process.argv.slice(2);
  const file=archive+'offers/'+code+'-recovery.json';
  const result=restoring(reference(code));
  assert(result.trials.length);
  if(mode==='--write')save(file,result);
  else{assert.equal(mode,'--check');assert.deepEqual(JSON.parse(JSON.stringify(result)),read(file))}
  for(const r of result.trials)console.log({code,gesture:r.gesture,agreement:r.agreement,
    interaction:r.interaction,expanded:r.observations.map(t=>t.expanded)});
}
