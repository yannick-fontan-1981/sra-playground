import assert from 'node:assert/strict';
import test from 'node:test';
import { Analogy, difference } from '../../src/gsa/analogy.mjs';
import { forecast, placebo, score } from '../../scripts/unified/transfer.mjs';

const mark=(v,yes)=>({signature:{kind:'point',options:'001',vector:[0,0,0,0,0,0,0,0,v,0,0,0,1,0,0]},
  outcome:{edit:yes,contact:yes,remote:false}});
const a=mark(0,true),b=mark(0,false),c=mark(3,false);

test('One donor cannot inflate support by repeating the same probe',()=>{
  const call=n=>new Analogy([Array(n).fill(a),[b]]).predict(a.signature);
  const first=call(1);
  assert.deepEqual(call(23),first);
  assert.equal(first.forecasts.contact.state,'conflict');
  assert.equal(first.forecasts.contact.for,1);
  assert.equal(first.forecasts.contact.against,1);
  assert.equal(first.forecasts.contact.transfer,.5);
});
test('Counterexamples and differences are retained independently',()=>{
  const r=new Analogy([[a,b],[c]]).predict(a.signature);
  assert.equal(r.forecasts.contact.state,'unknown');
  assert.equal(r.forecasts.remote.state,'counterexample');
  assert.deepEqual(difference(a.signature,c.signature).missing,['multiplicity']);
  assert.equal(r.forecasts.remote.against,1);
  assert.equal(new Analogy([]).predict(c.signature).forecasts.edit.transfer,.5);
});
test('Only abstract pre-intervention terms can cross the process boundary',()=>{
  for(const r of [{...a,code:'u'},{...b,signature:{...b.signature,action:4}},
    {...c,outcome:{...c.outcome,x:4}},{...c,signature:{...c.signature,vector:[0,2]}}])
    assert.throws(()=>new Analogy([[r]]));
});
test('Prediction is independent of the test outcome and later probes',()=>{
  const train=[[a,c],[a],[b,c]];
  const run=examples=>forecast(train,[{code:'test',examples}],0,2)[0];
  const f=run([a,c,c]),g=run([b]);
  assert.deepEqual(f.p,g.p);
  assert.equal(f.observed,!g.observed);
  assert.equal(score([f,g]).macro.neutral,.25);
  const effects=v=>v.flat().map(r=>JSON.stringify(r.outcome)).sort();
  assert.deepEqual(effects(train),effects(placebo(train,1)));
});
