import assert from 'node:assert/strict';
import test from 'node:test';
import { framedStepChoice, framedStepFinding } from '../src/sic/framed-step-clarity.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const colors = ['#000000','#ff0000','#00ff00','#101010','#0000ff','#ffffff'];
const show = c => renderSentence(c,colors);
test('a funded stop on the plan is not a demonstrated need or a bypass',()=>{
  const step = {step:[2,3]}, target = [2,1];
  const route = {kind:'cycle',purpose:'recharge',known:{},model:{at:[2,4]},input:'ACTION1',index:0,
    step,target,distance:5,budget:{end:'exit',endAt:[4,1],nextSteps:3,refills:[{steps:3,at:target,before:3,after:8}]}};
  const why = reserve => show(framedStepChoice({...route,reserve}).why);
  assert.match(why(5), /5 moves without a refill.*planned refill should increase the reserve from 3 moves to 8 moves/);
  assert.match(why(8), /8 moves without a refill/);
  assert.match(why(3), /needs 2 additional moves/);
  assert.doesNotMatch(why(3), /without a refill/);
});
test('a forecast belongs to the contact, not to an earlier landing',()=>{
  const approach = {kind:'fog',purpose:'rotation',input:'ACTION4',index:0,known:{},model:{at:[2,4]},reserve:9,distance:2,
    step:{to:[3,4],target:[4,4],units:7}};
  const contact = {...approach,distance:1,reserve:8,step:{...approach.step,to:[4,4],effect:'rotation'}};
  assert.doesNotMatch(show(framedStepChoice(approach).expected), /7 predicted/);
  assert.match(show(framedStepChoice(contact).why), /current reserve covers 8 moves.*predicts 7 remaining moves at the station/);
  assert.match(show(framedStepChoice(contact).expected), /Compare the reserve with 7 predicted moves/);
});
test('display ink, target ink and unchanged shape have independent witnesses',()=>{
  const before = Array.from({length:8},()=>Array(8).fill(0));
  before[2][1]=5; before[4][4]=3; before[4][5]=1; before[7].fill(5,0,4);
  const after = before.map(r=>[...r]);
  after[2][1]=after[7][3]=0; after[2][2]=5; after[4][5]=4;
  const target=[2,2], layout={pitch:1, body:[5], color:target, anchorInk:3,displayGround:0,
    display:{point:[4,4],side:2,scale:1},wanted:{ink:4},
    gauge:{dots:[0,1,2,3,4],active:5,depleted:0,line:7,perMove:1}};
  const facts={kind:'cycle',purpose:'test_color',known:{},input:'ACTION4',index:0,model:{at:[1,2],layout},
    distance:1,reserve:4,target,step:{step:target}};
  const family='sic_framed_contact', beforeRef='r0',afterRef='r1';
  const receipt={command:4,nativeCheck:{family,matched:true,reason:'color_changed_with_shape_preserved',observationRef:afterRef,
    observationFacts:{schema:'sic.framed-step.v1',family,beforeRef,afterRef,input:facts.input}}};
  const read=()=>framedStepFinding(receipt,{facts,criterion:'frames.test_color_change',capturedAt:{observationRef:beforeRef}},{before,after});
  assert.match(show(framedStepChoice(facts).why), /must change to blue/);
  assert.match(show(read()), /from red to blue.*shape stayed unchanged.*new color matches/);
  layout.wanted.ink=2;
  assert.match(show(read()), /new color does not match/);
  after[5][4]=4;
  assert.equal(read(),undefined);
});

import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { PointSet } from '../src/logos-engine/v6-point-set.ts';
import { portPairingLandmarks } from '../src/sic/choice-port-pairing.ts';
import { shapeObservation, portPairingFinding } from '../src/sic/port-pairing-return.ts';

test('a new connector on a reshaped body is distinct from its occupied cells and the next control',()=>{
  const fixtures=JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-port-pairing-clarity-f.json.gz',import.meta.url))));
  const [a,b]=[202,203].map(n=>fixtures.find(f=>f.sequence===n));
  const model = ({proposal:{local:{model:m}}})=>({...m,bodies:m.bodies.map(b=>({...b,material:PointSet.restore(b.material),ports:PointSet.restore(b.ports)}))});
  const family='sic_port_pairing', first=model(a), second=model(b);
  const {part,poses,control}=a.choice.facts;
  second.poses=b.choice.facts.poses;
  const change={model:second,part,next:b.choice.facts.control};
  const observationFacts=shapeObservation(family,first,poses,control,change,a.decisionRef,a.afterRef);
  const point=[a.command.data.x,a.command.data.y];
  const receipt={command:6,clickPosition:point,nativeCheck:{family,matched:true,reason:'piece_geometry_changed_at_local_control',
    observationRef:a.afterRef,observationFacts}};
  const facts={...a.choice.facts,point,...portPairingLandmarks(first,poses,part,null)};
  const choice={criterion:'ports.test_local_shape_control',capturedAt:{observationRef:a.decisionRef},evidence:[a.decisionRef],facts};
  const read=()=>renderSentence(portPairingFinding(receipt,choice,false,{before:a.before,after:a.after}),a.palette);
  assert.match(read(),/occupied 3 new cells.*connection appeared at row/);
  facts.connectionCounts=[];
  assert.doesNotMatch(read(),/connection appeared/);
});
