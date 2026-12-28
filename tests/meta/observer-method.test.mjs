import test from 'node:test';
import assert from 'node:assert/strict';
import {capture,execute,replay} from '../../src/gsa/observer-program.mjs';
import {design,evidence,choose} from '../../src/gsa/observer-study.mjs';
import {ObserverMemory,ObserverMethod,review} from '../../src/gsa/observer-method.mjs';
import M63 from '../../docs/meta/M63.json' with {type:'json'};
import M64 from '../../docs/meta/M64.json' with {type:'json'};
import M65 from '../../docs/meta/M65-checkpoint.json' with {type:'json'};

import M69 from '../../docs/meta/M69-checkpoint.json' with {type:'json'};
import M72 from '../../docs/meta/M72-checkpoint.json' with {type:'json'};
import {inverse} from '../../src/gsa/identity-inquiry.mjs';

test('only conflicting readings trigger synthesis, without game or judge data',()=>{
  assert.equal(design(M63.events.filter(e=>!e.loss)).search,undefined);
  const d=design(M63.events);
  assert.equal(d.diagnosis.conflicts.length,2);
  assert.deepEqual(d.search,M64.search);
  assert.equal(d.search.simple.gains,7);
  assert.equal(d.search.winner.extra,0);
  const e=evidence({...M63.events[0],code:'private',score:9,after:[4,5],gain:!M63.events[0].gain});
  assert.deepEqual(e,M63.events[0]);
});
test('the second read is conditional and an unknown measurement cannot authorize a switch',()=>{
  const {winner,simple}=M64.search;
  const runs=M63.events.map(e=>execute(winner.program,replay(e.tape)));
  assert.ok(runs.some(r=>r.trace.length===1)&&runs.some(r=>r.trace.length===2));
  for(const e of M63.events){
    const get=replay(e.tape);
    assert.equal(execute(simple.program,get,{omit:0}).switchRoute,false);
    assert.equal(execute(winner.program,get,{omit:1}).switchRoute,false);
  }
  const partial=capture({h:{dest:[0,0],d:3,command:'ACTION1'},side:'ACTION3',rows:[[1]]});
  assert.equal(execute(simple.program,replay(partial)).missing,true);
});
test('a protected control vetoes a program and a duplicate cannot promote it',()=>{
  const {events}=M65.observer;
  const r=review(M64.search,events);
  assert.equal(r.selected,'simple');
  const fake=events.map(e=>e.gain?{...e,loss:true,gain:false}:e);
  assert.equal(review(M64.search,fake).phase,'refuted');
  assert.throws(()=>new ObserverMemory({...M65,observer:{...M65.observer,events:[...events,events[0]]}}));
  const forged=structuredClone(M65);
  forged.observer.seed[0].alternative[0].source='different';
  assert.throws(()=>new ObserverMemory(forged));
});
test('replay derives the program, ignoring claimed winners, and prioritizes disagreement',()=>{
  const lab=new ObserverMemory({...M65,observer:{...M65.observer,selected:'winner'}}).lab;
  assert.equal(lab.state().selected,'simple');
  assert.deepEqual(lab.state().program,M64.search.simple.program);
  const options=[M64.search.simple,...M64.search.options];
  const choice=choose(M65.observer.events,options);
  assert.ok(choice.split>0);
  assert.deepEqual(new ObserverMemory(M65).checkpoint(),M65);
});

test('only a reproduced shared failure narrows the suspension',async()=>{
  const {audits,...seed}=M69.observer;
  const {failure,event,refs}=audits[0];
  const lab=new ObserverMethod({...seed,failure});
  assert.equal(lab.state().phase,'suspended');
  const start={source:'initial',command:'ACTION4',status:'end'};
  const pair={row:event,refs,usual:[start,...event.usual],alternative:[start,...event.alternative]};
  await assert.rejects(lab.auditFailure(async()=>({...pair,refs:['other']})),/unmatched/);
  const result=await lab.auditFailure(async()=>pair);
  assert.equal(result.status,'both-unverified');
  assert.equal(lab.state().phase,'adopted');
  assert.deepEqual(lab.checkpoint(),M69.observer);
  const changed=structuredClone(M69.observer);
  changed.audits[0].failure.trace[0].threshold++;
  assert.throws(()=>new ObserverMethod(changed),/unissued/);
  const control=new ObserverMethod({...seed,failure});
  const test=event.usual[0];
  const usual=[start,{...test,status:'local-testing'},
    {command:inverse(test.command),status:'local-response-supported',source:'another'}];
  assert.equal((await control.auditFailure(async()=>({...pair,usual}))).status,'harm');
  const restored=new ObserverMethod(control.checkpoint());
  assert.equal(restored.state().phase,'suspended');
  assert.equal(await restored.auditFailure(async()=>pair),undefined);
});
test('a second induction changes the measurement and gates additional reads',()=>{
  const memory=new ObserverMemory(M72);
  const state=memory.lab.state();
  assert.equal(state.phase,'adopted');
  assert.equal(state.selected,'winner');
  assert.notDeepEqual(state.program.yes.measure,M64.search.winner.program.yes.measure);
  const trials=M72.observer.events.map(e=>execute(state.program,replay(e.tape)));
  assert.equal(trials.filter(t=>t.trace.length===2).length,3);
  assert.equal(trials.filter(t=>t.switchRoute).length,1);
  assert.deepEqual(memory.checkpoint(),M72);
});
