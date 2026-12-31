import {test} from 'node:test';
import assert from 'node:assert/strict';
import {read,digest} from '../../scripts/unified/harness.mjs';
import {examine,verify} from '../../scripts/unified/role-shadow-verdict.mjs';

const d=read('docs/unified/evidence/U748b-passive.json.gz');
const h=read('docs/unified/evidence/U722b-intact.json.gz');
test('all public openings, observations, questions and control references are mandatory',()=>{
  const z=examine(d);
  assert.deepEqual(z,d.verdict);
  assert.equal(z.combined.actions,7078);
  assert.equal(z.combined.won,270);
  assert.equal(z.combined.peak<=32,true);
  assert.throws(()=>examine({...d,items:d.items.slice(1)}));
});
test('a passive question can identify two roles without issuing or choosing a command',()=>{
  const r=d.items.find(t=>t.origin.code==='CAVA').result;
  const u=r.events.find(v=>v.recognition?.offered.length===2);
  assert(u);
  const evidence=r.events.slice(0,r.events.indexOf(u));
  assert.equal(evidence.filter(t=>t.learned==='receiver').length,2);
  assert(evidence.some(t=>t.learned==='bearer'&&!t.credit));
  assert.deepEqual(u.recognition.admitted,[]);
  assert.deepEqual(u.recognition.question.missing,{bearer:true,receiver:true});
  assert.equal(u.proposal,null);
  assert.equal(r.counts.selected,0);
});
test('rewriting a receipt cannot confer authority or hide a lost payment',()=>{
  const r=d.items.find(t=>t.origin.code==='CAVA');
  for(const mutate of [r=>r.counts.offered++,r=>r.events[0].spent.edges--,
    r=>r.events.find(t=>t.recognition).recognition.admitted.push('receiver')]){
    const item=structuredClone(r);
    mutate(item.result);item.result.data.history=digest(item.result.events);
    item.seal=digest(item.result);
    assert.throws(()=>verify(item,h));
  }
});
