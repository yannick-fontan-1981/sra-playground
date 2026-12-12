import test from 'node:test';
import assert from 'node:assert/strict';
import { captureChoiceRationale } from '../../../../../src/sic/choice-rationale.ts';
import { sharedRelationClarityContext, rememberSharedRelationClarity } from '../../../../../src/sic/shared-relation-clarity.ts';
import { sharedRelationChoiceRationale } from '../../../../../src/sic/choice-shared-relation-rationale.ts';
import { stableViewChoice } from '../../../../../src/sic/choice-view-rationales.ts';
import { measuredFinding } from '../../../../../src/sic/measured-finding.ts';
import { measureLineReturn } from '../../../../../src/sic/repeated-line-return.ts';
import { measureFramedSearchReturn } from '../../../../../src/sic/framed-search-explanation.ts';
import { renderSentence } from '../../../../../src/sic/reasoning-english.ts';

const ref = n => 'review:epoch:2:revision:' + n + ':frame:' + String(n).padStart(16,'0');
const room = (position, destination = position) => ({ position, destination });
const scene = { rooms: [room([2,3]), room([7,5])] };
const full = rememberSharedRelationClarity(scene,scene,ref(7),ref(8),true);
const changed = { rooms: [room([5,4],[2,3]),room([7,5])] };
const at = { observationRef:ref(14), level:2, sequence:10, stepIndex:0 };
const facts = {
  selected:0, mask:1, flips:1, sign:-1, pairs:1, moved:1, seated:2, targets:2,
  settings:[{relation:'6,10',point:[5,9],sign:-1,switchBox:[5,8,5,10], samples:[[2,8,3,9],[7,8,8,9]]}],
  positions:[[5,4],[7,5]], expected:[[2,3],[7,5]], learnedEvidence:[ref(2)],
};
const make = (context, delta = {}) => captureChoiceRationale(
  sharedRelationChoiceRationale({...facts,context,...delta}, [at.observationRef]), at);

test('Restoration binds the actual latest action, not a revision, and the exact earlier filled frames',()=>{
  const context = sharedRelationClarityContext(changed,ref(14),full);
  const choice = make(context);
  assert.ok(choice && choice.evidence.includes(ref(7)) && choice.evidence.includes(ref(8)));
  assert.match(renderSentence(choice.clause),/Both known frames were occupied, but the game did not advance.*frame at pixel \(3, 4\) is empty after action 10.*piece at pixel \(6, 5\) should return to the frame at pixel \(3, 4\)/);
  assert.match(renderSentence(choice.expected),/Check whether the counter of the level advances/);
  assert.doesNotMatch(renderSentence(choice.clause), /action 13|will|completed/);
  const shifted = {...facts, sign:1, settings:[{...facts.settings[0],sign:1,point:[14,3],relation:'9,14'}],
    positions:[[5,4],[8,2]],moved:2};
  const both = make(context, shifted);
  assert.match(renderSentence(both.clause), /are empty after action 10.*pixel \(15, 4\).*increase.*piece at pixel \(9, 3\) should return to the frame at pixel \(8, 6\)/);
  assert.doesNotMatch(renderSentence(make(context, {expected:[[7,5],[2,3]]}).clause), /should return|empty after/);
  assert.equal(make({...context,unaccepted:{observationRef:ref(18),targets:2}}), undefined);
});
test('Substitution at the same count, a later discovery, an unverified return and a foreign epoch cannot establish restoration',()=>{
  const switchRooms = { rooms: [room([5,4],[7,5]),room([7,5],[2,3])] };
  const extra = { rooms:[...changed.rooms,room([11,7],[9,7])] };
  for(const [current,now,memory] of [[switchRooms,ref(14),full],[extra,ref(14),full],[changed,ref(8),full],
    [changed,ref(14).replace('epoch:2','epoch:3'),full],[changed,ref(14),rememberSharedRelationClarity(scene,scene,ref(7),ref(8),false)],
    [changed,ref(14),rememberSharedRelationClarity(scene,changed,ref(7),ref(8),true)]])
    assert.equal(sharedRelationClarityContext(current,now,memory).reopened,undefined);
});
test('A temporary departure from an occupied frame is distinguished from the final goal',()=>{
  const context = sharedRelationClarityContext(changed,ref(14));
  const why = make(context, {flips:2,mask:3,seated:0,expected:[[5,4],[9,6]]});
  assert.match(renderSentence(why.clause), /fill both known frames.*temporarily from the frame at pixel \(8, 6\) to pixel \(10, 7\)/);
  assert.match(renderSentence(why.expected),/0 of 2 known frames/);
});

function measure(family, reason, matched, clickPosition, choice, facts, before, after) {
  const receipt = {nativeCheck:{family, reason, matched, observationRef:ref(15), observationFacts:facts},
    sessionId:'review', sequence:11, fromLevel:2, toLevel:2, command:6, clickPosition};
  return measuredFinding(receipt,{family,resolutionEvidence:{choice}},false,{before,after});
}

test('Repeated lines distinguish the clicked site, unchanged peers and the largest remote patch',()=>{
  const before = Array.from({length:18},()=>Array(20).fill(0));
  const lines={box:[1,2,3,2],point:[2,2],comparableSites:[[1,5,3,5],[1,7,3,7]],length:3};
  for(const y of [2,5,7]) for(const x of [1,2,3]) before[y][x]=9;
  const after=structuredClone(before);after[2][2]=10;
  for(const y of [9,10,11])for(const x of [12,13,14])after[y][x]=2;
  after[17][18]=4;
  const facts=measureLineReturn(before,after,lines,ref(14),ref(15));
  const choice={capturedAt:at,criterion:'repeated_linear.input.encounter_order.input_order',facts:{depth:0,repeatedLines:lines}};
  const run = (data, board=after) => measure('sic_trial_repeated_linear_controls','click_changed_interface',null,[2,2],choice,data,before,board);
  const report=renderSentence(run(facts),['#FFFFFF','#CCCCCC','#999999','#666666','#333333','#000000','#E53AA3','#FF7BCC','#F93C31','#1E93FF','#88D8F1']);
  assert.match(report,/pixel \(3, 3\).*2 matching lines remained unchanged.*9 connected pixels.*center of this region is at pixel \(14, 11\).*1 other region changed/);
  assert.doesNotMatch(report,/frame|piece|advance/);
  for(const delta of [{afterRef:ref(16)},{beforeRef:ref(10)},{unchanged:3},{point:[2,7]},{patch:{...facts.patch,pixels:8}}])
    assert.equal(run({...facts,...delta}),undefined);
  const peer=structuredClone(after);peer[5][2]=8;
  assert.equal(run(facts,peer),undefined);
  const tied=structuredClone(after);
  for(const y of [9,10,11])for(const x of [4,5,6])tied[y][x]=5;
  assert.equal(measureLineReturn(before,tied,lines,ref(14),ref(15)),undefined);
});

test('The exact match is measured before the click and the refusal belongs only to that submission',()=>{
  const grid=Array.from({length:24},()=>Array(24).fill(0));
  const image=[8,2,17,11], reference=[1,14,6,19], window=[10,5,13,8];
  for(const [l,t,r,b] of [reference,image])for(let y=t;y<=b;y++)for(let x=l;x<=r;x++)
    grid[y][x]=x===l||x===r||y===t||y===b?1:6;
  for(const [l,t] of [[2,15],window])for(let y=0;y<4;y++)for(let x=0;x<4;x++)grid[t+y][l+x]=7+(x+y)%3;
  const facts={image,reference,window,width:4,height:4,examined:25,command:'ACTION6',checked:[{matches:1,ref:ref(14)}],options:[],repeat:false};
  const choice=captureChoiceRationale(stableViewChoice(facts,[ref(14)]),at);
  assert.match(renderSentence(choice.clause), /25 windows.*pixel \(3, 16\).*pixel \(11, 6\).*pixel \(13, 8\)/);
  assert.match(renderSentence(choice.expected), /counter.*advances after the click/);
  const data=measureFramedSearchReturn({before:{observation_ref:ref(14),levels_completed:1},after:{observation_ref:ref(15),levels_completed:1},
    command:{action_ref:'ACTION6',data:{x:12,y:7}},first:grid,second:grid,selected:window,image,reference});
  const run=(observation,point=[12,7],board=grid)=>measure('sic_follow_stable_reference','exact_window_not_accepted',false,point,choice,observation,board,grid);
  assert.match(renderSentence(run(data)), /matched the reference sample before the click.*game did not advance/);
  assert.equal(run(data,[10,5]),undefined);
  const other=structuredClone(grid);other[6][12]=1;
  assert.equal(run(data,[12,7],other),undefined);
  for(const delta of [{accepted:true,completedLevel:2},{afterRef:ref(16)},{selected:[11,5,14,8]},{matches:[]},{examined:1}])
    assert.equal(run({...data,...delta}),undefined);
});

import { trackedCheck, trackedResult } from './tracked-configuration.ts';

test('Prepared effects only compare tracked sites and distinguish a one-step result from the final target',()=>{
  const factors=[{site:[0,0],values:[9,10]},{site:[2,0],values:[14,12]},{site:[3,0],values:[6,15]}];
  const trial={from:'000',expected:'100',target:'101'};
  const before=[[9,2,14,6]],after=[[10,8,14,6]];
  const f={schema:'sic.configuration-return.v1',beforeRef:ref(14),afterRef:ref(15),observedIn:'settled_board',combinationVerified:true,
    sites:factors.map(({site,values},i)=>({site,from:values[0],expected:values[Number(trial.expected[i])],
      target:values[Number(trial.target[i])],actual:after[0][site[0]]}))};
  const run=(x=f, board=after,t=trial)=>trackedResult({trial:t,factors},x,ref(14),ref(15),before,board);
  const palette=['#FFFFFF','#CCCCCC','#999999','#666666','#333333','#000000','#E53AA3','#FF7BCC','#F93C31','#1E93FF','#88D8F1'];
  assert.match(renderSentence(trackedCheck({trial,factors}),palette),/blue site at pixel \(1, 1\) becomes cyan while 2 tracked sites keep/);
  assert.match(renderSentence(run(),palette),/changed from blue to cyan.*2 tracked sites kept.*intermediate combination is visible/);
  const reached=structuredClone(f);reached.sites[2].target=6;
  assert.match(renderSentence(run(reached,after,{...trial,target:'100'}),palette),/planned combination is visible/);
  assert.equal(run(f,[[10,8,14,15]]),undefined);
  for(const delta of [{beforeRef:ref(13)},{afterRef:ref(16)},{sites:[...f.sites].reverse()},{combinationVerified:false},
    {observedIn:'old_board_animation'},{completion:{level:2}}])assert.equal(run({...f,...delta}),undefined);
});
