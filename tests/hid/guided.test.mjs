import test from 'node:test';
import assert from 'node:assert/strict';
import { digest } from '../../scripts/unified/harness.mjs';
import { request, restore, session, signature, transition } from '../../scripts/hid/guided.mjs';
import { step } from '../../scripts/unified/hid-forks.mjs';

const start={level:1,levelsCompleted:0,state:'NOT_FINISHED',availableActionIds:[5,6],frame:[[2]]};
const end={...start,frame:[[3]],levelsCompleted:1,state:'WIN',frames:[[[2]],[[1]],[[3]]]};
const steps=[{level:1,action:5,after:signature(end),film:digest(end.frames)}];
const source={code:'T',opening:signature(start),steps,hash:digest(steps),levels:1,
  intents:[{method:'move',inference:{phase:'test',answer:'secret'},response:'secret',outcome:'secret'}]};
const vote={op:'revision',action:[5],index:1,rule:'mode',definition:{
  world:'Une commande peut agir en plusieurs temps.',principle:'Vérifier la dernière étape.',
  second:'Le déplacement précède la chute.',exception:'Un geste instantané peut ne rien animer.'},
  stance:'absent',contribution:'Fiche absente.',forecast:'Le mouvement doit précéder le crédit.'};
const proposal={op:'proposal',index:1,action:[5],visible:'Point isolé.',interest:'Tester son interaction.',
  prediction:'Passage à un.',rival:'Point fixe.',discriminator:'Compter après le mouvement.'};
const oracle={op:'oracle',index:1,lines:[]};
const result={op:'assessment',index:1,verdict:'partial',observation:'Le compteur augmente.',update:'Mouvement inconnu.'};
const synthesis={op:'synthesis',index:2,model:'Point mobile possible.',principles:'Modèle conditionnel.',
  limits:'Autre effet compatible.',experiments:'Comparer sans impulsion.'};
function make(changes={}) {
  const log=[];
  const src={source,initial:start,oracle:()=>({file:'none',available:false}),persist:e=>log.push(e.type),
    dispatch:async r=>{assert.deepEqual(r,{type:'action',actionId:5});log.push('sent');return end;},...changes};
  return {s:session(src),log};
}

test('Guided review hides the outcome, requires a pre-consultation proposal and never records human approval',async()=>{
  const {s,log}=make();
  assert(!JSON.stringify(s.view()).includes('secret'));
  await assert.rejects(s.run(oracle));
  await assert.rejects(s.run({...proposal,discriminator:''}));
  await assert.rejects(s.run({...proposal,index:2}));
  await s.run(proposal);
  await assert.rejects(s.run(vote));
  await s.run(oracle);
  await assert.rejects(s.run({...vote,stance:'supports'}));
  await assert.rejects(s.run({...vote,action:[6,1,2]}));
  await s.run(vote);
  const auto={op:'autoAgree',index:1,parent:s.previous,author:'Codex'};
  await assert.rejects(s.run({...auto,parent:'old'}));
  await assert.rejects(s.run({...auto,author:'Yannick'}));
  await s.run(auto);
  const execute={op:'execute',index:1,agreement:s.previous};
  await assert.rejects(s.run({...execute,agreement:'old'}));
  const data=await s.run(execute);
  assert.deepEqual(log,['proposal','oracle','revision','autoAgree','sent','observation']);
  assert.deepEqual(data.distinct,{image:2,hash:digest([[1]])});
  assert.equal(data.won,1);
  await assert.rejects(s.run(execute));
  await assert.rejects(s.run(synthesis));
  await s.run(result);
  await s.run(synthesis);
  assert.equal(s.phase,'closed');
  await assert.rejects(s.run(synthesis));
  const report=s.report();
  assert.deepEqual(report.events[3].scope,['codex']);
  await restore(make().s,report);
  const tampered=structuredClone(report);
  tampered.events[0].interest='copied';
  await assert.rejects(restore(make().s,tampered));
  await assert.rejects(restore(make().s,{...report,events:report.events.slice(1)}));
});

test('Exposure and source are preserved and a divergent native result cannot be re-labelled as success',async()=>{
  const {s,log}=make({oracle:()=>({file:'paper',available:true,first:2,last:3,sha256:'a'.repeat(64),excerpt:'local only'}),
    dispatch:async()=>start});
  assert.equal(s.report().head.blind,false);
  await s.run(proposal);
  const consultation=await s.run({...oracle,lines:[2,3]});
  assert.equal(consultation.excerpt,'local only');
  assert(!JSON.stringify(s.report()).includes('local only'));
  await assert.rejects(s.run(vote));
  await s.run({...vote,stance:'limits',contribution:'Seul le mouvement est prédit.'});
  await s.run({op:'autoAgree',index:1,parent:s.previous,author:'Codex'});
  assert.deepEqual(s.report().events.at(-1).scope,['codex','oracle']);
  await assert.rejects(s.run({op:'execute',index:1,agreement:s.previous}),/diverged/);
  await assert.rejects(s.run(result));
  assert(!log.includes('observation'));
});
test('Host recovery and clicks are distinct, an absent intermediate image stays absent',()=>{
  for(const host of ['reset','undo']) assert.deepEqual(request([host]),{type:host});
  assert.deepEqual(request([6,0,0]),{type:'action',actionId:6,data:{x:0,y:0}});
  assert.deepEqual(step([6,0,0],start),{action:6,point:{x:0,y:0}});
  assert.throws(()=>step([6,-1,0],start));
  assert.throws(()=>step([2],start));
  assert.throws(()=>request(['next']));
  assert.equal(transition(start,{...end,frames:[end.frame]}).distinct,null);
});
