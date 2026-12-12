import test from 'node:test';
import assert from 'node:assert/strict';
import { deliveryWalkFinding } from '../src/sic/delivery-walk-return.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

function trial() {
  const family='sic_verify_oriented_delivery', pose=[2,2], face=[1,0];
  const old={pose,face,boxes:{'2,3':7},face_value:5};
  const r={schema:'sic.carrier-contact.v1',family,beforeRef:'a',afterRef:'b',input:'ACTION5',
    old,actual:structuredClone(old),targets:[[4,4]],resting:7,initialPeers:[{point:[3,3],inset:false}],
    finalPeers:[{point:[3,3],inset:false}],shifts:[],due:null};
  const q={command:r.input,index:0,pose,face,targets:r.targets,goal:[3,2],held:null,intent:'motion',
    rendezvous:{carrier:[3,3],contact:[3,2],part:[2,3]}};
  const c={family,observationFacts:r,observationRef:'b',matched:true,reason:'observed_carrier_rendezvous_turn'};
  const choice={criterion:'delivery.wait_for_front_contact',facts:q,capturedAt:{observationRef:'a',stepIndex:0}};
  const read=()=>deliveryWalkFinding({command:5,fromLevel:1,toLevel:1,nativeCheck:c},choice);
  return {r,q,c,read};
}
test('waiting and observing a contact opportunity are separate measurements',()=>{
  const {r,read}=trial();
  assert.match(renderSentence(read()),/other carrier stayed at row 4, column 4/);
  r.finalPeers=[{point:[3,2],inset:true}];
  assert.match(renderSentence(read()),/other carrier moved.*row 3, column 4.*contact/);
  r.finalPeers.push({point:[4,2],inset:true});
  assert.equal(read(),undefined);
  r.finalPeers.pop();r.afterRef='other';
  assert.equal(read(),undefined);
});
test('a successful turn can coincide with an incorrect peer forecast',()=>{
  const {r,q,c,read}=trial();
  delete q.rendezvous;q.interceptApproach={forecastTurns:1};r.due=q.goal;
  r.actual.face=[0,-1];q.prediction={pose:q.pose,face:r.actual.face,cargo:null};
  c.reason='own_pose_and_coupling_remeasured';c.experimentVerdict='refuted';
  assert.match(renderSentence(read()),/upward orientation.*predicted.*row 3, column 4.*other carrier appeared at row 4, column 4/);
  c.experimentVerdict='supported';assert.equal(read(),undefined);
});
test('a remote change of border does not establish contact',()=>{
  const {r,q,read}=trial();delete q.rendezvous;
  q.intent='release';q.goal=[2,3];r.actual.boxes['2,3']=6;
  assert.match(renderSentence(read()),/contact.*unconfirmed/);
});
test('a fresh shift must account for each added and removed position',()=>{
  const {r,q,c,read}=trial();delete q.rendezvous;
  q.wait={};c.reason='observed_parallel_delivery_turn';r.targets=q.targets=[[3,3],[4,4]];
  r.actual.boxes={'3,3':7};assert.equal(read(),undefined);
  r.shifts=[{from:[2,3],to:[3,3]}];
  assert.match(renderSentence(read()),/piece moved.*row 4, column 3.*row 4, column 4.*1 of 2 receivers/);
});
