import test from 'node:test';
import assert from 'node:assert/strict';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { previousPreviewContrast } from '../src/sic/witnessed-preview-transfer.ts';
import { preparedChoiceRationale } from '../src/sic/choice-prepared-rationale.ts';
import { portPairingChoiceRationale } from '../src/sic/choice-port-pairing.ts';
import { windowCoverageChoice } from '../src/sic/choice-window-coverage-rationale.ts';
import { animationContactChoiceRationale } from '../src/sic/choice-animation-contact-rationale.ts';

test('a retry needs a unique contradicted binding at the same sites and current revision', () => {
  const gesture = { op:'ACTION3' }, old = { actor:'body', indicator:'rim', gesture };
  const observation = { revision:9, level_epoch:2, observation_ref:'r9' };
  const next = { actor:'body', indicator:'dot', gesture, command:gesture.op, before:'r9', epoch:2, key:'new',
    from:[8,8], indicated:[4,8], peers:[], basis:'observed_in_previous_level',
    witness:{before:'r1',after:'r2',command:gesture.op,arrived:[2,6]} };
  const memory = {bindings:{old}, rejected:{old:1}, seen:{[JSON.stringify(['old',next.from,next.indicated])]:9}};
  const difference = previousPreviewContrast(memory,observation,next);
  const why = (evidence) => renderSentence(preparedChoiceRationale({ phase:'witnessedPreview', a:next.command,
    b:next.command, refs:[], witnessedPreview:next },0,evidence,undefined,undefined,difference).clause);
  assert.match(why(['r9']), /last return contradicted.*Left can test an untried pairing.*pixel \(5, 5\).*pixel \(3, 5\)/);
  assert.doesNotMatch(why(['other']), /contradicted/);
  assert.equal(previousPreviewContrast(memory,{...observation,revision:10},next),undefined);
  assert.equal(previousPreviewContrast(memory,observation,{...next,indicated:[2,4]}),undefined);
  assert.equal(previousPreviewContrast({...memory,rejected:{}},observation,next),undefined);
  memory.seen[JSON.stringify(['old',[4,6],next.indicated])]=7;
  assert.equal(previousPreviewContrast(memory,observation,next),undefined);
});

test('initial animation and geometry checks avoid repeated subjects and distinguish the pieces', () => {
  const invitation = animationContactChoiceRationale({ strategy:'observe_transient_motion', point:[8,2],
    source:null,peer:null,invitationPair:[[2,7,3,8],[12,7,13,8]] },['r']);
  assert.match(renderSentence(invitation.expected),/its initial position with its final position/);
  const geometry = portPairingChoiceRationale({strategy:'test_piece_geometry',point:[10,7],input:'ACTION6',
    part:0,poses:[[0,2,3],[0,6,5]],pieceCell:[3,2],control:{ink:2,cell:[6,1],revealedBySelection:true}},['r']);
  assert.match(renderSentence(geometry.expected), /solid cell.*and its connections.*other pieces/);
  assert.match(renderSentence(geometry.clause), /A different shape may allow a new pairing of the connections/);
});
test('a forecast for an intermediate setting names the target without predicting the launch outcome', () => {
  const choice = windowCoverageChoice({ units:3, captures:2, paints:1, cost:3, command:'ACTION6', eligibleCosts:[3],
    edit:{field:'second_field', receiver:1, point:[2,3], current:0, expected:1, desired:2, remainingAfter:1} },['r']);
  assert.match(renderSentence(choice.clause,['#000000','#ff0000','#0000ff']),/1 remaining change after Click to reach blue/);
  assert.doesNotMatch(renderSentence(choice.expected,['#000000','#ff0000','#0000ff']),/blue|advance/);
});
