import assert from 'node:assert/strict';
import test from 'node:test';
import {createStrategyReading} from '../src/sic/strategy-reading.ts';

const read=createStrategyReading();
const row=(criterion,facts,command,frame=Array.from({length:9},()=>Array(9).fill(0)))=>({
  choice:{criterion,evidence:['survey'],facts},command,palette:['#000000','#FFFFFF','#FF0000'],
  publicBefore:{frame,level:3,availableActionIds:[command.id]},
});
function probe(){
  return row('cavity-access.measured-stop-or-contrasting-control.v1',{
    strategy:'compare_access_to_slot',command:'ACTION3',openingEvidence:'survey',slots:3,
    openings:[[1,1,1,1],[1,3,1,3],[4,3,4,3]],frontier:{depth:0,comparison:{probe:'ACTION3',
      criterion:'fewer_returns',alternative:'ACTION2',witnessedReturns:2,alternativeReturns:3,
      nearestAlternatives:[{action:'ACTION2',returns:3,deferred:false}]}}
  },{id:3});
}
test('one comparison and one spatial check from the pre-command record alone',()=>{
  const x=probe();
  Object.defineProperty(x,'publicAfter',{get(){throw Error('future frame');}});
  const {reason,expectation}=read(x);
  assert.match(reason,/Left before Down.*2 versus 3/);
  assert.match(expectation,/columns 2 and 5/);
  assert.doesNotMatch(expectation,/3 possible openings/);
  const c=x.choice.facts.frontier.comparison;
  c.criterion='encounter_order';c.witnessedReturns=3;
  assert.match(read(x).reason,/test order puts Left first/);
});
test('reject duplicated gaps, unavailable evidence and conflicting test counts',()=>{
  for(const edit of [f=>f.openings[2]=f.openings[1],f=>f.openingEvidence='other',
    f=>f.frontier.comparison.witnessedReturns=4,f=>f.frontier.comparison.nearestAlternatives[0].deferred=true]){
    const x=probe();edit(x.choice.facts);assert.deepEqual(read(x),{});
  }
});
function inventory(){
  const frame=Array.from({length:6},()=>Array(12).fill(0));
  for(const l of [1,6])for(let y=1;y<=3;y++)for(let x=0;x<=2;x++)if(y!==2||x!==1)frame[y][l+x]=1;
  return row('slots.select_matching_token',{stage:'select_matching_token',active:null,slot:0,source:0,
    contents:[null],expectedContents:[null],targets:['call:1'],available:[true,true],expectedAvailable:[true,true],
    matchingSources:[0,1],sourceBox:[1,1,3,3],slotBox:[2,4,4,5],expectedActive:0},{id:6,data:{x:2,y:2}},frame);
}
test('a hollow link can be compared to a second visible inventory match',()=>{
  const x=inventory();assert.match(read(x).reason,/hollow .*inventory order.*column 8/);
  x.publicBefore.frame[2][7]=1;
  assert.deepEqual(read(x),{});
});
test('a list of nominal ties alone cannot justify a competing location',()=>{
  for(const edit of [x=>x.choice.facts.matchingSources=[0],x=>x.choice.facts.matchingSources=[1,0],
    x=>x.command.data.x++,x=>x.choice.facts.expectedActive=1]){
    const x=inventory();edit(x);assert.deepEqual(read(x),{});
  }
});
function vacancy(){
  const before=[[2,2],[1,2]],after=[[2,3],[1,2]],next=[[2,3],[2,2]];
  return row('masked-pieces.route-vacancy-and-control-test.v1',{
    before,kind:'move',stepIndex:0,command:'ACTION2',movingIndex:0,from:before[0],to:after[0],
    scene:{bodies:before.map((position,color)=>({position,color,mask:[[0,0]]}))},
    route:[[0,[0,1],after],[1,[1,0],next]],remainingMoves:2,variants:[after],
    vacated:[[2,2]],dependency:{pieceIndex:1,routeStep:2,cell:[2,2],projected:[2,2]}
  },{id:2});
}
test('a vacancy concerns the next projected piece move, not the next input',()=>{
  assert.match(read(vacancy()).reason,/would free .*next planned piece move/);
  for(const edit of [f=>f.dependency.routeStep++,f=>f.dependency.cell=[1,2],f=>f.variants.push(f.before),
    f=>f.route[1][2][1]=[1,2],f=>f.scene.bodies[1].color=0]){
    const x=vacancy();edit(x.choice.facts);assert.deepEqual(read(x),{});
  }
});
test('separate a surveyed approach from the still conditional passage',()=>{
  const f={roomIntent:'open',refusals:[],command:'ACTION3',origin:[5,3],landing:[3,3],target:[1,3],
    floorOrigin:'survey',floorEvidence:'survey',routeLength:2,reserve:5};
  const x=row('seated-contact.contact-return-and-access-prerequisites.v1',f,{id:3});
  assert.match(read(x).reason,/surveyed floor.*5 moves left.*2 commands.*may open/);
  for(const changes of [{contact:true},{reserve:1},{landing:[6,3]},{floorEvidence:'missing'},{refusals:['left']}]){
    x.choice.facts={...f,...changes};assert.deepEqual(read(x),{});
  }
});
function copy(){
  const goal=[1,1,1,1],current=[0,1,[2,2,2,2]],after=[0,1,[1,2,1,1]];
  const frame=values=>[[...goal,0,0,0,0,0],[...values,0,0,0,0,1],Array(9).fill(0)];
  goal[3]=2;
  const x=row('surface-copy.stroke-fit-and-control-information.v1',{
    phase:'control',command:{action_ref:'ACTION5'},active:1,pose:0,color:1,goal,current,
    models:2,variants:2,predictions:[current,after],beforeMismatch:3,
    referenceBox:[0,0,3,0],workBox:[0,1,3,1]
  },{id:5},frame(current[2]));
  const final=frame(after[2]);
  return {...x,publicAfter:{frame:final,level:3,frames:[final]},receipt:{nativeCheck:{reason:'observe_surface_effect',matched:null}}};
}
test('count changed pixels separately from remaining discrepancies',()=>{
  const result=read(copy()).result;
  assert.match(result,/3 pixels changed.*mismatches fell from 3 to 2 out of 4 pixels/);
  assert.match(result,/one of the 2 tool models/);
});
test('no model attribution if predictions overlap or a different reference is displayed',()=>{
  for(const edit of [x=>x.choice.facts.models++,x=>x.choice.facts.predictions[0]=x.choice.facts.predictions[1],
    x=>x.publicAfter.frame[0][1]=0,x=>x.publicAfter.level++,x=>x.receipt.nativeCheck.experimentVerdict='refuted']){
    const x=copy();edit(x);assert.deepEqual(read(x),{});
  }
});
