import test from 'node:test';
import assert from 'node:assert/strict';
import { observedRelations } from '../src/sic/observed-relations.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

function example(criterion, facts, reason, before, after, id = 4) {
  const board = frame => ({frame, frames:[frame], state:'NOT_FINISHED', level:3, levelsCompleted:2});
  const guard = {reason, matched:true, observationRef:'after'};
  return {choice:{criterion,facts,capturedAt:{sequence:4,level:3,stepIndex:0}}, command:{id}, before:board(before),after:board(after),
    receipt:{command:id,fromLevel:3,toLevel:3,sequence:5,nativeCheck:guard}};
}
const read = e => observedRelations(e.choice,e.command,e.before,e.after,e.receipt,false);
const text = e => renderSentence(read(e));

test('an unlocated traveller leaves a projected arrival open without implying disappearance or transfer',()=>{
  const row = [[2,0,0,1,0,1]];
  const e = example('prepared.transfer_approach',{phase:'configuredTransfer',entry:[3,0],exit:[5,0],
    step:{stage:'approach',op:'ACTION4',from:[0,0],to:[1,0],sites:[[3,0],[5,0]]}},'measure_prepared_return',row,[[0,0,0,1,0,1]]);
  Object.assign(e.receipt.nativeCheck,{matched:null,experimentVerdict:'undecided'});
  assert.match(text(e),/did not identify.*Right.*pixel \(1, 1\).*pixel \(2, 1\).*unconfirmed/);
  assert.doesNotMatch(text(e),/disappeared|transferred|arrived/);
  e.receipt.nativeCheck.experimentVerdict='refuted';
  assert.equal(read(e),undefined);
});

test('distinct matching masks preserve uncertainty and reject ambiguous copies',()=>{
  const e=example('input.only',{depth:0,comparison:{probe:'ACTION4'}},'observed_public_input_return',
    [[3,3,0,0,0,0,0,0,0,0],[3,3,0,0,0,0,0,0,0,0]],
    [[0,0,3,3,0,0,0,0,0,0],[0,0,3,3,0,0,0,0,0,0]]);
  e.receipt.nativeCheck.matched=null;
  assert.match(text(e),/rightward shift of 2 pixels.*did not confirm/);
  for(const row of e.after.frame) row[8]=row[9]=3;
  assert.equal(read(e),undefined);
});

test('motion and exposed support must both match at the measured scale and colour',()=>{
  for(const [piece,floor,pitch] of [[4,1,1],[2,8,2]]) {
    const actor={at:[0,0],color:piece,floor};
    const rows=(a,b)=>Array.from({length:pitch},()=>[...Array(pitch).fill(a),...Array(pitch).fill(b)]);
    const f={kind:'initial',operation:'walk',current:actor,model:{actor,scene:{pitch,supports:[floor]}},
      step:{command:{action_ref:'ACTION4'},landing:[pitch,0]}};
    const e=example('remote.follow_supported_footprints',f,'support_route_effect_observed',rows(piece,floor),rows(floor,piece));
    assert.ok(text(e).includes('to row 1, column '+(pitch+1)));
    e.after.frame[0][0]=0;
    assert.equal(read(e),undefined);
  }
});

function exchange() {
  const person=[[1,5,1],[5,5,8],[1,5,1]], box=[[7,7,7],[7,2,7],[7,7,7]];
  const join=(a,b)=>a.map((row,i)=>[...row,...b[i],0,0,0]);
  const f={before:{actor:'0,0',pieces:['3,0']},after:{actor:'3,0',pieces:['0,0']},partner:'3,0'};
  return example('exchange.exchange_to_clear_landing',f,'exchange_step_confirmed',join(person,box),join(box,person));
}

test('an exchange needs both roles on the settled board, in the same operation',()=>{
  const e=exchange();
  assert.match(text(e),/pixel \(4, 1\).*vacated square at pixel \(1, 1\)/);
  const rejected=[
    q=>{q.after.frame[1][1]=1;},
    q=>{q.after.frame=q.before.frame;},
    q=>{q.receipt.nativeCheck.matched=false;},
    q=>{q.receipt.nativeCheck.experimentVerdict='refuted';},
    q=>{q.receipt.sequence++;},
    q=>{q.receipt.command++;},
    q=>{q.after.level++;},
    q=>{q.receipt.restart={};},
    q=>{q.choice.facts.before.actor='1,0';},
    q=>{q.after.frame.forEach(row=>row.splice(6,3,...row.slice(3,6)));},
  ];
  for(const change of rejected) {
    const changed=structuredClone(e);
    change(changed);
    assert.equal(read(changed),undefined);
  }
});

test('one visible footprint at a replay overlap does not establish a second arrival',()=>{
  const f={kind:'recorded',input:'ACTION4',intention:'move',replayTick:1,current:[0,0],expected:[1,0],
    history:{scene:{body:{mask:[[0,0]],floor:0,size:[1,1]}},path:[[0,0]],
      paths:[{path:[[2,0],[1,0]],changed:[],contact:[3,0]}]},
    projection:{peers:[{at:[1,0],holding:false,contributesNow:false}]}};
  const e=example('replay.approach_linked_contact',f,'recorded_contribution_reconciled',[[4,0,5,0]],[[0,4,0,0]]);
  assert.match(text(e),/predicts the same position for step 1, but the final frame shows 1 footprint/);
  f.projection.peers[0].holding=true;
  assert.equal(read(e),undefined);
  f.projection.peers[0].holding=false;
  e.after.frame[0][1]=5;
  assert.equal(read(e),undefined);
});

