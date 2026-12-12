import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { observedRelayPose } from '../../../../../src/sic/observed-relay-pose.ts';
import { renderSentence, isReasoningClause } from '../../../../../src/sic/reasoning-english.ts';

const load=path=>JSON.parse(readFileSync(new URL(path,import.meta.url)));
const rows=Array.from({length:8},(_,i)=>load('../../ss07-review-level-'+(i+1)+'.json').actions).flat();
const {palette}=load('../../campaign-2/ss07-comparisons.json');
const row=n=>structuredClone(rows[n-1]);
const proposal=r=>observedRelayPose(r,r.check,!r.check);
const read=r=>proposal(r)&&renderSentence(proposal(r),palette);

test('Confirm immediate joint movement, stationary partners, occupancy and reflector motion separately',()=>{
  const actual=rows.filter(proposal);
  assert.equal(actual.length,327);
  for(const r of actual){
    assert.ok(isReasoningClause(proposal(r)));
    assert.equal(r.facts.forecast.guard,'relay_pose');
    assert.equal(r.check.matched,true);
    assert.notEqual(read(r),r.inherited.observed);
    assert.doesNotMatch(read(r),/opened|closed|will |would |Space/);
  }
  assert.equal(actual.filter(r=>read(r).includes('reflector')).length,27);
  assert.match(read(row(14)),/Right moved the green piece.*orange piece moved.*vacated square at row 7, column 5/);
  assert.match(read(row(42)),/green piece.*marked destination at row 15, column 16.*orange piece stayed on the control/);
  assert.match(read(row(44)),/orange piece from the control.*green piece stayed on the marked destination/);
  assert.doesNotMatch(read(row(70)),/reflector/);
  assert.match(read(row(71)),/reflector moved from row 9, column 15 into the vacated square at row 10, column 15/);
  assert.match(read(row(208)),/from the marked destination at row 15, column 18 to the marked destination at row 15, column 19/);
});

test('Positive actor check alone cannot establish a relay pose or transfer',()=>{
  for(const n of [7,11,26,54,56,113,141,172,181,205,214,273,315,328,347,415,416,498,549])
    assert.equal(proposal(row(n)),undefined);
  for(const change of [
    r=>r.check.matched=false, r=>r.check.reason='official_boundary',
    r=>r.facts.forecast.actors.reverse().pop(),r=>r.facts.forecast.guard='platform_pose',
    r=>r.facts.forecast.groups.find(g=>g.kind==='reflector').after.push([2,3]),
    r=>r.facts.forecast.groups.find(g=>g.kind==='load').after.push([2,3]),
    r=>r.facts.forecast.actors.forEach(a=>a.to=[2,3]),r=>r.facts.command='ACTION3',
    r=>r.facts.forecast.actors.find(a=>a.ink===r.facts.actor).from[1]++,r=>r.evidence=[]
  ]){
    const r=row(71);change(r);
    assert.equal(proposal(r),undefined);
  }
  const r=row(71);
  assert.equal(observedRelayPose(r,r.check,true),undefined);
});
