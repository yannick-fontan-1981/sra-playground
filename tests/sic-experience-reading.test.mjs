import {test} from 'node:test';
import assert from 'node:assert/strict';
import {experienceReading,createExperienceReader} from '../src/sic/experience-reading.ts';
const board=(frame)=>({frame,frames:[frame],level:2,levelsCompleted:1,state:'NOT_FINISHED'});
function example(criterion,facts,first,last,id,reason){
  return {command:{id},choice:{criterion,facts,capturedAt:{sequence:5,level:2},evidence:['before']},
    publicBefore:board(first),publicAfter:board(last),officialCompletion:false,
    receipt:{fromLevel:2,toLevel:2,sequence:6,command:id,frameCount:1,nativeCheck:{matched:true,reason,observationRef:'after'}}};
}
const grid=(n=12)=>Array.from({length:n},()=>Array(n).fill(0));
const mark=(rows,[x,y],a,b)=>{rows[y][x]=a;rows[y][x+1]=b;rows[y+1][x]=a;rows[y+1][x+1]=a;};
const contact=(p,q,dir,colors)=>{
  const first=grid(),last=grid();
  mark(first,p,...colors);mark(last,q,...colors);
  return example('seated-contact.contact-return-and-access-prerequisites.v1',
    {origin:p,landing:q,target:[6,6],frame:[6,6],roomIntent:null,routeLength:5,contact:false,command:'ACTION'+dir},
    first,last,dir,'piece_at_predicted_tile');
};
test('Transfer of a measured approach across positions, directions and palettes',()=>{
  assert.match(experienceReading(contact([1,3],[3,3],4,[1,2])).result,/row 4, column 2 to row 4, column 4/);
  assert.match(experienceReading(contact([6,4],[6,2],1,[8,4])).result,/row 5, column 7 to row 3, column 7/);
});
test('An ambiguous signature, a contradicted step or a mismatched receipt cannot confirm a move',()=>{
  const x=contact([1,3],[3,3],4,[1,2]);
  mark(x.publicAfter.frame,[5,3],1,2);
  assert.deepEqual(experienceReading(x),{});
  const y=contact([1,3],[3,3],4,[1,2]);
  y.receipt.nativeCheck.matched=false;
  assert.deepEqual(experienceReading(y),{});
  y.receipt.nativeCheck.matched=true;
  y.receipt.sequence++;
  assert.deepEqual(experienceReading(y),{});
});
test('A refill needs a positive, unambiguous gauge delta',()=>{
  const x=contact([1,3],[3,3],4,[1,2]);
  x.choice.facts.roomIntent='refill'; x.choice.facts.reserve=3;
  x.receipt.nativeCheck.reason='refill_consumed_and_action_reserve_increased';
  x.publicBefore.frame.at(-1).fill(5,1,4);
  assert.deepEqual(experienceReading(x),{});
  x.publicAfter.frame.at(-1).fill(5,1,8);
  assert.match(experienceReading(x).result,/from 3 to 7 moves, a net gain of 4 moves/);
  x.publicBefore.frame.at(-2).fill(6,1,4); x.publicAfter.frame.at(-2).fill(6,1,7);
  assert.deepEqual(experienceReading(x),{});
});
test('Opening, nested walls and future crossing are separate evidence',()=>{
  const first=grid(),last=grid();
  first[2][2]=4; first[2][4]=4; first[3][3]=8;
  last[2][3]=4; last[2][5]=4; last[3][4]=8;
  const x=example('nested-passage.opening-connection-and-room-clearance.v1',
    {kind:'opening',command:'ACTION4',room:{index:0,width:3,height:4},source:{before:[1,1],after:[1,1]},
      before:{layout:{pitch:1,origin:[0,0],highlight:4,rooms:[
        {width:3,height:4,color:3,walls:[[0,0],[2,0]]},{width:1,height:1,color:8,walls:[[0,0]]}]},
        position:{rooms:[[2,2],[3,3]],selected:0}},projected:{rooms:[[3,2],[4,3]],selected:0},carried:1,carriedRooms:[1],
      opening:{before:[3,2],after:[4,2],projected:[6,2]},connection:{projection:{passage:{opening:[6,2]}}}},
    first,last,4,'room_walls_at_predicted_positions');
  assert.match(experienceReading(x).result,/1 enclosed room shifted.*column 5.*still needs the opening at row 3, column 7/);
  last[3][4]=0;
  assert.deepEqual(experienceReading(x),{});
});
test('A sample excludes the repeated boundary and cannot manufacture a supported cycle',()=>{
  const first=grid(),last=grid();
  for(const rows of [first,last]){rows[2][2]=rows[2][3]=4;rows[3][2]=rows[3][3]=7;}
  last[5][6]=2;
  const x=example('lit-route.exposure-ranking-and-measured-phase.v1',
    {kind:'sample',samples:0,origin:[2,2],target:[2,2],goal:[8,8],timing:null,period:null,
      scene:{actor:[2,2],goal:[8,8],light:2,walls:0,guards:{ink:5},stripe:[4,7],tiles:[{point:[2,2]},{point:[2,4]}]}},
    first,last,5,'stationary_observation_returned');
  x.receipt.nativeCheck.experimentVerdict='undecided';x.receipt.frameCount=4;
  x.publicAfter.frames=[first,first,last,last];
  assert.match(experienceReading(x).result,/3 consecutive observations.*No repeat/);
  x.receipt.nativeCheck.experimentVerdict='supported';
  assert.deepEqual(experienceReading(x),{});
});

import {linkedPacketDigest} from '../src/logos-engine/v6-linked-packet-numeric.ts';
test('A change of floor needs both a changed rail and an unambiguous actor',()=>{
  const first=grid(17),last=grid(17);
  const actor=(rows,x)=>{rows[2][x]=rows[2][x+1]=rows[3][x]=rows[3][x+1]=4;};
  actor(first,2);actor(last,7);
  first[0][16]=3;last[0][16]=6;
  const floor=linkedPacketDigest(first.slice(0,16).map(r=>r.slice(16)));
  const x=example('surfaces.shortest_untested_crossing',
    {kind:'probe',from:{floor,cell:[0,0]},target:{floor,cell:[1,0]},expected:null,
      model:{floors:{[floor]:{gates:{'1,0':0}}}}},first,last,4,'passage_and_arrival_surface_observed');
  assert.match(experienceReading(x).result,/appeared at row 1, column 2 on a different surface/);
  actor(last,12);
  assert.deepEqual(experienceReading(x),{});
  last[2][12]=last[2][13]=last[3][12]=last[3][13]=0;
  last[0][16]=3;
  assert.deepEqual(experienceReading(x),{});
});

test('A motion claim needs measured displacement and unchanged neighboring tiles',()=>{
  const first=grid(16),last=grid(16);
  mark(first,[3,6],3,5);mark(last,[7,6],3,5);
  const x=example('material-route.connected-floor-and-timed-clearance.v1',
    {command:'ACTION4',controls:{ACTION4:[0,4]},current:{bbox:[6,3,7,4],size:2,histogram:[[3,3],[5,1]]},
      projected:[6,7,7,8],guardState:null},first,last,4,'observed_tile_displacement');
  assert.match(experienceReading(x).result,/4 pixels right from row 7, column 4 to row 7, column 8/);
  last[8][8]=9;assert.deepEqual(experienceReading(x),{});
  last[8][8]=0;x.choice.facts.projected=[6,8,7,9];assert.deepEqual(experienceReading(x),{});
});

test('Hypothesis multiplicity is measured from prior returns, never inferred from the variant count',()=>{
  const frame=grid(16).map(r=>r.fill(8));
  for(const row of [1,2])frame[row][7]=frame[row][8]=3;
  for(const row of [8,9])frame[row][7]=frame[row][8]=0;
  frame[5][7]=frame[5][8]=2;
  const base=[0,0,0,0];
  const x=example('surface-copy.stroke-fit-and-control-information.v1',
    {initialObservation:true,phase:'control',referenceBox:[7,1,8,2],workBox:[7,8,8,9],goal:[3,3,3,3],
      active:2,color:2,current:[6,2,base],beforeMismatch:4,models:480,variants:4,
      predictions:[[6,2,base],[5,2,base],[7,2,base],[6,2,[2,2,0,0]]],command:{action_ref:'ACTION1'}},
    frame,frame,1,'observe_surface_effect');
  x.publicBefore.availableActionIds=[1,2,3,4,5,6];x.receipt.nativeCheck.matched=null;
  const read=createExperienceReader();
  assert.match(read(x).result,/192 of the 480.*other 288/);
  x.choice.facts.initialObservation=false;x.choice.facts.models=192;x.choice.facts.command.action_ref='ACTION2';
  x.command.id=x.receipt.command=2;
  x.receipt.sequence++;x.choice.capturedAt.sequence++;
  assert.deepEqual(experienceReading(x),{});
  assert.match(read(x).result,/48 of the 192.*other 144/);
  x.receipt.sequence+=2;x.choice.capturedAt.sequence+=2;
  assert.deepEqual(read(x),{});
  x.choice.facts.initialObservation=true;x.choice.facts.models=480;
  x.choice.facts.predictions[0]=x.choice.facts.predictions[1];
  assert.deepEqual(read(x),{});
});
