import assert from 'node:assert/strict';
import test from 'node:test';
import { measureNativeObservation,publicFrameHash } from '../../src/logos-engine/v6-native-observer.ts';
import { WorldModel } from '../../src/gsa/world-model.mjs';
import { phaseControl } from '../../src/gsa/research.mjs';
import { expectationFor } from '../../src/sic/expected-coherences.ts';
import { observedCommandKey as key } from '../../src/sic/observed-command-frontier.ts';
import { session } from '../../src/gsa/live.mjs';
import { compile } from '../../src/gsa/investigation.mjs';

test('Repeated phase needs two distinct interventions, a third contrast and the same antecedent',()=>{
  const q=expectationFor('C12','r',['succession','one','two','one','a'],['succession','one','two','one','b']);
  const job=compile(q,new Map());
  const b={o:{frame_hash:'one',available_action_refs:['ACTION1','ACTION2','ACTION3']}};
  const log=['ACTION1','ACTION2'].map(command=>({source:'one',after:'two',effect:'change',command}));
  const contrast=c=>phaseControl(job,b,c,log);
  assert.deepEqual(contrast('ACTION3'),['ACTION3']);
  assert.equal(contrast('ACTION1'),undefined);
  assert.equal(contrast('ACTION8'),undefined);
  assert.equal(job.check({b,next:{o:{frame_hash:'other'}}},q),false);
  assert.equal(job.check({b,next:{o:{frame_hash:'two'}}},q),true);
  log[1].command='ACTION1';
  assert.equal(contrast('ACTION3'),undefined);
  log[1].command='ACTION2';
  b.o.frame_hash='other';
  assert.equal(contrast('ACTION3'),undefined);
});
const click=(x,y)=>({action_ref:'ACTION6',data:{x,y}});
async function board(rows,i=1) {
  const o=await measureNativeObservation({frame_rows:rows,frame_hash:await publicFrameHash(rows),
    level:1,levels_completed:0,state:'NOT_FINISHED',available_action_refs:['ACTION6']},i,'isolated');
  return {rows,o,left:14,inputs:[click(0,0),click(4,3),click(12,7)]};
}
async function prepare(mode='active'){
  const rows=Array.from({length:14},(_,y)=>Array.from({length:17},(_,x)=>
    (x>=4&&x<=5&&y>=3&&y<=4)?3:
    (x>=10&&x<=13&&y>=6&&y<=7)?7:0));
  const b=await board(rows);
  const world=new WorldModel({inquiry:mode});
  world.boundary();
  world.open(b);
  const {research:r}=world, original={id:key(b.inputs[0]),p:{rule:'frontier',command:b.inputs[0]}};
  const log=[{effect:'still'},{effect:'still'}];
  const run=session();
  const propose=(free=true)=>r.offer(b,[],original,run,log,free);
  return {world,b,r,original,run,propose};
}
test('A role trial uses the information budget, reports a local miss and never asserts a goal',async()=>{
  const {world,b,r,run,propose}=await prepare();
  const choice=propose();
  assert.equal(choice.p.rule,'question-role');
  for(const id of ['T01','T02','K04','L08'])assert(run.receipt().calls.includes(id));
  const trial={action:choice.p.command,command:choice.id,author:'reader',source:b.o.observation_ref};
  const issued=world.predict(b,trial).investigation;
  assert.equal(issued.opportunity.selected,true);
  assert.equal(issued.opportunity.bits,1);
  assert.equal(choice.p.test(b),false);
  const after=await board(b.rows,2);
  world.observe({before:b,after,trial,credit:false});
  assert.equal(r.trial,undefined);
  assert.equal(world.knowledge.status(issued.role).state,'open');
  assert.equal(world.knowledge.status(world.knowledge.find('responds-to')[0]).state,'refuted');
});
test('A protected procedure or a short horizon abstains, and a silent witness retains the incumbent',async()=>{
  const a=await prepare(), v=await prepare('observe'), h=await prepare();
  assert.equal(a.propose(false),undefined);
  h.b.left=2;
  assert.equal(h.propose(),undefined);
  assert.equal(v.propose(),undefined);
  assert.equal(v.r.trial.id,v.original.id);
  assert.equal(v.r.trial.opportunity.selected,false);
  assert.throws(()=>v.r.link({command:'ACTION5'}),/Different/);
});
test('A repeated indication stores one witness, independently of how many other matches follow',async()=>{
  const {b,r,world,original}=await prepare();
  const q=expectationFor('C11','r',['intervention','touch','one'],['changement','shape','one']);
  const j=compile(q,new Map([['touch',original.id]])), duplicate=structuredClone(q);
  const other=compile(duplicate,new Map([['touch',original.id]]));
  r.offer(b,[j,other],original,session(),[],false);
  const trial={action:original.p.command,command:original.id,author:'reader',source:b.o.observation_ref};
  const plan=world.predict(b,trial).investigation.programs;
  assert.equal(plan.length,1);
  r.record(other,true);
  r.record(j,false);
  const after=await board(b.rows,2);
  const out=world.observe({before:b,after,trial,credit:false});
  assert.equal(out.investigation.C11,false);
  assert.equal(world.knowledge.status(plan[0][0]).state,'refuted');
});

import { contextKey } from '../../src/gsa/research.mjs';
test('Equal shapes in different neighbourhoods are separate, even when their palette changes',()=>{
  const rows=Array.from({length:15},(_,i)=>Array.from({length:15},(_,j)=>
    i===2&&j%2===0?9:j===8&&i>=8&&i<=12?(i%2===0?5:9):2));
  const item={entity:{scale:1}};
  const subset=contextKey(rows,item,click(8,9));
  assert.notEqual(subset,contextKey(rows,item,click(6,2)));
  const swapped=rows[0].map((_,i)=>rows.map(r=>14-r[i]));
  assert.equal(subset,contextKey(swapped,item,click(9,8)));
});
test('The incumbent keeps an informative new context even if the abstract role was already tested',async()=>{
  const {world,b,r}=await prepare();
  const c=b.inputs[1], o=world.field.objects.find(o=>o.ink===3);
  world.options.context=true;
  r.seen.set(o.role.key+'/different',{yes:0,no:5});
  const log=[{effect:'still'},{effect:'still'}];
  assert.equal(r.seek(b,{id:key(c),p:{command:c,rule:'frontier'}},[],session(),log,true),undefined);
});
