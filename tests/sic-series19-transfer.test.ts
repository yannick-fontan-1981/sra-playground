import test from 'node:test';
import assert from 'node:assert/strict';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { transferContact, terminalTest, observedTransferContact } from '../src/sic/transfer-contact.ts';
import { markApproach } from '../src/sic/mark-approach.ts';
import { travelChoice } from '../src/sic/choice-transport-rationales.ts';
import { geometricComponents } from '../src/logos-engine/v6-native-observer.ts';
import { symbolicDigest } from '../src/logos-engine/v6-hash.ts';
import { poseFamilyKey } from '../src/sic/pose-families.ts';
import type { FrontierContact } from '../src/sic/contact-frontier.ts';

function fixture() {
  return { actor:'outline', width:5, pitch:[6,6], origin:[2,2], priorContact:'push', transform:'ACTION5',
    project:{purpose:'test_support',site:11,steps:[
      {from:2,to:8,op:'ACTION5'}, {from:8,to:7,op:'ACTION3'}, {from:7,to:6,placed:5,op:'ACTION3',role:'crate'}]},
    decisionPremises:[{actor:2,refusalExcluded:true,object:null,objectDestination:null}]
  } as unknown as FrontierContact;
}
test('A transfer predicts a landing before the stance for a push', () => {
  const c = fixture();
  const trial = transferContact(c, 0)!;
  assert.match(renderSentence(trial.why), /row 2, column 4.*row 2, column 3.*next push/);
  assert.match(renderSentence(trial.expected), /Space.*row 1, column 3 to row 2, column 4/);
  assert.doesNotMatch(renderSentence(trial.expected), /push|row 2, column 3/);
  c.project.steps[1]!.from=6;
  assert.equal(transferContact(c, 0), undefined);
});

test('Support requires an entry test and an earlier displacement', () => {
  const c=fixture();
  c.project.steps=[{from:2,to:3,op:'ACTION4'}]; c.project.site=3;
  assert.equal(transferContact(c,0), undefined);
  c.acquired=true;
  assert.match(renderSentence(transferContact(c,0)!.why), /row 1, column 4.*Right.*supports/);
  c.priorContact=null;
  assert.equal(transferContact(c,0), undefined);
});

test('An unobserved contact is not promoted to a witnessed arrival', () => {
  const t:any={op:'ACTION1',currentMotionWitness:true,distance:1,to:[5,6],goal:[5,6],site:[6,6],before:'now',
    witness:{before:'old',after:'advance'}};
  const evidence=['old','advance','now'];
  assert.match(renderSentence(terminalTest(t,evidence)!.why), /toward a similar mark.*Up.*matching mark at pixel \(4, 4\)/);
  assert.equal(terminalTest(t,evidence.slice(1)),undefined);
  t.witness.basis='unique_contact_hypothesis';
  assert.equal(terminalTest(t,evidence),undefined);
});

test('An ambiguous or absent outline cannot confirm the transfer', () => {
  const c=fixture();
  const board = () => Array.from({length:12},()=>Array(15).fill(0));
  const before=board(), after=board();
  before[1]![6]=before[1]![7]=after[4]![9]=after[4]![10]=4;
  const p=geometricComponents(before).find(p=>p.color===4)!;
  c.actor=symbolicDigest(poseFamilyKey({...p,palette_value:p.color})).slice(0,24);
  const step=c.project.steps[0]!;
  const choice:any={criterion:'prepared.test_aligned_transfer',evidence:['push'],facts:{
    transform:c.transform,width:c.width,priorContact:c.priorContact,step,transfer:transferContact(c,0)!.proof}};
  const receipt:any={command:5,nativeCheck:{reason:'measure_prepared_return'}};
  const read=()=>observedTransferContact(choice,receipt,before,after);
  assert.match(renderSentence(read()!), /from row 1, column 3 to row 2, column 4/);
  after[8]![2]=after[8]![3]=4;
  assert.equal(read(),undefined);
  after[8]![2]=after[8]![3]=after[4]![10]=0;
  assert.equal(read(),undefined);
});

test('The walk binds the current direction instead of repeating the first command', () => {
  const source=travelChoice('reach_mark_before_contact',{command:'ACTION1',actor:'1,7',target:'7,4'},['obs']);
  const step:any={command:{action_ref:'ACTION4'},from:[1,4,3,6],to:[4,4,6,6]};
  const grid:any={pitch:3,phase:[1,1]};
  const move=markApproach(source,grid,step,[7,4],1)!;
  assert.match(renderSentence(move.clause),/Right.*row 2, column 2.*row 2, column 3/);
  assert.match(renderSentence(move.expected!),/rest of the board stays unchanged/);
  assert.equal(markApproach(source,grid,step,[7,7],1),undefined);
});

import { travelTrial } from '../src/sic/mark-approach.ts';
import { accessTrial } from '../src/sic/choice-prepared-physical-step.ts';

test('A changed tile has no projected landing until a transfer is witnessed', () => {
  const facts={command:'ACTION5',actor:'4,4',target:'4,4'},grid:any={pitch:3,phase:[1,1]};
  const first=travelTrial(travelChoice('switch_on_changed_surface',facts,['o']),grid)!;
  assert.match(renderSentence(first.expected!),/leaves row 2, column 2 or the surface at row 2, column 2 changes/);
  const reuse=travelTrial(travelChoice('reuse_switch',{...facts,target:'13,4',reuse:'7,4'},['p']),grid)!;
  assert.match(renderSentence(reuse.expected!),/row 2, column 2 to row 2, column 3/);
  assert.doesNotMatch(renderSentence(reuse.expected!),/column 5/);
});

test('A prepared transfer tests its landing before the next move can use it', () => {
  const step={op:'ACTION5',stage:'read',c:[4,6],placed:[4,6],p:[8,6],to:[2,8]};
  const trial:any={cause:{op:step.op,tag:'projected_access_limit',arrival:step.to},
    guard:{index:0,indicatorMatched:true,piece:step.c,actor:step.p},plan:{steps:[step],arrival:step.to,
      placed:step.c,otherSurface:true,witnessRefs:['o'],rankBasis:{criterion:'witnessed_preview_access'}}};
  const test=accessTrial(trial,0)!;
  assert.match(renderSentence(test.expected),/cell at pixel \(2, 5\).*stays at pixel \(3, 4\)/);
  trial.guard.indicatorMatched=false;
  assert.equal(accessTrial(trial,0),undefined);
});
