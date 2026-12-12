import test from 'node:test';
import assert from 'node:assert/strict';
import {createPathDetailReading} from '../src/sic/path-detail-reading.ts';
const read=createPathDetailReading();
const board=(w,h)=>Array.from({length:h},()=>Array(w).fill(0));
function input(criterion,facts,frame,command){
  return {choice:{criterion,facts,evidence:['measured']},command,publicBefore:{frame,availableActionIds:[command.id]},
    palette:['#000000','#2765d3','#50b848','#ef4141','#ffe14a'],
    get publicAfter(){throw Error('future return')}};
}
function encounter(turn){
  const frame=board(20,20),id=turn?1:4,move=turn?[-2,0]:[0,2],at=turn?[14,14]:[12,12],to=turn?[12,14]:[12,14];
  const patrolBody=turn?2:1,pursuerBody=3,patrols=[{position:[6,4],heading:[0,2]},{position:[4,4],heading:[2,0]}];
  const current={at,patrolBody,pursuerBody,patrols,pursuer:turn?[4,4]:[6,8],fixed:[]};
  for(const {position:[r,c]} of patrols)frame[r][c]=patrolBody;
  if(!turn)frame[6][8]=pursuerBody;
  const expected={...current,at:to,patrols:[{position:[6,6]},{position:[6,4]}],pursuer:turn?[4,6]:[6,6]};
  const inputName='ACTION'+id;
  return input('material-route.connected-floor-and-timed-clearance.v1',{mechanism:'encounter_route',clearLanding:true,
    obstacles:2,controls:{[inputName]:move},guardState:{input:inputName,current,expected,to}},frame,{id});
}
function links(size,hue){
  const frame=board(28,18),draw=(x,y,n,color)=>{
    for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(!i||!j||i===n-1||j===n-1)frame[y+i][x+j]=color;
    return [x,y,x+n-1,y+n-1];
  };
  const a=size+2,b=12,sourceBox=draw(a,b,size,hue),z=Math.floor((size-1)/2);
  const referenceBoxes=[hue,3,4].map((c,i)=>draw(1+i*(size+1),1,size,c));
  return input('slots.select_matching_token',{stage:'select_matching_token',slot:0,source:0,matchingSources:[0],sourceBox,
    slotBox:[2,7,4,9],referenceBoxes,contents:[null,null,null,hue],targets:['call:'+hue,3,4,hue],active:null,
    available:[true],expectedActive:0,expectedAvailable:[true],expectedContents:[null,null,null,hue]},frame,{id:6,data:{x:a+z,y:b+z}});
}
function corner(mirror){
  const w=12,h=9,frame=board(w,h),row=mirror?2:5,endRow=mirror?5:2;
  const x=mirror?3:7,b=mirror?1:4,turn=mirror?[[0,0],[0,1],[1,0]]:[[0,0],[1,1],[1,0]];
  const model={width:w,height:h,origin:[0,0],unit:1,background:0,focusInk:2,focused:0,targets:[{}],fixed:Array(w*h).fill(0),
    pieces:[{turn:true,offsets:[[0,0],[0,1],[1,1]],ink:3},{turn:true,offsets:turn,ink:mirror?4:1}]};
  const from=[x,row],target=[x,endRow],positions=[0,row*w+x],placements=[0,endRow*w+x];
  for(const [j,p] of model.pieces.entries())for(const [dx,dy] of p.offsets)frame[Math.floor(positions[j]/w)+dy][positions[j]%w+dx]=j?p.ink:2;
  for(let c=b;c<b+7;c++){frame[4][c]=3;model.fixed[4*w+c]=3}
  const facts={model,positions,placements,variant:'directed',phase:'select',remainingPieces:0,final:1,total:1,deflecting:true,
    step:{command:'ACTION6',piece:{shape:'turn',from,target},deflection:{obstacle:target,exits:[[x-1,endRow]]}},
    projection:{deflection:{obstacle:placements[1],exits:[placements[1]-1]}}};
  return input('branch-alignment.flow-geometry-and-placement-access.v1',facts,frame,{id:6,data:{x,y:row}});
}
for(const flag of [false,true]){
  test('all occupied cells take the detour, transfer '+flag,()=>assert.match(read(corner(flag)).reason,/via .*then .*then/));
  test('patrol transfer '+flag,()=>assert.match(read(encounter(flag)).expectation,flag?/remains unconfirmed/:/cannot confirm/));
  test('hollow transfer '+flag,()=>assert.match(read(links(flag?3:4,flag?1:2)).reason,/Reference positions 1–3/));
}
test('contradictory heading',()=>{const x=encounter(false);x.choice.facts.guardState.current.patrols[0].heading=[0,-2];assert.deepEqual(read(x),{})});
test('ambiguous patrol',()=>{const x=encounter(false);x.choice.facts.guardState.current.patrols[0].position=[4,4];assert.deepEqual(read(x),{})});
test('missing proof',()=>{const x=links(3,1);x.choice.evidence=[];assert.deepEqual(read(x),{})});
test('broken border',()=>{const x=links(3,1);x.publicBefore.frame[1][1]=0;assert.deepEqual(read(x),{})});
test('solid instead of hollow',()=>{const x=links(3,1);x.publicBefore.frame[13][6]=1;assert.deepEqual(read(x),{})});
test('extra unsettled piece',()=>{const x=corner(true);x.choice.facts.placements[0]++;assert.deepEqual(read(x),{})});
test('wrong click',()=>{const x=corner(false);x.command.data.x++;assert.deepEqual(read(x),{})});
