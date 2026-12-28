import test from 'node:test';
import assert from 'node:assert/strict';
import {agenda,challengeOrder,complete,derive,generate,predict,remaining,roles,verifyRow}
  from '../../src/gsa/response-program.mjs';
import {calibrate,locate,restorationMatches} from '../../src/gsa/response-registration.mjs';
import {rival,ResponseMemory} from '../../src/gsa/response-episode.mjs';
import {controller} from '../../src/gsa/controller.mjs';
import checkpoint from '../../docs/meta/M81-checkpoint.json' with {type:'json'};
import trials from '../../docs/meta/M84.json' with {type:'json'};
import controls from '../../docs/meta/M85.json' with {type:'json'};

const {rows,registration}=checkpoint.response;
const history=rows[1].history;
const [a,b]=history.map(t=>t.patch);
const policy=derive(rows),{program}=policy;
const copy=structuredClone;

test('unchanged, damaged and dislocated centres cannot seed an exchange',()=>{
  assert.deepEqual(generate(a,a),[]);
  for(const i of [0,1,6]){
    const changed=[...a];
    changed[i]=9;
    assert.deepEqual(generate(a,changed),[]);
  }
  assert.equal(generate(a,b).length,5);
  assert.equal(generate(a,b).filter(p=>p.op==='exchange').length,2);
});

test('failed intervention changes the experiment, evidence requires independent sources',()=>{
  const seed=history.slice(0,2);
  assert.equal(agenda(seed,roles)[0].role,'across');
  const state=derive(rows.slice(0,1));
  assert.equal(state.phase,'explore');
  assert.deepEqual(state.blocked,['across']);
  assert.equal(agenda(seed,roles,state.blocked)[0].role,'back');
  assert.equal(derive(rows.slice(0,2)).phase,'trial');
  assert.throws(()=>derive([...rows,rows[1]]),/duplicate/);
  assert.equal(policy.phase,'adopted');
  assert.deepEqual(program.slots,[1,2,3,4]);
});

test('identification alone cannot bypass hold and restoration controls',()=>{
  assert.equal(remaining(history.slice(0,3)).length,1);
  assert.equal(complete(history.slice(0,4)),false);
  assert.equal(complete(history.filter((_,i)=>i!==3)),false);
  assert.equal(complete(history),true);
  const swapped=copy(rows);
  swapped[1].history[3].role='probe';
  assert.throws(()=>derive(swapped),/unrequested/);
  const inconsistent=copy(rows[1]);
  inconsistent.history[1].ref=inconsistent.source;
  assert.throws(()=>verifyRow(inconsistent),/conflicting/);
});

test('sample assignment is induced and conflicting assignments prevent adoption',()=>{
  const change=row=>{
    const result=copy(row);
    for(const {patch} of result.history)[patch[3],patch[4]]=[patch[4],patch[3]];
    return result;
  };
  assert.deepEqual(derive(rows.map(change)).program.slots,[1,2,4,3]);
  assert.equal(derive([rows[0],rows[1],change(rows[2])]).phase,'conflict');
});

test('two schedules are sufficient on their own and incompatible when crossed',()=>{
  const seed=history.slice(0,2);
  const {original,alternate}=challengeOrder(seed,policy);
  assert.notEqual(original[0],alternate[0]);
  for(const order of [original,alternate]){
    const trace=seed.slice();
    for(const role of order)trace.push({role,patch:predict(program,trace,role)});
    assert.ok(complete(trace));
  }
  assert.equal(trials.native.length,5);
  assert.equal(controls.controls.length,trials.native.length);
  for(const t of trials.native)for(const path of [t.original,t.alternate])
    assert.equal(path.at(-1).status,'response-supported');
  for(const t of controls.controls)for(const path of [t.firstFilm,t.secondFilm])
    assert.equal(path.at(-1).status,'response-refuted');
});

test('a simultaneous rival with a different palette vetoes attribution',()=>{
  const make=()=>Array.from({length:14},()=>Array(14).fill(0));
  const before=make(),after=make(),h={command:'ACTION4',dest:[3,3],d:3};
  function paint(c,v){
    for(const frame of [before,after]){
      for(let y=c-1;y<=c+1;y++)for(let x=c-1;x<=c+1;x++)
        frame[y][x]=(x!==c&&y!==c)?v+2:v;
    }
    before[c][c+1]=after[c-1][c]=v+1;
  }
  paint(3,2);
  assert.equal(rival(before,after,h,'ACTION1'),false);
  paint(10,7);
  assert.equal(rival(before,after,h,'ACTION1'),true);
});

test('registration needs two interventions and rejects missing reversal evidence',()=>{
  assert.equal(calibrate(program,[]).possibilities.length,24);
  const single=calibrate(program,registration.slice(0,1));
  assert.equal(single.phase,'trial');
  assert.equal(single.possibilities.length,6);
  assert.throws(()=>calibrate(program,[registration[0],registration[0]]),/invalid/);
  const state=calibrate(program,registration);
  assert.equal(state.possibilities.length,2);
  assert.deepEqual(state.rule,{basis:'command',turn:0,mask:'full'});
  const bad=copy(registration);
  bad[1].returned[0]=10;
  assert.equal(restorationMatches(program,bad[1],bad[1].returned),false);
  assert.throws(()=>calibrate(program,bad),/restored/);
});

test('no displacement claim when response remains present or has multiple destinations',()=>{
  const state=calibrate(program,registration);
  const event=copy(registration[0]);
  const {expected,role}=locate(program,state,event);
  assert.equal(role,event.action);
  assert.equal(locate(program,state,{...event,here:expected}).role,undefined);
  event.around[(roles.indexOf(role)+1)%4]=expected;
  assert.equal(locate(program,state,event).role,undefined);
});

test('checkpoint reconstructs the observer without sharing its journal',()=>{
  const memory=new ResponseMemory(checkpoint);
  const saved=memory.checkpoint();
  const agent=controller(true,true,true,true,'investigate-responses',undefined,saved);
  assert.deepEqual(agent.methodCheckpoint(),saved);
  saved.response.rows.length=0;
  assert.throws(()=>new ResponseMemory(saved),/confirmed/);
  assert.deepEqual(memory.policy().program,program);
  assert.deepEqual(agent.methodCheckpoint(),checkpoint);
});
