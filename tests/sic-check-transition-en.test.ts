import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { CapturedChoiceRationale } from '../src/sic/choice-rationale.ts';
import { transitionCheck, transitionReason } from '../src/sic/check-transition-en.ts';

const palette = ['#ffffff','#000000','#50b848','#ef4141'];
const capturedAt = { observationRef: 'now', stepIndex: 0, sequence: 0, level: 1 };
function sample(criterion: string, facts: Record<string,unknown>): CapturedChoiceRationale {
  return { schema: 'sic.choice.v1', criterion, facts, capturedAt, evidence: ['now','law','control'],
    clause: {kind: 'action', verb: 'move'} };
}
const trial = { stage: 'prepare', a: 'ACTION6:8,6', b: 'ACTION5', c: 'ACTION6:4,7', site: [3,6],
  firstBefore: 'BABBABBAB', firstAfter: 'BCBBCBBCB', ref: 'law', controlRef: 'control', revised: false };
const local = (l: Record<string,unknown>) => sample('prepared.local_'+l.stage, {phase:'localCapacity',
  rule:'translated_public_effect',a:l.a,b:l.stage === 'prepare'?l.a:l.stage === 'test'?l.b:l.c,local:l});

test('Translated edit uses the measured site, not the point clicked or the subsequent return', () => {
  const c=local(trial);
  assert.match(transitionReason(c,palette)!,/Space.*Click at row 7, column 9/);
  assert.match(transitionCheck(c,palette)!,/3 white pixels at rows 6–8, column 4 turn green/);
  assert.equal(transitionCheck({...c,evidence:['now','law']},palette),undefined);
  assert.equal(transitionCheck(local({...trial, firstAfter:trial.firstBefore}),palette),undefined);
  assert.equal(transitionCheck(local({...trial,firstAfter:'BCBBCBBDB'}),palette),undefined);
  assert.equal(transitionCheck(c,[]),undefined);
  assert.equal(transitionCheck({...c,expected:c.clause},palette),undefined);
});

test('Comparison and use read their own site, and refuse to extrapolate a missing third edit', () => {
  const second={...trial,stage:'test',siteB:[7,9],beforeB:'ABABBBABA',afterB:'DBDBBBDBD'};
  assert.match(transitionCheck(local(second),palette)!,/4 white pixels .*centered on row 10, column 8 turn red/);
  assert.match(transitionCheck(local({...second,stage:'use',siteC:[1,2],beforeC:'ACCCCCCCC',afterC:'DCCCCCCCC'}),palette)!,
    /white pixel at row 2, column 1 turn red/);
  assert.equal(transitionCheck(local({...second,stage:'use'}),palette),undefined);
});

test('One new strip is conditional on both retained sites, even when they lie above it', () => {
  const operand={steps:[{input:'ACTION6:4,9'}],index:0,target:[4,8,4,10],before:'3/3/3',after:'2/2/2',
    kept:[[0,0,0,2],[7,0,7,2]],keptRefs:[['law'],['control']]};
  const run=(o: unknown)=>transitionCheck(sample('composition.reuse_operand_at_new_site',{operand:o}),palette);
  assert.match(run(operand)!,/red pixels at rows 9–11, column 5 turn green.*columns 1 and 8 stay green/);
  assert.equal(run({...operand,keptRefs:[['law'],['future']]}),undefined);
  assert.equal(run({...operand,after:'3/3/2'}),undefined);
});

test('The approach checks the immediate pose, not the later displacement', () => {
  const step={stage:'move',op:'ACTION4',p:[4,6],c:[4,4],to:[6,6],placed:[4,4]};
  const facts={step, nextTest:{stage:'write',p:[4,2],c:[4,4],to:[4,4],placed:[4,6]},index:0,
    b:step.op,guard:{observation:'now',index:0,actor:step.p,piece:step.c}, projectionBasis:'translated_witness',
    witnessRefs:['law','control'],arrival:[4,4],rankBasis:{factors:{unseenArrival:true}}};
  const run=(f:Record<string,unknown>) => sample('prepared.approach_mechanism_test',f);
  assert.match(transitionReason(run(facts),palette)!,/Right .*row 2, column 3/);
  assert.match(transitionCheck(run(facts),palette)!,/row 4, column 4 .*stays at row 3, column 3/);
  assert.equal(transitionCheck(run({...facts,step:{...step,placed:step.to}}),palette),undefined);
  assert.equal(transitionCheck(run({...facts,guard:{...facts.guard,observation:'other'}}),palette),undefined);
});

test('Transport uses the first real approach step, not the later stance or the clicked square', () => {
  const c=sample('transport-contact.push-stance-and-joint-occupation.v1',{push:false,nextPush:true,movesToPush:2,
    stance:[3,2],from:[4,2],to:[5,2]});
  const route={destination:'',paths:[[[5,15],[9,15],[9,12],[13,12]]] as const};
  assert.match(transitionCheck(c,palette,route)!,/reach row 4, column 4.*row 3, column 5/);
  assert.equal(transitionCheck(c,palette),undefined);
  assert.equal(transitionCheck(c,palette,{...route,paths:[...route.paths,...route.paths]}),undefined);
  assert.equal(transitionCheck(c,palette,{...route,paths:[[[5,15],[9,15],[9,12],[5,12]]]}),undefined);
  assert.equal(transitionCheck(c,palette,{...route,paths:[[[5,15],[9,15],[9,12],[11,12]]]}),undefined);
});

test('Contact is only a hypothesis, with a separate completion check', () => {
  const terminal={witness:{before:'law',after:'control'},op:'ACTION2',currentMotionWitness:true,distance:1,
    before:'now',from:[5,5],to:[5,11],goal:[5,11],site:[5,11],contactBoxes:{piece:[2,2,3,3],marker:[2,5,3,6]}};
  const run=(t:unknown)=>transitionCheck(sample('prepared.test_terminal_contact',{terminal:t,b:terminal.op}),palette);
  assert.match(run(terminal)!,/rows 6–7, columns 3–4.*separately whether the level advances/);
  assert.equal(run({...terminal,distance:2}),undefined);
  assert.equal(run({...terminal,witness:{...terminal.witness,after:'next'}}),undefined);
});

test('Selection contrasts two distinct objects and never assumes a switch', () => {
  const cursor={stage:'verify',command:'ACTION1',source:{box:[1,2,3,4]},target:{box:[5,5,7,7]},
    evidence:['law','now'],point:[6,5]};
  const run=(t:unknown)=>transitionCheck(sample('prepared.cursor_verify',{cursor:t,b:cursor.command}),palette);
  assert.match(run(cursor)!,/clicked at row 6, column 7 move .*row 4, column 3 stays put/);
  assert.equal(run({...cursor,point:[7,8]}),undefined);
  assert.equal(run({...cursor,source:cursor.target}),undefined);
});

