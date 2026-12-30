import {test} from 'node:test';
import assert from 'node:assert/strict';
import {draw,audit} from '../../scripts/unified/sample-repetitions.mjs';
import {alternative} from '../../scripts/unified/extra-repetition.mjs';

test('sampling depends only on the index at which the movement occurred',()=>{
  const items=Array.from({length:28},(_,i)=>({i,kind:i%3?'move':'point',correct:i%2===0}));
  const p={phase:'sample',sample:4},chosen=draw(items,p);
  assert.equal(chosen.length,4);
  assert(chosen.every(i=>items[i].kind==='move'));
  assert.deepEqual(chosen,draw(items.toReversed().map(t=>({...t,correct:!t.correct})),p));
  assert.throws(()=>draw(items.concat(items),p));
  assert.throws(()=>draw(items,{sample:0}));
});
test('a fork never uses a suffix in a different level',()=>{
  const steps=[{action:1,level:1,after:'x'},{action:1,level:1,after:'y'},{action:2,level:1,after:'z'},{action:3,level:2}];
  const skip=alternative(steps,{i:0,kind:'move',correct:true});
  assert.deepEqual(skip.sequence,[2]);
  const add=alternative(steps,{i:1,kind:'move',correct:false});
  assert.deepEqual(add.sequence,[1,2]);
  assert.throws(()=>alternative(steps,{i:2,kind:'move',correct:false}));
  const result={...skip,i:0,history:[{k:2,before:'x',after:'z',credit:true,same:true}],won:true,reason:'credit',allowance:1};
  audit({steps},result,skip);
  assert.throws(()=>audit({steps},{...result,won:false},skip));
  assert.throws(()=>audit({steps},{...result,history:[{...result.history[0],before:'y'}]},skip));
});
