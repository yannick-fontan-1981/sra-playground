import {test} from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {otherActions,requests,verify} from '../../scripts/unified/sample-motion-contrasts.mjs';
import {components,observe,report} from '../../scripts/unified/changed-responses.mjs';
import {digest} from '../../scripts/unified/harness.mjs';

const scene=(x,y,extras=[])=>{
  const rows=Array.from({length:9},()=>Array(11).fill(0));
  rows[y][x]=1;
  for(const [u,v,t]of extras)rows[v][u]=t;
  return scan(rows);
};
test('requests intersect the two menus, reuse common inputs and never select returns or credit',()=>{
  const e=[{action:6,menu:[1,3,6]},{action:5,menu:[1,2,5]},{action:5,menu:[1,2,5],credit:true},
    {action:'undo',menu:[2,3]},{action:3,menu:[3]}];
  const tickets=otherActions(e);
  assert.deepEqual(tickets,[{i:0},{i:1}]);
  const t=requests(e,tickets,true);
  assert.deepEqual(t.inputs,[[0,[1]],[1,[1,2]],[2,[1,2]]]);
  assert.equal(t.pairs.length,3);assert.throws(()=>requests(e,tickets));
  assert.throws(()=>requests(e,[{i:2}],true));
});
test('even when the manifest is re-hashed, a false claimed precondition or repeated response fails',()=>{
  const row={code:'x',hash:'h',opening:'v',steps:[{action:1,level:1,after:'v2'}]};
  const tasks={pairs:[],inputs:[[0,[2]]]},entry={i:0,d:2,before:'v',after:digest({levelsCompleted:0}),seen:{levelsCompleted:0},returnBy:'undo'};
  const run=entries=>verify(row,tasks,{items:[]},{entries,code:row.code,reference:row.hash,request:digest(tasks),
    hash:digest(entries),costs:{paid:3,attempted:1,repeated:0}});
  assert.equal(run([entry]).requests,1);
  assert.throws(()=>run([{...entry,before:'z'}]));assert.throws(()=>run([entry,entry]));assert.throws(()=>run([]));
});
test('a response that moves with the recipient need not have changed meaning',()=>{
  const r=observe(scene(1,3),scene(1,4),scene(2,3),scene(2,4));
  assert.equal(r.sameEffect,false);
  assert.equal(r.roles.length,1);
  assert.equal(r.roles[0].change,'same');
  assert.equal(r.roles[0].moved,true);
});
test('a remote condition may change access with the full local corridor intact',()=>{
  const x=scene(1,3),y=scene(1,3,[[8,8,2]]);
  const r=observe(x,y,x,scene(3,3,[[8,8,2]]));
  assert.deepEqual(r.roles[0].stable,{center:true,front:true,swept:true});
  const t=report([{code:'x',tasks:[{i:1,d:4,visible:true,a:'ordinary',b:'ordinary',...r}]}]);
  assert.equal(t.variations.n,1);assert.equal(t.swept.n,1);assert.equal(t.new.n,1);assert.equal(t.lost.n,0);
});
test('testing just the centre misses a change on the route',()=>{
  const x=scene(1,3),y=scene(1,3,[[2,3,2]]);
  const result=components(x,y,scene(3,3),y);
  assert.equal(result.roles[0].change,'stopped');
  assert.deepEqual(result.roles[0].stable,{center:true,front:true,swept:false});
});
test('an apparent disappearance or additional copy is not evidence of a refusal',()=>{
  const x=scene(1,3),y=scene(2,2);
  const r=components(x,y,scene(3,3),scene(3,2,[[6,2,1]]));
  assert.equal(r.roles.length,0);assert.equal(r.ambiguous,1);
});
