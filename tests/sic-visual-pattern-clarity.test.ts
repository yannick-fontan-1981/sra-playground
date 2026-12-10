import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import { visualPatternChoiceRationale, type VisualPatternChoiceFacts } from '../src/sic/choice-visual-pattern.ts';
import { patternChoiceRationale } from '../src/sic/choice-family-rationales.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import type { NativeBox } from '../src/logos-engine/v6-native-types.ts';

type Fixture={sequence:number;sourceSha:string;decisionRef:string;palette:string[];facts:Omit<VisualPatternChoiceFacts,'cards'|'option'|'target'>};
const fixtures=JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-visual-pattern-clarity-f.json.gz',import.meta.url))).toString()) as Fixture[];
const fixture=(sequence:number)=>fixtures.find(row=>row.sequence===sequence)!;
// Deliberately synthetic translated layout: the law fixture is real, and its
// zero-based ranks must bind to the supplied measured card boxes, never pixels
// obtained by treating the ordinal as a coordinate.
const cards: NativeBox[]=Array.from({length:6},(_,rank)=>[4+8*rank,7,10+8*rank,13]);
const facts=(row:Fixture):VisualPatternChoiceFacts=>({...row.facts,cards,option:[4,31,10,37],target:cards[row.facts.missing]!});
const choice=(row:Fixture)=>visualPatternChoiceRationale(facts(row),[row.decisionRef]);
const why=(row:Fixture)=>renderSentence(choice(row).clause,row.palette);

test('the native color law uses law rather than model and locates its phase witness',()=>{
  const row=fixture(1), text=why(row);
  assert.match(text,/color repeats every 2 cards/);
  assert.match(text,/missing card at pixel \(48, 11\).*reference card at pixel \(32, 11\)/);
  assert.deepEqual(choice(row).facts.laws,row.facts.laws);
  const shifted={...facts(row),cards:cards.map(([l,t,r,b])=>[l+5,t+4,r+5,b+4] as NativeBox),target:[49,11,55,17] as NativeBox};
  const translated=renderSentence(visualPatternChoiceRationale(shifted,[row.decisionRef]).clause,row.palette);
  assert.match(translated,/reference card at pixel \(37, 15\)/);
  assert.doesNotMatch(translated,/reference card at pixel \(32, 11\)/);
});

test('independent periods keep distinct reference cards around a middle gap',()=>{
  const row=fixture(18), text=why(row);
  assert.match(text,/repeats every 2 cards/);
  assert.match(text,/repeats every 3 cards/);
  assert.match(text,/missing card at pixel \(32, 11\).*reference card at pixel \(16, 11\)/);
  assert.match(text,/reference card at pixel \(8, 11\)/);
  assert.equal(choice(row).facts.missing,3);
});

test('changing the retained turn changes its direction without changing the selected option',()=>{
  const row=fixture(4), base=facts(row);
  assert.match(why(row),/1 quarter turn between the adjacent cards.*clockwise direction/);
  const reverse={...base,laws:{...base.laws,geometry_laws:[{model:'rigid_card_rotation',quarter_turn_step:3,support_ranks:[0,1,2,3,4]}]}};
  const text=renderSentence(visualPatternChoiceRationale(reverse,[row.decisionRef]).clause,row.palette);
  assert.match(text,/1 quarter turn.*counterclockwise direction/);
  assert.doesNotMatch(text,/3 quarter turns/);
  assert.deepEqual(visualPatternChoiceRationale(reverse,[row.decisionRef]).facts.option,choice(row).facts.option);
});

test('width and height use their actual reflected numeric laws and retain the center',()=>{
  const row=fixture(12),text=why(row);
  assert.match(text,/preserves the center/);
  assert.match(text,/width.*between 1 pixel and 5 pixels/);
  assert.match(text,/height.*between 1 pixel and 5 pixels/);
  assert.match(text,/width.*should be 3 pixels/);
  assert.match(text,/height.*should be 3 pixels/);
  const altered=facts(row);
  altered.laws=structuredClone(altered.laws);
  altered.laws!.geometry_laws![0]!.height_laws=[{law:'arithmetic_value',start:1,step:1}];
  const changed=renderSentence(visualPatternChoiceRationale(altered,[row.decisionRef]).clause,row.palette);
  assert.match(changed,/width.*should be 3 pixels/);
  assert.match(changed,/height.*should be 6 pixels/);
});

test('count forecasts retain independent increasing and decreasing layer counts',()=>{
  const row=fixture(20),text=why(row);
  assert.match(text,/rule increases.*blue shape.*by 1 piece/);
  assert.match(text,/blue shape.*should be 5 pieces/);
  assert.match(text,/rule reduces.*yellow shape.*by 1 piece/);
  assert.match(text,/yellow shape.*should be 1 piece/);
  assert.match(text,/measured spacing/);
});

test('outline and fill laws, and clockwise steps around a ring, stay separate',()=>{
  const nested=why(fixture(29));
  assert.match(nested,/outline.*quarter turn.*clockwise direction/);
  assert.match(nested,/fill.*repeats every 2 cards/);
  const orbit=why(fixture(16));
  assert.match(orbit,/yellow mark moves around 8 positions/);
  assert.match(orbit,/clockwise step.*increases by 1 position/);
});

test('missing phase witnesses are not invented, and every candidate has its own gap Check',()=>{
  const row=fixture(1),missing=facts(row);
  missing.laws={color_laws:[{law:'finite_cyclic_value',period:2,support_ranks:[0,2,4]}]};
  const text=renderSentence(visualPatternChoiceRationale(missing,[row.decisionRef]).clause,row.palette);
  assert.match(text,/color repeats every 2 cards/);
  assert.doesNotMatch(text,/reference card/);
  for(const r of fixtures){
    const result=choice(r);
    assert.ok(captureChoiceRationale(result,{observationRef:r.decisionRef,sequence:r.sequence-1,level:r.sequence>=21?6:Math.ceil(r.sequence/4),stepIndex:0}));
    assert.match(renderSentence(result.expected!,r.palette),/missing space at pixel.*selected card at pixel.*other cards stay unchanged/);
    assert.deepEqual(result.facts.laws,r.facts.laws);
  }
});

test('the common fallback helper retains its existing behavior',()=>{
  const row=fixture(4);
  const old=renderSentence(patternChoiceRationale(row.facts,[row.decisionRef]).clause,row.palette);
  assert.match(old,/1 quarter turn between the adjacent cards/);
  assert.doesNotMatch(old,/clockwise direction|reference card|pixel/);
});
