import test from 'node:test';
import assert from 'node:assert/strict';
import { Knowledge } from '../../src/gsa/knowledge.mjs';
import { Dispositions, generalize } from '../../src/gsa/interaction-concepts.mjs';

const sample=(behind,front,outcome,body,id)=>({body,ref:'observation/'+id,
  when:{neighbour:true,behind,ahead:front,aligned:true},outcome});
test('Distinguish an orientation before splitting the domain on the body',()=>{
  const a=sample(true,false,true,'loads',0), b=sample(false,true,false,'actors',1);
  const result=generalize([a,b]);
  assert(!result.split);
  assert.deepEqual(result.chain,[true,true,true]);
  assert.deepEqual(result.push,[false,false,false]);
  assert.equal(generalize([a]),undefined);
  const contested=generalize([a,b,sample(true,false,false,'reflectors',2)]);
  assert(contested.split);
  assert.notEqual(contested.chain[2],true);
  assert.equal(generalize([a,b,{...a,outcome:false,ref:'other'}]),undefined);
});

const layout=(at,load,peer)=>({actors:[at,peer],loads:[load],reflectors:[],supports:[]});
function record(study,role,a,b,n,wall=false) {
  const model={floor:new Set(wall?[]:[64,65,66,67,68,69,70,71]),gates:[]};
  return study.observe({role,axis:1,actor:0,before:a,after:b,model,ref:'r/'+n,source:'r/'+(n-1)});
}
test('Retain only tested directions and revoke a contradictory overgeneralization',()=>{
  const k=new Knowledge(), s=new Dispositions(k);
  const a=layout(66,65,70),b=layout(67,66,70), c=layout(66,70,67);
  record(s,'mobile',a,b,1);
  record(s,'mobile',c,c,2,true);
  assert(!s.retrieve(['mobile'])[0]?.resist);
  record(s,'mobile',c,c,3);
  const [prediction]=s.retrieve(['peer','mobile']);
  assert.equal(prediction.actor,1);
  assert(prediction.resist);
  assert.equal(k.status(prediction.id).state,'supported');
  assert.equal(s.retrieve(['another']).length,0);
  record(s,'mobile',a,layout(67,65,70),4);
  assert.equal(s.retrieve(['mobile']).length,0);
  assert.equal(k.status(prediction.id).state,'open');
  assert.equal(new Knowledge(k.checkpoint()).status(prediction.id).state,'open');
});
test('A forward movement alone cannot license rear contact',()=>{
  const s=new Dispositions(new Knowledge());
  record(s,'pusher',layout(66,67,70),layout(67,68,70),1);
  assert.deepEqual(s.retrieve(['pusher']),[]);
});
