import test from 'node:test';
import assert from 'node:assert/strict';
import { changedRegionFinding } from '../src/sic/resolution-reasoning.ts';
import { measureChangedRegions, previewChangedRegions } from '../src/logos-engine/v6-public-return-visuals.ts';
import { radialOpenings } from '../src/sic/choice-radial-rationale.ts';
import { preparedChoiceRationale } from '../src/sic/choice-prepared-rationale.ts';
import { progressFinding } from '../src/sic/field-progress-return.ts';
import { renderSentence, renderTerm } from '../src/sic/reasoning-english.ts';

test('regional counts locate patches without inferring a rotation',()=>{
  const before=[[0,0,0],[0,0,0],[0,0,0]], after=[[0,0,1],[0,1,1],[1,0,0]];
  const changes=previewChangedRegions(before,after,measureChangedRegions(before,after));
  const text=renderSentence(changedRegionFinding(changes,2));
  assert.match(text,/4 pixels changed on frame 2.*3 connected pixels changed between pixel \(2, 1\) and pixel \(3, 2\).*1 other region/);
  assert.doesNotMatch(text,/rotated|moved|contact/);
  assert.equal(changedRegionFinding({...changes,regionCount:1}),undefined);
});
test('only distinct directions of the same kind share the noun',()=>{
  assert.equal(renderTerm(radialOpenings([0,2,3])),'upward, downward, and leftward openings');
  assert.equal(renderTerm(radialOpenings([1])),'a rightward opening');
});
test('differentiate remaining edits from an attained capacity',()=>{
  const edit={field:'capacity',receiver:1,current:1,expected:2,desired:3,point:[1,2],remainingAfter:1};
  const choice={criterion:'window-coverage.covering-configuration.v1',capturedAt:{observationRef:'old'},facts:{edit}};
  const proof={family:'sic_window_coverage',matched:true,observationRef:'new',observationFacts:{field:edit.field,receiver:1,
    point:edit.point,previous:1,current:2,sequenceAndOtherSettingsUnchanged:true,schema:'sic.receiver-edit.v1',beforeRef:'old',afterRef:'new'}};
  const read=()=>renderSentence(progressFinding({nativeCheck:proof,command:6,clickPosition:edit.point},choice,false,{}));
  assert.match(read(),/additional change to reach 3 slots/);
  edit.remainingAfter=0; edit.desired=2;
  assert.match(read(),/new capacity matches the planned setting/);
  edit.desired=3;
  assert.doesNotMatch(read(),/additional|matches/);
});
test('no known peer means no assumed fixed peer',()=>{
  const p={gesture:{op:'ACTION6',point:'subject'},command:'ACTION6:4,3',before:'r8',from:[8,7],indicated:[10,9],peers:[],
    basis:'observed_in_previous_level',witness:{before:'r1',after:'r2',command:'ACTION6:1,3',arrived:[14,3],fromBox:[0,2,2,4]}};
  const read=()=>renderSentence(preparedChoiceRationale({phase:'witnessedPreview',a:p.command,b:p.command,refs:[],witnessedPreview:p},0,['r8']).expected);
  assert.match(read(),/count of the matching pieces stays unchanged/);
  p.peers=[[4,3]];
  assert.match(read(),/1 matching piece stays in place/);
});
