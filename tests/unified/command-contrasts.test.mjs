import test from 'node:test';
import assert from 'node:assert/strict';
import {exposure,scope} from '../../src/gsa/factors/reaction.mjs';
import {encode} from '../../src/gsa/factors/induction.mjs';
import {conditions} from '../../src/gsa/factors/permission.mjs';
import {diff,pairs,verify,prioritiesFor} from '../../scripts/unified/teach-reactions.mjs';
import {read,evidence} from '../../scripts/unified/harness.mjs';

test('a simultaneous response may have a shared region and a region distinctive to one command',()=>{
  const initial='0'.repeat(25);
  const vary=values=>[...initial].map((k,i)=>values[i]??k).join('');
  const outcome=vary({0:1,6:1,7:1,8:1});
  const a=vary({6:1,7:1});
  const b=vary({6:1,7:3,8:2});
  assert.deepEqual(diff(initial,5,outcome,[a,b]),{interior:3,shared:1,unique:1});
  assert.deepEqual(diff(initial,5,outcome,[]),{interior:3});
  assert.throws(()=>diff(initial,5,outcome,[a.slice(1)]));
});
test('a command context does not depend on enumeration order, chosen action or outcome',()=>{
  const x={d:1,permit:true,pattern:encode({confirmed:true},conditions)};
  const y={d:1,permit:false,pattern:encode({refused:true,confirmed:true},conditions)};
  assert.equal(exposure([x,y]),exposure([{...y,from:'teacher',outcome:'stay'},x]));
  assert.equal(exposure([x,y]),encode({plural:true,permitted:true,mixed:true,refusal:true,
    confirmed:true,certain:true,distinct:true},scope));
  assert.throws(()=>exposure([]));
  assert.throws(()=>exposure([{pattern:2**30,permit:false}]));
  assert.equal(scope.length,new Set(scope).size);
  assert(scope.length<=30);
});
test('immobility and a distinctive edit have separate tests, even without teacher preference',()=>{
  const deltas={rows:[{i:1,d:1,alternatives:1,controllers:2,stayed:2,unique:1},
    {i:1,d:2,alternatives:1,controllers:2,stayed:1,moved:1,unique:1}]};
  const actions=[{d:1,permit:false,pattern:1},{d:2,permit:true,pattern:0}];
  const witness={records:[{i:1,predictions:[{actions},{actions}]}]};
  const r=pairs(deltas,witness);
  assert.equal(r.selected.length,0);
  assert.equal(r.different.length,0);
  assert.equal(r.beyond.length,0);
  assert.equal(r.stationary.length,1);
  assert.deepEqual(r.stationary[0].yes,r.movement[0].no);
  assert.deepEqual(r.stationary[0].no,r.movement[0].yes);
});
test('reconstruct contrasts by excluded group and reject mislabelled stationary examples',()=>{
  const r=read(evidence+'U90-contrasts.json.gz');
  verify(r);
  assert(r.rank.stationary.worlds>1);
  for(const f of r.folds){
    assert(f.test.every(c=>!f.donors.includes(c)));
    assert.deepEqual(prioritiesFor(f.test[0],'stationary'),f.models.stationary);
  }
  const x=Object.values(r.rows).flatMap(t=>t.rows).find(t=>t.stayed===t.controllers);
  x.stayed--;
  assert.throws(()=>verify(r));
});
