import test from 'node:test';
import assert from 'node:assert/strict';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { codeProgramRationale, composedProgramRationale } from '../src/sic/choice-program-rationales.ts';
import { polePairRationale } from '../src/sic/choice-structure-rationales.ts';
import { captureChoiceRationale } from '../src/sic/choice-progress-rationales.ts';

test('a run compares the destination only after matching every setting', () => {
  const data = { phase: 'run' as const, program:['x','y'], columns:2, wanted:['x','y'], unknown:[], target:[2,5] };
  const read = (f: typeof data) => codeProgramRationale(f,['board']).expected;
  assert.match(renderSentence(read(data)!,[]), /row 6, column 3/);
  assert.equal(read({...data,wanted:['y','x']}),undefined);
  assert.equal(codeProgramRationale(data,[]).expected,undefined);
  const probe = composedProgramRationale({ kind:'probe', edit:false, interaction:false, word:[4,2], layersBefore:2,
    affectedStacks:1, respondentProbe:true },['board']);
  assert.match(renderSentence(probe.expected!,[]),/initial position/);
});

test('a paired motion asks about both landings only if the earlier turn has been seen', () => {
  const f={stage:2 as const,driver:[1,1],partner:[2,1],goal:[0,1],expected:[[0,1],[3,1]],turn:1,priorRef:'turn',pieces:[]} as const;
  assert.equal(polePairRationale(f,['current']).expected,undefined);
  assert.match(renderSentence(polePairRationale(f,['current','turn']).expected!,[]),/column 1.*column 4/);
});

test('a capture source still needs to reveal a landing', () => {
  const f={selection:true,planned:true,known:false,index:0,target:[3,4],focus:[3,4],victim:null,population:4,sourceInk:null,
    exposed:[],pending:[],route:null,routeMethod:'capture_depth',remaining:5,jumps:{},goalMatch:false,portalConfirmed:false} as const;
  assert.match(renderSentence(captureChoiceRationale(f,['current']).expected!,[]),/highlighted landings/);
  assert.equal(captureChoiceRationale({...f,target:[1,1]},['current']).expected,undefined);
});
