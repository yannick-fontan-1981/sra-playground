import {test} from 'node:test';
import assert from 'node:assert/strict';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {reachableCauses} from '../../src/gsa/knowledge/common/availability.mjs';
import {apparatus,example,center,laws} from '../../scripts/unified/access-arcade.mjs';
import {demo,tasks,shape} from '../../scripts/unified/access-arcade-draw.mjs';
import {exact} from '../../scripts/unified/access-arcade-examiner.mjs';
import {detached} from '../../scripts/unified/detached-model.mjs';
import {arms} from '../../scripts/unified/access-arcade-study.mjs';

function fixture(){
  const field={edges:[[1],[0,2],[1,3],[2,4],[3]].map(a=>a.map(to=>({to})))};
  const x={where:0,field,forbidden:new Map()};
  const one={closed:[2],opened:[4],controls:[1]},two={closed:[2],opened:[1],controls:[4]};
  return {x,one,two,cost:measure(initialEffort(),{direct:true})};
}
test('a mechanism behind its own condition is deferred, never pronounced impossible',()=>{
  for(const swap of [false,true]){
    const {x,one,two,cost}=fixture();
    const result=reachableCauses(x,swap?[one,two]:[two,one],cost);
    assert.equal(result.status,'one');
    assert.deepEqual(result.active,one);
    assert.equal(result.considered.length,2);
    assert.equal(cost.budget.walks,7);
    assert.equal(cost.budget.search,59998);
  }
});
test('two accessible interpretations stay live and unpaid exploration cannot pick a winner',()=>{
  for(const limit of [false,true]){
    const {x,one,two,cost}=fixture();
    x.field.edges[0].push({to:4});
    if(limit)cost.budget.search=1;
    const result=reachableCauses(x,[one,two],cost);
    assert.equal(result.status,limit?'limited':'several');
    assert.equal(result.active,undefined);
    assert(cost.budget.search>=0);
  }
});
test('the four demo laws have one opening, with and without geometrical transforms',()=>{
  for(const shift of [0,1,2,3,4,5,6,7]){
    const cases=laws.map(law=>({...example(law),motion:shift}));
    const screens=cases.map(t=>apparatus(t).observation());
    for(const view of screens){
      assert.deepEqual(view,screens[0]);
      assert.deepEqual(Object.keys(view).sort(),['frame','menu','remaining']);
    }
    const acts=[[1,1],[1,0],[2,0],[3,0],[4,0],[5,0],[6,0],[6,1],[6,2]];
    for(const s of cases){
      const w=apparatus(s),cmds=[];
      for(const p of acts){
        const command={d:6,p:center(s,p)};
        cmds.push(command);
        const reply=w.move(command);
        if(reply.credit){assert.deepEqual(reply,{credit:true});break}
      }
      const q=exact(s);
      assert.deepEqual(w.report(),q.check(cmds));
      if(s.law==='reciprocal')assert(w.report().credit);
      if(s.law==='inert')assert(!q.labels.reachable);
    }
  }
  assert.equal(tasks(demo()).length,16);
  assert.equal(shape(example('release')),shape(example('inert')));
});
test('the development example elicits its own need from pixels after a new offer',async()=>{
  const {createCommon}=await detached('conditioned');
  const reports={};
  for(const name of ['model','direct','reactive','unscreened']){
    const k=createCommon(arms[name]),m=apparatus(example()),steps=[];
    let elicited=false;
    while(!m.report().credit&&m.report().left>0){
      const input=m.observation(),a=k.consider(input);
      const issue=k.trace().proof.requests[0]?.information;
      if(issue?.priorAvailability?.status==='one')elicited=true;
      if(!a)break;
      assert.deepEqual(a,k.consider(input));
      k.commit({command:a.command});steps.push(a.command);
      k.receive(m.move(a.command));
    }
    reports[name]={steps,elicited,credit:m.report().credit};
  }
  assert(reports.model.elicited&&reports.model.credit);
  assert.deepEqual(reports.model,reports.direct);
  assert(!reports.unscreened.credit&&!reports.reactive.credit);
});
