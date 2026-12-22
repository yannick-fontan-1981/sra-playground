import test from 'node:test';
import assert from 'node:assert/strict';
import { limitedReview, limitedRoute } from '../../src/gsa/limited-sites.mjs';

const a=[0,0], b=[1,2], c=[2,4], goal=[3,1];
const scene={sites:[a,b,c,goal],anchor:a,marks:[c],special:[b],offset:[1,2],goal,
  locate:f=>f.position,invitations:f=>f.offered,pattern:f=>f.symbol};
const opening={position:a,offered:[b],symbol:[1]};
const entry={step:1,click:b,frame:{position:b,offered:[a,c]}};
const back={step:2,click:a,frame:{position:a,offered:[],symbol:[0]}};
const review=(...trace)=>limitedReview(scene,opening,trace);

test('a reusable bridge can lead to a dead end when consumed on departure',()=>{
  assert.deepEqual(limitedRoute(scene,{mode:'ordinary'}).path,[b,c,b,goal]);
  assert.equal(limitedRoute(scene).status,'no-route-in-model');
  assert.equal(review().exclusions[0].requiredInModel,null);
  const alternate={...scene,marks:[],special:[b,c]};
  const {routes,exclusions}=limitedReview(alternate,opening,[]);
  assert.deepEqual(routes.single.path,[b,goal]);
  assert.equal(routes.blocked.status,'no-route-in-model');
  assert.deepEqual(exclusions.map(e=>e.requiredInModel),[true,false]);
  assert.equal(limitedReview(alternate,opening,[],{budget:1}).exclusions[0].requiredInModel,null);
});

test('loss, unexplained displacement and occlusion are distinct from admission',()=>{
  assert.deepEqual(review().evidence,[]);
  for(const [position,state,want] of [[b,undefined,'landed'],[null,undefined,'unknown'],
    [c,undefined,'displacement-candidate'],[null,'GAME_OVER','loss-observed']]) {
    const e=review({...entry,frame:{position},state}).evidence;
    assert.equal(e[0].verdict,want);
  }
});

test('lack of an invitation alone does not establish a refusal',()=>{
  const retry={step:3,click:b,frame:back.frame};
  assert.deepEqual(review(entry,back,retry).evidence.map(e=>e.verdict),
    ['landed','single-use-candidate','refused']);
  assert.equal(review(entry,{...back,frame:opening}).evidence.at(-1).verdict,'return-offered');
  assert.equal(review(entry,{...back,frame:{...back.frame,symbol:[1]}}).evidence.at(-1).verdict,'unresolved');
  assert.equal(review(entry,back,{...retry,frame:{...back.frame,clock:1}}).evidence.at(-1).verdict,'unresolved');
});
