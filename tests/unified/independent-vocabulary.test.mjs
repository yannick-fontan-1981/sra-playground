import test from 'node:test';
import assert from 'node:assert/strict';
import {layout,families,history} from '../../scripts/unified/relational/independent-vocabulary.mjs';
import {shape} from '../../scripts/unified/relational/contract-sampling.mjs';

test('all transfer contracts have individual witnesses and all reference pairs are absent',()=>{
  const h=history();
  assert.equal(h.previous.length,5);
  assert.equal(h.pairs.length,45);
  assert.deepEqual(Object.values(h.credits).map(t=>t.length).sort((a,b)=>a-b),[8,14,16,34,48]);
  for(const k of Object.keys(families))for(const q of [0,1,2,3]){
    // Just the static port structure. No participant, dynamics or costed search.
    const {catalog:c}=layout(k,q,()=>0);
    assert(c.every(x=>h.previous.includes(shape([x]))),k);
    assert(!h.pairs.includes(shape(c.slice(0,2))),k);
    assert.equal(shape(c.slice(0,2)),shape([c[1],c[0]]));
  }
});

test('timing, strength, name and optionality cannot alone manufacture a new pair',()=>{
  const {catalog}=layout('carry',0,()=>0),p=catalog.slice(0,2);
  const t=structuredClone(p);
  for(const s of t){
    s.id=999;s.lag=[0,2];s.duration++;
    for(const k of ['gives','removes','needs'])for(const x of s[k]){
      x.origin+=5;x.kind+=2;x.unit+=3;x.subject=80;x.power=1;x.possible=true;
    }
  }
  assert.equal(shape(p),shape(t));
  t[0].gives[0].origin+=200;
  assert.notEqual(shape(p),shape(t));
});
