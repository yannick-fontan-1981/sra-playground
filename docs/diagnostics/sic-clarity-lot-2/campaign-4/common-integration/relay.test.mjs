import assert from 'node:assert/strict';
import test from 'node:test';
import {routeLegReason} from '../../../../../src/sic/choice-actor-obligations.ts';
import {observedPair} from '../../../../../src/sic/observed-relay-pose.ts';
import {renderSentence} from '../../../../../src/sic/reasoning-english.ts';

const actors=[{ink:4,cell:[1,5]},{ink:2,cell:[7,6]}];
const goals=[[7,6],[5,4]];
const shift={actor:2,select:4,command:'ACTION6',from:[7,6],actors,goals,index:0,
  next:{actor:4,from:[1,5],to:[1,4],command:'ACTION3'},
  directions:[{action:'ACTION3',axis:[0,-1],evidence:'up'}],
  relay:{remaining:7,goals,finalActors:goals},routeLeg:{actor:4,from:[1,5],end:[5,4],moves:4,assigned:[5,4],gates:[]}};
test('A selection is a prerequisite. The projected step belongs to its recipient.',()=>{
  assert.match(renderSentence(routeLegReason(shift,['up'])),/would move/);
  assert.equal(routeLegReason({...shift,next:{...shift.next,actor:2}},['up']),undefined);
  assert.equal(routeLegReason(shift,['down']),undefined);
  assert.equal(routeLegReason({...shift,routeLeg:{...shift.routeLeg,actor:2}},['up']),undefined);
});
test('A reflector must join both arms at equal distances',()=>{
  const f={command:'ACTION5',actor:4,from:[1,5],to:[3,3],actors,goals,
    relay:{remaining:2,goals,finalActors:goals,future:{kind:'transfer',command:'ACTION5',at:[1,5],target:[3,3],remaining:0}},
    reflection:{landings:[[3,3]]},routeLeg:{actor:4,from:[1,5],end:[5,4],moves:2,mirror:[1,3],event:true,gates:[]}};
  assert.match(renderSentence(routeLegReason(f,['ref'])),/reflector/i);
  assert.equal(routeLegReason({...f,routeLeg:{...f.routeLeg,mirror:[1,4]}},['ref']),undefined);
  assert.equal(routeLegReason({...f,routeLeg:{...f.routeLeg,event:false}},['ref']),undefined);
});
test('An official boundary alone does not establish simultaneous occupation',()=>{
  const beforeRef='r:epoch:one', afterRef='r:epoch:two';
  const c={criterion:'actors.follow_required_route',facts:{actors,goals},capturedAt:{observationRef:beforeRef,sequence:1,level:1},evidence:[beforeRef]};
  const m={kind:'shared_arrival',frame:1,beforeRef,afterRef,pieces:[actors[1],{ink:4,cell:[5,4]}]};
  const read=(facts)=>observedPair(c,{sessionId:'r',sequence:2,fromLevel:1,nativeCheck:{matched:true,reason:'official_boundary',observationRef:afterRef,observationFacts:facts}},true,2);
  assert.match(renderSentence(read(m)),/frame 2/i);
  for(const bad of [{frame:2},{pieces:actors},{afterRef:beforeRef},{pieces:[actors[1],actors[1]]}])assert.equal(read({...m,...bad}),undefined);
});
