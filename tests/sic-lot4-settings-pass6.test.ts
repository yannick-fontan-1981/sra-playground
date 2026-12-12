import test from 'node:test';
import assert from 'node:assert/strict';
import { radialTurnChoiceRationale } from '../src/sic/choice-radial-rationale.ts';
import { preparedChoiceRationale } from '../src/sic/choice-prepared-rationale.ts';
import { progressFinding } from '../src/sic/field-progress-return.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

test('an asymmetric prediction can single out the desired direction without measuring it',()=>{
  const tile={point:[2,3],grid:[1,1],turn:null,tileCount:4,selectedCell:3,unmatchedCells:[3]};
  const explain=(before,target)=> renderSentence(radialTurnChoiceRationale({...tile,before,target},['a']).clause);
  assert.match(explain([0],[1]),/unknown.*clockwise turn would match/);
  assert.match(explain([0],[3]),/counterclockwise turn would match/);
  assert.match(explain([0,2],[1,3]),/Both directions would produce the same openings/);
  assert.doesNotMatch(explain([0],[2]),/would match/);
  const measured={...tile,turn:1,before:[1],target:[0],predicted:[2],rotationProofRef:'a',witness:{ref:'a',point:[4,5]}};
  assert.match(renderSentence(radialTurnChoiceRationale(measured,['a']).clause),/first click of 3 required clicks/);
  assert.equal(radialTurnChoiceRationale(measured,['z']),undefined);
});
test('the measured setting can be an intermediate color, the goal, or have missing planning data',()=>{
  const edit={field:'second_field',receiver:1,current:1,expected:2,desired:3,point:[1,2],remainingAfter:1};
  const choice={criterion:'window-coverage.covering-configuration.v1',capturedAt:{observationRef:'old'},facts:{edit}};
  const proof={family:'sic_window_coverage',matched:true,observationRef:'new',observationFacts:{field:edit.field,receiver:1,
    point:edit.point,previous:1,current:2,sequenceAndOtherSettingsUnchanged:true,schema:'sic.receiver-edit.v1',beforeRef:'old',afterRef:'new'}};
  const read=()=>renderSentence(progressFinding({nativeCheck:proof,command:6,clickPosition:edit.point},choice,false,{}),['#000000','#ff0000','#0000ff','#00ff00']);
  assert.match(read(),/red to blue.*1 additional change to reach green/);
  edit.desired=2; edit.remainingAfter=0;
  assert.match(read(),/new color matches the planned setting/);
  delete edit.remainingAfter;
  assert.doesNotMatch(read(),/matches|additional|launch/);
});
test('the earlier click and the current attempt must both be bound to the matching pieces',()=>{
  const p={gesture:{op:'ACTION6',point:'subject'},command:'ACTION6:4,3',before:'r8',from:[8,7],indicated:[10,9],peers:[],
    basis:'observed_in_previous_level',witness:{before:'r1',after:'r2',command:'ACTION6:1,3',arrived:[14,3],fromBox:[0,2,2,4]}};
  const read=()=>renderSentence(preparedChoiceRationale({phase:'witnessedPreview',a:p.command,b:p.command,refs:[],witnessedPreview:p},0,['r8']).clause);
  assert.match(read(),/Click at pixel \(2, 4\) moved the earlier piece to pixel \(8, 2.5\).*test Click at pixel \(5, 4\).*matching piece/);
  p.witness.fromBox=[6,6,7,7];
  assert.doesNotMatch(read(),/moved the earlier piece/);
});
