import test from 'node:test';
import assert from 'node:assert/strict';
import {traceSilhouette,returnEvidence,createReturnReader} from '../src/sic/return-evidence.ts';
import {reactionReading} from '../src/sic/reaction-reading.ts';
import {linkedApproach} from '../src/sic/linked-approach.ts';
const board=(x,y,color=3,w=2)=>{
  const a=Array.from({length:8},()=>Array(11).fill(0));
  for(let i=0;i<w;i++)a[y][x+i]=color;
  a[y+1][x]=color;return a;
};
test('An exact match at the end does not erase an incompatible intermediate view',()=>{
  for(const [x,y,c,w] of [[1,2,3,2],[3,1,8,3]]){
    const before=board(x,y,c,w), joined=board(x,y,c,w+1), next=board(x+3,y,c,w);
    const trace=traceSilhouette(before,[joined,next],[x,y],[x+3,y]);
    assert.equal(trace.lost,0);assert.ok(trace.views[0].joined&&trace.destinationSeen);
    assert.equal(trace.views[0].retained,w+1);
  }
});
test('Two exact matches never identify a projected arrival',async()=>{
  const start=board(1,1),double=board(1,1);double[1][6]=double[1][7]=double[2][6]=3;
  assert.equal(traceSilhouette(double,[start],[1,1],[6,1]),undefined);
  assert.equal(traceSilhouette(start,[double],[1,1],[6,1]).ambiguous,true);
  const x={command:{id:4},choice:{criterion:'prepared.transfer_approach',
    facts:{phase:'configuredTransfer',step:{stage:'approach',from:[1,1],to:[6,1],op:'ACTION4'}}},
    receipt:{nativeCheck:{experimentVerdict:'undecided'}},publicBefore:{frame:start},publicAfter:{frames:[double]}};
  assert.equal(await returnEvidence(x),undefined);
  x.publicAfter.frames=[board(1,1,3,3)];
  assert.match((await returnEvidence(x)).result,/larger patch.*cannot confirm/);
  x.receipt.nativeCheck.experimentVerdict='supported';
  assert.equal(await returnEvidence(x),undefined);
});
test('A different command or an inconsistent setup cannot predict a frontier test',async()=>{
  const x={command:{id:4},choice:{criterion:'prepared.probe_known_arrangement',
    facts:{phase:'frontierProbe',frontier:{question:{probe:'ACTION4'}}}}};
  assert.match((await returnEvidence(x)).expectation,/Right/);
  x.choice.facts.frontier.question.probe='ACTION3';
  assert.equal(await returnEvidence(x),undefined);
});
test('A prior return belongs to its level, command, starting image and available commands',async()=>{
  const read=createReturnReader(), x={command:{id:3},choice:{criterion:'input.only',facts:{comparison:{probe:'ACTION4'},depth:2}},
    palette:['#ffffff','#888888','#123456','#000000'],receipt:{nativeCheck:{reason:'observed_public_input_return'}},
    publicBefore:{frame:board(1,1,3,3),level:1,availableActionIds:[3,4]},publicAfter:{frame:board(4,1,3,3),availableActionIds:[3,4]}};
  assert.equal((await read(x)).result,undefined);
  assert.match((await read(x)).result,/match the earlier return.*1 known step remains/);
  x.publicAfter.availableActionIds=[3];
  assert.equal((await read(x)).result,undefined);
  x.publicBefore.level++;
  assert.equal((await read(x)).result,undefined);
});
test('A pull forecast keeps the stance and the landing separate, rejects a conflicting command',()=>{
  const x={choice:{criterion:'coverage.reach_interaction_stance',facts:{motion:'pull',marks:['7,1'],covered:0,
    step:{command:{action_ref:'ACTION2'},before:{actor:'4,1',arrangement:'7,4'},after:{actor:'4,4',arrangement:'7,4'},substrate:'0,0,0,0,0,0,0,0,0'},
    nextBody:'7,4',next:{input:'ACTION3',before:{actor:'4,4',arrangement:'7,4'},after:{actor:'1,4',arrangement:'4,4'}}}},command:{id:2}};
  assert.match(linkedApproach(x).reason,/Down.*Left should pull.*column 3/);
  x.command.id=1;
  assert.equal(linkedApproach(x),undefined);
});
test('No forecast is inferred from the return when a role or the board is missing',()=>{
  const x={choice:{criterion:'reactive-target.test',facts:{kind:'tracked',mechanism:'search',contact:false}},
    publicBefore:{frame:board(2,1)},publicAfter:{frame:board(4,1)}};
  assert.equal(reactionReading(x),undefined);
});
