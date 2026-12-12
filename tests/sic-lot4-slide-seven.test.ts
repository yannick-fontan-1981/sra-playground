import assert from 'node:assert/strict';
import test from 'node:test';
import { controlFinding, controlSample, openingSample, overlapFinding } from '../src/sic/slide-control-return.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { inputChoiceRationale } from '../src/sic/choice-input-rationale.ts';
const blank=()=>Array.from({length:9},()=>Array<number>(10).fill(0));
const mark=blank(); mark[2]!.fill(4,2,7);
const choice={criterion:'cavity-access.measured-stop-or-contrasting-control.v1',capturedAt:{observationRef:'a'},evidence:['a'],
  facts:{strategy:'learn_slide_control',command:'ACTION1',slots:1,openings:[[2,2,6,2]]}};
const receipt=(observationFacts:unknown,reason='observe_slide_and_stop')=>({command:1,fromLevel:3,toLevel:3,nativeCheck:{
  family:'sic_cavity_access',reason,matched:null,observationRef:'b',observationFacts}} as never);
test('locate a filled patch without inferring motion or filling a gap',()=>{
  const boards={before:blank(),after:mark};
  const sample=controlSample('ACTION1','a','b',boards);
  assert.match(renderSentence(controlFinding(receipt(sample),choice as never,boards)!),/5 connected pixels.*row 3, column 3.*row 3, column 7.*unknown/);
  boards.before[2]![4]=4;
  assert.equal(controlFinding(receipt(sample),choice as never,boards),undefined);
});
test('a temporary change and a known arrangement are separate from entry',()=>{
  const boards={before:blank(),after:blank(),frames:[blank(),mark,blank()]};
  const sample=openingSample('ACTION1','a','b',boards,[[2,2,6,2]]);
  const compare={...choice,facts:{...choice.facts,strategy:'compare_access_to_slot'}};
  assert.match(renderSentence(controlFinding(receipt(sample),compare as never,boards)!),/frame 2 showed a temporary change.*entry.*unconfirmed/i);
  assert.equal(controlFinding(receipt(sample),compare as never,{...boards,frames:[]}),undefined);
});
test('a win needs the bound frame in the marked area before reporting overlap',()=>{
  const r=receipt({schema:'sic.slide-overlap.v1',beforeRef:'a',afterRef:'b',input:'ACTION1',frameIndex:1,target:[2,2,6,2]},'official_boundary');
  const boards={before:blank(),after:blank(),frames:[blank(),mark]};
  assert.match(renderSentence(overlapFinding(r,choice as never,boards)!),/frame 2.*overlapped.*completed level 3/i);
  assert.equal(overlapFinding(r,choice as never,{...boards,frames:[mark,blank()]}),undefined);
});
test('the test order breaks an identified tie',()=>{
  const draft=inputChoiceRationale({probe:'ACTION1',alternative:'ACTION3',witnessedReturns:1,alternativeReturns:1,
    criterion:'encounter_order',otherInputs:2,nearestAlternatives:[]},0,null,undefined,['a'])!;
  assert.match(renderSentence(draft.clause),/Up and Left have 1 recorded test each.*ranks Up first/);
});

test('opening receipts survive a native JSON round trip without inventing a temporary box',()=>{
  const scattered=blank();
  scattered[0]![1]=3;
  scattered[5]![8]=4;
  for (const [after, frames, changed] of [
    [blank(), [], -1],
    [scattered, [scattered], -1],
    [blank(), [scattered, blank()], 0],
    [blank(), [mark, blank()], 0],
  ] as const) {
    const boards={before:blank(),after,frames};
    const sample=openingSample('ACTION1','a','b',boards,[[2,2,6,2]]);
    assert.ok(sample);
    assert.deepEqual(JSON.parse(JSON.stringify(sample)),sample);
    assert.equal(sample.changed,changed);
    assert.deepEqual(sample.temporary,frames[0]===mark ? [2,2,6,2] : undefined);
    const compare={...choice,facts:{...choice.facts,strategy:'compare_access_to_slot'}};
    const text=renderSentence(controlFinding(receipt(sample),compare as never,boards)!);
    assert.match(text,/entry.*unconfirmed/i);
    assert.equal(text.includes('temporary'),changed>=0);
  }
});
