import test from 'node:test';
import assert from 'node:assert/strict';
import {Activations} from '../../src/gsa/factors/contact-phases.mjs';

test('an unknown initial transition provides no evidence about a covered site',()=>{
  const t=new Activations();
  assert.equal(t.observe({after:true,effect:false,ref:1}),undefined);
  assert.equal(t.observe({before:false,after:true,ref:2}),undefined);
  assert.equal(t.ask({before:false,after:true}).samples,0);
  t.observe({before:true,after:false,effect:false,ref:3});
  assert(t.ask({before:false,after:true}).separation>0);
  t.observe({before:false,after:true,effect:true,ref:4});
  t.observe({before:true,after:false,effect:false,ref:5});
  const q={start:3,arrival:4,end:5,initial:0};
  assert.equal(t.cycle({...q,exposed:1}),undefined);
  const a=t.cycle({...q,exposed:0});
  assert(a.distinct);
  assert.deepEqual(a.live,['entry','occupied','contact']);
  t.observe({before:true,after:true,effect:false,ref:6});
  assert.deepEqual(t.hypotheses(),['entry','contact']);
  t.observe({before:false,after:false,through:true,effect:false,ref:7});
  assert.deepEqual(t.hypotheses(),['entry']);
  assert(t.observe({before:true,after:false,effect:true,ref:8}).contradiction);
  assert.throws(()=>t.observe({before:true,after:false,effect:false,ref:8}));
});
