import test from 'node:test';
import assert from 'node:assert/strict';
import {interventions,sharedContexts,change,expose} from '../../src/gsa/factors/shared-conditions.mjs';

test('an automatic replenishment hides consumption until two conditions change',()=>{
  const a={steps:[{keep:[1],acquire:[2]}]},b={steps:[{keep:[1,2],acquire:[2]}]};
  const values=[[1],[2],[1,2],[]];
  const choices=sharedContexts(a,b,interventions('retention',[{values:[1],law:a}],0));
  const u=expose('retention',values.map((values,depth)=>({values,depth})),a,b,choices);
  assert(!u.direct);
  assert.deepEqual(u.witness.x,[2]);
  assert.deepEqual(u.witness.before,[2]);assert.deepEqual(u.witness.rival,[2]);
  assert.deepEqual(u.witness.left,[]);assert.deepEqual(u.witness.right,[2]);
  for(const law of [a,b]){
    const d=u.witness.delta;
    assert.deepEqual(change(change(law,d),{path:d.path,value:d.old}),law);
  }
});
test('changing a shared goal exposes competing connectivity without altering either edge set',()=>{
  const a={edges:[[1,0],[2,1],[3,2]],targets:[0,2]};
  const b={...a,edges:[[1,2],[2,1],[3,2]]};
  const values=[1,2,3];
  const cs=sharedContexts(a,b,interventions('path',[{values,law:a}],0));
  const u=expose('path',[{values,depth:0}],a,b,cs.filter(t=>t.independent));
  assert.deepEqual(u.direct.delta.path,['targets']);
  assert.deepEqual(u.direct.before,[1,0,1]);
  assert.notDeepEqual(u.direct.left,u.direct.right);
});
test('ordering edges in a set cannot induce a spurious change of reachability',()=>{
  const a={edges:[[1,2],[2,3],[3,4]]},b={edges:[...a.edges].reverse()};
  const choices=sharedContexts(a,b,interventions('reach',[{values:[1],law:a}],0));
  assert(choices.length>0);
  assert(choices.every(t=>t.delta.path[0]!=='edges'));
  assert(!expose('reach',[{values:[1],depth:0}],a,b,choices).witness);
});
test('identical and incompatible contexts never manufacture evidence',()=>{
  const a={sets:[[1],[2]]},b={sets:[[1]]};
  const gen=interventions('intersection',[{values:[1],law:a}],0);
  assert.deepEqual(sharedContexts(a,a,gen),[]);
  assert.deepEqual(sharedContexts(a,b,gen),[]);
});
