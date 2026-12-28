import {controller} from '../../src/gsa/controller.mjs';
import {replay} from './method-controller.mjs';
import {save} from './principles.mjs';
import M33 from '../../docs/meta/M33.json' with {type:'json'};
import assert from 'node:assert/strict';
const load=checkpoint=>controller(true,true,true,true,'investigate-principles',undefined,checkpoint);
const rows=[];
let agent=load();
const compact=t=>t.steps.map(({source,command,status,after})=>({source,command,status,after}));
for(const row of M33.rows.filter(r=>r.index===0||r.live.steps.some(s=>s.comparison?.review.stored))){
  const trace=await replay(agent,row,row.live.steps.length);
  assert.deepEqual(compact(trace),compact(row.live));
  const after=agent.methodCheckpoint();
  rows.push({index:row.index,prefix:row.prefix,trace,phase:trace.steps.at(-1).principleReview?.review.state.phase});
  if(rows.at(-1).phase==='trial')agent=load(JSON.parse(JSON.stringify(after)));
}
const checkpoint=agent.methodCheckpoint();
assert.deepEqual(checkpoint.principles,M33.final.principles);
const target={code:'SS13',level:1,first:'ACTION2'};
const active=await replay(load(checkpoint),target,3);
const withdrawn=await replay(load(checkpoint.methods),target,4);
for(const t of [active,withdrawn]){
  const last=t.steps.at(-1);
  assert.equal(last.status,'local-response-supported');
  assert.deepEqual(last.centre,last.after);
}
assert.equal(active.steps[1].source,withdrawn.steps[1].source);
assert.notEqual(active.steps[1].command,withdrawn.steps[1].command);
console.log(rows.map(r=>[r.index,r.phase]),active.steps.map(t=>t.command),withdrawn.steps.map(t=>t.command));
save('M34',{rows,checkpoint,active,withdrawn});
