import assert from 'node:assert/strict';
import test from 'node:test';
import { travelChoice } from '../src/sic/choice-transport-rationales.ts';
import { travelQuestion, travelReading } from '../src/sic/travel-reading.ts';
import { captureChoiceRationale, choiceReasonClause } from '../src/sic/choice-rationale.ts';
import { fieldCarryStepChoice } from '../src/sic/choice-field-carry-step.ts';
import type { FieldCarryPlan } from '../src/sic/observed-field-carry.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const ref = 'case:epoch:1:revision:3:frame:cafe';
const at = { observationRef: ref, level: 1, sequence: 2, stepIndex: 0 };
const grid = { pitch: 3, phase: [0,0] as const, ink: 8, floor: 5 };
const trial = travelChoice('reach_mark_before_contact', { command:'ACTION4', actor:'0,0', target:'9,0',
  active:{ cell:'9,0', goal:true, score:7, cost:7, near:0, switchBonus:0 } }, [ref]);
const ask = () => travelQuestion(trial, grid, {ACTION4:{delta:[3,0], ref}})!;

test('A measured step predicts its own landing, before the contact test', () => {
  const q = ask();
  assert.match(renderSentence(q.clause), /Right.*column 2.*approach.*column 4.*contact/);
  assert.match(renderSentence(q.expected!), /column 1 to row 1, column 2.*changes elsewhere/);
  assert.equal(travelQuestion(trial,grid,{ACTION4:{delta:[3,0],ref:'lost'}}),undefined);
  assert.equal(travelQuestion(trial,grid,{ACTION4:{delta:[-3,0],ref}}),undefined);
  assert.equal(travelQuestion(trial,grid,{ACTION4:{delta:[3,3],ref}}),undefined);
});

test('A change away from the confirmed arrival requires a fresh look at the route', () => {
  const choice = captureChoiceRationale(ask(),at)!;
  const receipt = { command:4, sessionId:'case', sequence:3, fromLevel:1, toLevel:1, frameCount:1,
    nativeCheck:{family:'sic_public_input_exploration',reason:'observed_public_input_return',
      observationRef:'case:epoch:1:revision:4:frame:dead'} };
  const before = Array.from({length:3}, () => Array<number>(12).fill(5));
  before[1]![10] = 2;
  const after = structuredClone(before);
  before[1]![0] = before[1]![1] = before[1]![2] = 8;
  after[1]![3] = after[1]![4] = after[1]![5] = 8;
  after[1]![6] = 4;
  const read = (evidence = [ref]) => travelReading({...choice,evidence},receipt as never,false,{before,after,frames:[after]});
  assert.match(renderSentence(read()!), /column 2.*changed at row 1, column 3.*Verify the route.*column 4/);
  assert.equal(read([]),undefined);
  after[1]![8] = 8;
  after[1]![7] = 8;
  assert.equal(read(),undefined);
});

const up = { action_ref:'ACTION1', data:{} };
const right = { action_ref:'ACTION4', data:{} };
const down = { action_ref:'ACTION2', data:{} };
const pose = (actor:string,bodies:string[]) => ({ actor,bodies,supports:[],hazards:[] });
function bridge(): FieldCarryPlan {
  return { label:'', observe:false, target:'13,16', marks:{'13,16':[2],'10,4':[3]}, evidence:[ref],
    memory:{profile:{phase:[1,1],radius:2,ink:2,floor:3,wall:4}, tried:[], witness:ref,
      body:'3,5,3', support:'5,2,5',supportRef:ref,controls:{
        ACTION1:{delta:[0,-1],ref},ACTION4:{delta:[1,0],ref},ACTION2:{delta:[0,1],ref}}},
    bridge:{key:'trial',controls:['13,16','10,4'],commands:6},
    start:pose('10,13',['7,7','13,16']),
    steps:[{action:up,after:pose('10,10',['7,4','13,13'])},
      {action:right,after:pose('13,10',['10,4','13,13'])},
      {action:down,after:pose('13,13',['10,4','13,16'])}] };
}
function readBridge(plan:FieldCarryPlan,index=0) {
  return fieldCarryStepChoice(plan,index,{ placed:[],addedSupport:false,movedSupport:false,onSupport:false },
    '25,25',3,[{at:'19,19',closed:true,marks:[...plan.bridge!.controls!],occupied:[]}]);
}

test('A release is temporary only if the selected prefix restores that control after covering its partner', () => {
  const plan = bridge();
  const why = () => renderSentence(readBridge(plan).clause);
  assert.match(why(), /free the mark at row 6, column 5 temporarily to align the piece at row 3, column 3 with the mark at row 2, column 4/);
  plan.steps[2]!.after.bodies[0] = '10,7';
  assert.doesNotMatch(why(), /temporarily/);
  plan.steps[2]!.after.bodies[0] = '10,4';
  plan.steps.pop();
  assert.doesNotMatch(why(), /temporarily/);
  plan.memory.supportRef = 'lost';
  assert.equal(readBridge(plan).expected,undefined);
});

test('A cited return distinguishes the vacated mark from the next alignment', () => {
  const p = bridge();
  p.marks = {'13,16':[2],'16,10':[3]};
  p.bridge!.controls = Object.keys(p.marks);
  p.start = pose('10,16',['13,16']);
  p.steps = [{action:up,after:pose('10,13',['13,13'])},{action:up,after:pose('10,10',['13,10'])}];
  const raw = readBridge(p,1);
  const q = captureChoiceRationale(raw,{...at,stepIndex:1},{action:2,observationRef:ref,matched:true,
    reason:'local_carry_witnessed',guard:'local_carry_premises_witnessed'})!;
  assert.match(renderSentence(choiceReasonClause(q)), /action 2.*mark at row 6, column 5 is empty.*align.*row 4, column 6/i);
  assert.doesNotMatch(renderSentence(choiceReasonClause({...q,continuation:undefined})), /action 2/i);
  p.start.bodies[0] = '16,16';
  assert.doesNotMatch(renderSentence(readBridge(p,1).clause), /mark at row 6, column 5 is empty/);
});
