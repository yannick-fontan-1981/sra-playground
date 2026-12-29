import test from 'node:test';
import assert from 'node:assert/strict';
import {successes} from '../../scripts/unified/admitted-games.mjs';
import {comparison,correspondence,firstDifference,normalize,physical} from '../../scripts/unified/teacher-views.mjs';

const frame=Array.from({length:8},(_,y)=>Array.from({length:8},(_,x)=>
  (x===1||x===2||x===5||x===6)&&y===2?7:x===1&&y===5?3:0));
const opening={frame,availableActionIds:[1,2,5,6],level:1,levelsCompleted:0,state:'NOT_FINISHED'};

test('A changed palette preserves a partition, merging inks does not',async()=>{
  const q=await correspondence(opening,'shift',()=>undefined);
  assert.equal(q.aligned,true);
  const collapse={...opening,frame:frame.map(r=>r.map(c=>c===3?7:c))};
  assert.notEqual(normalize(opening),normalize(collapse));
  assert.notEqual(normalize(opening),normalize({...opening,availableActionIds:[3,4,5,6]}));
});
test('Separate a missing spatial convention from a recovered one',async()=>{
  assert.equal((await correspondence(opening,'combined',()=>undefined)).aligned,false);
  let i=0;
  const result=await correspondence(opening,'combined',()=>++i===1?
    {right:[1,0],out:[0,1]}:{right:[0,1],out:[-1,0]});
  assert.equal(result.aligned,true);
  assert.equal(result.landmarks,'both');
});
test('Project a click and directional choice back exactly once',async()=>{
  const trial={view:'combined',steps:[{action:6,point:{x:34,y:16}},{action:2},
    {action:5},{action:'undo'},{action:'reset'}]};
  assert.deepEqual(await physical(trial),[[6,16,29],[4,null,null],[5,null,null],
    ['undo',null,null],['reset',null,null]]);
});
test('A different pixel of one mask is distinct from a peer or a different operation',()=>{
  assert.equal(firstDifference([6,1,2],[6,2,2],frame),'inside');
  assert.equal(firstDifference([6,1,2],[6,6,2],frame),'peer');
  assert.equal(firstDifference([6,1,2],[6,1,5],frame),'object');
  assert.equal(firstDifference([6,1,2],[6,4,4],frame),'unassigned');
  assert.equal(firstDifference([1],[2],frame),'direction');
  assert.equal(firstDifference([4],[5],frame),'operation');
  assert.equal(firstDifference([4],undefined,frame),'stop');
});
test('Aggregate only the full approved cohort, account for opposite changes',()=>{
  const one=successes.map((code,i)=>({code,levels:2,won:i?2:1,finished:i>0,cost:[1,4]}));
  const two=one.map((t,i)=>({...t,won:i===1?1:2,finished:i!==1,cost:[1,3]})).reverse();
  const result=comparison(one,two);
  assert.equal(result.added,1);assert.equal(result.dropped,1);
  assert.equal(result.common,118);assert.equal(result.after-result.before,-58);
  assert.throws(()=>comparison(one.slice(1),two.slice(1)));
  assert.throws(()=>comparison(one,[...two.slice(1),two[1]]));
});
