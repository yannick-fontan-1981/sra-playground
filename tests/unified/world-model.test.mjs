import test from 'node:test';
import assert from 'node:assert/strict';
import { measureNativeObservation,publicFrameHash } from '../../src/logos-engine/v6-native-observer.ts';
import { Knowledge } from '../../src/gsa/knowledge.mjs';
import { WorldModel } from '../../src/gsa/world-model.mjs';
import { SemanticWorld } from '../../src/gsa/semantic-world.mjs';
import { intrinsicShape } from '../../src/gsa/object-field.mjs';
import { observedCommandKey } from '../../src/sic/observed-command-frontier.ts';

const witness=(ref)=>({kind:'test',ref});
const expect=(k,relation)=>k.expect({subject:'move',relation,object:'tile',scope:'trial',
  when:{empty:true},alternative:'self-change'});
test('Separate rivals, replicated support, credit and contradictions survive a journal round trip',()=>{
  const k=new Knowledge();
  const a=expect(k,'opens'),b=expect(k,'allows'),c=expect(k,'reaches');
  assert.equal(a,expect(k,'opens'));
  assert.equal(k.status(a).state,'open');
  assert.throws(()=>k.justify(a,null,witness('unknown')),/Inconclusive/);
  assert.throws(()=>k.justify(a,true,{kind:'empty'}),/witness/);
  const proof=k.justify(a,true,witness('one'));
  assert.equal(proof,k.justify(a,true,witness('one')));
  k.justify(a,true,{...witness('one'),author:'second-reader'});
  k.justify(a,false,witness('rival'));
  assert.deepEqual(k.status(a),{yes:1,no:1,strength:0.5,state:'contested'});
  const support=k.justify(b,true,witness('two'));
  k.justify(c,true,witness('three'),[b]);
  k.justify(b,true,witness('circular'),[c]);
  const fresh=new Knowledge(JSON.parse(JSON.stringify(k.checkpoint())));
  assert.deepEqual(k.explain(c),fresh.explain(c));
  fresh.contest(support);
  assert.equal(fresh.status(c).state,'open');
  assert.equal(k.status(c).state,'supported');
  fresh.restore(support);
  assert.equal(fresh.status(c).state,'supported');
  assert.deepEqual(fresh.find('reaches','trial'),[c]);
  assert.throws(()=>new Knowledge(k.checkpoint().slice(0,1)),/Incomplete/);
});

function raster(x=2,y=4,ink=3,scale=1){
  return Array.from({length:16*scale},(_,j)=>Array.from({length:18*scale},(_,i)=>{
    const u=Math.floor(i/scale),v=Math.floor(j/scale);
    return u>=x&&u<x+2&&v>=y&&v<y+2?ink:
      (u>=11&&u<=14&&v>=4&&v<=7&&[11,14].includes(u))||
      (v>=4&&v<=7&&u>=11&&u<=14&&[4,7].includes(v))?8:0;
  }));
}
async function read(rows,revision=1,levels_completed=0) {
  const o=await measureNativeObservation({frame_rows:rows,frame_hash:await publicFrameHash(rows),
    level:levels_completed+1,levels_completed,state:'NOT_FINISHED',
    available_action_refs:['ACTION1','ACTION2','ACTION3','ACTION4','ACTION6']},revision,'isolated');
  return {o,rows,left:18,inputs:[]};
}
function step(world,b,after,n=4,data={}) {
  world.open(b);
  const action={action_ref:'ACTION'+n,data};
  const trial={action,command:observedCommandKey(action),author:'actor',strategy:'test',
    source:b.o.observation_ref};
  const predict=world.predict(b,trial);
  const result=world.observe({before:b,after,trial,credit:after.o.levels_completed>b.o.levels_completed});
  return {predict,result};
}
test('Measured geometry is reused and intrinsic identity survives scaling, recolouring and rotation',async()=>{
  const w=new SemanticWorld(true);
  const a=await read(raster());
  assert.equal(w.observe(a),w.observe(a));
  assert.equal(w.tick,1);
  w.observe(await read(a.rows,2));
  assert.equal(w.tick,2);
  const b=await read(raster(1,5,2,2).reverse());
  const shape=(b,c)=>intrinsicShape(b.o.entities.find(e=>e.palette_value===c));
  assert.equal(shape(a,3),shape(b,2));
  assert.equal(shape(a,8),shape(b,8));
  assert.notEqual(shape(a,8),shape(a,3));
});
test('Direction reversal produces a control witness. No motion is attributed across a credit',async()=>{
  const k=new WorldModel();
  k.boundary();
  const a=await read(raster(3),1),b=await read(raster(4),2),c=await read(raster(3),3);
  const first=step(k,a,b);
  assert.equal(first.result.controls.length,0);
  assert(first.predict.roles>0);
  const second=step(k,b,c,3);
  assert.equal(second.result.controls.length,1);
  assert.equal(k.knowledge.status(second.result.controls[0]).state,'supported');
  const third=step(k,c,await read(raster(3),4));
  assert.equal(third.result.refuted,1);
  assert.equal(k.stats.conflicts,1);
  const terminal=step(k,await read(raster(3),4),await read(raster(12,1),5,1),3);
  assert(terminal.result.terminal);
  assert(!terminal.result.confirmed&&!terminal.result.refuted);
  const prior=k.scope;
  k.boundary();
  assert.notEqual(k.scope,prior);
  assert.equal(k.active,undefined);
  assert(k.knowledge.find('controlled-by',prior).length);
  assert.deepEqual(k.knowledge.find('controlled-by',k.scope),[]);
});

test('A contact hypothesis transfers before action on a novel scene and can be disconfirmed',async()=>{
  const k=new WorldModel();
  k.boundary();
  step(k,await read(raster(2),1),await read(raster(5),2),6,{x:2,y:4});
  const restored=new WorldModel({},new Knowledge(k.report().journal));
  restored.boundary();
  const u=await read(raster(4,8,6,2),3,1);
  const v=await read(u.rows,4,1);
  const next=step(restored,u,v,6,{x:8,y:16});
  assert.equal(next.predict.tests.length,1);
  assert.equal(next.result.refuted,1);
  assert.equal(restored.stats.reuse,1);
  assert.equal(restored.knowledge.status(next.predict.tests[0].id).state,'contested');
  assert.equal(k.knowledge.status(next.predict.tests[0].id).state,'supported');
});
