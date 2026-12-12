import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createMovementReading} from '../src/sic/movement-reading.ts';

const read=createMovementReading();
const board=()=>Array.from({length:18},()=>Array(21).fill(1));
function sample(criterion,facts,id,frame,after,matched=true){
  return {
    command:{id},palette:['#000000','#999999','#4FCC30','#FF0000','#FFFF00'],
    choice:{criterion,facts,evidence:['earlier']},
    publicBefore:{frame,availableActionIds:[1,2,3,4],level:2},
    publicAfter:{frame:after,frames:[after]},receipt:{nativeCheck:{matched}},
  };
}
function draw(frame,x,y,pixels){
  for(const [i,v] of pixels.entries())frame[y+Math.floor(i/3)][x+i%3]=v;
}
const actor=[1,2,1,2,2,2,1,0,1];
const block=[4,4,4,4,3,4,4,4,4];
function pulling(){
  const frame=board(),after=board();
  draw(frame,3,3,block);draw(frame,6,3,actor);
  draw(after,6,3,block);draw(after,9,3,actor);
  return sample('travel.test_separation',
    {actor:'6,3',departure:'6,3',target:'3,3',patternCount:1,command:'ACTION4'},4,frame,after);
}
test('a separation trial and its result use the same grid reference',()=>{
  const v=pulling(),d=read(v);
  assert.match(d.reason,/row 2, column 2/);
  assert.match(d.expectation,/row 2, column 3/);
  assert.match(d.result,/vacated square at row 2, column 3/);
  v.publicAfter.frame=board();
  assert.deepEqual(read(v),{reason:d.reason,expectation:d.expectation});
});
test('unrelated object, absent evidence and unresolved pattern yield no pull claim',()=>{
  const v=pulling();
  v.choice.facts.target='3,6';
  assert.deepEqual(read(v),{});
  const w=pulling();
  w.choice.evidence=[];
  assert.deepEqual(read(w),{});
  const u=pulling();
  draw(u.publicAfter.frame,3,3,block);
  assert.equal(read(u).result,undefined);
});
test('a retained interaction beyond the issued prefix does not become an observation',()=>{
  const frame=board();draw(frame,3,6,actor);draw(frame,3,3,block);
  const pose=actor=>({actor,bodies:['3,3'],closed:[true,true]});
  const facts={before:pose('3,6'),grid:{pitch:3,phase:[0,0]},goal:'15,12',marks:['3,3','9,9'],
    effect:{bodies:[],pressed:[],released:[],closed:[],opened:[]},segmentRemaining:0,
    step:{action:{action_ref:'ACTION4'},after:pose('6,6')},
    stance:'9,6',nextBefore:pose('9,6'),
    next:{action:{action_ref:'ACTION2'},after:{...pose('9,9'),closed:[false,false]}}};
  const v=sample('circuit.reach_gate_or_pull_stance',facts,4,frame,board());
  assert.match(read(v).reason,/both barriers should open/);
  assert.equal(read(v).result,undefined);
  facts.nextBefore.actor='12,6';
  assert.deepEqual(read(v),{});
});
function openings(id=4,shade=2){
  const frame=board(),after=board();
  const stamp=(d,x,y)=>{d[y][x]=shade;d[y+1][x]=shade;d[y][x+1]=shade;d[y+1][x+1]=shade};
  stamp(frame,5,5);
  stamp(after,id===4?7:5,id===1?3:5);
  const cmd='ACTION'+id;
  const facts={strategy:'compare_access_to_slot',command:cmd,slots:2,openings:[[15,2,16,3],[15,8,16,9]],
    frontier:{depth:0,comparison:{probe:cmd,alternative:'ACTION3',criterion:'encounter_order',
      witnessedReturns:0,alternativeReturns:0,nearestAlternatives:[{action:'ACTION3',returns:0}]}}};
  return sample('cavity-access.measured-stop-or-contrasting-control.v1',facts,id,frame,after,null);
}
test('unique matching shapes can end outside the openings without establishing control',()=>{
  for(const [id,color,word] of [[4,2,'right'],[1,3,'up']]){
    const v=openings(id,color),d=read(v);
    assert.match(d.reason,/input order/);
    assert.match(d.expectation,/column 16/);
    assert.match(d.result,new RegExp('2 pixels '+word));
    assert.match(d.result,/outside the openings/);
    assert.match(d.result,/does not establish direct control/);
  }
});
test('competing returns and conflicting test counts suppress unsupported claims',()=>{
  const v=openings(), c=v.choice.facts.frontier.comparison;
  c.criterion='fewer_returns';
  assert.deepEqual(read(v),{});
  c.alternativeReturns=1;
  assert.deepEqual(read(v),{});
  c.nearestAlternatives[0].returns=1;
  assert.match(read(v).reason,/fewer recorded tests/);
  for(const row of [10,11])for(const column of [4,5])v.publicAfter.frame[row][column]=2;
  assert.equal(read(v).result,undefined);
});
test('a failed contact retires the projected route without inventing a barrier',()=>{
  const frame=board();
  frame[4][5]=frame[4][6]=2;
  const step={command:{action_ref:'ACTION2'},from:[5,3,6,4],to:[5,5,6,6]};
  const v=sample('panel.reach_floor_edge',{phase:'reach_floor_edge',command:step.command,target:step.to,routeLength:1,
    source:{walk:{target:{box:step.to},route:[step]}}},2,frame,structuredClone(frame),false);
  v.choice.capturedAt={stepIndex:0};
  v.receipt.nativeCheck.reason='panel_boundary_contact_blocked';
  assert.match(read(v).result,/stops this route/);
  v.publicAfter.frame[5][6]=2;
  assert.deepEqual(read(v),{});
});
