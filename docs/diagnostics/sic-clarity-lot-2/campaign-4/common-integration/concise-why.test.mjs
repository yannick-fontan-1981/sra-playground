import assert from 'node:assert/strict';
import test from 'node:test';
import { continuityReason } from '../../../../../src/sic/clarity-continuity.ts';
import { captureChoiceRationale, choiceReasonClause } from '../../../../../src/sic/choice-rationale.ts';
import { linkedGroupRouteChoice } from '../../../../../src/sic/choice-linked-marker-rationale.ts';
import { occurrenceClarityChoice } from '../../../../../src/sic/choice-occurrence-clarity.ts';
import { prefixClarityChoice } from '../../../../../src/sic/choice-prefix-clarity.ts';
import { displayCascadeDetailRationale } from '../../../../../src/sic/choice-display-coupling-rationale.ts';
import { renderSentence } from '../../../../../src/sic/reasoning-english.ts';

const earlier='concise:epoch:2:revision:3:frame:1111111111111111';
const current='concise:epoch:2:revision:4:frame:2222222222222222';
const at={sequence:3,level:2,stepIndex:0,observationRef:current};
const capture=raw=>captureChoiceRationale(raw,at);
const render=c=>renderSentence(choiceReasonClause(c));
const evidence=[current,earlier];

test('A shape can match across different colors. A unique match still needs the earlier board.',()=>{
  const next=occurrenceClarityChoice({mode:'supported',minimum:2,relation:'unchosen',withColor:false,
    candidates:1,rules:3,supports:7,rotationVerified:true,scaleVerified:false,color:10},
    {chosen:{point:[13,15],color:10},total:4,reference:{point:[42,19],color:2,clicked:false},
      referenceRef:earlier,rotationAllowed:true,scaleAllowed:false,recalibratedSize:false,indicatorCount:8},evidence);
  const c=capture(next), text=render(c);
  assert.match(text,/did not select.*pixel \(43, 20\).*pixel \(14, 16\) matches its shape.*allows rotation.*3 supported rules/);
  assert.equal(text.match(/pixel/g).length,2);
  assert.equal(continuityReason({...c,evidence:[current]}),undefined);
  assert.equal(continuityReason({...c,facts:{...c.facts,candidates:2}}),undefined);
  assert.equal(continuityReason({...c,facts:{...c.facts,withColor:true}}),undefined);
});

test('One decision can advance a row and risk a reset in another, without projecting a certain loss',()=>{
  const c=capture(prefixClarityChoice({command:'ACTION3',glyph:'0,0/1,0',previous:[1,2],projected:[2,0],
    lengths:[3,4],affected:[0],resets:1,routeLength:4,exploredStates:7,available:['ACTION3','ACTION4']},
    [{point:[5,5],nextSymbol:[10,5]},{point:[5,12],nextSymbol:[17,12]}],evidence));
  assert.match(render(c),/row at pixel \(6, 13\) may lose 2 filled symbols.*shortest tested route.*4 commands.*possible reset/);
  assert.match(renderSentence(c.expected),/0 of 4 filled symbols or .*2 of 4 filled symbols/);
  assert.equal(continuityReason({...c,facts:{...c.facts,routeLength:0}}),undefined);
});

test('Selecting the mark does not describe its projected movement as already observed',()=>{
  const c=capture(linkedGroupRouteChoice({selecting:true,patterned:false,color:8,anchor:[2,6],move:[6,12],
    center:[6,8],nextCenter:[8,11],goal:[8,11],destination:[8,11],anchors:[[2,6],[10,10]],
    remaining:1,otherGroups:1,earlierContacts:[],confirmedAt:null,pickupQuarters:null,
    beforeQuarters:null,lastRejected:null},evidence));
  const text=render(c);
  assert.match(text,/Select the mark at pixel \(3, 7\).*stay in place.*would be at pixel \(9, 12\) if the selected mark moves to pixel \(7, 13\)/);
  assert.equal(text.match(/pixel \(3, 7\)/g).length,1);
  assert.match(renderSentence(c.expected),/becomes active.*stay in place/);
});

test('Compare rounded internal scores only if they remain distinct. Preserve uncertainty about activation.',()=>{
  const state={setting:3,controlInks:[10,10],active:[true],ports:[[10,10]],lamp:2};
  const choice=(r)=>capture(displayCascadeDetailRationale({index:0,setting:2,distance:2,hypotheses:3,
    settingsCompared:7,predictedActivation:0.8,seen:false,ranking:{goalSetting:0,score:0.68,
      preparationCost:0.12,skippedInaccessible:0,runner:{setting:1,distance:1,predictedActivation:r,score:r},
      nextClicks:[{index:0,setting:2,seen:false},{index:1,setting:1,seen:false}]},
    current:state,controls:[[3,15,5,17],[7,15,9,17]],initial:2,activeColor:10,samples:[state],
    signals:[],indicators:[{box:[7,4,9,6],ink:2}],parallel:false},evidence));
  assert.match(render(choice(0.35)),/68 points.*35 points.*controls at pixel \(5, 17\) and pixel \(9, 17\).*remains unconfirmed/);
  assert.equal(continuityReason(choice(0.679)),undefined);
  assert.equal(choice(0.69),undefined);
});
