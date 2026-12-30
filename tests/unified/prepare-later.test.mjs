import test from 'node:test';
import assert from 'node:assert/strict';
import {schedules,pattern,analyseTrial,delayed} from '../../scripts/unified/prepare-later.mjs';
import {signature} from '../../scripts/unified/interventions.mjs';
test('moving a command across identical commands does not multiply the evidence',()=>{
  const a=[1,1,2,1,3,1].map(action=>({action,level:1}));
  assert.deepEqual(schedules(a,0,[1,2,3,4]).map(t=>t.slots),[[0,1],[2,3],[4]]);
  a[2].action='undo';
  assert.throws(()=>schedules(a,0,[1,2]));
});
test('credit before intervention and blocked recovery are not positive timing evidence',()=>{
  assert(!analyseTrial({at:1,history:[{credit:true}]},['x','y']).won);
  assert(!pattern([{won:false,blocked:'action'},{won:true}]).recovered);
  const r=pattern([{won:false},{won:true},{won:false}]);
  assert(r.recovered&&r.interiorOnly&&r.returns&&!r.first&&!r.last&&!r.every);
  assert(!pattern([]).every);
});
test('divergence beyond an apparently equal public state is not discarded',()=>{
  const q=analyseTrial({at:1,history:[{after:'A'},{after:'C'},{after:'X'}]},['B','C','D']);
  assert(q.diverged&&q.same&&!q.won);
});
test('retry the original prefix after a disputed public undo',async()=>{
  const frame=x=>({frame:[[x]],availableActionIds:[1,2],frames:[[[x]]],canUndo:true,
    levelsCompleted:0,level:1,state:'NOT_FINISHED'});
  const start=frame(0),key=signature(start),back=[];
  const b={expected:()=>key,costs:{undo:0,attempted:0},call:async k=>frame(k.action==='undo'?9:k.action),
    restore:async(i,s,rebuild)=>{back.push(rebuild);return {state:start}}};
  const row={steps:[{action:1,after:'a'},{action:2,after:'b'}]};
  const r=await delayed(b,row,start,{i:0,kept:['b']},{at:1,sequence:[1,0]},1,0,2);
  assert.deepEqual(back,[true]);assert.equal(r.trial.history.length,2);
  assert(!r.trial.won&&r.trial.inserted);
});
