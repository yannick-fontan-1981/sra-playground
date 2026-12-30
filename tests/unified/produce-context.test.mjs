import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {facets} from '../../src/gsa/factors/mask-inquiry.mjs';
import {precedents,simulateSetup,produce} from '../../src/gsa/factors/produce-context.mjs';
import {controls} from '../../scripts/unified/supply-condition.mjs';

const c=d=>({d});
const screen=x=>{
  const t=Array.from({length:8},()=>Array(14).fill(0));
  t[4][x]=3;t[1][12]=2;return scan(t);
};
const testAt=x=>({x:'units/2',g:'column/3/'+x,mask:false,u:true,a:c(5),b:c(4)});

test('closer contrary precedents can veto a producer despite an earlier success',()=>{
  const q={x:'x',u:true,g:'g',mask:true,a:c(1),b:c(2)};
  const s=new Set(['x','g','moving']),old=new Set(['x','g','still']),next=new Set(['x','moving']);
  const rows=[{c:c(2),before:old,after:next},{c:c(2),before:s,after:s},
    {c:c(3),before:old,after:next}];
  const list=precedents(rows,s,q,[1,2,3]);
  assert.equal(list[0].c.d,3);
  assert.equal(list[1].support,0);
  assert.equal(precedents(rows,s,q,[1,2]).length,1);
});
test('the first known movement can suggest a detour before the missing condition',()=>{
  const prior={s:screen(3),command:c(4)},s=screen(4),q=testAt(6);
  const ways=simulateSetup(s,prior,q,[1,2,3,4,5]);
  assert.deepEqual(ways[0].path,[c(4),c(4)]);
  assert.equal(simulateSetup(s,prior,q,[4,5],[],1).length,0);
  assert.equal(simulateSetup(s,prior,q,[1,2,3,5]).length,0);
  assert.equal(simulateSetup(s,null,q,[1,2,3,4,5]).length,0);
  const history=[{before:facets(screen(5)),after:facets(screen(6)),c:c(4)}];
  const r=produce(s,prior,history,q,[1,2,3,4,5],2);
  assert(r.projected.precedent);
  assert(!produce(screen(6),prior,history,q,[4,5],2));
});
test('the physical control omits just the last preparation, with separate order and duration controls',()=>{
  const r=controls([c(1),c(2)],c(3));
  assert.deepEqual(r.omit,[c(1),c(3)]);
  assert.deepEqual(r.reverse,[c(3),c(1),c(2)]);
  assert.deepEqual(r.repeat,[c(1),c(2),c(2)]);
  assert.deepEqual(r.alone,[c(3)]);
});
