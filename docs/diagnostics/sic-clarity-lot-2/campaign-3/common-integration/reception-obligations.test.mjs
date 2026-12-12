import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { observedReception, withReceptionBearing } from '../../../../../src/sic/reception-obligations.ts';
import { receptionClarityChoice } from '../../../../../src/sic/choice-reception-clarity.ts';
import { captureChoiceRationale } from '../../../../../src/sic/choice-rationale.ts';
import { renderSentence, isReasoningClause } from '../../../../../src/sic/reasoning-english.ts';

const read = path => readFileSync(new URL(path,import.meta.url));
const {rows}=JSON.parse(gunzipSync(read('../../cwse-field-review-b2094b93.json.gz')));
const {palette}=JSON.parse(read('../../campaign-2/ss07-comparisons.json'));
const row=n=>structuredClone(rows[n-1]);
const render=c=>c && renderSentence(c,palette);
const observed=r=>render(observedReception(r,r.check,r.proof.beforeLevel!==r.proof.afterLevel));
const replay=r=>{
  const {display,...facts}=r.facts;
  return receptionClarityChoice(facts,r.evidence,display);
};

test('Coverage of confirmed receipts excludes layout changes and ambiguous chains',()=>{
  const candidates=rows.flatMap(r=>observed(r)?[r.sequence]:[]);
  const uncertain=[49,50,51,52,80,81,82,113,114,116,152];
  const verified=Array.from({length:184},(_,i)=>i+11).filter(n=>!uncertain.includes(n));
  assert.deepEqual(candidates,[5,6,8,...verified]);
  for (const n of candidates) assert.ok(isReasoningClause(observedReception(row(n),row(n).check)));
  assert.equal(observed(row(195)),undefined);
});

test('Losing a match, returning with the wrong color and restoring the match',()=>{
  assert.match(observed(row(39)),/purple piece moved from row 8, column 6 to row 7, column 6.*matches the receiver.*3 of 4/);
  assert.match(observed(row(40)),/receiver at row 7, column 6 lost its match.*2 of 4/);
  assert.match(observed(row(41)),/pointed down.*became green.*requires the purple piece.*2 of 4/);
  assert.match(observed(row(42)),/green piece at row 7, column 6 became purple.*matches the receiver.*3 of 4/);
  assert.match(observed(row(64)),/receiver at row 9, column 5 lost its match/);
  assert.match(observed(row(93)),/receiver at row 4, column 7 lost its match/);
  assert.match(observed(row(14)),/positions and the colors of the pieces remained unchanged/);
});

test('A generic positive return, different count or unverified direction is insufficient',()=>{
  for(const change of [r=>r.check.matched=false,r=>r.check.reason='official_boundary',
    r=>r.facts.exposure.filledAfter--,r=>r.facts.exposure.afterFacing=-1,
    r=>r.facts.display.changes.pop(),r=>r.facts.display.changes[0].requiredColor=8,
    r=>r.facts.exposure.moved[0][1]++,r=>r.evidence=[]]){
    const r=row(39); change(r);
    assert.equal(observed(r),undefined);
  }
  const r=row(39);
  assert.equal(observedReception(r,r.check,true),undefined);
});

test('Diagonal checks state both axes and cannot depend on the resulting board',()=>{
  const refined=[];
  for (const r of rows.filter(r=>r.facts.kind==='exposure')){
    const choice=replay(r);
    assert.ok(captureChoiceRationale(choice,r.capturedAt),'capture '+r.sequence);
    assert.deepEqual(withReceptionBearing(choice),choice);
    const sentence=render(choice.expected);
    if(/beam points (?:up|down) and (?:left|right)/.test(sentence))refined.push(r.sequence);
  }
  const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>i+a);
  assert.deepEqual(refined,[...range(13,40),...range(73,79),...range(120,127),...range(174,182)]);
  for (const [i,heading] of [[1,'up and right'],[3,'down and right'],[5,'down and left'],[7,'up and left']]){
    const r=row(13);
    r.facts.exposure.afterFacing=i;
    const before=replay(r);
    assert.ok(render(before.expected).includes('beam points '+heading));
    r.check.matched=false;
    assert.deepEqual(replay(r),before);
  }
});

test('Do not claim necessity when the remaining route also succeeds',()=>{
  assert.match(render(replay(row(8)).clause),/must move right.*2 squares.*Point the beam right/);
  assert.match(render(replay(row(13)).clause),/Point the beam up and right.*can become red.*12 additional commands/);
  assert.match(render(replay(row(123)).clause),/Point the beam down and right.*11 additional commands/);
  assert.match(render(replay(row(73)).clause),/can fill all 6 receivers without Click/);
});
