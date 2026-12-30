import test from 'node:test';
import assert from 'node:assert/strict';
import {slotTransition,indexProducers,combine} from '../../src/gsa/factors/parameter-supply.mjs';
import {tier,shuffle,sequence} from '../../scripts/unified/permute-roles.mjs';

test('a changed symbol is supplied as a whole operand with its siblings intact',()=>{
  const schema={'path.targets':['goal','set',0],'path.edges':['access','tuple',1]};
  const a={targets:[0,2],edges:[[1,4]]};
  const t=slotTransition(schema,'path',a,{...a,targets:[0,3]},{path:['targets','1']});
  assert.deepEqual(t,{role:'goal',type:'set',path:['targets'],start:[0,2],end:[0,3]});
  const u=slotTransition(schema,'path',a,{...a,edges:[[1,3]]},{path:['edges','0','1']});
  assert.deepEqual(u.start,[1,4]);assert.deepEqual(u.end,[1,3]);
  assert(!slotTransition(schema,'path',a,{...a,targets:[0,null]},{path:['targets','1']}));
  assert(!slotTransition(schema,'path',a,a,{path:['mode']}));
});
test('indexing never assembles two different laws into one producer',()=>{
  const c=[{formula:'projection',to:'signal'}];
  const input={anchors:[{values:[[1],[2]],rules:[{matrix:[[1]]},{matrix:[[5]]}]}]};
  const index=indexProducers(c,[input]),ask=(x,y)=>index.get({type:'quantity',start:[x],end:[y]});
  assert.equal(ask(1,2)[0].rank,0);
  assert.equal(ask(2,1)[0].rank,1);
  assert.equal(ask(5,10)[0].rank,2);
  assert.deepEqual(ask(1,10),[]);
  assert.deepEqual(index.get({type:'set',start:[1],end:[2]}),[]);
});
test('a parallel change of input needs an independent law and a common shift',()=>{
  const ports=['goal','pose','command'];
  const p={index:1,to:'goal'},a={index:2,to:'pose'};
  const run=initial=>combine(ports,0,[p],{role:'goal'},{role:'pose'},initial);
  assert(run([p]).matched&&!run([p]).free);
  assert(!run([{...a,to:'command'}]).shifts.size);
  assert(run([p,a]).shifts.has(0));
  assert(!run([{...a,index:0}]).free);
  assert.equal(tier([{goal:0,sources:[{index:1,rank:0}],wanted:0,approaches:[{index:1,rank:0}]}],[0,0]),3);
});
test('shuffle keeps the exact repeated labels inside each stratum',()=>{
  const original=[1,1,2,4,5,6];
  const next=shuffle(original,[[0,1,2],[3,4,5]],sequence(117));
  assert.deepEqual(next.slice(0,3).sort(),[1,1,2]);
  assert.deepEqual(next.slice(3).sort(),[4,5,6]);
});
