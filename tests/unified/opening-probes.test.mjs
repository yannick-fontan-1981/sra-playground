import {test} from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {bench,signature,pixels} from '../../scripts/unified/interventions.mjs';
import {commands,verify} from '../../scripts/unified/opening-probes.mjs';
import {digest} from '../../scripts/unified/harness.mjs';

const frame=Array.from({length:6},()=>Array(8).fill(0));
frame[3][2]=frame[4][2]=4;
frame[1][6]=8;
const base={frame,level:1,levelsCompleted:0,state:'NOT_FINISHED',availableActionIds:[3,6,7]};
const end={...base,state:'WIN',levelsCompleted:1};
const model={seed:13,code:'fixture',opening:signature(base),hash:'sample',
  steps:[{action:3,after:signature(end),level:1}]};
test('a repertoire is built only from public entities and offered commands',()=>{
  const s=scan(frame),q=commands(s,base.availableActionIds);
  assert.deepEqual(q.map(t=>t.d),[3,6,6]);
  for(const {p} of q.slice(1))assert(s.label(p).bounded);
  assert.deepEqual(commands(s,[1,2,5,7]),[{d:1},{d:2},{d:5}]);
  assert.deepEqual(commands(s,[]),[]);
});
test('a boundary reset must restore menu and image, a win always requires replay',async()=>{
  const messages=[];
  const h={async send(t){
    messages.push(t);
    if(t.type==='load')return base;
    if(t.type==='reset')return {...base,availableActionIds:[6]};
    throw Error('unexpected '+t.type);
  }};
  const b=bench(h,model);
  assert.equal((await b.restore(0,{...base,canUndo:true},false,true,true)).restoration,'prefix');
  assert.equal((await b.restore(0,end,true,true,true)).restoration,'prefix');
  assert.equal(b.costs.reset,0);
  assert.equal(b.costs.attempted,1);
  assert.deepEqual(messages.map(t=>t.type),['reset','load','load']);
  assert(messages.filter(t=>t.type==='load').every(t=>t.level===1));
});
test('a failed undo inside a level rebuilds and checks every preceding gesture',async()=>{
  const t={...base,frame:frame.map(r=>r.slice())};
  t.frame[1][4]=6;
  let wrong=false;
  const h={async send(q){
    if(q.type==='load'||q.type==='undo'||wrong)return base;
    if(q.type==='action')return t;
    throw Error('reset outside an opening');
  }};
  const b=bench(h,{...model,steps:[{action:3,after:signature(t)}]});
  assert.equal((await b.restore(1,{...base,canUndo:true},false,false)).restoration,'prefix');
  assert.equal(b.costs.repeated,1);
  wrong=true;
  await assert.rejects(b.restore(1,base,true,false),/reference no longer reproduced/);
});
test('a completed demonstration cannot hide a skipped control or an invented response',()=>{
  const a={frame:pixels(base),w:8,h:6,menu:base.availableActionIds,d:3,ref:signature(end)};
  const source={events:[a]};
  const rows=commands(scan(frame),a.menu).map(command=>({command,index:0,
    after:signature(command.d===3?end:base),from:model.opening,restored:model.opening,
    credit:command.d===3,restoration:command.d===3?'prefix':'reset'}));
  const observations=Object.fromEntries([base,end].map(t=>[signature(t),{...t,w:8,frame:pixels(t)}]));
  const record={rows,observations,hash:model.hash,end:signature(end),proof:digest(rows),
    costs:{paid:6,attempted:2,repeated:0,undo:0,reset:2,rebuild:1}};
  assert.equal(verify(model,source,record),record);
  const fewer=rows.slice(0,-1);
  assert.throws(()=>verify(model,source,{...record,rows:fewer,proof:digest(fewer)}));
  observations[model.opening].state='GAME_OVER';
  assert.throws(()=>verify(model,source,record));
});
