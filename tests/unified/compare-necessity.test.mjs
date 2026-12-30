import {test} from 'node:test';
import assert from 'node:assert/strict';
import {prepare,labels,compare,contrast,report,proposals} from '../../scripts/unified/compare-necessity.mjs';
const p={sample:10,phase:'trial',minSources:1,depths:[1,2,4]};
test('the public movement is fixed before either policy and only its evaluation supplies labels',()=>{
  const items=['credit','complete','budget','recovery','unavailable','terminal'].map((reason,i)=>({
    reason,i,won:!i,added:!!(i%2),history:[{before:'a',after:'a'}]
  }));
  const earlier=items.map(({i,added})=>({kind:'move',i,correct:!added,facts:['history/continuing']}));
  const example=charged=>prepare([{code:'a',items}],[{code:'a',items:earlier}],p,charged)[0].examples;
  assert.deepEqual(example().map(t=>t.i),[0,1,5]);
  assert.deepEqual(example(true).map(t=>t.i),[0,1,2,5]);
  assert(example()[0].both);assert(example()[1].free);
  earlier[2].correct=!earlier[2].correct;assert.throws(()=>example(true));
});
test('an indifferent judgment contributes equal mass in both directions or is left out',()=>{
  const example={both:true,demonstrated:true};
  assert.deepEqual(labels('share',example),[false,true]);
  assert.deepEqual(labels('strict',example),[]);
  assert.deepEqual(labels('imitate',example),[true]);
  for(const both of [false,true])for(const demonstrated of [false,true]){
    const r={both,demonstrated};
    assert.deepEqual(labels('repeatable',r),[both||demonstrated]);
    assert.deepEqual(labels('omissible',r),[both||!demonstrated]);
  }
  assert.throws(()=>labels('strict',{}));
});
test('choose the greater success estimate and prefer omission at a tie',()=>{
  const choices=proposals({m:{repeatable:{p:.8},omissible:{p:.8}},n:{repeatable:{p:.7},omissible:{p:.55}}},[],[2]);
  assert.equal(choices['feasible/m2'],false);
  assert.equal(choices['feasible/n2'],true);
});
test('changing all decisions in the excluded family never changes its forecasts',()=>{
  const identities=Array.from({length:8},(_,i)=>({code:String(i),fold:i,group:String(i),shape:String(i||1)}));
  const rows=identities.map(({code},j)=>({code,examples:[true,false].map((t,i)=>({
    i,facts:t?['continue/different terrain']:[],demonstrated:!!(i===0),both:j===3
  }))}));
  const result=compare(rows,p,identities);
  assert.deepEqual(result.folds[0].test,['0','1']);
  const predict=data=>data.records.slice(0,2).flatMap(w=>w.results.map(t=>t.choices));
  for(const w of rows.slice(0,2))for(const e of w.examples)e.demonstrated=!e.demonstrated;
  assert.deepEqual(predict(result),predict(compare(rows,p,identities)));
  const totals=report(result.records);
  assert.equal(totals.methods['strict/repeat4'].pass,16);
  const r=contrast(result.records,'never','always');
  assert.equal(r.changes,16);assert.equal(r.neutral,2);assert.equal(r.gains,7);assert.equal(r.losses,7);
});
