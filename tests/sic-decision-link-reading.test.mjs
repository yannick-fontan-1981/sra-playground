import assert from 'node:assert/strict';
import test from 'node:test';
import {createDecisionLinkReading} from '../src/sic/decision-link-reading.ts';

const read=createDecisionLinkReading();
const base=(criterion,facts,command,frame)=>({choice:{criterion,facts,evidence:['recorded-before']},command,
  palette:['#000000','#FF0000','#00FF00','#0000FF','#FFFFFF','#FFFF00'],
  publicBefore:{level:5,frame,availableActionIds:[command.id]}});
function copy({size=3,offset=0,active=1,ground=2,input=2,pose=4,desired=3,next=3}={}){
  const work=[8+offset,8,8+offset+size-1,8+size-1],ref=[1,1,size,size];
  const currentPixels=Array(size*size).fill(ground),goal=Array(size*size).fill(active);
  const current=[pose,active,currentPixels],expected=[next,active,[...currentPixels]];
  const frame=Array.from({length:20},()=>Array(27).fill(7));
  for(let i=0;i<size;i++)for(let j=0;j<size;j++){
    frame[1+i][1+j]=goal[i*size+j];frame[8+i][8+offset+j]=currentPixels[i*size+j];
  }
  const rays=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
  const [dx,dy]=rays[pose],cx=(work[0]+work[2])/2,cy=(work[1]+work[3])/2;
  frame[cy+dy*5][cx+dx*5]=active;
  return base('surface-copy.stroke-fit-and-control-information.v1',{
    phase:'control',attachment:false,initialObservation:false,command:{action_ref:'ACTION'+input},
    active,color:active,pose,desired,models:2,variants:1,agreed:true,gain:1,
    alternative:{command:{action_ref:'ACTION3'},gain:0,variants:1},
    beforeMismatch:goal.length,afterMismatch:goal.length,commandsCompared:5,remainingStrokes:2,
    current,expected,predictions:[expected],goal,workBox:work,referenceBox:ref
  },{id:input},frame);
}
test('the next mark, current tool and comparison share one copy anchor',()=>{
  const x=copy();const out=read(x);
  assert.match(out.reason,/tool is at the left.*next red mark.*lower left/);
  assert.match(out.reason,/Both remaining models predict.*Down.*without painting/);
  assert.match(out.reason,/Down ranks ahead of Left/);
  assert.match(out.expectation,/lower left.*copy should stay unchanged/);
  assert.equal((out.reason.match(/copy around/g)||[]).length,1);
});
test('two independent transfers vary size, location, pigment, pose and input',()=>{
  const shifted=copy({size:5,offset:2,active:3,ground:4,input:4,pose:0,desired:2,next:1});
  assert.match(read(shifted).reason,/next blue mark.*bottom.*Right reaches the lower right/);
  const raised=copy({size:3,offset:5,active:5,ground:0,input:1,pose:2,desired:6,next:7});
  assert.match(read(raised).reason,/next yellow mark.*top.*Up reaches the upper right/);
});
test('current command never reads future return, even on a recorded continuation',()=>{
  const x=copy();x.choice.capturedAt={observationRef:'just-observed'};
  x.choice.continuation={matched:true,observationRef:'just-observed'};
  Object.defineProperty(x,'publicAfter',{get(){throw Error('future board');}});
  Object.defineProperty(x,'receipt',{get(){throw Error('future receipt');}});
  assert.match(read(x).reason,/previous move matched its prediction/);
});
test('decline incompatible forecasts, stale continuation and unavailable evidence',()=>{
  for(const edit of [
    x=>x.choice.evidence=[], x=>x.publicBefore.availableActionIds=[],
    x=>x.choice.facts.afterMismatch--, x=>x.choice.facts.predictions.push(x.choice.facts.current),
    x=>x.choice.facts.expected[2][0]=1, x=>x.choice.facts.alternative.gain=2,
    x=>x.choice.facts.color=3, x=>x.publicBefore.frame[1][1]=3,
    x=>x.choice.continuation={matched:false,observationRef:'x'},
    x=>{x.choice.capturedAt={observationRef:'a'};x.choice.continuation={matched:true,observationRef:'b'};}
  ]){const x=copy();edit(x);assert.deepEqual(read(x),{});}
});
test('a visually ambiguous tool cannot acquire a definite starting pose',()=>{
  const x=copy();x.publicBefore.frame[8][20]=2;
  assert.deepEqual(read(x),{});
});
function paint(){
  const x=copy({pose:3,desired:3});const f=x.choice.facts;
  f.agreed=false;f.variants=2;f.expected=null;f.afterMismatch=null;
  f.predictions=[[f.pose,f.active,[1,1,2,2,2,2,2,2,2]],[f.pose,f.active,[1,1,1,2,2,2,2,2,2]]];
  return x;
}
test('two forecasts keep changed pixels separate from remaining mismatches',()=>{
  const out=read(paint());assert.equal(out.reason,undefined);
  assert.match(out.expectation,/2 pixels changed with 7 mismatches remaining, or 3 changed with 6 remaining/);
  assert.match(out.expectation,/all 9 reference pixels/);
});
test('overlapping counts and duplicate forecasts leave the comparison open',()=>{
  for(const edit of [x=>x.choice.facts.predictions[1]=x.choice.facts.predictions[0],
    x=>x.choice.facts.predictions[1][2]=[2,2,1,1,2,2,2,2,2],
    x=>x.choice.facts.predictions[1][0]=1,x=>x.choice.facts.models=3]){
    const x=paint();edit(x);assert.deepEqual(read(x),{});
  }
});
function selection(){
  const from=[1,2],to=[1,3],before=[from,[1,1]],after=[to,[1,1]],next=[to,[1,2]];
  return base('masked-pieces.route-vacancy-and-control-test.v1',{
    kind:'select',isTarget:true,command:'ACTION6',stepIndex:0,movingIndex:0,from,to,before,
    scene:{geometry:{q:3,origin:[2,2]},bodies:[{position:from,color:1,key:'a',mask:[[0,0]]},
      {position:[1,1],color:2,key:'b',mask:[[0,0]]}],receptacle:{position:to,key:'a',mask:[[0,0]]}},
    route:[[0,[0,1],after],[1,[0,1],next]],remainingMoves:2,vacated:[from],
    dependency:{pieceIndex:1,routeStep:2,cell:from,projected:from}
  },{id:6,data:{x:6,y:9}},Array.from({length:18},()=>Array(18).fill(0)));
}
test('selection checks the current highlight before the following movement test',()=>{
  const out=read(selection());assert.equal(out.reason,undefined);
  assert.match(out.expectation,/highlight on the red piece.*every piece still in place.*following Down move/);
  const x=selection();x.choice.facts.to=[2,3];assert.deepEqual(read(x),{});
});
function gates(vertical=false){
  const coords=vertical?['5,4','5,7','5,10']:['4,5','7,5','10,5'];
  const facts={before:{actor:'2,2',pieces:['1,8']},step:{action:{action_ref:'ACTION2'},after:{actor:'2,5',pieces:['1,8']}},
    swap:false,threatSwap:false,pressureTarget:'2,5',pressureHeld:false,pressureHeldAfter:true,
    opening:coords,closing:[],openBefore:[],doors:Object.fromEntries(coords.map(p=>[p,{controls:['2,5']}])),exit:'9,9'};
  return base('exchange.prepare_linked_pressure',facts,{id:2},Array.from({length:15},()=>Array(15).fill(0)));
}
test('an aligned gate group keeps every opening while naming the shared axis once',()=>{
  assert.match(read(gates()).expectation,/all 3 linked passages.*row 6, at columns 5, 8 and 11/);
  assert.match(read(gates(true)).expectation,/column 6, at rows 5, 8 and 11/);
});
test('mixed controls, duplicated gates and contradictory pressure cannot form a group',()=>{
  for(const edit of [f=>f.doors[f.opening[1]].controls=['8,8'],f=>f.opening[1]=f.opening[0],
    f=>f.pressureHeldAfter=false,f=>f.closing=[f.opening[0]],f=>f.step.after.pieces=['2,5']]){
    const x=gates();edit(x.choice.facts);assert.deepEqual(read(x),{});
  }
});
