import assert from 'node:assert/strict';
import test from 'node:test';
import {asset,results,certify} from '../../scripts/unified/commitment-relay-verdict.mjs';
import {read} from '../../scripts/unified/harness.mjs';
const evidence=read(asset);
const get=(c,a='guarded')=>evidence.items.find(t=>t.origin.code===c&&t.arm===a).result;

test('every authority is verified at the opening, even on a long identical prefix',()=>{
  assert.equal(evidence.items.length,120);
  assert.deepEqual(results(evidence),evidence.report);
  const {stats,audit}=evidence.report;
  const values=['guarded','cautious','permissive'].map(a=>stats[a].all);
  assert.deepEqual(values.map(t=>[t.full,t.won,t.modelCredits,t.rescueCredits,t.gestures]),
    [[40,270,60,210,7100],[40,270,44,226,7081],[35,248,78,170,6311]]);
  assert.deepEqual(values.map(t=>[t.offers,t.deferred,t.onlyModel,t.onlyH,t.switches]),
    [[17,7,9,30,1],[17,10,7,33,0],[17,0,9,23,8]]);
  assert.equal(audit.SS02.arms.guarded.authors.from,1);
  assert.equal(audit.SS02.arms.guarded.firstCommand.at,96);
  assert.deepEqual(Object.keys(audit).filter(c=>audit[c].arms.guarded.rescued),['SS02','SS03','SS04','SS05','SS08']);
});
test('deferring an offered project at opening is different from a spontaneous abstention',()=>{
  const r=get('SS07'),h=get('SS07','cautious'),a=get('SS06');
  assert(r.firstOffer&&h.firstOffer&&!a.firstOffer);
  assert.deepEqual([r.modelCredits,h.modelCredits,a.modelCredits],[8,0,0]);
  assert.equal(h.events[0].admission.reason,'inquiry');
  assert.equal(h.events[0].admission.defer,true);
  assert.equal(a.events[0].admission.reason,'no-project');
  const q=structuredClone(h);q.events[0].admission.window.obligations[0]=null;
  const k=read('docs/unified/evidence/U786b-isolated.json.gz').items.find(t=>t.origin.code==='SS07');
  assert.throws(()=>certify(q,'cautious',k.result),/deep-equal/);
});