import test from 'node:test';
import assert from 'node:assert/strict';
import {captureChoiceRationale} from '../../../../src/sic/choice-rationale.ts';
import {receptionClarityChoice} from '../../../../src/sic/choice-reception-clarity.ts';
import {observedReceiverSites} from '../../../../src/sic/observed-receiver-sites.ts';
import {renderSentence,isReasoningClause} from '../../../../src/sic/reasoning-english.ts';

const ref='exposure:epoch:2:revision:7:frame:abcd';
function sample(loss=false){
  const a=[1,2],b=[2,2],d=[3,2],other=[6,3],actor=[2,4];
  const changes=[
    {before:{pos:b,color:2},after:{pos:a,color:2},requiredColor:2},
    {before:{pos:d,color:2},after:{pos:b,color:2},requiredColor:2}
  ];
  if(loss)changes.push({before:{pos:other,color:3},after:{pos:other,color:4},requiredColor:3});
  const facts={command:'ACTION6',actor,kind:'exposure',measured:true,
    exposure:{filledBefore:loss?2:1,filledAfter:2,total:3,newMatches:[a],lostMatches:loss?[other]:[],
      moved:[a],recolored:loss?[other]:[],restoresAll:true,continuedFrom:ref,
      beforeFacing:0,afterFacing:6,beforeActor:actor,afterActor:actor}};
  const clickPosition=[7,5];
  const raw=receptionClarityChoice(facts,[ref],{changes,controlPoint:clickPosition});
  const choice=captureChoiceRationale(raw,{observationRef:ref,level:2,sequence:6,stepIndex:0});
  const receipt={command:6,clickPosition,fromLevel:2,toLevel:2,
    frameCount:2,nativeCheck:{family:'sic_directional_reception',reason:'cursor_exposure_and_piece_positions_confirmed',matched:true}};
  return [choice,receipt,{before:[[1]],after:[[2]],frames:[[[1]],[[2]]]}];
}

test('A reoccupied match is retained, not an additional gain or an identified piece',()=>{
  for(const loss of [true,false]){
    const clause=observedReceiverSites(...sample(loss));
    assert.ok(clause && isReasoningClause(clause));
    const text=renderSentence(clause);
    assert.match(text,/row 3, column 3 kept its match/);
    assert.equal(text.includes('lost its match'),loss);
    assert.match(text,/2 of 3 receivers hold matching pieces/);
    assert.doesNotMatch(text,/piece moved/);
  }
});
test('Reject a contradiction, an extra gain, duplicate sites or a disconnected return',()=>{
  for(const change of [
    ([,r])=>r.nativeCheck.matched=false,
    ([,r])=>r.nativeCheck.reason='unverified',
    ([,r])=>r.clickPosition=[8,8],
    ([,,b])=>b.frames=[],
    ([c])=>c.facts.exposure.newMatches.push([2,2]),
    ([c])=>c.facts.exposure.recolored.push([2,2]),
    ([c])=>c.facts.display.changes[0].after.pos=[2,2],
    ([c])=>c.evidence=[],
    ([c])=>c.expected=undefined,
  ]){
    const args=structuredClone(sample(true)); change(args);
    assert.equal(observedReceiverSites(...args),undefined,String(change));
  }
});
