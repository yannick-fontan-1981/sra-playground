import assert from 'node:assert/strict';
import test from 'node:test';
import { Recall, reliability } from '../../src/gsa/recall.mjs';
import { Knowledge } from '../../src/gsa/knowledge.mjs';
import { describe } from '../../src/gsa/experience.mjs';
import { session } from '../../src/gsa/live.mjs';
import { trainingPacket } from '../../scripts/unified/panel.mjs';

const rows=[[1,1,1],[1,2,1],[1,1,1]];
const b=(ref='start',grid=rows)=>({rows:grid,o:{observation_ref:ref,available_action_refs:['ACTION6']}});
const trial={source:'start',command:'ACTION6:1,1',action:{action_ref:'ACTION6',data:{x:1,y:1}}};
const signature=describe(rows,['ACTION6']).sample(trial.action).signature;
const basket=[[{signature,outcome:{edit:true,contact:true,remote:false}}]];

test('A recalled prediction never justifies itself',()=>{
  const k=new Knowledge(), mem=new Recall(k,'transfer',basket);
  const before=b(),after=b('end',[[1,1,1],[1,3,1],[1,1,1]]);
  const r=mem.issue(before,trial);
  const x=r.claims.contact;
  assert.equal(k.status(x).state,'open');
  assert.equal(r.tests.contact.local,.5);
  assert(r.tests.contact.prior>.5);
  assert.throws(()=>mem.receive({trial:{source:'different'}}));
  assert.deepEqual(mem.receive({trial,before,after}),{edit:true,contact:true,remote:false});
  assert.equal(k.status(x).yes,1);
  assert.equal(k.status(r.claims.remote).no,1);
  assert.throws(()=>mem.receive({trial,before,after}));
  const next=mem.estimate(after,trial.action).tests.contact;
  assert(next.adaptive>next.prior);
  mem.boundary();
  assert.equal(mem.estimate(b('next'),trial.action).tests.contact.adaptive,next.prior);
  assert.equal(new Knowledge(k.checkpoint()).status(x).yes,1);
});
test('A terminal transition is not evidence of a remote or local effect',()=>{
  const k=new Knowledge(), mem=new Recall(k,'transfer',basket);
  const t=mem.issue(b(),trial);
  assert.deepEqual(mem.receive({trial,before:b(),credit:true}),{censored:true});
  assert.equal(k.status(t.claims.contact).state,'open');
  assert.equal(mem.last,undefined);
});
test('K06 changes the relative influence of rival forecasts on conflicting evidence',()=>{
  const run=session(), forecast={ref:'a',foreign:.75,local:.25,actual:true};
  assert.deepEqual(reliability(run,forecast),{foreign:.75,witness:'a'});
  assert.equal(reliability(run,{...forecast,actual:false}).foreign,.25);
  assert.equal(reliability(run).foreign,.5);
  assert.deepEqual(run.receipt().calls,['K06','K06']);
});
test('Withholding foreign examples actually sends an empty packet',async()=>{
  assert.deepEqual(await trainingPacket('counted-internal','unused'),[]);
  assert.equal(await trainingPacket('counted-coupled','unused'),undefined);
  assert.throws(()=>new Recall(new Knowledge(),'transfer',[]));
  const m=new Recall(new Knowledge(),'local',[]);
  assert.equal(m.estimate(b(),trial.action).tests.remote.prior,.5);
});
test('a fixed weight replaces only the evidence-dependent update',()=>{
  const choices=[1,2].map(i=>({id:i,value:i,c:trial.action}));
  for(const weight of [undefined,0,.5,1]){
    const m=new Recall(new Knowledge(),'local',[],weight),run=session();
    assert.equal(m.compete(b(),choices,run).memory.foreign,.5);
    m.last={ref:'first',foreign:.25,local:.75,actual:true};
    const probe=m.compete(b('second'),choices,run).memory;
    assert.equal(probe.foreign,weight??.25);
    assert.equal(probe.witness,weight===undefined?'first':undefined);
    assert.deepEqual(run.receipt().calls,weight===undefined?['K06']:[]);
  }
  for(const w of [NaN,-1,2,null])assert.throws(()=>new Recall(new Knowledge(),'local',[],w));
});
