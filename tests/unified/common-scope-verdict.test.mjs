import test from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {asset,witnesses} from '../../scripts/unified/scope-verdict.mjs';
import {policies} from '../../scripts/unified/scope-trials.mjs';
const {items,report}=read(asset);
const run=n=>items.find(t=>t.origin.code==='CAVA'&&t.arm===n).result;

test('two different failures are visible at matched native prefixes',()=>{
  const k=run('model'),a=run('local'),b=run('cover');
  assert.deepEqual(k.proof.reached,[7,19,36,49,64,86]);
  assert.equal(k.proof.state,'WIN');
  assert.deepEqual(b.steps,k.steps.slice(0,54));
  assert.equal(b.events.at(-1).proof.lack,'no-means');
  const p=k.events[54].proof;
  assert.deepEqual(p.requests[0].information.previouslyOccupied,[12]);
  assert(p.project.legs.includes(9)&&!p.project.legs.includes(12));
  assert.deepEqual(a.steps.slice(66),k.steps.slice(64,77));
  assert.equal(a.events.at(-1).proof.lack,'no-means');
  const q=k.events[77].proof.project;
  assert.deepEqual([q.covered,q.legs.slice(0,2),q.positions.slice(0,2)],[32,[27,32],[27,25]]);
  assert.equal(k.events[78].review.reads[0].parallel.actual,25);
  assert(k.events[80].review.reads[0].access.intervention);
});
test('covered origin cannot be acquired retroactively or substituted for a visited site',()=>{
  const k=structuredClone(run('model'));
  witnesses(k,policies.model);
  const h=k.events[76].review.reads[0];
  h.parallel.actual=25;
  assert.throws(()=>witnesses(k,policies.model));
  h.parallel.actual=32;
  k.events[54].proof.requests[0].information.previouslyOccupied.push(26);
  assert.throws(()=>witnesses(k,policies.model));
});
test('the simpler account is retained and the first candidate alone is insufficient',()=>{
  assert.equal(run('simple').hash,run('model').hash);
  assert.equal(run('first').won,1);
  assert.deepEqual(report.joint.map(t=>[t.code,t.levels,t.interaction]),[['CAVA',[4,5,4,6],1]]);
  assert(report.audit.every(t=>t.direct&&t.stable&&t.flat));
});
