import assert from 'node:assert/strict';
import test from 'node:test';
import {orderWitnesses,varySequence,durationContrast} from '../../src/gsa/factors/ordered-interventions.mjs';

test('retain separate addresses for equal neighbours and preserve inventory for exchanges',()=>{
  const original=[5,5,7,2];
  const trials=[...varySequence(original)];
  assert.equal(trials.length,9);
  assert.deepEqual(trials.filter(t=>t.kind==='omit'&&t.value===5).map(t=>t.at),[0,1]);
  for(const t of trials)if(t.kind==='swap')assert.deepEqual(t.values.slice().sort(),original.slice().sort());
});
test('neither a missing transition nor a pause can generate two hits',()=>{
  const steps=[1,2,2].map((after,i)=>({value:'tick',before:i,after}));
  for(const [obs,hits]of [[[0,0,1,1,2,2],[2,4]],[[0,2],[1]],[[null,null],[]]]){
    const [row]=orderWitnesses(steps,obs,(x,y)=>y==null?undefined:x===y);
    assert.deepEqual(row.hits,hits);assert.equal(row.changes,2);assert.equal(row.occurrences,3);
  }
  assert.deepEqual(durationContrast([{end:'a',frames:10}],[{end:'a',frames:8}]),[2]);
  assert.equal(durationContrast([{end:'a',frames:10}],[{end:'b',frames:8}]),undefined);
});
