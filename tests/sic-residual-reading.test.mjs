import test from 'node:test';
import assert from 'node:assert/strict';
import {residualReading as read} from '../src/sic/residual-reading.ts';

const blank=()=>Array.from({length:18},()=>Array(24).fill(0));
const copy=rows=>rows.map(row=>[...row]);
const palette=['#ffffff','#000000','#ff0000','#00ff00','#0000ff'];
function receipt(criterion,facts,command,first,frames,reason,matched,won=false){
  const level=3;
  const state={level,levelsCompleted:level-1,availableActionIds:[1,2,3,4,5,6],state:'NOT_FINISHED'};
  return {choice:{criterion,facts,evidence:['before']},command,palette,officialCompletion:won,
    machineChecks:{capturedBeforeCommand:true,evidenceAvailableBeforeCommand:true},
    publicBefore:{...state,frame:first,frames:[first]},
    publicAfter:{...state,frame:frames.at(-1),frames,levelsCompleted:state.levelsCompleted+Number(won)},
    receipt:{command:command.id,fromLevel:level,toLevel:level,frameCount:frames.length,
      clickPosition:command.data?[command.data.x,command.data.y]:undefined,
      nativeCheck:{reason,matched,observationRef:'after'}}};
}

test('a side or upward extension must match the entire colored projection, including absence of extra marks',()=>{
  for(const [side,x,y,a,b] of [[true,6,5,1,2],[false,11,8,3,4]]){
    const first=blank(), last=blank();
    first[y][x]=last[y][x]=a;
    const expectedColoredPixels=[[x,y,a],[x+1,y-1,b],[x+1,y,a]];
    for(const [px,py,v] of expectedColoredPixels)last[py][px]=v;
    const sample=receipt('facets.reuse_extension',{compound:true,click:[x,y],side,empty:false,prefix:1,
      remainingUnits:2,placements:[[0,0],[1,-1],[2,-1]],destination:[1,-1],worldBox:[1,1,19,15],
      referenceBox:[20,10,22,14],expectedColoredPixels},{id:6,data:{x,y}},first,[last],'face_effect_observed',true);
    assert.match(read(sample).result,side?/side extension/:/upward extension/);
    assert.match(read(sample).result,/1 more piece is needed/);
    last[4][3]=a;
    assert.deepEqual(read(sample),{});
    last[4][3]=0;
    last[y][x+1]=b;
    assert.deepEqual(read(sample),{});
  }
});

test('an unchanged final board does not hide a temporary change or a mismatched command',()=>{
  const first=blank(), middle=blank();
  const x=receipt('cavity-access.measured-stop-or-contrasting-control.v1',{command:'ACTION2',slots:0,strategy:'learn_slide_control'},
    {id:2},first,[middle,copy(first)],'observe_slide_and_stop',null);
  assert.match(read(x).result,/every returned frame/);
  middle[3][9]=2;
  assert.deepEqual(read(x),{});
  middle[3][9]=0;
  x.receipt.command=3;
  assert.deepEqual(read(x),{});
});

test('a transient response and an independent settled change are reported separately',()=>{
  const first=blank(), after=blank(), middle=blank();
  first[6][6]=after[6][6]=2; after[8][10]=1;
  const x=receipt('input.encounter_order.input_order',{depth:0,target:{box:[5,5,7,7],shape:{color:2},command:{data:{x:6,y:6}}},
    comparison:{probe:'ACTION6:6,6',alternative:'ACTION6:9,9',criterion:'encounter_order',alternativeReturns:0,
      nearestAlternatives:[{action:'ACTION6:9,9',returns:0}]}},{id:6,data:{x:6,y:6}},first,[middle,after],'observed_public_input_return',null);
  const sample=read(x);
  assert.match(sample.result,/changed briefly/);
  assert.match(sample.result,/row 9, column 11/);
  x.publicAfter.availableActionIds=[1];
  assert.equal(read(x).result,undefined);
  assert.equal(read(x).expectation,sample.expectation);
  x.machineChecks.evidenceAvailableBeforeCommand=false;
  assert.deepEqual(read(x),{});
});

function square(rows,x,y,color,size=3){
  for(let i=0;i<size;i++)for(let j=0;j<size;j++)rows[y+j][x+i]=color;
}
test('a fork breaks the track even if one candidate later covers the target',()=>{
  const first=blank();
  square(first,2,6,1);square(first,16,6,3);
  const frames=[5,8,11,14].map(x=>{const r=copy(first);square(r,x,6,2);return r;});
  const x=receipt('animation_contact.test_transient_contact',{point:[8,4],source:[2,6,4,8],peer:[16,6,18,8]},
    {id:6,data:{x:8,y:4}},first,frames,'official_boundary',true,true);
  assert.match(read(x).result,/frame 4.*overlaps/);
  square(frames[0],2,9,2);
  assert.equal(read(x).result,undefined);
});

test('a submission needs both a matching sequence and an official advance',()=>{
  const first=blank();square(first,3,4,1);square(first,8,4,2);
  const x=receipt('slots.submit_completed_sequence',{stage:'submit_completed_sequence',contents:[1,2],targets:[1,2],submit:'ACTION5',
    referenceBoxes:[[3,4,5,6],[8,4,10,6]]},{id:5},first,[blank()],'official_boundary',true,true);
  assert.match(read(x).result,/both slots matched/);
  x.choice.facts.contents.reverse();
  assert.equal(read(x).result,undefined);
  x.choice.facts.contents.reverse();
  x.publicAfter.levelsCompleted--;
  assert.equal(read(x).result,undefined);
});

test('the inventory display can confirm displacement and reserve without confirming the whole route',()=>{
  const first=blank(), last=blank();
  square(first,4,4,1);first[5][5]=0;
  square(last,9,4,1);last[5][10]=0;
  first[15].fill(2,2,7);last[15].fill(2,2,6);
  const x=receipt('inventory-access.object-match-slot-and-reserve.v1',{kind:'walk',current:[2,2],expected:[2,3],input:'ACTION4',
    slotBoxes:[[13,13,16,16]],inventoryBefore:[1],inventoryAfter:[1],beforeEnergy:5,afterEnergy:4,meterAt:[2,15],opaqueDisplay:true},
    {id:4},first,[last],'inventory_route_return_contradicted',false);
  const result=read(x).result;
  assert.match(result,/reserve fell from 5 to 4/);
  assert.match(result,/full route check still failed/);
  assert.match(result,/cannot establish/);
  square(last,15,5,1);last[6][16]=0;
  assert.equal(read(x).result,undefined);
});
