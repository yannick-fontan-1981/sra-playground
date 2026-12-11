import assert from 'node:assert/strict';
import test from 'node:test';
import { symbolicDigest } from '../src/logos-engine/v6-hash.ts';
import { poseRole } from '../src/sic/occupancy-programs.ts';
import { previousPreviewContrast } from '../src/sic/witnessed-preview-transfer.ts';
import { preparedPhysicalReturn } from '../src/sic/prepared-physical-return.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { preparedChoiceRationale } from '../src/sic/choice-prepared-rationale.ts';

test('Same width, same colour, distinct pixel footprints at one centre, then ambiguous or absent',()=>{
  const before='review:epoch:2:revision:7:frame:abcd',gesture={op:'ACTION2'};
  const part=(mask)=>({signature:'same-width-contrast-'+mask.length,bbox:[2,2,4,4],mask,palette_value:3});
  const small=part([[1,0],[0,1],[1,1],[2,1],[1,2]]),large=part([...small.mask,[0,0],[2,2]]);
  const observation={revision:7,level_epoch:2,observation_ref:before,entities:[small,large]};
  const prior={gesture,actor:'body',indicator:poseRole(large)};
  const offer={gesture,actor:'body',indicator:poseRole(small),command:gesture.op,before,epoch:2,key:'new',
    from:[6,0],indicated:[6,6],peers:[],basis:'observed_in_previous_level',
    witness:{before:'r1',after:'r2',command:gesture.op,arrived:[8,6]}};
  const memory={bindings:{old:prior},rejected:{old:1},seen:{[JSON.stringify(['old',offer.from,offer.indicated])]:7}};
  const contrast=()=>previousPreviewContrast(memory,observation,offer);
  const words=()=>renderSentence(preparedChoiceRationale({phase:'witnessedPreview',a:gesture.op,b:gesture.op,refs:[],
    witnessedPreview:offer},0,[before],undefined,undefined,contrast()).clause);
  assert.match(words(),/indicator containing 7 pixels at pixel \(4, 4\).*untried pairing.*indicator containing 5 pixels at pixel \(4, 4\)/);
  assert.doesNotMatch(words(),/shrank|decreased|smaller/);
  observation.entities.push(small);
  assert.equal(contrast()?.visible,undefined);
  observation.entities=[small];
  assert.equal(contrast()?.visible,undefined);
});

function reading(won) {
  const before=[[0,0,0,0],[0,0,0,0],[0,1,1,0],[0,1,1,0]],after=before.map(row=>row.map(()=>0));
  const hash=rows=>symbolicDigest(rows).slice(0,16);
  const beforeRef='review:epoch:2:revision:7:frame:'+hash(before),afterRef='review:epoch:2:revision:8:frame:'+hash(after);
  const from=[3,5],goal=[3,1],site=[3,2],step={op:'ACTION1',to:5,role:'block',placed:1};
  const observationFacts={beforeRef,afterRef,...(won?{schema:'sic.contact-unseen.v1',from,goal,site}
    :{schema:'sic.contact-arrival.v1',width:4,actor:5,projected:1,role:'block'})};
  const receipt={sessionId:'review',command:1,fromLevel:2,toLevel:2,sequence:8,nativeCheck:{
    family:'sic_test_prepared_effects',reason:won?'official_boundary':'measure_prepared_return',
    matched:won?true:null,observationRef:afterRef,observationFacts}};
  const choice={criterion:won?'prepared.test_terminal_contact':'prepared.prepare_object_displacement',
    expected:{},capturedAt:{level:2,sequence:7,stepIndex:0,observationRef:beforeRef},
    facts:{offset:0,width:4,purpose:'test_contact',step,terminal:{from,to:goal,goal,site,distance:1,op:'ACTION1'}}};
  const result=()=>preparedPhysicalReturn(receipt,choice,won,{before,after});
  return {receipt,choice,result,after,observationFacts};
}
test('Measured arrival does not prove the displacement',()=>{
  const a=reading(false);
  assert.match(renderSentence(a.result()),/reached row 2, column 2.*predicted arrival of the object at row 1, column 2 remains unconfirmed/);
  a.observationFacts.projected=2;
  assert.equal(a.result(),undefined);
});
test('Progress with a visible change at the origin still leaves contact unconfirmed',()=>{
  const a=reading(true);
  assert.match(renderSentence(a.result()),/final board shows a change of 4 pixels between pixel \(2, 3\) and pixel \(3, 4\).*projected destination was pixel \(2.5, 1.5\).*contact with the mark at pixel \(2.5, 2\) remains unconfirmed.*completed level 2/);
  a.after[2][1]=1;
  assert.equal(a.result(),undefined);
  const b=reading(true);
  b.receipt.toLevel++;
  assert.equal(b.result(),undefined);
  const c=reading(true);
  c.choice.facts.terminal.distance++;
  assert.equal(c.result(),undefined);
});

test('One changed region may contain the motion-grid origin without sharing its centre',()=>{
  const a=reading(true);
  a.choice.facts.terminal.from=a.observationFacts.from=[3,4];
  assert.match(renderSentence(a.result()), /4 pixels.*projected destination.*contact.*unconfirmed.*completed level.*rule remains unknown/);
  a.choice.facts.terminal.from=a.observationFacts.from=[3,3];
  assert.equal(a.result(), undefined);
  a.choice.facts.terminal.from=[3,4];
  assert.equal(a.result(), undefined);
});
