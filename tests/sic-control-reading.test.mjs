import test from 'node:test';
import assert from 'node:assert/strict';
import {controlReading} from '../src/sic/control-reading.ts';

const board=(w=8,h=4)=>Array.from({length:h},()=>Array(w).fill(0));
const put=(r,x,y,v)=>{for(const [i,s] of v.entries())r[y+i].splice(x,s.length,...s)};
function example(criterion,facts,command,first,frames,reason){
  const data={state:'NOT_FINISHED',level:2,levelsCompleted:1,availableActionIds:[command.id]};
  return {choice:{criterion,facts,evidence:['before'],capturedAt:{level:2,sequence:7,stepIndex:0}},
    command,sequence:8,officialCompletion:false,publicBefore:{...data,frame:first},publicAfter:{...data,frame:frames.at(-1),frames},
    machineChecks:{capturedBeforeCommand:true,evidenceAvailableBeforeCommand:true},
    receipt:{command:command.id,sequence:8,fromLevel:2,toLevel:2,clickPosition:command.data?[command.data.x,command.data.y]:undefined,
      nativeCheck:{matched:true,reason,observationRef:'after'}}};
}
function support(left,pitch,ground,piece,pad){
  const w=left+pitch*5,first=board(w,pitch),last=board(w,pitch);
  const tile=(rows,n,v)=>put(rows,left+n*pitch,0,Array.from({length:pitch},()=>Array(pitch).fill(v)));
  for(const rows of [first,last]){tile(rows,0,piece);tile(rows,3,piece+1)}
  tile(first,1,ground);tile(last,2,ground);
  const data={x:pad,y:0},actor={at:[left,0],color:piece,floor:ground};
  const effect=[];
  for(let y=0;y<pitch;y++)for(let x=left+pitch;x<left+3*pitch;x++)effect.push([x,y,first[y][x],last[y][x]]);
  return example('remote.prepare_measured_support',{kind:'initial',current:actor,operation:'control',changedPixels:effect.length,effect,
    step:{control:0,command:{action_ref:'ACTION6',data}},laterLanding:[left+2*pitch,0],model:{actor,target:{at:[left+3*pitch,0],color:piece+1},
      scene:{arena:[left,0,left+pitch*4-1,pitch-1],pitch,supports:[ground],controls:[{box:[pad,0,pad,0]}]}}},
    {id:6,data},first,[last],'support_route_effect_observed');
}
test('Support changes are measured on complete footprints at two scales and offsets',()=>{
  for(const x of [support(0,2,7,2,8),support(3,3,4,8,15)]){
    const {reason,expectation,result}=controlReading(x);
    assert.match(reason,/prepare support for the next landing/);
    assert.match(expectation,/Check for lost support/);
    assert.match(result,/Support appeared .*Support was lost/);
    assert.ok(result.includes('pixel ('+(x.choice.facts.laterLanding[0]+1)+', 1)'));
  }
});
test('A partial return contradicts a solid landing without altering the pre-command choice',()=>{
  const x=support(1,2,6,9,9),expected=controlReading(x);
  x.publicAfter.frame[0][5]=0;
  const after=controlReading(x);
  assert.equal(after.result,undefined);
  assert.equal(after.reason,expected.reason);
  assert.equal(after.expectation,expected.expectation);
});
function swap(){
  const first=board(9,3),last=board(9,3);
  const actor=[[0,9,0],[9,9,9],[0,0,0]],piece=[[7,2,7],[2,3,2],[7,2,7]];
  put(first,0,0,actor);put(first,3,0,piece);put(last,0,0,piece);put(last,3,0,actor);
  return example('exchange.exchange_to_hold_control',{before:{actor:'0,0',pieces:['3,0']},pressureTarget:'0,0',pressureHeldAfter:true,
    opening:[],closing:[],step:{action:{action_ref:'ACTION4'},after:{actor:'3,0',pieces:['0,0']}}},{id:4},first,[last],'exchange_step_confirmed');
}
test('A swap identifies the vacated control and the occupant independently',()=>{
  const x=swap();
  assert.match(controlReading(x).result,/movable piece from pixel \(4, 1\).*pixel \(1, 1\), leaving the control covered/);
  x.publicAfter.frame[1][0]=5;
  assert.equal(controlReading(x).result,undefined);
});
test('A second compatible actor prevents the swap reading',()=>{
  const x=swap();
  put(x.publicAfter.frame,6,0,[[0,5,0],[9,9,9],[0,9,0]]);
  assert.equal(controlReading(x).result,undefined);
});
function flicker(){
  const first=board(),last=board(),mid=board(),data={x:4,y:1};
  mid[1][1]=3;mid[2][1]=3;mid[3][5]=4;
  return example('panel.move_attached_support',{command:{action_ref:'ACTION6',data}},{id:6,data},first,[first,mid,last],'observed_public_input_return');
}
test('A transient flash is distinct from confirmed transport',()=>{
  const x=flicker();
  assert.match(controlReading(x).result,/Only frame 2 differed, with 2 changed regions including 2 connected pixels.*did not show a lasting shift/);
  x.publicAfter.availableActionIds=[2,6];
  assert.equal(controlReading(x).result,undefined);
});
test('Reject divergent command, recovery, cross-level return and missing evidence',()=>{
  for(const mutate of [
    x=>x.receipt.clickPosition=[1,2], x=>x.receipt.restart=true,x=>x.publicAfter.level++,
    x=>x.receipt.nativeCheck.experimentVerdict='refuted',x=>x.receipt.nativeCheck.observationRef='',
    x=>x.machineChecks.evidenceAvailableBeforeCommand=false,x=>x.receipt.sequence++,
    x=>x.publicAfter.frames[1].pop(),x=>x.choice.evidence=[]
  ]){ const x=flicker();mutate(x);assert.equal(controlReading(x).result,undefined) }
});
function signal(){
  const first=board(),last=board(),mid=board();
  first[0][1]=8;last[3][6]=8;mid[1][4]=5;mid[1][5]=5;
  const contact=[4,3],pulse={tick:1,ref:'signal'},entry=[2,0],position=[6,3];
  const x=example('replay.enter_during_signal',{kind:'recorded',intention:'move',input:'ACTION4',current:[1,0],expected:position,
    linkedContact:contact,pulse,crossing:{entry,position,input:'ACTION4'},replayTick:1,recordedCount:1,
    history:{path:[[1,0]],paths:[{contact,pulse}],scene:{body:{mask:[[0,0]],floor:0},transfer:{frames:[entry,position],contact,channel:[4,1,5,1]}}}},
    {id:4},first,[first,mid,mid,last],'check_linked_activation_across_return_frames');
  x.receipt.nativeCheck.matched=null;x.receipt.nativeCheck.experimentVerdict='supported';
  return x;
}
test('A crossing needs the signal in intermediate images and the predicted final footprint',()=>{
  const x=signal();
  assert.match(controlReading(x).result,/frames 2 through 3.*settled at pixel \(7, 4\)/);
  x.publicAfter.frames[1]=board();
  assert.equal(controlReading(x).result,undefined);
  const y=signal();y.publicAfter.frame[3][6]=3;
  assert.equal(controlReading(y).result,undefined);
});
