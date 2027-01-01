import assert from 'node:assert/strict';
import test from 'node:test';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {journal,rupture} from '../../scripts/unified/generation-journal.mjs';
import {firstLack,verifyDecision} from '../../scripts/unified/generation-openings.mjs';

function opening(){
  const before=initialEffort(),left=structuredClone(before);
  const spent=Object.fromEntries(Object.keys(left).map(k=>[k,0]));
  const cost={spent,left,branches:0,cuts:0};
  return {before,proof:{cost,inputs:[],requests:[],eligible:0,plans:0,attempts:[],forecasts:[],
    missing:{address:'no-public-address',mobility:'no-grounded-surface'},
    decision:{rows:[],rejected:[]},lack:'no-anchored-operator'}};
}
test('do not infer a missing operator after reaching a reading limit',()=>{
  const e=opening();
  assert.equal(firstLack(e,[1,2]).why,'unsupported-frame');
  e.proof.cost.cuts=1;
  assert.equal(firstLack(e,[1,2]).why,'not-established');
  assert.equal(rupture(e),'limited-reading');
});
test('uncorroborated readings precede an unavailable match',()=>{
  const e=opening();
  e.proof.missing={match:'no-comparable-places'};
  assert.equal(firstLack(e,[6]).why,'no-comparable-sites');
  e.reference={log:{considered:3,aligned:1,qualified:0}};
  assert.deepEqual(firstLack(e,[6]),{why:'unconfirmed-binding',tested:3,aligned:1});
  e.proof.inputs=['contact'];
  assert.equal(rupture(e),'no-need');
  assert.equal(firstLack(e,[6]).why,'not-established');
});
test('debit and available work are checked without changing a trace',()=>{
  const e=opening(),control=structuredClone(e);
  assert.deepEqual(journal(e),verifyDecision(e));
  assert.deepEqual(control,e);
  e.proof.cost.left.edges++;
  assert.throws(()=>verifyDecision(e));
  e.proof.cost.left.edges--;
  e.proof.cost.branches=33;
  assert.throws(()=>verifyDecision(e));
});
test('distinguish a missing realization, a withheld choice, a refutation and an unobserved credit',()=>{
  const e=opening(),p=e.proof;
  p.inputs=['contact'];p.requests=[{}];p.eligible=1;
  assert.equal(rupture(e),'no-realization');
  p.attempts=[{cut:'surface-budget'}];
  assert.equal(rupture(e),'limited-search');
  p.plans=1;
  assert.equal(rupture(e),'excluded');
  p.decision.chosen=0;
  assert.equal(rupture(e),'withheld');
  p.command={d:1};
  e.review={reads:[{status:'contradicted'}]};
  assert.equal(rupture(e),'contradicted');
  e.review={reads:[],credit:true};
  assert.equal(rupture(e),'credit');
});