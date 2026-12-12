import test from 'node:test';
import assert from 'node:assert/strict';
import {recordingReading} from '../src/sic/recording-reading.ts';
import {projectRecordedEffects} from '../src/sic/recorded-replay-access.ts';

function replay(color=6,x=1,id=4,overlap=false){
  const current=[x,1],expected=[x+2,1],input='ACTION'+id;
  const previous=[x,4],peer=overlap?expected:[x+2,4];
  const history={path:[current],paths:[{path:[previous,peer],contact:peer,changed:[],evidence:[]}],
    route:[{input,position:expected}],vectors:{[input]:[2,0]},
    scene:{nodes:[],goal:expected,body:{floor:0,mask:[[0,0],[0,1]],size:[1,2],start:current}}};
  const board=(p,q)=>{
    const rows=Array.from({length:8},()=>Array(12).fill(0));
    for(const y of [0,1]){rows[q[1]+y][q[0]]=3;rows[p[1]+y][p[0]]=color;}
    return rows;
  };
  const frame=board(expected,peer);
  return {command:{id},choice:{criterion:'replay.approach_linked_contact',evidence:['prior'],
    facts:{input,current,expected,intention:'move',kind:'recorded',remaining:1,replayTick:1,
      node:{position:expected,peer_support:[]},destination:expected,history,projection:projectRecordedEffects(history,expected),recordedCount:1}},
    publicBefore:{level:1,frame:board(current,previous)},publicAfter:{level:1,frame,frames:[frame]},
    receipt:{nativeCheck:{matched:true}}};
}
test('projected movement and the separate outlines are checked independently',()=>{
  for(const s of [replay(),replay(7,4,3)]){
    const {reason,result}=recordingReading(s);
    assert.match(reason,/should move the controlled piece 2 pixels/);assert.match(result,/matching outline/);
    s.publicAfter.frame=s.publicBefore.frame;
    assert.deepEqual(recordingReading(s),{reason});
  }
});
test('overlap cannot establish a second arrival',()=>{
  const r=recordingReading(replay(6,2,4,true));
  assert.match(r.reason,/overlap/);assert.match(r.result,/could not be checked separately/);
  assert.doesNotMatch(r.result,/matching outline appeared/);
});
test('a missing or contradictory command, projection or receipt cannot confirm the reading',()=>{
  for(const edit of [x=>x.command.id=3,x=>x.choice.evidence=[],x=>x.choice.facts.projection.peers=[],x=>x.choice.facts.history.path=[]]){
    const s=replay();edit(s);assert.deepEqual(recordingReading(s),{});
  }
  const s=replay();s.receipt.nativeCheck.matched=false;
  assert.equal(recordingReading(s).result,undefined);
});
