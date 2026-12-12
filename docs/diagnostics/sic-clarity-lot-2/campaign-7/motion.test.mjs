import test from 'node:test';
import assert from 'node:assert/strict';
import {observedMotion} from '../../../../src/sic/observed-motion.ts';
import {isReasoningClause,renderSentence} from '../../../../src/sic/reasoning-english.ts';

const board=(w,h,ink=0)=>Array.from({length:h},()=>Array(w).fill(ink));
function trial(criterion,reason,command,facts,before,after){
  const observationRef='demo:epoch:1:revision:8:frame:cafecafecafecafe';
  return {
    choice:{criterion,evidence:[observationRef],capturedAt:{observationRef,sequence:7,level:1,stepIndex:0},facts},
    receipt:{sessionId:'demo',sequence:8,command,fromLevel:1,toLevel:1,
      nativeCheck:{matched:true,reason,observationRef:'demo:epoch:1:revision:9:frame:deadbeefdeadbeef'}},
    boards:{before,after},
  };
}
function text({choice,receipt,boards}){
  const result=observedMotion(choice,receipt,boards);
  if(!result)return;
  assert.ok(isReasoningClause(result));
  return renderSentence(result,['#000000','#ef4141','#50b848','#2765d3','#ffe14a']);
}
function refuse(example,...changes){
  for(const change of changes){
    const t=structuredClone(example);
    change(t);
    assert.equal(text(t),undefined,String(change));
  }
}

function outline(){
  const view=x=>{
    const rows=board(13,9);
    for(let y=1;y<=5;y++)for(let u=x;u<=x+4;u++)if(y===1||y===5||u===x||u===x+4)rows[y][u]=3;
    rows[3][x+2]=4;
    for(let i=0;i<3;i++)rows[7][9+i]=rows[6+i][10]=1;
    return rows;
  };
  const pose=x=>({active:0,pieces:[
    {color:3,shape:{kind:'frame',box:[x,1,x+4,5]},markers:[[0,0]]},
    {color:1,shape:{kind:'cross',horizontal:[9,7,11],vertical:[6,10,8]},markers:[]}
  ]});
  const before=pose(1),expected=pose(3);
  return trial('marker_stop.approach_next_contact','observed_shape_and_marker_pose',4,
    {before,expected,color:3,nextColor:3,selecting:false,effect:null,display:{before,expected,command:'ACTION4'}},view(1),view(3));
}

test('A selected outline must remain intact, including its focus, and every other piece must be visible',()=>{
  const t=outline();
  assert.equal(text(t),'The center of the blue outline moved from pixel (4, 4) to pixel (6, 4) while the other piece stayed in place.');
  refuse(t,r=>r.boards.after[3][5]=0,r=>r.boards.after[1][7]=0,r=>r.boards.after[7][10]=0,
    r=>r.choice.facts.selecting=true,r=>r.choice.facts.effect='shape',r=>r.receipt.command=3);
});

test('Reused evidence must be the immediate successful continuation',()=>{
  const t=outline(), c=t.choice;
  c.capturedAt.stepIndex=1;
  c.evidence=['earlier'];
  c.continuation={observationRef:c.capturedAt.observationRef,action:7,matched:true,guard:'visible_contact_route_bound'};
  assert.ok(text(t));
  refuse(t,r=>r.choice.continuation.matched=false,r=>r.choice.continuation.action--,
    r=>r.choice.continuation.observationRef='earlier',r=>r.receipt.nativeCheck.matched=false,
    r=>r.receipt.nativeCheck.reason='shape_or_marker_pose_changed',r=>r.receipt.toLevel=2);
});

function lateral(){
  const sprite=[[0,3,0],[4,3,4],[0,3,0]];
  const view=x=>{
    const rows=board(14,7);
    sprite.forEach((row,y)=>rows[y+2].splice(x,3,...row));
    return rows;
  };
  const t=trial('descent_clarity.move.block','lateral_displacement_observed',3,
    {origin:[10,3],target:[4,3],input:'ACTION3',drop:false},view(9),view(3));
  t.receipt.translation={from:[9,2,11,4],to:[3,2,5,4],sprite,targetBefore:board(3,3)};
  t.boards.frames=[view(6),view(6),view(3)];
  t.receipt.frameCount=t.boards.frames.length;
  return t;
}

test('Track the center through every returned image, allowing repeated positions',()=>{
  const t=lateral();
  assert.equal(text(t),'The piece moved from pixel (11, 4) to pixel (5, 4) over 3 frames.');
  refuse(t,r=>r.choice.facts.target=[3,2],r=>r.choice.facts.drop=true,r=>r.receipt.frameCount++,
    r=>r.boards.frames[0][3][7]=1,r=>r.boards.frames[1]=r.boards.before,
    r=>r.receipt.translation.sprite.forEach((row,y)=>r.boards.frames[0][2+y].splice(0,3,...row)));
});

function obstacle(){
  const view=y=>{
    const rows=board(15,12,4);
    for(let j=0;j<3;j++)for(let i=0;i<3;i++)rows[j+7][i+1]=rows[j+7][i+10]=1;
    rows[y+1][5]=2;
    return rows;
  };
  const position=n=>({auxiliaries:[n],members:[8,11],selected:0});
  return trial('coupled_clarity.move_obstacle','observed_auxiliary_displacement_while_pair_stationary',2,{
    kind:'auxiliary',input:'ACTION2',knownSelection:true,selectedObstacle:true,
    field:{width:4,height:3,pitch:3,left:1,top:1,floorColor:4},previous:position(1),projected:position(5),
    sites:{unit:'cell',pieces:[[0,2],[3,2]],projected:[[0,2],[3,2]],obstacle:{before:[1,0],after:[1,1]}}
  },view(1),view(4));
}

test('A moved inset does not establish the exposed floor or stationary members on its own',()=>{
  const t=obstacle();
  assert.equal(text(t),'The obstacle moved from pixel (5, 2) to pixel (5, 5). The tile at pixel (5, 2) shows the floor. Both pieces stayed at pixel (2, 8) and pixel (11, 8).');
  refuse(t,r=>r.boards.after[1][4]=0,r=>r.boards.before[4][5]=0,r=>r.boards.after[8][1]=0,
    r=>r.boards.after[7][11]=0,r=>r.boards.after[5][5]=1,r=>r.choice.facts.knownSelection=false,
    r=>r.choice.facts.sites.obstacle.after=[1,2],r=>r.choice.facts.projected.members.reverse());
});
