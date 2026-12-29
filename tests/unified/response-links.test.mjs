import test from 'node:test';
import assert from 'node:assert/strict';
import {witness,relative,comparison,distinguish} from '../../src/gsa/factors/response-links.mjs';
import {prepare,predict} from '../../scripts/unified/linked-openings.mjs';

const targets=[['left','right']],evaluate=(o,k)=>o[k],inspect=evaluate;
const probes=[{input:'irrelevant'},{input:'discriminant',cost:1,restore:1}];
const v=(a,b,w)=>witness(a,b,targets,evaluate,w);
const left={left:true,right:false},right={left:false,right:true};
const members=[v({irrelevant:1,discriminant:'hot'},left),v({irrelevant:1,discriminant:'cold'},right)];
const base={members,targets,evaluate,probes,inspect};

test('partial observations never make an unsupported comparison',()=>{
  for(const answer of [{left:true},{left:true,right:true},{left:false,right:null},{}])
    assert.deepEqual(v({},answer).claims,[]);
  assert.throws(()=>v({},left,-1));
  assert.throws(()=>comparison(members,1,[{input:'d',restore:-1}],inspect));
  assert.equal(relative({x:{token:'ok'}},'x','y'),undefined);
  assert.equal(relative({x:{token:'b',lost:true},y:{token:'a'}},'x','y'),false);
});
test('an observation can only split claims relevant to a choice',()=>{
  const r=distinguish({...base,ask:k=>{assert.equal(k,'discriminant');return 'cold'}});
  assert.deepEqual(r.choices,[[1]]);assert.equal(r.paid,2);assert.equal(r.queries,1);
  assert.equal(r.authority.child,1);
  assert(!comparison([...members,v({},left,3)],1,probes,inspect).best);
  assert(!comparison(members,1,probes,()=>undefined).best);
});
test('weights do not change when the probe is consumed and a failed return ends the test',()=>{
  const sources=[...members,v({irrelevant:1,discriminant:'cold'},right,.5)];
  const r=distinguish({...base,members:sources,strategy:'ordered',ask:()=>1,restored:()=>false});
  assert.equal(r.queries,1);assert.deepEqual(r.choices,[[1]]);
  const no=distinguish({...base,members:sources,strategy:'prior',ask:()=>assert.fail()});
  assert.deepEqual(no.choices,r.choices);
});
const change=token=>({token,change:'move'}),scene=(a,b,c)=>({anchor:change(a),a:change(b),b:change(c)});
test('the second probe can distinguish effects even if every move changes the scene',()=>{
  const trials=[{before:scene(1,2,1),after:scene(4,8,4),weight:1},
    {before:scene(5,5,6),after:scene(7,7,1),weight:1}];
  const request={source:['anchor','a','b'],target:['anchor','a','b'],goal:'contrast'};
  const results=predict(trials,request,k=>scene(980,980,85)[k],()=>true);
  assert.deepEqual(results.active.choices,[[0,1]]);
  assert.deepEqual(results.relation.choices,[[1]]);
  assert.equal(results.relation.queries,2);
  assert.deepEqual(results.relation.record.map(t=>t.input),['anchor','a']);
  assert.deepEqual(predict(trials,request,k=>scene(80,80,0)[k],()=>false).relation.choices,[[0,1]]);
});
test('a long trajectory still contributes one unit of weight',()=>{
  const cases=Array.from({length:9},()=>({tests:[{name:'role',history:[{effect:{change:'same'}}]}]}));
  const d=prepare({cases});assert.equal(d.length,8);assert.equal(d.reduce((s,r)=>s+r.weight,0),1);
});
