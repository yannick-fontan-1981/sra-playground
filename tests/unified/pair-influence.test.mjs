import test from 'node:test';
import assert from 'node:assert/strict';
import {force,connection,positions} from '../../src/gsa/chamber-grid.mjs';
import {fitSigns} from '../../src/gsa/pair-influence.mjs';

test('the same relation has opposite incidences and may appear on either axis',()=>{
  assert.equal(connection(9,4),connection(4,9));
  const m={effects:[[[[0,1]],[]],[[[0,-1]],[]],[[],[[0,1]]]]};
  assert.deepEqual(positions(m,[-1]),[[-1,0],[1,0],[0,-1]]);
  assert.deepEqual(positions(m,[1]),[[1,0],[-1,0],[0,1]]);
});
test('the two explanations of a centered position must compete across rooms',()=>{
  const m={rooms:[{id:0,target:[0,0]},{id:1,target:[-1,0]}],
    effects:[[[[0,1],[1,-1]],[]],[[[1,-1]],[]]],signs:[-1,-1]};
  const p=fitSigns(m);
  assert.equal(p.cost,2);
  assert.deepEqual(p.goal,[1,1]);
  assert.equal(p.clauses[0].possible.length,2);
  assert.equal(force(m.effects[0][0],[1,-1]),1);
  delete m.rooms[1].target;
  assert.equal(fitSigns(m).cost,0);
});
test('a shared relation is not two independent controls',()=>{
  const m={rooms:[{id:0,target:[1,0]},{id:1,target:[1,0]}],
    effects:[[[[0,1]],[]],[[[0,-1]],[]]],signs:[-1]};
  assert.equal(fitSigns(m),undefined);
});
