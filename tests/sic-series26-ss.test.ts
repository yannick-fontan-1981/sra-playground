import assert from 'node:assert/strict';
import test from 'node:test';
import { action, check, count, input, noun, pair, relate, sentences, site, termList } from '../src/sic/reasoning-english.ts';
import { choiceReasonClause, type CapturedChoiceRationale } from '../src/sic/choice-rationale.ts';
import { relayCarryReading } from '../src/sic/relay-carry-reading.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';

const ref = 'trial:epoch:2:revision:8:frame:29384293ab21ffaa';
const capturedAt = { observationRef:ref, sequence:7, level:2, stepIndex:1 };
const piece = noun('piece',{modifier:'controlled'});
const walk = { command:'ACTION4',from:[0,6,2,8],to:[3,6,5,8],pitch:3,phase:[0,0] };
const facts = { walk, active:{goal:true,cell:'6,3'},target:'6,3',travelGrid:{phase:[0,0],pitch:3} };
const q: CapturedChoiceRationale = {schema:'sic.choice.v1',criterion:'travel.reach_mark_before_contact',facts,
  clause: action('move',{subject:input(4),object:piece,tense:'can',destination:{preposition:'to',term:site(2,3)},
    purpose:action('approach',{object:noun('mark',{location:site(3,2)})})}),
  expected:check(action('move',{subject:piece})),evidence:[ref],capturedAt,
  continuation:{action:7,observationRef:ref,matched:true,guard:'observed_walk_still_available',reason:'walk_confirmed'} };

test('A measured walk distinguishes the next landing from a later test of the mark',()=>{
  const why=(trial:CapturedChoiceRationale)=>relayCarryReading(trial,choiceReasonClause(trial),[]);
  assert.match(why(q)!,/Action 7.*Right.*row 3, column 2.*mark at row 2, column 3.*unconfirmed/);
  assert.equal(why({...q,evidence:[]}),undefined);
  assert.equal(why({...q,continuation:{...q.continuation!,matched:false}}),undefined);
  assert.equal(why({...q,facts:{...facts,walk:{...walk,to:[3,9,5,11]}}}),undefined);
  const move=action('move',{subject:piece,origin:site(1,3),destination:{preposition:'to',term:site(2,3)},tense:'past'});
  const observed=sentences(move,action('require',{subject:noun('route'),destination:{preposition:'toward',term:site(3,2)}}));
  assert.match(resolutionSentence(observed,[],q)!,/column 1 to column 2.*1 row above and 1 column to the right/);
  assert.equal(relayCarryReading(q,sentences(move,action('stop')),[]),undefined);
});

const bridge = { witness:ref,supportRef:ref,direction:{ref},reader:{},bridge:{controls:['0,0','6,6']},
  returnToMark:{mark:'0,0'},marks:{'0,0':[2],'6,6':[3]},grid:{phase:[0,0],pitch:3},
  before:{bodies:['0,0','3,0']},step:{after:{actor:'3,6',bodies:['0,3','3,3'],hazards:[]}} };
const carry = {...q,criterion:'carry.prepare_unmeasured_crossing_control',facts:bridge,clause:sentences(action('free'))};
test('The free mark count requires a separate return and no holder on any selected mark',()=>{
  const finding=sentences(action('reach',{subject:piece,object:site(2,3),tense:'past'}),
    action('move',{subject:noun('piece',{plural:true}),destination:{preposition:'to',term:termList(site(1,2),site(2,2))},tense:'past'}),
    action('be',{subject:noun('mark',{location:site(1,1)}),state:'empty'}));
  const read = (facts:object) => relayCarryReading({...carry,facts:{...bridge,...facts}},finding,[]);
  assert.match(read({})!,/mark at row 1, column 1.*All 2 selected marks are now empty/);
  assert.equal(read({supportRef:'lost'}),undefined);
  assert.equal(read({step:{after:{...bridge.step.after,hazards:['6,6']}}}),undefined);
  assert.equal(read({bridge:{controls:['0,0','0,0']}}),undefined);
});
test('A common row can be omitted only inside the same object pair',()=>{
  const follow=(head:'piece'|'support',from:number,row:number)=>action('follow',{
    object:noun(head,{location:site(from,row)}),destination:{preposition:'to',term:site(from+1,row)}});
  const expected=sentences(action('verify',{object:pair(noun('outline',{location:site(2,2)}),count('mark',2,2,'held'))}),
    follow('piece',1,4),follow('piece',2,4),follow('support',4,5),
    check(relate('or',action('open',{subject:noun('passage',{location:site(2,7)})}), action('appear',{subject:noun('support',{article:'a',modifier:'new'})}))));
  const result=resolutionSentence(expected,[],{...carry,expected});
  assert.match(result!,/both held marks.*piece at row 4, column 1 to column 2.*piece at row 4, column 2 to column 3/);
  assert.match(result!,/support at row 5, column 4 to column 5.*passage at row 7, column 2 opens or a new support appears/);
});
