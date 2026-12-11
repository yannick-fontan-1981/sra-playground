import test from 'node:test';
import assert from 'node:assert/strict';
import { geometricComponents } from '../src/logos-engine/v6-native-observer.ts';
import { symbolicDigest } from '../src/logos-engine/v6-hash.ts';
import { poseFamilyKey } from '../src/sic/pose-families.ts';
import { contactProgress, observedContactProgress } from '../src/sic/contact-progress.ts';
import { action, check, renderSentence } from '../src/sic/reasoning-english.ts';
import type { CapturedChoiceRationale } from '../src/sic/choice-rationale.ts';
import type { DirectionalReturn } from '../src/sic/directional-return.ts';
import type { FrontierContact } from '../src/sic/contact-frontier.ts';

function role(rows: number[][], ink: number) {
  const part = geometricComponents(rows).find(v => v.color === ink)!;
  return symbolicDigest(poseFamilyKey({ ...part, palette_value: ink })).slice(0,24);
}

function fixture() {
  const piece = [[1,0,0],[1,1,0],[0,0,0]], empty = [[0,0,0],[0,0,0],[0,0,0]], block = [[2,2,2],[2,2,2],[2,2,2]];
  const row = (...cells: number[][][]) => empty.map((_,y) => cells.flatMap(c => c[y]!));
  const step = { op:'ACTION4', from:0, to:1 };
  const nextContact = { op:'ACTION4', from:1, to:2, placed:3, role:role(block,2) };
  const model = { actor: role(piece,1), priorContact:'earlier', width:4, origin:[2,2], pitch:[6,6],
    project:{ steps:[step,nextContact] }, decisionPremises:[{}, {oppositeStance:true, destinationFree:true}] } as unknown as FrontierContact;
  const progress = contactProgress(model,0,check(action('move')))!.proof;
  const choice = { facts:{ step,nextContact,progress,width:4,priorContact:'earlier' },evidence:['earlier'] } as unknown as CapturedChoiceRationale;
  const before = row(piece,empty,block,empty), after = row(empty,piece,block,empty);
  const observe = (matched = true, frames = [after]) => {
    const r = { command:4,frameCount:1,nativeCheck:{matched,reason:matched?'walk_confirmed':'walk_observation_changed'} } as unknown as DirectionalReturn;
    const clause = observedContactProgress(choice,r,{ before,after,frames });
    return clause && renderSentence(clause,[]);
  };
  return {model,observe,after,choice,before};
}

test('The stance permits a test without asserting a successful push', () => {
  const {observe,model,choice} = fixture();
  assert.match(observe()!,/reached row 1, column 2. Test the next push to row 1, column 4/);
  assert.equal(contactProgress(model,0,undefined),undefined);
  assert.equal(observe(true,[]),undefined);
  assert.equal(observedContactProgress({...choice,evidence:[]},{} as DirectionalReturn,{before:[],after:[]}), undefined);
});

test('Recheck a changed object or an incomplete outline before using the stance', () => {
  const {observe,after} = fixture();
  after[0]![6] = 7;
  assert.equal(observe(),undefined);
  after[0]![3] = after[1]![3] = 0;
  assert.equal(observe(),undefined);
  assert.match(observe(false)!,/complete outline.*did not appear.*Verify the position/);
});

test('An extra copy at the origin cannot certify movement', () => {
  const {observe,after,before} = fixture();
  for (let y=0;y<3;y++) after[y]!.splice(0,3,...before[y]!.slice(0,3));
  assert.equal(observe(),undefined);
});
