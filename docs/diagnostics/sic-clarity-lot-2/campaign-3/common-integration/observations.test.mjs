import assert from 'node:assert/strict';
import test from 'node:test';
import { alignedFall } from '../../../../../src/sic/aligned-fall.ts';
import { linkedFinish } from '../../../../../src/sic/linked-finish.ts';
import { observedDrop } from '../../../../../src/sic/drop-turn.ts';
import { renderSentence } from '../../../../../src/sic/reasoning-english.ts';
import { inputChoiceRationale } from '../../../../../src/sic/choice-input-rationale.ts';
import { probeFinding } from '../../../../../src/sic/probe-findings.ts';
const beforeRef='session:epoch:2:revision:6:frame:0000000000000001';
const afterRef='session:epoch:2:revision:7:frame:0000000000000002';
const capturedAt={observationRef:beforeRef,level:2,sequence:5};
const frame=()=>Array.from({length:8},()=>Array(8).fill(0));
test('scrolling cannot be added a second time to the vertical displacement',()=>{
  const choice={capturedAt,criterion:'gravity_clarity.spread.local',facts:{at:13,edit:'spread',direction:-1,
    sites:{selected:[1,2]},scene:{width:4,tiles:Array(16).fill('air')}}};
  const f={schema:'sic.aligned-fall.v1',beforeRef,afterRef,start:13,selected:9,end:13,width:4,shift:-1,landing:2,
    supports:[12,14],cleared:true};
  const read=(patch={})=>alignedFall({...f,...patch},choice,afterRef,'support_propagation_and_landing_confirmed',true);
  const text=renderSentence(read());
  assert.match(text,/moved 1 row up and reached row 4, column 2 in the new view/);
  assert.match(text,/view shifted 1 row up/);
  assert.equal(read({landing:3}),undefined);
  assert.equal(read({supports:[12,12]}),undefined);
  assert.equal(read({afterRef:beforeRef}),undefined);
});
test('neighboring supports contradict the inversion hypothesis without implying a reversal',()=>{
  const choice={capturedAt,criterion:'gravity_clarity.invert.local',facts:{at:12,edit:'invert',direction:1,
    sites:{selected:[1,2],previousDirection:-1},scene:{width:4,tiles:Array(16).fill('air')}}};
  const f={schema:'sic.aligned-fall.v1',beforeRef,afterRef,start:12,selected:9,end:12,width:4,shift:0,landing:3,
    supports:[8,10],cleared:true,spreadInstead:true};
  const read=(patch={})=>alignedFall({...f,...patch},choice,afterRef,'support_propagation_observed_instead_of_inversion',false);
  assert.match(renderSentence(read()),/did not confirm the predicted inversion/);
  assert.equal(read({inverted:true}),undefined);
  assert.equal(read({supports:[8]}),undefined);
});
test('a target reaction alone never establishes the final center',()=>{
  const before=frame(),hit=frame(); hit[1][2]=3;
  const f={schema:'sic.linked-finish.v1',beforeRef,afterRef,kind:'reaction',goal:[2,1],frame:0,marks:[[2,1],[3,1]],
    predicted:[2,2],earlier:[[6,7]],changed:1,overlap:1};
  const c={criterion:'linked_group.test_projected_route',capturedAt,facts:{goal:f.goal,selecting:false,
    pickupQuarters:null,nextCenter:f.predicted,earlierContacts:f.earlier}};
  const read=(frames,patch={})=>linkedFinish({...f,...patch},c,afterRef,before,frames);
  assert.match(renderSentence(read([hit])),/final position.*unknown/);
  assert.equal(read([]),undefined);
  assert.equal(read([before]),undefined);
  assert.equal(read([hit],{changed:2}),undefined);
  assert.equal(read([hit],{kind:'contact'}),undefined);
});
test('a reply is distinct from the controlled drop, and a win needs a measured contiguous line',()=>{
  const facts={cell:[2,1],colors:{player:5,opponent:3},lineLength:3,line:[[2,1],[3,2],[4,3]]};
  const c={criterion:'column_detail.complete',capturedAt,facts};
  const f={schema:'sic.drop-turn.v1',beforeRef,afterRef,player:facts.cell,ink:5};
  const read=(extra,won)=>observedDrop({...f,...extra},c,afterRef,won);
  assert.match(renderSentence(read({frame:1,line:facts.line},true)),/Frame 2 shows/);
  assert.equal(read({frame:1,line:[[2,1],[3,2],[5,4]]},true),undefined);
  assert.equal(read({reply:[1,1],replyInk:5},false),undefined);
  assert.match(renderSentence(read({reply:[1,1],replyInk:3},false)),/opponent reached row 2, column 2/);
});
test('an unused opposite is deferred only with the recorded change and the frontier comparison',()=>{
  const c={probe:'ACTION2',alternative:'ACTION1',witnessedReturns:0,alternativeReturns:1,otherInputs:3,criterion:'fewer_returns',
    nearestAlternatives:[{action:'ACTION1',returns:1,deferred:false},{action:'ACTION3',returns:1,deferred:false},
    {action:'ACTION4',returns:0,deferred:true}]};
  const why=(action)=>renderSentence(inputChoiceRationale(c,0,{action,evidence:beforeRef},undefined,[beforeRef]).clause);
  assert.match(why('ACTION3'),/Left changed.*defers Right/);
  assert.doesNotMatch(why('ACTION2'),/defers/);
});
test('a patch is measured on the current image, independently of the next action',()=>{
  const c={criterion:'input.fewer_returns',capturedAt,facts:{depth:0,comparison:{probe:'ACTION2'}}};
  const r={command:2,sequence:6,fromLevel:2,toLevel:2,sessionId:'session',
    nativeCheck:{family:'sic_public_input_exploration',observationRef:afterRef,reason:'observed_public_input_return'}};
  const before=frame(), after=frame(); after[2][1]=after[3][1]=4;
  const text=renderSentence(probeFinding(r,c,false,{before,after}));
  assert.match(text,/2 connected pixels changed between pixel \(2, 3\) and pixel \(2, 4\)/);
  assert.equal(probeFinding({...r,command:3},c,false,{before,after}),undefined);
  assert.equal(probeFinding(r,c,false,{before,after:before}),undefined);
});
