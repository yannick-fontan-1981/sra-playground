import test from 'node:test';
import assert from 'node:assert/strict';
import {solutions} from '../../src/gsa/factors/glyph-addresses.mjs';
import {ResponsiveLetters} from '../../src/gsa/factors/glyph-commands.mjs';

const constraint=(target,...possible)=>({constraint:{target,possible}});
test('a rejected symbol is information about an address without a magnitude',()=>{
  const fit=solutions([7,9,11],[2,3,4],[
    constraint(3,7,9),constraint(2,7,9)]);
  assert.equal(fit.answers.length,2);
  assert(fit.answers.every(t=>new Map(t.links).get(11)===4));
  assert(!fit.decided);
  const none=solutions([7,9],[2,3],[constraint(2,7),constraint(3,7)]);
  assert.equal(none.answers.length,0);
  assert.equal(solutions([7,9],[2,3],[constraint(6,7)]),undefined);
  assert.equal(solutions([7,9],[2,3],[constraint(2,11)]),undefined);
});
test('do not turn an inert, invalid or uninterpreted response into a positive link',()=>{
  const r=new ResponsiveLetters();
  r.enter(['x','y','z'],[1,2,3]);
  const words=[['x'],['y']];
  assert.equal(r.note(words,[0,0],[3,1],1,1),undefined);
  assert.equal(r.note(words,[0,0],undefined,1,2),undefined);
  assert.equal(r.note(words,[0,0],[1,0],8,2),undefined);
  assert.deepEqual(r.note([['x']],[0],[0],1,3).possible,[1,2]);
  assert.equal(r.note([['x']],[0],[0],1,4),undefined);
  assert.equal(r.propose(words,[0,0],'x',true),undefined);
});
test('a conflicting response needs an observed context before proposing reassignment',()=>{
  const r=new ResponsiveLetters(),words=[['a','b']];
  r.enter(['b','a'],[1,2]);
  r.note(words,[0],[1],1,1);
  r.note(words,[1],[2],2,2);
  assert(!r.propose(words,[0],'a',false));
  r.boundary();
  r.enter(['a','b'],[2,1]);
  const q=r.note(words,[0],[0],1,3);
  assert.equal(q.revision.cost,1);
  assert.equal(q.revision.after,1);
  assert.deepEqual(r.propose(words,[0],'a',false).scores.map(t=>t.d),[2]);
  r.enter(['a','b','c'],[1,2]);
  assert(!r.propose(words,[0],'a',false));
  r.enter(['c','d'],[1,2]);
  assert(!r.propose(words,[0],'c',true));
});
