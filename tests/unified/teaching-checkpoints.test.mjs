import test from 'node:test';
import assert from 'node:assert/strict';
import {isolateGroup,handover,checkpoints} from '../../src/gsa/factors/checkpoints.mjs';
import {localIndicators} from '../../src/gsa/factors/occupation.mjs';

test('a recovered excursion does not remove the evidence against immediate validation',()=>{
  const a=[{at:4,holds:false},{at:5,holds:true}];
  const proof=checkpoints(a,{observed:true,end:false});
  assert.deepEqual(proof.refutes,['immediate']);
  assert.equal(proof.firstViolation,4);
  assert.equal(proof.recovery,5);
  assert.deepEqual(checkpoints(a.slice(0,1),{observed:false,end:false}).refutes,['final']);
  assert.deepEqual(checkpoints(a.slice(1),{observed:false,end:undefined,complete:false}).refutes,[]);
});
test('a local change does not certify all groups and a global pulse cannot certify locality',()=>{
  const rows=[0,1,2].map(id=>({id,value:[0],indicator:[0],holds:false}));
  const after=rows.map(t=>t.id===1?{...t,value:[1],indicator:[1],holds:true}:t);
  const own=isolateGroup(rows,after,1,false);
  assert(own.local&&own.consistent&&!own.complete);
  assert(!isolateGroup(rows,after.map(t=>({...t,indicator:[1]})),1,false).local);
  assert.equal(isolateGroup(rows,after.toReversed(),1,false),undefined);
  const missing=isolateGroup(rows,after.map(t=>t.id?{...t}:{...t,holds:undefined}),1,false);
  assert(!missing.local&&missing.consistent==null);
  assert.deepEqual(localIndicators([['0X','00'],['0Y','0X']],[[0,0],[0,0]],'0'),[[0,1]]);
});
test('a common first observation does not establish an order of events',()=>{
  assert.equal(handover([{at:2,arrived:true,consequence:true}]).order,'simultaneous');
  assert.equal(handover([{at:2,arrived:true},{at:4,arrived:true,consequence:true}]).order,'successive');
  assert.equal(handover([{at:2,consequence:true}]),undefined);
});
