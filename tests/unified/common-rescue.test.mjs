import {test} from 'node:test';
import assert from 'node:assert/strict';
import {tailBudget,accountFrom} from '../../scripts/unified/rescue.mjs';
import {registry} from '../../scripts/unified/discovery-roster.mjs';

test('the residual balance may only decrease, including mid-level',()=>{
  for(const t of registry){
    const budgets=Array(t.levels).fill(7);
    for(let i=0;i<t.levels;i++)for(let paid=0;paid<7;paid++){
      const left=tailBudget(budgets,i,paid);
      assert.equal(left.length,t.levels-i);
      assert.equal(left[0]+paid,budgets[i]);
      assert.deepEqual(left.slice(1),budgets.slice(i+1));
    }
  }
  assert.throws(()=>tailBudget([2,3],1,3));
  assert.throws(()=>tailBudget([2,3],2,0));
});
test('only the accounting origin changes when a fresh reference takes over',()=>{
  const x=Object.freeze({frame:[[1,2]],level:4,levelsCompleted:3,levelCount:7,
    state:'NOT_FINISHED',availableActionIds:[2,3],canUndo:false});
  assert.deepEqual(accountFrom(x,0),x);
  assert.deepEqual(accountFrom(x,3),{...x,level:1,levelsCompleted:0,levelCount:4});
  assert.equal(accountFrom(x,3).frame,x.frame);
  assert.throws(()=>accountFrom(x,5));
});

import {rescuePolicy} from '../../scripts/unified/rescue.mjs';
import {check,read} from '../../scripts/unified/harness.mjs';
test('receipts identify the real historical authority on every native undo',()=>{
  const h=read('docs/unified/evidence/U722b-intact.json.gz');
  const withUndo=h.run.records.filter(t=>t.steps.some(s=>s.action==='undo'));
  assert.equal(withUndo.length,2);
  for(const row of withUndo){
    assert.throws(()=>check({...row,policy:'experimental-rescue'}));
    check({...row,policy:rescuePolicy});
  }
});
