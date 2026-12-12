import assert from 'node:assert/strict';
import test from 'node:test';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { preparedChoiceRationale } from '../src/sic/choice-prepared-rationale.ts';
import { travelChoice, coverageMovementChoice, coveragePlanChoice } from '../src/sic/choice-transport-rationales.ts';
import { previousPreviewContrast } from '../src/sic/witnessed-preview-transfer.ts';
import { poseRole } from '../src/sic/occupancy-programs.ts';
import { transportContactChoice } from '../src/sic/choice-access-rationales.ts';
import { explainTransportOccupation } from '../src/sic/transport-occupation-clarity.ts';

const ref=['test:epoch:2:revision:9:frame:abcd'];
test('approach, contact and ranking are separate, without inventing a tie break',()=>{
  const facts={command:'ACTION4',actor:'0,0',target:'4,0',landing:'2,0',grid:{pitch:2,phase:[0,0],floor:0,ink:8},
    active:{cell:'4,0',cost:4,near:3,switchBonus:0,score:16,goal:false},
    runner:{cell:'0,4',cost:6,near:3,switchBonus:0,score:18,goal:false}};
  const choice=()=>travelChoice('rank_contact',facts,ref);
  assert.match(renderSentence(choice().clause),/Approach .*\(5, 1\).*before.*\(1, 5\).*4 points.*3 cells.*4 points.*16 points against 18 points/);
  assert.match(renderSentence(choice().expected!),/reach pixel \(3, 1\)/);
  facts.landing=facts.target;
  assert.match(renderSentence(choice().clause),/^Test the contact/);
  facts.runner.score=16;
  assert.match(renderSentence(choice().clause),/order of the search/);
});

test('a projected push keeps the next landing distinct from the exit',()=>{
  const before={actor:'0,0',arrangement:'2,0;6,0'}, after={actor:'2,0',arrangement:'4,0;6,0'};
  const reading={layout:{exit:'8,4'}};
  const marks=['4,2','6,0'];
  const move=coverageMovementChoice([{before,after,reading,nextContact:{before:after,
    after:{actor:'4,0',arrangement:'4,2;6,0'}}} as any],'push',0,marks,ref);
  assert.match(renderSentence(move.clause),/to pixel \(5, 1\).*next push would move the same piece onto the mark at pixel \(5, 3\)/);
  const plan=coveragePlanChoice({actor:before.actor,projection:{before,after},motion:'push',exit:'8,4',
    bodyCount:2,held:1,marks,routeCommands:12,retained:false,verify:false,command:'ACTION4'},ref);
  assert.match(renderSentence(plan.clause),/1 of 2 marks.*12 commands to cover both marks and reach the exit at pixel \(9, 5\)/);
  assert.doesNotMatch(renderSentence(plan.expected!),/passage opens/);
});

test('the rebound target may differ from the centre of the matching shape',()=>{
  const trial={op:'ACTION1',from:[12,20],to:[12,14],site:[13,15],goal:[12,14],distance:1,
    witness:{marker:'role',before:'r1',after:'r2',at:[5,9],destination:[4,8]}};
  const choice=preparedChoiceRationale({terminalContact:trial,a:trial.op,b:trial.op,phase:'seekTerminalContact',refs:[]} as any,0,ref)!;
  const words=renderSentence(choice.clause);
  assert.match(words,/pixel \(7.5, 8.5\).*pixel \(3.5, 5.5\).*share the same color and the same shape/);
  assert.match(words,/projected destination was pixel \(3, 5\).*should move .*pixel \(7, 8\)/);
  assert.doesNotMatch(words,/reached|arrived/);
});

test('a repeated command can contrast two distinct shapes only at the same measured site',()=>{
  const part=(w:number)=>({signature:'contrast-test-'+w,bbox:[5-w,3,5+w,3],mask:Array.from({length:2*w+1},(_,x)=>[x,0]),palette_value:3});
  const small=part(0),large=part(1),gesture={op:'ACTION3'};
  const observation={revision:9,level_epoch:2,observation_ref:ref[0],entities:[small,large]};
  const prior={gesture,actor:'body',indicator:poseRole(large as any)};
  const offer={gesture,actor:'body',indicator:poseRole(small as any),command:gesture.op,before:ref[0],epoch:2,key:'new',
    from:[20,6],indicated:[10,6],peers:[],basis:'observed_in_previous_level',witness:{before:'r1',after:'r2',command:gesture.op,arrived:[2,6]}};
  const memory={bindings:{old:prior},rejected:{old:1},seen:{[JSON.stringify(['old',offer.from,offer.indicated])]:9}};
  const diff=()=>previousPreviewContrast(memory as any,observation as any,offer as any);
  const why=()=>renderSentence(preparedChoiceRationale({phase:'witnessedPreview',a:gesture.op,b:gesture.op,refs:[],witnessedPreview:offer} as any,
    0,ref,undefined,undefined,diff())!.clause);
  assert.match(why(),/3-pixel-wide indicator.*Left.*1-pixel-wide indicator/);
  observation.entities.push(large);
  assert.equal(diff()?.visible,undefined);
  assert.doesNotMatch(why(),/pixel-wide/);
});

test('multi-step approach gives the first move, full cost and the future mark separately',()=>{
  const stance=[1,2],from=[2,2],to=[3,2],futureSite=[4,1];
  const base=transportContactChoice({push:false,occupied:0,projected:0,targets:1,nextPush:true,movesToPush:3,
    shortest:8,onlyStart:false,learned:true,vacates:false,stance,from,to,futureSite},ref);
  const why=renderSentence(explainTransportOccupation(base,
    {before:[[0,0],[from]],predicted:[[0,1],[from]],push:false},[futureSite]).clause);
  assert.match(why,/^Move from row 1, column 1 to row 2, column 1.*in 3 moves to push.*mark at row 2, column 5.*8 commands/);
});
