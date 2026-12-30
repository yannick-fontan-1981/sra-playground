import test from 'node:test';
import assert from 'node:assert/strict';
import {alternatives,infer} from '../../scripts/unified/hidden-prefix.mjs';

test('An equally silent prefix can change another operation without affecting its own repetition',()=>{
  const v=infer(['x','x'],[['x','y'],['x','x']],'x');
  assert(v.transfers&&v.altered&&v.comparable&&v.identity);
  assert(!v.shared&&!v.repeated);
});
test('A common delay differs from dependence on the identity of the first gesture',()=>{
  const v=infer(['x','x','a'],[['y','z','a'],['y','z','a'],[null,null,null]],'x');
  assert(v.repeated&&v.shared&&v.comparable&&v.transfers);
  assert(!v.identity);
  const u=infer(['x','a'],[['y','a'],[null,null]],'x');
  assert(u.repeated&&u.altered&&!u.comparable&&!u.shared&&!u.identity);
  assert.throws(()=>infer(['x','x'],[['a',null],['x','x']],'x'));
});
test('Prioritize the next different command of the same modality, without crossing a level or a restoration',()=>{
  const t=(n,level=1)=>({action:6,level,point:{x:n,y:1}});
  const ex={availableActionIds:[1,6],frame:Array(8).fill(Array(8).fill(0))};
  const a=steps=>alternatives({steps},0,ex).map(s=>s.point.x);
  assert.deepEqual(a([t(2),t(2),t(5),t(6)]),[2,5,4]);
  assert.deepEqual(a([t(2),{action:'undo',level:1},t(5)]),[2,4,0]);
  assert.deepEqual(a([t(2),t(5,2)]),[2,4,0]);
});
