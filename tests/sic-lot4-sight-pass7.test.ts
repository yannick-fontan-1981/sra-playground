import assert from 'node:assert/strict';
import test from 'node:test';
import { observeDirectionalReturn } from '../src/sic/directional-return.ts';
import { composePreparedReturn } from '../src/sic/prepared-return.ts';
import { directProbeFinding } from '../src/sic/input-return.ts';
import { catalogueFinding } from '../src/sic/catalogue-and-rotation-return.ts';
import { renderSentence, isReasoningClause } from '../src/sic/reasoning-english.ts';

const empty=()=>Array.from({length:20},()=>Array(20).fill(0));
const changed=()=>{
  const rows=empty();
  rows[3]!.fill(4,4,9);
  rows[12]![6]=7;
  return rows;
};
const scope={sessionId:'s',sequence:2,command:5,fromLevel:4,toLevel:4,
  nativeCheck:{family:'sic_public_input_exploration',observationRef:'b'} as any};

test('the transient marker response keeps the actual frame and does not imply a crossing',()=>{
  const f={schema:'sic.preview-return.v1' as const,beforeRef:'a',afterRef:'b',from:[6,8] as const,actual:[6,8] as const,
    indicated:[10,8] as const,status:'contradicted' as const,peers:0};
  for(const n of [1,3]) {
    const frames=[...Array.from({length:n},empty),changed(),empty()];
    const receipt=observeDirectionalReturn(scope,empty(),empty(),false,undefined,
      {before:{availableActionIds:[5]},after:{availableActionIds:[5],frames}});
    const clause=composePreparedReturn(f,receipt);
    assert.ok(isReasoningClause(clause));
    const words=renderSentence(clause);
    assert.ok(words.includes('Frame '+(n+1)+' showed a temporary change'));
    assert.match(words,/did not cover.*5 connected pixels changed between pixel \(5, 4\) and pixel \(9, 4\).*1 other region changed/);
    assert.doesNotMatch(renderSentence(composePreparedReturn(f,{...receipt,toLevel:5})),/temporary/);
    assert.doesNotMatch(renderSentence(composePreparedReturn({...f,afterRef:'foreign'},receipt)),/temporary/);
  }
});

test('a multi-region non-directional trial cannot assign direct control',()=>{
  const before=empty(),after=changed();
  const r=observeDirectionalReturn(scope,before,after,false);
  const choice={criterion:'input.encounter_order.input_order',capturedAt:{sequence:1,level:4,observationRef:'a'},
    facts:{depth:0,comparison:{probe:'ACTION5',witnessedReturns:0,alternativeReturns:0}}};
  const read=()=>directProbeFinding(choice as any,r,{before,after});
  assert.match(renderSentence(read()!),/5 connected pixels.*1 other region changed.*Direct control remains unconfirmed/);
  after[12]![6]=0;assert.equal(read(),undefined);
});

test('only surviving card locations distinguish a unique candidate after the shift',()=>{
  const action={action_ref:'ACTION4',data:{}};
  const old={palette:1,origin:[2,3],options:[{card:0,above:0},{card:1,above:0}]};
  const after={...old,origin:[3,3],options:[old.options[1]]};
  const cards=[{point:[2,11]},{point:[8,11]}];
  const choice={criterion:'catalogue.joint.test_projected_shift',capturedAt:{observationRef:'a'},
    facts:{subjects:[old],display:{cards},choice:{kind:'move',action,palette:1}}};
  const f={schema:'sic.catalogue-return.v1',comparable:true,officialProgress:false,mode:'joint',
    strategy:'move',comparison:'catalogue_translation_compared_for_all_subjects',beforeRef:'a',afterRef:'b',
    command:action,activeBefore:1,activeAfter:1,palette:1,fieldBefore:[0,0,9,9],fieldAfter:[0,0,9,9],
    beforeCandidates:[old],afterCandidates:[after],measuredStepAfter:1};
  const words=()=>renderSentence(catalogueFinding({command:4,nativeCheck:{observationRef:'b',observationFacts:f}} as any,choice as any)!);
  assert.match(words(),/second .*card from the left at pixel \(9, 12\) is the unique match/);
  cards[0]!.point=[8,11];assert.doesNotMatch(words(),/unique/);
});
