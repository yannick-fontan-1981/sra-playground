// Independent execution of the symbolic predictions. Cases are
// generated outside the player and never used as training examples.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {save,digest} from './harness.mjs';
import {instance,seeds,development,reserved} from './demand-scenes.mjs';
import {composeMotion} from '../../src/gsa/factors/participant-plans.mjs';
import {constructPlan} from '../../src/gsa/factors/construct-plan.mjs';

export function verify(d,state,steps,remaining){
  if(!steps)return false;
  assert(steps.length<=remaining);
  for(const step of steps){
    const observed=d.shift(state,step.op);
    assert.deepEqual(observed,step.state);
    state=observed;
  }
  assert(d.accepts(state));
  return true;
}
const arms={
  reference:{},active:{},breadth:{breadth:true},
  noInverse:{noInverse:true},noMeans:{noMeans:true},
  assisted:{noInverse:true}
};
export function runCase(kind,seed,extra,arm){
  const {domain:d,state,remaining,possible,assistance}=instance(kind,{seed,extra});
  assert(Object.hasOwn(arms,arm));
  const options={remaining,...arms[arm]};
  if(arm==='assisted'){
    assert(!seed&&kind==='release'&&assistance.vacant.length===1);
    // Give one environmental condition. The actor, route and destination
    // of the intervention must still be found in the current episode.
    options.supplied=assistance;
  }
  const cpu=process.cpuUsage();
  const {steps,method,meter,log}=(arm==='reference'?composeMotion:constructPlan)(d,state,options);
  const time=process.cpuUsage(cpu);
  const solved=verify(d,state,steps,remaining);
  assert(!solved||possible);
  return {kind,seed,extra,arm,possible,solved,method,meter,
    cpuUs:time.system+time.user,steps:steps?.map(t=>t.op),log};
}
export function laboratory(holdout=false){
  const cases=holdout?[...development,...reserved]:development;
  const rows=[];
  for(const kind of cases)for(const seed of holdout?seeds:[0])for(const extra of [0,100]){
    for(const arm of Object.keys(arms)){
      if(arm==='assisted'&&(seed||kind!=='release'))continue;
      // Bound exhaustive search on inflated scenes. Those controls
      // retain the same gesture and node limits on the base scenes.
      if(extra&&arm!=='active')continue;
      rows.push(runCase(kind,seed,extra,arm));
    }
  }
  const summary={};
  for(const arm of Object.keys(arms)){
    const group=rows.filter(t=>t.arm===arm);
    if(!group.length)continue;
    const n=pred=>group.filter(pred).length;
    summary[arm]={possible:n(t=>t.possible),solved:n(t=>t.solved),negative:n(t=>!t.possible),
      cut:n(t=>t.meter.cut),peak:Math.max(...group.map(t=>t.meter.expanded)),
      auxiliary:Math.max(...group.map(t=>t.meter.work))};
  }
  return {holdout,summary,hash:digest(rows.map(({cpuUs,...row})=>row)),rows};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [which,path]=process.argv.slice(2);
  assert(['development','reserved'].includes(which));
  const result=laboratory(which==='reserved');
  save(path,result);console.log(result.summary,result.hash);
}
