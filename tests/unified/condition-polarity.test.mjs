import assert from 'node:assert/strict';
import {test} from 'node:test';
import {query,conjugate,episodes,measure,priorQuestions,acquire,applyQuestions} from '../../src/gsa/factors/condition-polarity.mjs';
import {apply} from '../../scripts/unified/choose-questions.mjs';
const record=(experience,moveFirst)=>({experience,moveFirst});
const forward=[record(['hot'],true),record([],false)],back=[record(['hot'],false),record([],true)];
test('conjunction, exclusion and exclusive or differ under the missing truth assignments',()=>{
  const spec=conjugate(['b','a','a']);
  assert.equal(spec.length,4);
  assert.deepEqual(spec.map(t=>query(t,new Set(['a']))),[false,true,false,true]);
  assert.deepEqual(spec.map(t=>query(t,new Set(['a','b']))),[true,false,false,false]);
  assert.deepEqual(spec.map(t=>query(t,new Set(['b']))),[false,false,true,true]);
  assert.throws(()=>query(['a','b','none'],new Set()));
});
test('the same portable question can have opposite local orientations, constant labels cannot choose a sign',()=>{
  assert.deepEqual(measure(['hot'],episodes([forward,back])),{n:2,orientation:0,stability:-1});
  assert.deepEqual(measure(['hot'],episodes([forward,forward,[forward[0]]])),{n:2,orientation:1,stability:1});
  const prior=priorQuestions([[forward,forward],[back,back]]);
  assert.equal(prior.base[0].stability,1);assert.equal(prior.base[0].orientation,0);
  assert.equal(applyQuestions(acquire(prior,[]),['hot']).joint,.5);
  assert.equal(applyQuestions(acquire(prior,[back]),['hot']).joint,0);
  assert.equal(applyQuestions(acquire(prior,[forward]),['hot']).joint,1);
  assert.throws(()=>episodes([[{experience:[]}]]));
});
test('changing the order of a later example cannot influence its prediction or an earlier one',()=>{
  const prior=priorQuestions([[forward,forward]]);
  const run=last=>apply({expanded:prior},[forward,last].flatMap((xs,episode)=>xs.map(t=>({...t,episode}))));
  assert.deepEqual(run(forward),run(back));
  assert.equal(priorQuestions([[forward.map(t=>({...t,experience:['effect/X']})),forward]],{projections:false}).atoms,1);
});
test('personal experience can generate an unsupplied question, a lone example cannot prove stability',()=>{
  const empty=priorQuestions([]);
  const t=acquire(empty,[forward]);
  assert.equal(t.novel,1);assert.equal(applyQuestions(t,[]).personal,0);
  assert.equal(measure(['hot'],episodes([forward])).stability,0);
});
