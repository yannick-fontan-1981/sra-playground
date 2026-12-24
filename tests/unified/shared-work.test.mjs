import test from 'node:test';
import assert from 'node:assert/strict';
import {advanceShift,opportunities,CONSUME,TRANSFER,CONVERT,compile,clean,quantity,request} from '../../src/gsa/work-batch.mjs';
import {calendar,unitWork} from '../../src/gsa/work-calendar.mjs';
import {observedShift} from '../../src/gsa/shared-work.mjs';

const small=()=>({inks:[6,9],source:[0,1],product:[1,0],requires:[1,0],cap:[1,1],delay:[1,1]});
const cfg=(input,mode,arg)=>({input,mode,args:[0,1,2].map(i=>i===mode?arg:-1),paused:false});
test('a cyclic exchange frees space within a turn, while earlier reservations can exclude a larger batch',()=>{
  const m=small();
  const s={stock:[[1,0],[0,1]],where:[0,0,1],hot:[0,0],
    configs:[cfg(0,CONVERT,1),cfg(0,TRANSFER,1),cfg(1,TRANSFER,0)]};
  const opts=opportunities(m,s);
  assert(opts.every((pool,i)=>request(s.configs[i],pool)));
  const chosen=advanceShift(m,s,null);
  assert.deepEqual(chosen.jobs.map(t=>t?.mode),[CONVERT,undefined,undefined]);
  assert.deepEqual(chosen.stock,[[0,1],[0,1]]);
  const paused=advanceShift(m,s,[0,CONVERT,1]);
  const swapped=advanceShift(m,paused,null);
  assert.deepEqual(swapped.jobs.map(t=>t?.mode),[undefined,TRANSFER,TRANSFER]);
  assert.deepEqual(swapped.stock,[[0,1],[1,0]]);
  assert.deepEqual(swapped.where,[0,1,0]);
  assert(swapped.configs[0].paused);
});
test('new products cannot feed consumption in the same batch, edits do not cool a sink',()=>{
  const m=small();
  const s={stock:[[1,0],[0,0]],where:[0,0],hot:[0,1],configs:[cfg(0,CONVERT,1),cfg(1,CONSUME,0)]};
  const v=advanceShift(m,s,null);
  assert.equal(quantity(v),1);
  assert.deepEqual(v.hot,[0,0]);
  assert.equal(v.jobs[1],null);
  const after=advanceShift(m,v,[0,CONSUME,1]);
  const spent=advanceShift(m,after,null);
  assert.equal(quantity(spent),0);
  assert.deepEqual(spent.hot,[1,0]);
  assert.deepEqual(advanceShift(m,spent,[0,CONSUME,1]).hot,spent.hot);
});
test('preserve a matching command and distinguish choices from intervention',()=>{
  const op={input:1,mode:TRANSFER,arg:0};
  const c=cfg(1,TRANSFER,0);
  assert.deepEqual(compile(c,[op],op).steps,[]);
  assert.deepEqual(compile(c,[op],null).steps,[[TRANSFER,1]]);
  assert.equal(clean({...c,paused:true},[op]).mode,-1);
  const changed=clean(c,[{input:0,mode:TRANSFER,arg:0},{input:0,mode:TRANSFER,arg:2},{input:0,mode:CONVERT,arg:1}]);
  assert.equal(changed.input,0);
  assert.equal(changed.mode,-1);
  assert.equal(changed.args[TRANSFER],-1);
});
test('a planner can substitute a local conversion for a transfer, with no cargo for an empty trip',()=>{
  const m=small(),s={where:[0],hot:[0,0],stock:[[1,0],[0,0]],configs:[cfg(0,CONVERT,1)]};
  assert.equal(unitWork(m)[0][0],2);
  assert(!calendar(m,s,5,1));
  const plan=calendar(m,s,5,3);
  assert.equal(plan.turns,2);
  assert.equal(plan.path[0].jobs[0].mode,CONVERT);
  assert.equal(plan.path[1].jobs[0].mode,CONSUME);
  s.where=[1];
  assert(!calendar(m,s,6,3));
});
test('time evidence is unchanged by configuration and learns an initially unknown reserve',()=>{
  const m={clocks:[3,4,5],elapsed:0,gauge:21,delay:[0,0]},s={reserve:16,hot:[1,0]};
  observedShift(m,s,false);
  assert.equal(m.elapsed,0);
  observedShift(m,s,true);
  assert.deepEqual(m.clocks,[4]);
  assert.equal(m.delay[0],1);
});
