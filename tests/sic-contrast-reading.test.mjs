import assert from 'node:assert/strict';
import test from 'node:test';
import {createContrastReading} from '../src/sic/contrast-reading.ts';

const see=x=>createContrastReading()(x);
function marker(){
  const command='ACTION6:7,3';
  const witness={command,from:[24,7],indicated:[14,7],arrived:[14,7],before:'first',after:'last',peers:[]};
  const preview={command,basis:'observed_in_previous_level',witness,from:[2,7],indicated:[14,7],peers:[]};
  return {command:{id:6,data:{x:7,y:3}},publicBefore:{frame:[]},choice:{evidence:['now','first','last'],
    criterion:'prepared.recheck_witnessed_preview',facts:{phase:'witnessedPreview',rule:'subject_reaches_visible_indicator',
      a:command,b:command,preview}}};
}
test('the earlier arrival and half-row centers precede any new return',()=>{
  const x=marker(), a=see(x);
  assert.match(a.reason,/column 13 .*column 8/);
  assert.match(a.expectation,/between rows 4 and 5/);
  x.publicAfter={frames:[[[9]]],frame:[[9]]};
  x.receipt={nativeCheck:{matched:false}};
  assert.deepEqual(see(x),a);
});
test('an ambiguous piece, conflicting arrival or missing observation blocks reuse',()=>{
  for(const edit of [p=>p.peers.push([0,5]),p=>p.witness.arrived=[4,7],p=>p.witness.before='missing',p=>p.from=[7,8]]){
    const x=marker();edit(x.choice.facts.preview);assert.deepEqual(see(x),{});
  }
});
function room(){
  const command='ACTION4',projected={rooms:[[1,0]],selected:0};
  const room={width:5,height:5,index:0,before:[0,0,4,4],after:[1,0,5,4]};
  const facts={room,openingRoom:room,kind:'opening',command,projected,before:{layout:{pitch:1}},carried:2,
    carriedRooms:[1,2],opening:{before:[2,0],after:[3,0],projected:[5,0]},source:{before:[1,1],after:[2,1]},
    routeLength:3,route:{steps:[{input:command,position:projected},{},{}]}};
  return {publicBefore:{frame:[]},choice:{criterion:'nested-passage.opening-connection-and-room-clearance.v1',facts,evidence:['now']},command:{id:4}};
}
test('a moving group has separate immediate and later targets',()=>{
  const x=room();assert.match(see(x).reason,/column 6.*column 4, still 2 cells short/);
  x.choice.facts.opening.projected=[1,0];assert.deepEqual(see(x),{});
  const y=room();y.choice.facts.carriedRooms=[1,1];assert.deepEqual(see(y),{});
});
function face(){
  const before=Array.from({length:10},()=>Array(9).fill(0));before[7][4]=before[7][5]=1;
  const after=structuredClone(before);after[4][4]=after[4][5]=1;after[5][4]=2;
  const facts={compound:true,side:false,empty:false,covered:false,strategy:'repeat_verified_extension',
    click:[4,7],faceBox:[4,7,5,7],referenceBox:[1,8,2,9],worldBox:[0,0,8,8],faceColor:1,
    prefix:1,remainingUnits:2,destination:[2,1],placements:[[0,0],[2,1],[1,2]],
    support:{bbox:[4,7,5,7],palette_value:1,mask:[[0,0],[1,0]],area:2},
    expectedColoredPixels:[[4,4,1],[5,4,1],[4,5,2],[4,7,1],[5,7,1]]};
  return {command:{id:6,data:{x:4,y:7}},palette:['#000000','#ffffff','#ff0000'],choice:{criterion:'facets.reuse_extension',facts,evidence:['p']},
    publicBefore:{frame:before},publicAfter:{frame:after,frames:[after]},receipt:{nativeCheck:{matched:true,reason:'face_effect_observed'}}};
}
test('a unique predicted height is distinct from a verified count',()=>{
  const x=face(),a=see(x);
  assert.match(a.expectation,/3 rows higher, at row 5/);assert.match(a.result,/from 2 to 1/);
  x.publicAfter.frame[5][4]=0;
  assert.equal(see(x).result,undefined);assert.equal(see(x).expectation,a.expectation);
  x.choice.facts.expectedColoredPixels.push([4,3,1],[5,3,1]);assert.deepEqual(see(x),{});
});
