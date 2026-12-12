import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { enhancedPhysicalResult, gridRecord } from '../../../../../src/sic/physical-results.ts';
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
function render({receipt,choice,boards},won=false){
  const clause=enhancedPhysicalResult(receipt,choice,won,boards);
  return clause && renderSentence(clause);
}

test('Keep both dimensions even if the color prediction fails. Reject a single different border pixel',()=>{
  const path=new URL('../../re86-delta-3c2eb27f-L8.json',import.meta.url);
  const {facts,criterion,command}=JSON.parse(readFileSync(path)).rows.find(r=>r.sequence===419);
  const paint=(scene,color)=>{
    const board=blank(64,64);
    for(const [index,p] of scene.pieces.entries()){
      const [l,t,r,b]=p.shape.box, ink=index===scene.active?color:p.color;
      for(let x=l;x<=r;x++)board[t][x]=board[b][x]=ink;
      for(let y=t;y<=b;y++)board[y][l]=board[y][r]=ink;
      if(index===scene.active)board[Math.ceil((t+b)/2)][Math.ceil((l+r)/2)]=15;
    }
    return board;
  };
  const before=paint(facts.before,facts.color),after=paint(facts.expected,14);
  const probe=()=>sample('sic_verify_marker_placement',command.id,criterion,facts,before,after,
    'shape_or_marker_pose_changed',false);
  assert.match(render(probe()),/width of 22 pixels and its height of 4 pixels.*predicted.*stopped/);
  assert.equal(render(probe(),true),undefined);
  after[30][34]++;
  assert.equal(render(probe()),undefined);
});

test('Moving the line can reveal a target previously underneath it. A foreign anchor must fail',()=>{
  const world={axes:[1,2],axisInk:8,background:0,body:['3,3'],direct:5,focus:0,image:4,
    marker:7,phase:[0,0],pitch:3,size:[7,7],target:11,targets:['6,6']};
  const board=x=>{
    const frame=blank(21,21);
    const cell=(i,j,k)=>{for(let col=3*i;col<3*i+3;col++)for(let row=3*j;row<3*j+3;row++)frame[row][col]=k;};
    for(let i=0;i<7;i++){cell(i,2,8);cell(x,i,8);}
    cell(3,3,5);cell(3,1,4);cell(6,6,11);
    if(x===2){cell(1,1,4);cell(1,3,4);cell(1,0,11);}
    frame[1][3*x+1]=7;
    return frame;
  };
  const line=col=>({kind:'vertical_axis',color:8,point:[col,1]});
  const facts={input:'ACTION4',focus:0,desired:0,orthogonal:true,coveredBefore:0,coveredAfter:0,total:1,
    before:world,expected:{...world,axes:[2,2]},display:{selected:line(4),requested:line(4),projected:line(7)}};
  const e=sample('sic_reflected_placement',4,'reflection_detail.move_named_contributor',facts,board(1),board(2),
    'compare_orthogonal_contributors_and_newly_visible_cells',true);
  assert.match(render(e),/vertical line moved from pixel \(5, 2\) to pixel \(8, 2\).*revealed 1 marked cell.*0 of 2 marked cells/);
  facts.display.projected=line(10);
  assert.equal(render(e),undefined);
});

test('A step into an unknown cell can establish entry. Staying still does not establish a wall',()=>{
  const grid={box:[0,0,11,8],pitch:3,size:12,columns:4,goal:3,actor:2,enemy:8,actorPixels:[[1,1]],charges:[]};
  const state=position=>({position,charges:0,obstacles:[]});
  const frame=x=>{const rows=blank(12,9);rows[4][3*x+1]=2;return rows;};
  const facts={command:'ACTION4',kind:'move',from:[0,1],target:[1,1],entry:[1,1],exit:[3,0],charges:0,
    reserveSites:[],branch:'weighted_route',uncertain:true,entryKnown:false,markerDirection:null};
  function probe(moved){
    const e=sample('sic_navigate_revealed_grid',4,'grid_detail.weighted_route',facts,frame(0),frame(+moved),
      moved?'observed_grid_step':'grid_step_contradicted',moved);
    const c=e.receipt.nativeCheck;
    c.observationFacts=gridRecord(grid,state(4),state(moved?5:4),5,e.choice.capturedAt.observationRef,c.observationRef);
    return e;
  }
  assert.match(render(probe(true)),/row 2, column 1 to row 2, column 2.*confirmed that the cell was open/);
  const failed=probe(false);
  assert.match(render(failed),/stayed.*did not enter.*unconfirmed/);
  assert.doesNotMatch(render(failed),/wall/);
  failed.receipt.nativeCheck.observationFacts.current.position=5;
  assert.equal(render(failed),undefined);
});

test('Measure newly revealed terrain on a center-sampled grid independently of route uncertainty',()=>{
  const grid={box:[0,0,11,8],pitch:3,size:12,columns:4,goal:3,actor:2,enemy:8,tint:4,base:0,charges:[[1,9]]};
  const before=blank(12,10),after=blank(12,10);
  before[4][1]=after[4][1]=2;
  before[9][1]=8;
  for(const x of [3,6])after[3][x]=after[3][x+1]=after[4][x+1]=4;
  const prior={position:4,charges:1,obstacles:[],memory:{4:'free'}};
  const current={...prior,charges:0,memory:{...prior.memory,5:'free',6:'free'}};
  const facts={command:'ACTION5',kind:'pulse',from:[0,1],target:[1,1],entry:[1,1],exit:[3,0],charges:1,
    reserveSites:[[1,9]],branch:'scan_before_unknown_step',unknown:1};
  const probe=()=>{
    const e=sample('sic_navigate_revealed_grid',5,'grid_detail.scan_before_unknown_step',facts,before,after,
      'check_revealed_cells',true);
    const c=e.receipt.nativeCheck;
    c.observationFacts=gridRecord(grid,prior,current,5,e.choice.capturedAt.observationRef,c.observationRef);
    return e;
  };
  assert.match(render(probe()),/Space revealed 2 new cells.*stayed.*row 2, column 1.*from 1 pulse to 0 pulses/);
  current.memory[6]='wall';
  assert.equal(render(probe()),undefined);
  current.memory[6]='free';
  after[7][1]=2;
  assert.equal(render(probe()),undefined);
  after[7][1]=0;
  grid.actorPixels=[];
  assert.equal(render(probe()),undefined);
});

test('An empty corner does not rule out a second patrol on the crossing',()=>{
  const grid={box:[0,0,11,8],pitch:3,size:12,columns:4,goal:3,actor:2,enemy:8,actorPixels:[[1,1]],charges:[],
    sentryPatterns:[[[2,1,7],[2,2,4]]]};
  const state={position:4,charges:0,obstacles:[],sentries:[5]};
  const before=blank(12,9),after=blank(12,9);
  for(const board of [before,after]){board[4][1]=2;board[4][5]=7;board[5][5]=4;}
  after[0][4]=3;
  const facts={command:'ACTION5',kind:'wait',from:[0,1],target:[1,1],entry:[1,1],exit:[3,0],charges:0,
    reserveSites:[],branch:'hold',obstacles:[],patrols:[[1,1]]};
  const probe=()=>{
    const e=sample('sic_navigate_revealed_grid',5,'grid_detail.hold',facts,before,after,'observe_obstacle_phase',null);
    const c=e.receipt.nativeCheck;
    c.observationFacts=gridRecord(grid,state,state,5,e.choice.capturedAt.observationRef,c.observationRef);
    return e;
  };
  assert.match(render(probe()),/crossing at row 2, column 2 remained occupied/);
  after[4][5]=0;
  assert.equal(render(probe()),undefined);
  delete grid.sentryPatterns;
  assert.equal(render(probe()),undefined);
});
