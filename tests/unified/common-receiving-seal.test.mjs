import test from 'node:test';
import assert from 'node:assert/strict';
import {digest} from '../../scripts/unified/harness.mjs';
import {publicBoard} from '../../scripts/unified/handover-probe.mjs';
import {observationSeal} from '../../scripts/unified/rescue.mjs';

test('handoff before the first credit seals the received frame, menu and public outcome',()=>{
  const x={frame:[[6]],level:1,levelsCompleted:0,state:'NOT_FINISHED',availableActionIds:[4,6]};
  const board=publicBoard({...x,levelCount:8,frames:[[[3]],x.frame],canUndo:true},0,false);
  assert.equal(observationSeal(board),digest(x));
  assert.notEqual(observationSeal({...board,frame:[[3]]}),digest(x));
  assert.notEqual(observationSeal({...board,availableActionIds:[6,4]}),digest(x));
  assert.notEqual(observationSeal({...board,state:'GAME_OVER'}),digest(x));
});
test('a delegate can replay several levels without changing a single public observation seal',()=>{
  const x={frame:[[7,3]],level:6,levelsCompleted:5,state:'NOT_FINISHED',availableActionIds:[2]};
  for(const offset of [1,3,5]){
    const board=publicBoard({...x,levelCount:8},offset,true);
    assert.equal(observationSeal(board,offset),digest(x));
    assert.notEqual(observationSeal(board,offset-1),digest(x));
  }
  assert.throws(()=>observationSeal(x,-1));
});