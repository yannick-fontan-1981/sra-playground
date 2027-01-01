import assert from 'node:assert/strict';
import test from 'node:test';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {generation} from '../../src/gsa/knowledge/common/generation.mjs';
import {classify,induceClasses} from '../../src/gsa/knowledge/common/descriptive-classes.mjs';
import {classes,contrast} from '../../scripts/unified/transmission/classes.mjs';
import {admission} from '../../src/gsa/knowledge/common/admitted-relations.mjs';

const meter=()=>generation(measure(initialEffort()),'arbitrary-collection');
function words(n,rename=x=>x){
  return Array.from({length:2**n},(_,i)=>{
    const w=Array.from({length:n},(_,j)=>i>>j&1);
    return {fields:{items:w.map(rename)},label:w[0]===w.at(-1)&&w.filter(x=>x).length===2?7:9};
  });
}
const records=f=>[2,3,4,5].flatMap(n=>words(n,f));
test('construct a conjunction from observations, generalize to longer sequences',()=>{
  const elements=records();
  assert.equal(induceClasses(elements,meter(),{atomic:true}),undefined);
  for(const rename of [x=>x,x=>31-x*9]){
    const r=induceClasses(records(rename).reverse(),meter());
    assert.equal(r.support.length,1);
    assert.equal(r.support[0].conditions.length,2);
    for(const x of words(6,rename))assert.equal(classify(r,x.fields,meter())?.label,x.label);
  }
});
test('insufficient evidence, conflicting labels and insufficient funds',()=>{
  const x=records(),y=x[0];
  assert.equal(induceClasses([],meter()),undefined);
  assert.equal(induceClasses([y],meter()),undefined);
  assert.equal(induceClasses([...x,{...y,label:7}],meter()),undefined);
  assert.equal(induceClasses(x,generation(measure({...initialEffort(),edges:8}),'small')),undefined);
  const r=induceClasses(x,meter());
  assert.equal(classify(r,{},meter()),undefined);
});
test('complementary zero and positive count are the same partition',()=>{
  const rows=words(4).map(t=>({...t,label:t.fields.items.includes(1)?5:6}));
  const fit=induceClasses(rows,meter());
  // On a fixed length the absence of a marker also looks like a fixed
  // count of a different marker. Preserve these distinguishable rules.
  assert.equal(fit.support.length,3);
  assert.equal(fit.support.filter(t=>t.conditions[0].left[2]===1).length,1);
  assert.equal(classify(fit,{items:[0,0,0]},meter()),undefined);
  const diverse=records().map(t=>({...t,label:t.fields.items.includes(1)?5:6}));
  const bound=induceClasses(diverse,meter(),{noComparison:true});
  assert.equal(bound.support.length,1);
  assert.equal(classify(bound,{items:[0,0,0]},meter()).label,6);
  for(const row of rows)assert.equal(classify(fit,row.fields,meter()).label,row.label);
});
test('two declarations, no transmitted example, bindings or target rule',()=>{
  assert.equal(classes.length,17);
  for(const arm of Object.values(contrast))assert(admission(arm));
  const text=JSON.stringify(classes);
  assert(!/CATL|LS20|multiplicity|\d+|query-fields/.test(text));
  assert.throws(()=>admission({lessons:classes.concat({}),controls:{}}));
});
