import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createHash } from 'node:crypto';
import { transportPhysicalReturn } from '../../../../../src/sic/transport-physical-return.ts';
import { renderSentence } from '../../../../../src/sic/reasoning-english.ts';

const hash=frame=>createHash('sha256').update(JSON.stringify(frame)).digest('hex').slice(0,16);
const blank=(w,h)=>Array.from({length:h},()=>Array(w).fill(0));
function sample(family,command,criterion,facts,before,after,reason,matched){
  const stamp=(n,frame)=>'probe:epoch:1:revision:'+n+':frame:'+hash(frame);
  const capturedAt={level:1,sequence:0,observationRef:stamp(1,before)};
  const nativeCheck={family,reason,matched,boardFingerprint:hash(after),observationRef:stamp(2,after)};
  const receipt={sessionId:'probe',fromLevel:1,toLevel:1,sequence:1,command,nativeCheck};
  return {choice:{criterion,facts,capturedAt},receipt,boards:{before,after}};
}
const palette=['#FFFFFF','#CCCCCC','#999999','#666666','#333333','#000000','#E53AA3','#FF7BCC','#F93C31','#1E93FF','#88D8F1','#FFDC00','#FF851B','#921231','#4FCC30','#A356D6'];
const phrase=(e,won=false)=>{
  const result=transportPhysicalReturn(e.receipt,e.choice,won,e.boards);
  return result && renderSentence(result,palette);
};
const point=(x,y)=>[x,y,x,y];

test('Only measured stationary partners inside the returned square qualify for the joint statement',()=>{
  const first=blank(18,14),second=blank(18,14);
  for(const frame of [first,second]){
    frame[3][3]=14;
    frame[8][3]=4;
  }
  first[6][9]=7;
  second[6][7]=7;
  const facts={command:'ACTION3',phase:'move',held:null,actor:[9,6,9,6],
    guarded:{bank:0,afterBank:0,banks:[0,0],afterBanks:[0,0],held:null,afterHeld:null,
      protectedPairs:1,hazards:[[0,1]],radius:5},
    display:{active:null,beforeActor:[9,6],afterActor:[7,6],terminal:false,guardRadius:5,guardSquare:[2,1,12,11],
      cargo:[3,8].map((y,i)=>({centers:[[3,y],[14,y]],berths:[point(3,y),point(14,y)],ink:i===0?14:4}))}};
  const move=()=>sample('sic_carry_to_frame',3,'carry_identity.move.next_obligation',facts,first,second,
    'actor_and_cargo_positions_confirmed',true);
  assert.match(phrase(move()),/center of the carrier moved from pixel \(10, 7\) to pixel \(8, 7\).*waiting objects stayed in place.*green object and the dark gray object were within/);
  const stale=move();
  stale.receipt.sequence++;
  assert.equal(phrase(stale),undefined);
  facts.display.guardSquare=[1,1,11,11];
  assert.doesNotMatch(phrase(move()),/within/);
  second[3][3]=0;
  assert.equal(phrase(move()),undefined);
});

test('An unsupported contact projection or a level boundary without its frame cannot certify a physical result',()=>{
  const facts={command:'ACTION1',display:{before:[],after:null},phase:'learn_command_displacement'};
  const e=sample('sic_verify_contact_order',1,'ordered_contact.measure_support_displacement',facts,blank(16,16),blank(16,16),
    'control_effect_awaits_measurement',null);
  assert.equal(phrase(e),undefined);
  e.receipt.nativeCheck.reason='official_boundary';
  e.receipt.nativeCheck.matched=true;
  assert.equal(phrase(e,true),undefined);
});

test('Take and return use distinct positions. A second plausible passenger cancels the claim',()=>{
  const first=blank(18,14),second=blank(18,14);
  for(const frame of [first,second]){
    frame[6][7]=7;
    frame[8][3]=4;
  }
  first[3][3]=14;
  second[3][6]=14;
  const facts={command:'ACTION5',phase:'take',held:null,actor:point(7,6),
    guarded:{bank:0,afterBank:0,banks:[0,0],afterBanks:[0,0],held:null,afterHeld:0,
      protectedPairs:0,hazards:[],radius:5,pickupDistances:[5]},
    display:{active:0,beforeActor:[7,6],afterActor:[7,6],terminal:false,guardRadius:5,guardSquare:[2,1,12,11],
      cargo:[3,8].map((y,i)=>({centers:[[3,y],[14,y]],berths:[point(3,y),point(14,y)],ink:i===0?14:4}))}};
  const take=()=>sample('sic_carry_to_frame',5,'carry_identity.take.next_obligation',facts,first,second,
    'pickup_and_transport_offset_observed',true);
  assert.match(phrase(take()),/left its waiting position at pixel \(4, 4\).*held.*pixel \(7, 4\)/);
  second[4][8]=14;
  assert.equal(phrase(take()),undefined);
  second[4][8]=0;
  facts.held=point(6,3);
  facts.phase='release';
  Object.assign(facts.guarded,{held:0,afterHeld:null});
  const release=sample('sic_carry_to_frame',5,'carry_identity.release.next_obligation',facts,second,first,
    'release_in_matching_berth_observed',true);
  assert.match(phrase(release),/matching receiver at pixel \(4, 4\).*empty in the initial region/);
});
