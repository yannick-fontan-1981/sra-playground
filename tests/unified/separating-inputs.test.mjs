import test from 'node:test';
import assert from 'node:assert/strict';
import {compareReadout,separatingInputs} from '../../src/gsa/factors/separating-inputs.mjs';

test('only a previously unmentioned participant can expose an exclusivity rule',()=>{
  const a={actions:[1,1]},b={...a,exclusive:false};
  const t=compareReadout('selection',[a,b]);
  assert.equal(t.status,'different');
  assert.deepEqual(t.contrast,{x:[0],l:[1],r:[0,1]});
  assert(t.domain);
  assert.equal(compareReadout('selection',[{actions:[]},{actions:[],exclusive:false}]).status,'domain');
});
test('constant widths separate validity from material disagreements',()=>{
  const a={layers:[[null,null]]},b={layers:[]};
  assert.equal(compareReadout('visible',[a,b]).status,'domain');
  assert.equal(compareReadout('visible',[a,{layers:[[0,0]]}]).status,'different');
  const c={edits:[{at:5,ifValue:-22,put:3}]};
  assert.equal(compareReadout('update',[c,{edits:[...c.edits,...c.edits]}]).status,'equal');
  assert.equal(compareReadout('update',[c,{edits:[{at:5,ifValue:-22,put:0}]}]).contrast.x[5],-22);
});
test('class labels may change if equality and definedness survive',()=>{
  const a={tuples:[[0],[4],[0]]};
  assert.equal(compareReadout('partition',[a,{tuples:[[1],[3],[1]]}]).status,'equal');
  assert.equal(compareReadout('partition',[a,{tuples:[[1],[1],[1]]}]).status,'different');
  assert.equal(compareReadout('partition',[a,{tuples:[[0],[4]]}]).status,'domain');
});
test('termination cannot change a last assignment but can prevent a continuation',()=>{
  const pair=[false,true].map(stop=>({events:[{needs:[-5],add:[2],stop}]}));
  assert.equal(compareReadout('order',pair).status,'equal');
  const longer=pair.map(a=>({events:[...a.events,{remove:[2]}]}));
  assert.equal(compareReadout('order',longer).status,'different');
  const a={events:[{needs:[2]}]},b={events:[{needs:[2],required:true}]};
  assert.deepEqual(compareReadout('order',[a,b]).contrast,{x:[0],l:[0],r:[]});
});
test('unsupported interpreters or excess width are never declared equivalent',()=>{
  assert.equal(compareReadout('phase',[{},{}]).status,'unknown');
  assert.equal(separatingInputs('path',[{edges:[[1,2]]},{}],{maxNames:1}),undefined);
  assert.equal(separatingInputs('update',[{edits:[{at:70}]},{edits:[]}]),undefined);
  assert.equal(separatingInputs('shield',[{replies:[[],[],[]]},{replies:[]}],{maxNames:1}),undefined);
});
