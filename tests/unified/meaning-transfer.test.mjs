import test from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {verify} from '../../scripts/unified/meaning-transfer.mjs';
const load=()=>read('docs/unified/evidence/U593j-paired.json.gz');
test('Both new presentations change every opening and agree on every physical control with memory',()=>{
  const a=load();verify(a);
  assert.equal(a.trials.length,28);
  const rows=a.renamed.filter(t=>t.key==='retained');
  assert.equal(rows.length,2);
  for(const t of rows){assert(t.same);assert.equal(t.changed,6);assert.equal(t.equal,6)}
  for(const q of a.trials.filter(t=>t.key==='retained')){
    assert(q.finished);
    assert(q.choices.length&&q.choices.every(t=>t.disjoint===true));
    assert.equal(q.roles.capped,0);
    assert.equal(q.roles.verified,q.won);
  }
});
test('Controls for mismatch, skipped actions, unreported refusals and wrong interaction',()=>{
  const a=load();a.trials.pop();assert.throws(()=>verify(a));
  const b=load();b.trials[0].memory='other';assert.throws(()=>verify(b));
  const c=load();c.trials.find(t=>t.choices.length).choices[0].played[1]++;
  assert.throws(()=>verify(c));
  const d=load();d.results.interactions[0].won.interaction++;assert.throws(()=>verify(d));
  const e=load();e.blocked.push({code:'outside'});assert.throws(()=>verify(e));
});
test('Equal gestures do not imply a gain, and a crossed effect can disappear on another presentation',()=>{
  const data=load();
  const witness=data.contrasts.filter(t=>t.key==='joint'&&t.same);
  assert(witness.length&&witness.every(t=>!t.won&&!t.paid&&!t.first));
  const values=data.results.interactions.map(t=>t.won.interaction);
  assert(values.some(x=>x>0)&&values.some(x=>x===0));
});
