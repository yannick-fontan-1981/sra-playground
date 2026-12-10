import assert from 'node:assert/strict';
import test from 'node:test';
import { guardedCarryChoice, guardedCarryProtectionFocus } from '../src/sic/choice-guarded-carry-clarity.ts';
import { observedSettledRegions, observedTrackedRegions } from '../src/sic/completion-evidence.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import type { GuardedFerry } from '../src/sic/guarded-ferry.ts';
import type { CarryChoiceFacts } from '../src/sic/choice-navigation-rationales.ts';

const palette = ['#FFFFFF', '#CCCCCC', '#999999', '#666666', '#333333', '#000000'];
const ref = 'carry-clarity:epoch:6:revision:167:frame:a167';
const reset = 'carry-clarity:epoch:5:revision:94:frame:a094';
const facts: CarryChoiceFacts = { phase: 'release', command: 'ACTION5', actor: [37, 29, 43, 35],
  held: [42, 24, 48, 27], movedTogether: true };
function fixture(): GuardedFerry {
  const cargo = [4, 1, 2].map((ink, i) => ({ ink, centers: [[12, 12 + 16 * i], [52, 12 + 16 * i]],
    berths: [[8, 8 + 16 * i, 16, 16 + 16 * i], [48, 8 + 16 * i, 56, 16 + 16 * i]] }));
  const at = { actor: [40, 32], bank: 1, banks: [1, 0, 1], held: 1 };
  return { at, ferry: { cargo }, radius: 20, hazards: [[0, 1], [1, 2]], hazardRefs: [reset, reset],
    plan: [{ input: 'ACTION5', role: 'release', expect: { ...at, banks: [1, 1, 1], held: null } }] } as unknown as GuardedFerry;
}
function render(run: GuardedFerry, f = facts) {
  const raw = guardedCarryChoice(f, run, run.plan, 0, [ref, reset]);
  const captured = captureChoiceRationale(raw, { observationRef: ref, sequence: 166, level: 6, stepIndex: 0 });
  assert.ok(captured?.expected);
  return { raw, why: renderSentence(captured.clause, palette), check: renderSentence(captured.expected, palette) };
}

test('the final release prepares all matching deliveries, not an invented next crossing', () => {
  const result = render(fixture());
  assert.match(result.why, /plan predicts that all 3 objects occupy the matching receivers/);
  assert.match(result.why, /release of the light gray object/);
  assert.doesNotMatch(result.why, /next crossing|remaining command|pickup/);
  assert.match(result.check, /light gray receiver at pixel \(53, 29\)/);
  assert.match(result.check, /carrier becomes empty/);
  assert.match(result.check, /all 3 objects occupy the matching receivers/);
  assert.match(result.check, /game completes this level/);
});

test('an intermediate release names the next pickup and does not promise completion', () => {
  const run = fixture();
  run.at.held = 0; run.at.banks = [0, 0, 1];
  run.plan[0]!.expect.banks = [1, 0, 1];
  run.plan.push({ input: 'ACTION5', role: 'take', expect: { ...run.plan[0]!.expect, held: 2 } });
  const result = render(run);
  assert.match(result.why, /release of the dark gray object frees the carrier at pixel \(41, 33\)/);
  assert.match(result.why, /pickup of the gray object at pixel \(53, 45\)/);
  assert.doesNotMatch(result.why + result.check, /all 3 objects occupy|game completes/);
});

test('taking a retained conflicting pair apart cites the projected reset pairing without asserting causation', () => {
  const run = fixture();
  run.at.held = null; run.at.banks = [1, 1, 0];
  run.plan = [{ input: 'ACTION5', role: 'take', expect: { ...run.at, held: 1 } },
    { input: 'ACTION3', role: 'cross', expect: { ...run.at, actor: [20, 32], bank: 0, held: 1 } }];
  const before = JSON.stringify(run);
  const result = render(run, { ...facts, phase: 'take', held: null });
  assert.match(result.why, /empty crossing would leave the dark gray object and the light gray object together/);
  assert.match(result.why, /projected pairing.*preceded the earlier reset/);
  assert.match(result.why, /pickup of the light gray object at pixel \(53, 29\) preserves the separation/);
  assert.doesNotMatch(result.why, /caused|will/);
  assert.equal(JSON.stringify(run), before);
  run.at.banks = [0, 1, 0];
  const separated = render(run, { ...facts, phase: 'take', held: null });
  assert.doesNotMatch(separated.why, /empty crossing would leave|preceded the earlier reset/);
});

test('a preparatory movement names its landing and the following colored obligation', () => {
  const run = fixture();
  run.plan = [{ input: 'ACTION4', role: 'move', expect: { ...run.at, actor: [48, 32] } },
    { input: 'ACTION5', role: 'release', expect: { ...run.at, actor: [48, 32], held: null, banks: [1, 1, 1] } }];
  const result = render(run, { ...facts, phase: 'move', command: 'ACTION4' });
  assert.match(result.why, /approach of the light gray receiver at pixel \(53, 29\) requires 1 move/);
  assert.match(result.check, /center of the carrier reaches pixel \(49, 33\)/);
  assert.match(result.check, /carrier and the light gray object move together/);
  assert.match(result.check, /other objects stay in place/);
});

test('the captured cargo identities and target sites do not change with a later state', () => {
  const run = fixture(), result = render(run);
  run.ferry.cargo[1]!.ink = 3;
  assert.match(renderSentence(result.raw.clause, palette), /light gray object/);
  const future = 'carry-clarity:epoch:6:revision:168:frame:a168';
  assert.equal(captureChoiceRationale({ ...result.raw, evidence: [future] },
    { observationRef: ref, sequence: 166, level: 6, stepIndex: 0 }), undefined);
});

test('the protective square names its carrier and both protected sites without an unanchored radius',()=>{
 const run=fixture(),result=render(run);
 assert.match(result.why,/dark gray object at pixel \(53, 13\) and the light gray object at pixel \(53, 29\)/);
 assert.match(result.why,/within the square of the carrier at pixel \(41, 33\) to protect them/);
 assert.doesNotMatch(result.why,/within 20 pixels/);
 assert.deepEqual((result.raw.facts as {display:{guardSquare:number[]}}).display.guardSquare,[20,12,60,52]);
 run.plan[0]!.expect.actor=[20,32];
 assert.doesNotMatch(render(run).why,/within the square/);
});

test('protection evidence includes stationary partners outside the moving carrier crop', () => {
  const run=fixture(),state=run.plan[0]!.expect,before=JSON.stringify(run);
  const board=Array.from({length:64},()=>Array(64).fill(0));
  const focus=guardedCarryProtectionFocus(run,state,board);
  assert.equal(focus.length,4);
  assert.deepEqual(focus[0]!.box,[20,12,60,52]);
  for (const cargo of run.ferry.cargo) assert.ok(focus.some(f=>JSON.stringify(f.box)===JSON.stringify(cargo.berths[1])));
  const proof=observedSettledRegions(board,board,focus);
  assert.ok(proof);assert.deepEqual(proof.bounds,[20,8,60,52]);
  assert.equal(JSON.stringify(run),before);
  assert.deepEqual(guardedCarryProtectionFocus(run,{...state,held:1},board),[]);
  assert.deepEqual(guardedCarryProtectionFocus(run,{...state,actor:[20,32]},board),[]);
});

test('returning an object to the starting side does not invent a receiver there', () => {
  const run = fixture();
  run.at.bank=0;run.at.banks=[1,1,0];
  run.plan=[{input:'ACTION5',role:'release',expect:{...run.at,banks:[1,0,0],held:null}},
    {input:'ACTION5',role:'take',expect:{...run.at,banks:[1,0,0],held:2}}];
  const text=render(run).check;
  assert.match(text,/light gray position at pixel \(13, 29\)/);
  assert.doesNotMatch(text,/receiver|game completes/);
});

test('the height of a preparatory crossing remains linked to the far-side transfer', () => {
  const run=fixture();run.at.bank=0;run.at.actor=[16,32];run.at.held=0;run.at.banks=[0,0,1];
  run.plan=[{input:'ACTION4',role:'move',expect:{...run.at,actor:[20,32]}},
    {input:'ACTION4',role:'cross',expect:{...run.at,actor:[40,32],bank:1}},
    {input:'ACTION4',role:'move',expect:{...run.at,actor:[44,32],bank:1}},
    {input:'ACTION4',role:'move',expect:{...run.at,actor:[48,32],bank:1}},
    {input:'ACTION5',role:'release',expect:{...run.at,actor:[48,32],bank:1,banks:[1,0,1],held:null}}];
  const text=render(run,{...facts,phase:'move'}).why;
  assert.match(text,/dark gray receiver at pixel \(53, 13\).*requires 2 moves after the next crossing/);
  assert.match(text,/next crossing can prepare the release of the dark gray object/);
});

test('a protective square crossing the left board edge retains a native witness (A129 geometry)', () => {
  const run=fixture(),board=Array.from({length:64},()=>Array(64).fill(0));
  const state:GuardedFerry['at']={actor:[16,24] as [number,number],bank:0,banks:[0,0,0],held:null};
  const before=JSON.stringify(run);
  const unbounded=[{label:'Carrier square',box:[-4,4,36,44] as const}];
  assert.equal(observedTrackedRegions([board],board,unbounded),undefined);
  const focus=guardedCarryProtectionFocus(run,state,board);
  const witness=observedTrackedRegions([board],board,focus);
  assert.ok(witness);
  assert.deepEqual(focus[0]!.box,[0,4,36,44]);
  assert.deepEqual(witness.bounds,[0,4,36,48]);
  assert.equal(focus.length,4);
  assert.equal(JSON.stringify(run),before);
});

test('a protective square crossing the right edge retains the stationary passengers (A105 geometry)', () => {
  const run=fixture(),board=Array.from({length:64},()=>Array(64).fill(0));
  const state:GuardedFerry['at']={actor:[48,32] as [number,number],bank:1,banks:[1,1,1],held:null};
  const unbounded=[{label:'Carrier square',box:[28,12,68,52] as const}];
  assert.equal(observedTrackedRegions([board],board,unbounded),undefined);
  const focus=guardedCarryProtectionFocus(run,state,board);
  const witness=observedTrackedRegions([board],board,focus);
  assert.ok(witness);
  assert.deepEqual(focus[0]!.box,[28,12,63,52]);
  assert.deepEqual(witness.bounds,[28,8,63,52]);
  assert.ok(run.ferry.cargo.every(c=>focus.some(f=>JSON.stringify(f.box)===JSON.stringify(c.berths[1]))));
});
