// Withhold the test input, expose other simultaneous changes if the
// protocol permits it. A control variant changes only at the held-out
// input. No test on a different input can rule it out.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {save,digest} from './harness.mjs';
import {contexts,consult} from './scope-intervention.mjs';
import {mechanisms,response} from '../../src/gsa/factors/variation-programs.mjs';
import {JointChange} from '../../src/gsa/factors/unseen-crossings.mjs';

export const fields=['first','second','otherFirst','otherSecond'];
const single=[...contexts(1),...contexts(2)],original=contexts(0),combined=contexts(3);
export function opportunities(bits,assignment){
  const ask=f=>!!response(bits,assignment&1?f.otherFirst:f.first,assignment&2?f.otherSecond:f.second);
  const plan=consult(ask,'paired');
  assert.equal(plan.remaining,1);
  const earlier=plan.used.map(i=>single[i]);
  const items=combined.map((facts,i)=>({facts,prediction:plan.predicted[i],cost:1,restore:1}));
  return {ask,plan,earlier,items};
}
export function challenge({earlier,items,ask},i,policy,mode){
  const target=items[i];
  const actual=t=>{
    const base=ask(t.facts);
    if(mode==='reverse')return !base;
    if(mode==='enable')return true;
    if(mode==='suppress')return false;
    if(mode==='singular'&&target===t)return !base;
    return base;
  };
  const study=new JointChange(fields,original,earlier,[target]);
  assert.equal(study.rivals.length,4);
  let value=target.prediction,paid=0;
  if(policy!=='inherit'){
    const probes=policy==='observe'?items.filter(t=>t!==target):[];
    const request=study.advise([target],probes,3,1)?.best;
    if(request){
      const t=request.probe;assert.notEqual(t,target);
      assert.notDeepEqual(t.facts,target.facts);
      study.record(t,actual(t));paid=request.cost;
    }
    value=study.forecast(target);
  }
  return {paid,value,actual:actual(target)};
}
export function run(){
  const arms={},rows=[];
  for(const bits of Object.keys(mechanisms))for(let assignment=0;assignment<4;assignment++){
    const system=opportunities(bits,assignment);
    for(const [i]of system.items.entries()){
      for(const mode of ['inherit','reverse','enable','suppress','singular']){
        const group=arms[mode]??={};
        for(const policy of ['inherit','suspend','observe']){
          const result=challenge(system,i,policy,mode);
          const stats=group[policy]??={trials:0,paid:0,correct:0,wrong:0,unknown:0};
          stats.trials++;stats.paid+=result.paid;
          const key=result.value==null?'unknown':result.value===result.actual?'correct':'wrong';
          stats[key]++;
          rows.push({bits,assignment,i,mode,policy,...result});
        }
      }
    }
  }
  return {scope:'40 distinct structural cases from U404b, four leave-one-input-out folds per case, shared initial observations and paid single-factor probes. Additional cost means one joint measurement plus restoration, if selected. All predictions precede disclosure of their test outcome. Singular is an indistinguishable counterexample on the held-out input only.',
    hash:digest(rows),arms};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const report=run();save(process.argv[2],report);console.log(JSON.stringify(report.arms));
}
