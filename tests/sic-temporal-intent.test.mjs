import assert from 'node:assert/strict';
import test from 'node:test';
import { temporalIntent } from '../src/sic/temporal-intent.ts';

const material='material-route.connected-floor-and-timed-clearance.v1';
const room='seated-contact.contact-return-and-access-prerequisites.v1';
const cavity='cavity-access.measured-stop-or-contrasting-control.v1';
const ref='example:epoch:2:revision:8:frame:af';
const read=(criterion,facts,id,evidence=[ref])=>temporalIntent({criterion,facts,evidence},{id},[]);

test('a repeated direction can now be tried from a different tile',()=>{
  const f={mechanism:'probe',command:'ACTION1',current:{bbox:[10,17,11,18]}};
  assert.match(read(material,f,1).reason,/Up from row 11, column 18.*connects.*blocks/);
  assert.equal(read(material,f,4),undefined);
  assert.equal(read(material,f,1,[]),undefined);
});

test('a diversion can close the crossing after the piece leaves it',()=>{
  const f={mechanism:'diversion_follow',command:'ACTION4',current:{bbox:[7,3,8,4]},projected:[7,6,8,7],
    guardState:{input:'ACTION4',to:[7,6],passage:[7,0],guard:{position:[4,0]},expected:[7,0]}};
  const t=read(material,f,4);
  assert.match(t.reason,/return to the passage at row 8, column 1/);
  assert.match(t.expectation,/3 pixels right.*pursuer should move from row 5, column 1 to row 8, column 1.*marking/);
  f.guardState.expected=[7,6];
  assert.equal(read(material,f,4),undefined);
});

test('a guard staying still and multiple possible moves remain alternatives',()=>{
  const f={mechanism:'watch',command:'ACTION1',current:{bbox:[6,0,7,1]},projected:[4,0,5,1],
    guardState:{guard:{position:[2,4]},alternatives:[[2,4],[2,2],[4,4]]}};
  assert.match(read(material,f,1).reason,/stay at row 3, column 5 or move to row 3, column 3 or row 5, column 5/);
  f.guardState.alternatives.push([4,0]);
  assert.equal(read(material,f,1),undefined);
});

test('only the next forecast can predict an overlap, a previous one does not settle identity',()=>{
  const f={mechanism:'encounter_route',current:{bbox:[8,4,9,5]},projected:[8,6,9,7],
    guardState:{input:'ACTION4',to:[8,6],current:{at:[8,4],patrols:[{position:[0,2]}],pursuer:[2,2],fixed:[]},
      expected:{at:[8,6],patrols:[{position:[0,4]}],pursuer:[0,4]}}};
  assert.match(read(material,f,4).expectation,/single mark cannot rule out/);
  f.guardState.current.pursuer=[0,2];
  f.guardState.expected.pursuer=[2,4];
  const t=read(material,f,4).expectation;
  assert.match(t,/previous positions overlapped/);
  assert.doesNotMatch(t,/single mark/);
  f.guardState.expected.pursuer=[8,6];
  assert.equal(read(material,f,4),undefined);
});

test('a dark tile and its distant goal use separate evidence, later discoveries are not inputs',()=>{
  const f={roomIntent:'survey',probe:true,command:'ACTION3',origin:[8,3],landing:[6,3],frame:[0,1],
    target:[6,9],contactTarget:[6,3],entry:[10,1],entryEvidence:ref,routeLength:4,reserve:8,refusals:[],darkProbe:true};
  const text=read(room,f,3).reason;
  assert.match(text,/opening at row 2, column 11.*light at row 10, column 7.*dark tile at row 4, column 7/);
  assert.match(text,/4 commands with 8 moves left/);
  assert.equal(read(room,f,3,['unrelated']),undefined);
  assert.equal(read(room,{...f,refusals:['ACTION3']},3),undefined);
});

test('lighting capacity can be checked in both directions without inventing an initial count',()=>{
  const f={roomIntent:'survey',command:'ACTION2',origin:[4,3],landing:[4,5],frame:[10,3],target:[4,5],
    contactTarget:[4,5],routeLength:1,contact:true,refusals:[],freeCapacity:2};
  assert.match(read(room,f,2).expectation,/reveals the distant room.*falls from 2 to 1/);
  assert.doesNotMatch(read(room,{...f,freeCapacity:null},2).expectation,/falls from/);
  assert.match(read(room,{...f,roomIntent:'release',knownRooms:1,freeCapacity:0},2).expectation,/raises the free count from 0 to 1/);
  assert.equal(read(room,{...f,freeCapacity:0},2),undefined);
});

test('only a verified lack of onward moves can explain the extra exposure penalty',()=>{
  const f={kind:'exposure',input:'ACTION4',turns:4,horizon:3,actor:[3,3],to:[4,3],open:['4,3','5,3','3,4'],discount:0.45,deadEndCost:20,
    ranked:[{input:'ACTION4',to:[4,3],immediate:0.6,cost:1.5},{input:'ACTION2',to:[3,4],immediate:0.4,cost:9.4}]};
  const k='survival.lower_continuation_exposure';
  assert.match(read(k,f,4).reason,/initially riskier.*Down leaves no open step.*Right leaves 1 way forward/);
  f.ranked[1].cost=7;
  assert.equal(read(k,f,4),undefined);
  f.open.push('3,5');
  assert.doesNotMatch(read(k,f,4).reason,/no open step/);
});

test('one remaining direction is singular and a contradictory order suppresses the trial',()=>{
  const f={command:'ACTION3',strategy:'learn_slide_control',candidates:[{input:'ACTION1',attempts:1},{input:'ACTION3',attempts:0}]};
  assert.match(read(cavity,f,3).reason,/Left is the only direction still untried/);
  f.candidates[0].attempts=0;
  assert.equal(read(cavity,f,3),undefined);
});

