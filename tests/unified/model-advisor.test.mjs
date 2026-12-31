import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {ModelAdvisor,allowProposal,modelPolicy,completeProjection} from '../../src/gsa/factors/model-advisor.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {createLearner} from '../../src/gsa/knowledge/atlas/learner.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {algebraSource,modelSource} from '../../scripts/unified/algebra-source.mjs';

test('A historical pilot imports no atlas, opt-in imports audited operators only',()=>{
  const code=`
    import assert from 'node:assert/strict';
    import {registerHooks} from 'node:module';
    import {algebraSource,modelSource} from './scripts/unified/algebra-source.mjs';
    let ops=0;
    registerHooks({load(url,ctx,next){
      if(url.startsWith('node:'))return next(url,ctx);
      const path=url.split('/src/').at(-1);
      if(!algebraSource(path)){
        assert(modelSource(path,'factoredmodelobserver'));
        assert(!modelSource(path,'factoredcontactstakes'));
        ops++;
      }
      return next(url,ctx);
    }});
    const {configuration}=await import('./src/gsa/factors/agent.mjs');
    assert.equal(configuration('factoredcontactstakes').readModel,false);
    assert.equal(ops,0);
    const {ModelAdvisor}=await import('./src/gsa/factors/model-advisor.mjs');
    const c=new ModelAdvisor(configuration('factoredmodelobserver'));
    assert(ops>=92);console.log(ops);
  `;
  const n=execFileSync(process.execPath,['--input-type=module','-e',code],{encoding:'utf8'});
  assert(Number(n.trim())>=92);
  for(const entry of ['oracles.mjs','../facts.mjs','catalogue.mjs?x','expected.mjs','games.json',
    'knowledge.json','mechanisms.ts','..','data/fixtures.json']){
    const key='gsa/knowledge/atlas/'+entry;
    assert(!algebraSource(key)&&!modelSource(key,'factoredmodelobserver'));
  }
  assert(!modelSource('gsa/knowledge/atlas/learner.mjs','factoredcontactstakes'));
});
test('Unpaired commits, unsolicited goals and unfunded comparisons are rejected',()=>{
  const r=createLearner(modelPolicy);
  const frame=Array.from({length:15},()=>Array(15).fill(0));
  const input={frame,menu:[1,2,3,4],remaining:8};
  assert.throws(()=>r.consider({...input,goal:{}}));
  assert.throws(()=>r.commit({command:{d:1}}));
  assert.throws(()=>r.debit(1));
  r.consider(input);
  for(const bad of [0,1.5,-1,Number.MAX_SAFE_INTEGER])assert.throws(()=>r.debit(bad));
  const before=r.effort().effort.edges;
  r.debit(7);
  r.commit({command:{d:1}});
  assert.throws(()=>r.debit(1));
  r.receive({credit:false,frame,menu:input.menu});
  r.boundary({host:'undo'});
  r.consider(input);
  assert(r.effort().effort.edges<=before-7);
  r.boundary({host:'reset'});
  r.consider(input);
  assert(r.effort().effort.edges<=before-7);
  r.commit({command:{d:3}});
  r.receive({credit:true});
  r.boundary();
  r.consider(input);
  assert.equal(r.effort().effort.edges,before);
});
const proof={project:{intent:'complete',length:2},continuing:true,cost:{branches:4},
  evidence:{scope:{horizon:2,states:[{},{}]}},trajectory:{ops:[1,1]}};
const proposal={command:{d:1},proof};
const scene={o:{available_action_refs:['ACTION1','ACTION2'],levels_completed:0},rows:[[0,1],[0,1]],left:2};
function logger(log){
  return {
    effort:()=>({effort:initialEffort(),branches:4}),
    consider(arg){log.push(['consider',arg]);return proposal},
    commit(arg){log.push(['commit',arg])},
    receive(arg){log.push(['receive',arg]);return {aligned:false}},
    boundary(arg){log.push(['boundary',arg])}
  };
}
test('Frame, menu and budget precede the decision. Only the actual command is learned',()=>{
  const log=[];
  const p=new ModelAdvisor(configuration('factoredmodelobserver'),()=>logger(log));
  p.before(scene);
  assert.equal(log.length,1);assert.deepEqual(Object.keys(log[0][1]),['frame','menu','remaining']);
  assert.notEqual(log[0][1].frame,scene.rows);
  assert.equal(p.arbitrate(undefined,x=>x,{busy:false,exhausted:true}),undefined);
  p.commit({action:{action_ref:'ACTION2'}});
  p.receive(scene);
  assert.deepEqual(log[1],['commit',{command:{d:2}}]);
  assert.deepEqual(Object.keys(log[2][1]).sort(),['credit','frame','menu']);
  assert.equal(p.stats.withheld,1);assert.equal(p.stats.issued,0);assert.equal(p.stats.outside,1);
  p.before(scene);
  p.commit({host:'undo'});p.receive(scene);
  assert.deepEqual(log.at(-1),['boundary',{host:'undo'}]);
  p.before({...scene,o:{...scene.o,state:'GAME_OVER'}});
  p.commit({host:'reset'});p.receive(scene);
  assert.deepEqual(log.at(-1),['boundary',{host:'reset'}]);
});
test('An advertised intention does not replace a simulation or cancel a protected decision',()=>{
  const active=configuration('factoredmodelcontinuity'),context={verified:true};
  assert(completeProjection(proposal,2));
  assert(!completeProjection(proposal,1));
  assert(!completeProjection({proof:{...proof,evidence:{}}},2));
  const plan={relation:'responseTo'};
  assert(allowProposal(plan,context,true,undefined,active));
  assert(!allowProposal(plan,context,false,undefined,active));
  for(const key of ['continued','study','trialInference','movement','course','experiment','agreement',
    'delivery','receipt','classification','possibleEnd','instrumental','inference','transactionProof'])
    assert(!allowProposal({...plan,[key]:true},context,true,{nomination:true},active));
  assert(!allowProposal(undefined,{busy:true},true,undefined,active));
  const p=new ModelAdvisor(active,()=>logger([]));
  p.before(scene);
  assert(p.arbitrate(undefined,x=>x,{busy:false,exhausted:true}));
  p.commit({action:{action_ref:'ACTION1'}});
  p.receive({...scene,o:{...scene.o,levels_completed:1}});
  assert.equal(p.stats.issued,1);
  assert.equal(p.stats.own,1);
  assert.equal(p.stats.solved,0);
});
