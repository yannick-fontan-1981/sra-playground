import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {possibleTests} from '../../src/gsa/factors/possible-tests.mjs';
import {describeMenu,describeChange} from '../../src/gsa/factors/consequence-questions.mjs';
import {repertoire,answer,capable,proposeQuestions,interpret} from '../../src/gsa/factors/transfer-questions.mjs';
import {evaluate} from '../../scripts/unified/unseen-actions.mjs';

function frame(x=2,c=1){
  const m=Array.from({length:9},()=>Array(11).fill(0));
  m[4][x]=c;m[4][4]=3;m[7][8]=4;
  return m;
}
test('the same structural circumstances survive a permutation of the palette',()=>{
  const lift=(a,recolor)=>scan(recolor?a.map(r=>r.map(x=>(x+4)%7)):a);
  const response=recolor=>{
    const a=lift(frame(),recolor),b=lift(frame(3),recolor),c={d:4};
    return {survey:describeMenu(a,possibleTests(a,[1,2,3,4,5,6])),
      effects:describeChange(a,c,b,{before:[1,4],after:[4,5]})};
  };
  const {effects}=response(false);assert.deepEqual(response(true),response(false));
  for(const k of ['translated','gained contact','along command','lost command','gained command'])assert(effects.includes(k),k);
  assert.deepEqual(describeChange(scan(frame()),{d:1},undefined,{credit:true}),['credit']);
  assert.deepEqual(describeChange(scan(frame()),{d:2},scan(frame(7)),{terminal:true}),['terminal']);
  assert.equal(describeChange(scan(frame()),{d:2},undefined),undefined);
});
const query=(...roles)=>({context:['many'],choices:roles.map(k=>({channel:'address',roles:[k],key:0}))});
test('match a whole menu before reading outcomes, excluding absent families',()=>{
  const a={survey:query('x','y'),effects:[['A'],['B']]};
  const b={survey:query('z'),get effects(){throw Error('read the other answers')}};
  const find=repertoire([[b,a]]);
  assert.deepEqual(find(query('y','x')),[{score:2,effects:[['B'],['A']]}]);
  assert.deepEqual(find({context:['many'],choices:[{channel:'direction',roles:[],key:1}]}),[]);
  assert.throws(()=>find(query('z'),31));
});
test('a test can exclude a means, while the unobserved action stays unconfirmed',()=>{
  const rows=[[['open'],['open'],[]],[[],[],['open']]];
  const {questions,expected}=proposeQuestions(rows,{probes:[0],moves:[1,2]});
  const q=questions[0];assert.deepEqual(q.masks,[2,4]);
  assert.equal(interpret(q,expected[0],answer([])).shared,4);
  const r=interpret(q,expected[0],answer(['open','other']));
  assert(r.unknown);assert.equal(r.shared,0);assert.equal(r.combined,2);
  assert.equal(capable([[],[]],'open'),1);
  assert.throws(()=>proposeQuestions(rows,{probes:[0],moves:[0,1,2]}));
});
test('when all laws offer one continuation, its use does not require identifying a law',()=>{
  const r=proposeQuestions([[[],['open'],['open']],[['x'],[],['open']]],{probes:[0],moves:[1,2]});
  assert.equal(r.questions.length,1);assert.equal(r.questions[0].immediate,4);
});
test('exclude transitive duplicates and the tested group before fitting each bank',()=>{
  const survey=query('a','b','c','d');
  const codes=['a','b','c','d','e','f'];
  const meta=codes.map((code,i)=>({code,group:'g'+i,fold:i,shape:'shape'+i}));
  meta[0].fold=1;meta[1].shape=meta[2].shape;
  const data=codes.map((code,i)=>({code,items:[{survey,
    effects:[i%2?['open']:[],[],i%2?[]:['open'],['contact']]}]}));
  const result=evaluate(data,meta,[6]);
  assert.equal(result.length,codes.length);
  for(const r of result.slice(0,3)){
    assert.deepEqual(r.donors,codes.slice(3));
    assert.equal(r.byLimit[6].single.cases,4);assert.equal(r.byLimit[6].half.cases,2);
    assert(r.byLimit[6].single.trials>0);
  }
});
