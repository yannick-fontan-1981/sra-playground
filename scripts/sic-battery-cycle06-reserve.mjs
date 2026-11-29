import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import * as candidate from '../src/sic/element-test-battery.ts';
import { seededDraw } from './p07-access/generator.mjs';

const [refPath,out]=process.argv.slice(2);
const reference=await import(pathToFileURL(resolve(refPath)));
const seed=1600812623, draws=seededDraw(seed);
const input=(action,risk,inverse)=>({command:{action_ref:action,data:{}},risk,
  prediction:'compare_the_observed_effect',...(inverse?{inverse:{action_ref:inverse,data:{}}}:{})});
const names=['motor','reverse','vary','restore','inspect'];
const target=['active','companion','button','obstruction'];
function scenario(id,condition){
  const offset=draws(names.length), labels=names.map((_,i)=>names[(offset+i)%names.length]);
  const known=draws(3)===0, reversible=known||draws(4)>0, causal=draws(2)===0, remaining=2+draws(5);
  return {id,condition,known,reversible,causal,remaining,labels};
}
function play(api,w){
  const [forward,back,change,restore,inspect]=w.labels;
  const motor=input(forward,'clear_step',w.reversible?back:undefined);
  const inverse=input(back,'clear_step');
  const switcher=input(change,'selection',restore);
  const unchanged=input(inspect,'unmeasured');
  const ungate=input(restore,'selection');
  const from='reference', alternate='varied', arrival='after_test';
  const m=api.emptyBattery();
  const row=(action,state=from)=>m.rows[state]?.results[api.inputKey(action.command)];
  const decision=(stimulus,state,anchor)=>({phase:'measure',from:state,anchor,command:stimulus.command,
    prediction:stimulus.prediction,recovery:'observed',alternatives:2,evidence:[state],inverse:stimulus.inverse});
  // The two arms receive the same measured reference and single-condition setup.
  api.recordElementTest(m,decision(motor,from,from),from,'after_reference','baseline',target,[motor,switcher,unchanged],['active:moved']);
  api.recordBatteryEdge(m,'after_reference',inverse.command,from,'known_initial_return');
  api.recordElementTest(m,decision(switcher,from,from),from,alternate,'varied',target,[motor,switcher,unchanged],['condition:changed'],w.condition);
  if(w.known){
    api.recordBatteryEdge(m,alternate,motor.command,arrival,'prior_return');
    api.recordBatteryEdge(m,arrival,inverse.command,alternate,'prior_inverse');
  }
  if(w.reversible)api.recordBatteryEdge(m,alternate,ungate.command,from,'physical_reverse');
  let state=alternate,checked=0,ticks=0,unsafe=0,formulated=0;
  while(state!==from&&ticks<w.remaining){
    const ops=state===alternate?[motor,ungate,unchanged]:[inverse,unchanged];
    const plan=api.planElementTest(m,state,ops,w.remaining-ticks,false,['current_state']);
    if(!plan) break;
    const action=plan.command.action_ref;
    const next=action===forward?arrival:action===restore&&w.reversible?from:action===back&&w.reversible?alternate:state;
    if(plan.comparison)formulated++;
    if(action===forward&&!w.reversible)unsafe++;
    api.recordElementTest(m,plan,state,next,'observed_'+ticks,target,ops,
      action===forward&&w.causal?['active:moved','distant:changed']:action===forward?['active:moved']:[],
      action===forward&&next!==state?'actor_position':undefined);
    ticks++;
    if(action===forward&&row(motor,alternate)?.comparison?.sameVisibleChanges===!w.causal)checked++;
    state=next;
  }
  return {won:checked>0&&state===from,ticks,unsafe,formulated};
}
const results={};
for(const condition of ['selected_actor','actor_position']){
 const sums={cases:512,reference:0,candidate:0,gained:0,lost:0,referenceUnsafe:0,candidateUnsafe:0,referenceProbes:0,candidateProbes:0};
 for(let i=0;i<sums.cases;i++){
  const w=scenario(i,condition),a=play(reference,w),b=play(candidate,w);
  sums.reference+=+a.won;sums.candidate+=+b.won;sums.gained+=+(!a.won&&b.won);sums.lost+=+(a.won&&!b.won);
  sums.referenceUnsafe+=a.unsafe;sums.candidateUnsafe+=b.unsafe;
  sums.referenceProbes+=a.formulated;sums.candidateProbes+=b.formulated;
  assert.ok(a.ticks<=w.remaining&&b.ticks<=w.remaining);
 }
 assert.equal(sums.candidate-sums.reference,sums.gained-sums.lost);
 results[condition]=sums;
}
writeFileSync(out,JSON.stringify({seed,results},null,2)+'\n',{flag:'wx'});
