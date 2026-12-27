import test from 'node:test';
import assert from 'node:assert/strict';
import {Associations,solutions} from '../../src/gsa/factors/glyph-addresses.mjs';
const row=(terms,values)=>({terms:new Map(terms),delta:new Map(values)});

test('the same spelling on two arguments identifies a partition without naming either quantity',()=>{
  const x=new Associations([5,8,2],[20,40,90]);
  const first=row([[5,['X']],[8,['Y']],[2,['Y']]],[[20,-7],[40,11],[90,-7]]);
  const a=x.learn([first]);
  assert.equal(a.before,6);
  assert.equal(a.after,2);
  assert.equal(a.contradictions,4);
  assert.equal(x.binding(),undefined);
  assert(x.candidates().every(q=>new Map(q.links).get(5)===40));
  const second=row([[8,['Y','X']],[2,['Y']]],[[90,4],[20,-7],[40,0]]);
  const b=x.learn([second]);
  assert.equal(b.after,1);
  assert.deepEqual(x.binding(),[[2,20],[5,40],[8,90]]);
  assert(x.accepts([8,5,2],[40,20,90]));
  assert(!x.accepts([8,5,6],[40,20,90]));
});
test('an unseen quantity, a cancellation and an arity mismatch have different consequences',()=>{
  const x=new Associations([3,4],[30,40]);
  const after=x.learn([row([[3,['q','r']]],[[30,0],[40,0]])]);
  assert.equal(after.after,2);
  assert.equal(x.learn([row([[3,['q']]],[[30,1]])]),undefined);
  assert.equal(x.rows.length,1);
  assert.equal(x.learn([row([[3,['q']]],[[30,0],[40,2]])]).after,1);
  assert.equal(x.candidates()[0].basis.query(['r']).value,-2);
  assert(x.learn([row([[3,['q']]],[[30,1],[40,1]])]).impossible);
  assert.equal(x.binding(),undefined);
  assert.equal(solutions([1,1],[4,5],[]),undefined);
  assert.equal(solutions([1],[3,4],[]),undefined);
});
test('a bounded partial enumeration never certifies the first answer',()=>{
  const labels=[1,2,3,4,5,6,7],targets=labels.map(k=>k+90);
  const x=new Associations(labels,targets,{limit:1});
  assert(x.result.truncated);
  assert.equal(x.binding(),undefined);
  assert.equal(x.candidates().length,0);
  const observations=labels.map((k,i)=>row([[k,['p']]],targets.map((t,j)=>[t,i===j?5:0])));
  const after=x.learn(observations);
  assert.equal(after.before,null);
  assert.equal(after.after,1);
  assert.deepEqual(x.binding(),labels.map((k,i)=>[k,targets[i]]));
  const capped=solutions(labels,targets,observations,{nodes:2});
  assert(!capped.decided&&capped.truncated);
});
test('membership constraints from several simultaneous effects bind without any singleton',()=>{
  const x=new Associations([3,4,7,9],[30,40,70,90]);
  const events=[
    row([[3,['a']],[4,['b']]],[[30,-2],[40,5],[70,0],[90,0]]),
    row([[4,['b']],[7,['u']]],[[30,0],[40,5],[70,9],[90,0]]),
    row([[7,['u']],[9,['v']]],[[30,0],[40,0],[70,9],[90,-9]])
  ];
  assert.equal(x.learn(events).after,1);
  assert.deepEqual(x.binding(),[[3,30],[4,40],[7,70],[9,90]]);
});
