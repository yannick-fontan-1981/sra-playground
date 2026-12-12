import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import test from 'node:test';
import {symbolContributionChoiceRationale,type SymbolContributionChoiceFacts} from '../src/sic/choice-symbol-contribution.ts';
import {captureChoiceRationale,type CapturedChoiceRationale} from '../src/sic/choice-rationale.ts';
import {isReasoningClause,renderSentence} from '../src/sic/reasoning-english.ts';
import {retainNativeJson} from '../src/logos-engine/v6-native-owned.ts';

type Fixture={sequence:number;level:number;palette:string[];choice:CapturedChoiceRationale;
  legacy:{reason:string;expectation:string;result:string};composed:{reason:string;expectation:string;result:string}};
// Actual pre-command certificates, 63 actions at source57a94cee, run48478834894.
// The transformations of inputs below are counterexamples, not new replay data.
const rows=JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-symbol-phase-native57.json.gz',import.meta.url))).toString()) as Fixture[];
const row=(n:number)=>structuredClone(rows.find(r=>r.sequence===n)!);
const facts=(r:Fixture)=>r.choice.facts as unknown as SymbolContributionChoiceFacts;
const candidate=(r:Fixture)=>symbolContributionChoiceRationale(facts(r),r.choice.evidence);
const text=(r:Fixture,field:'clause'|'expected'='clause')=>renderSentence(candidate(r)[field]!,r.palette);

test('63 native facts and proof sets stay unchanged through separate Why/Check and the JSON boundary',()=>{
  assert.equal(rows.length,63);
  for(const r of rows){
    const before=structuredClone(r),c=candidate(r);
    assert.deepEqual(c.facts,r.choice.facts);assert.deepEqual(c.evidence,r.choice.evidence);
    assert.equal(isReasoningClause(c.clause,0,()=>true),true);assert.equal(isReasoningClause(c.expected,0,()=>true),true);
    assert.ok(captureChoiceRationale(c,r.choice.capturedAt,r.choice.continuation));
    assert.doesNotThrow(()=>retainNativeJson(c));assert.deepEqual(r,before);
  }
});

test('load dates the empty operand before the action and separately predicts its filled return',()=>{
  for(const n of [15,17,24,26,29,31,83,88,90,93,96,98,101,103]){
    const r=row(n),why=text(r),expected=text(r,'expected');
    assert.match(r.composed.reason,/stays empty/);assert.match(r.legacy.reason,/slot is empty/);
    assert.match(why,/slot of the operand at pixel \(\d+, \d+\) is empty/);
    assert.doesNotMatch(why,/stays empty|will stay|remains empty/);
    assert.match(expected,/symbol appears in the slot/);assert.match(expected,/selection outline disappears/);
  }
  const moved=row(15);facts(moved).target=[12,20];
  assert.match(text(moved),/pixel \(13, 21\) is empty/);
  assert.match(text(moved,'expected'),/symbol appears in the slot of the operand at pixel \(13, 21\)/);
});

test('the guided full-symbol fact supplies the solid cue without inventing an operation before a delivery',()=>{
  const r=row(6);
  assert.equal(facts(r).valueSource,'pointed_solid');assert.match(text(r),/green solid symbol at pixel \(5, 22\)/);
  assert.match(text(r),/SIC must select this symbol to use it/);assert.doesNotMatch(text(r),/operation requires/);
  facts(r).valueSource='unavailable';assert.doesNotMatch(text(r),/green|solid/);
});

test('selection locates the stock and the actual open demand independently',()=>{
  const r=row(10);
  assert.match(text(r),/pink symbol at pixel \(5, 32\) is in the stock/);
  assert.match(text(r),/open request at pixel \(48, 45\) needs this symbol/);
  facts(r).target=[12,20];facts(r).demand!.box=[1,3,3,5];
  assert.match(text(r),/symbol at pixel \(13, 21\) is in the stock/);
  assert.match(text(r),/open request at pixel \(3, 5\)/);
  facts(r).recipeInput=true;
  assert.match(text(r),/visible recipe needs this symbol/);assert.doesNotMatch(text(r),/open request/);
});

test('the first guided delivery remains a test and its outline cue depends on the measured hollow match',()=>{
  const r=row(7),why=text(r);
  assert.match(why,/selected green symbol at pixel \(5, 22\)/);
  assert.match(why,/open request with the green outline at pixel \(51, 45\)/);
  assert.match(why,/Click at pixel \(51, 45\) tests the delivery/);
  assert.doesNotMatch(why,/can satisfy|delivered|accepted/);
  (facts(r).measuredDiagram as Record<string,unknown>).diagram_point_hollow_matches_tight_value_count=0;
  assert.doesNotMatch(text(r),/with the green outline/);
  assert.match(text(r),/tests the delivery/);
});

test('the first guided transformation keeps stock as the return location without inventing missing recipe values',()=>{
  const r=row(5);
  assert.equal(facts(r).recipe,undefined);
  assert.match(text(r,'expected'),/returned symbols at the stock/);
  assert.match(text(r,'expected'),/products of the visible recipe/);
  assert.doesNotMatch(text(r),/produce \d|produced|later recipe/);
});
