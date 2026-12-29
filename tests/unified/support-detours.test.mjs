import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {preconditions} from '../../src/gsa/factors/speculative-surface.mjs';
import {fallback,selectTrial} from '../../src/gsa/factors/support-detours.mjs';
import {travel,crossing,optionsFor} from '../../scripts/unified/detour-lab.mjs';
import {ContactExperiments} from '../../src/gsa/factors/contact-experiments.mjs';

test('a failed test is paid from the actual stance before taking the remaining route',()=>{
  const q={graph:new Map([['3,2',[{to:'3,1'}]],['3,1',[{to:'4,1'}]],['4,1',[]]]),stances:['4,1']};
  const t={origin:[3,2],index:3};
  assert.equal(fallback(t,q,7),7);
  assert.equal(fallback(t,q,6),undefined);
  assert.equal(fallback({...t,origin:[2,3]},q,20),undefined);
});
test('an affordable fallback may justify a longer initial route',()=>{
  const plan=(d,cost,recovery,name='a')=>({route:{site:{name},commands:[d],support:1,rarity:1,cost},
    condition:{index:1},recovery});
  assert.equal(selectTrial([plan(3,4),plan(1,5,7)]).route.commands[0],1);
  assert.equal(selectTrial([plan(1,4,9),plan(2,6,8)]).route.commands[0],2);
  assert.equal(selectTrial([plan(1,5),plan(2,5,'','b')].map(t=>({...t,recovery:undefined}))),undefined);
  assert.ok(selectTrial([plan(1,5),plan(2,5)]));
});
test('every unknown permission precedes the terminal contact, repeated steps do not duplicate it',()=>{
  const s=scan(Array.from({length:6},()=>[0,0,2,2,3,3,6,0]));
  const r={rules:[{d:4,vector:[1,0]}],fits:(p,v)=>v===0};
  const body={mask:[[0,0]],x:1,y:3};
  const a=new Set([s.label([2,3]).i,s.label([4,3]).i]);
  const q={commands:[4,4,4,4,4]};
  assert.deepEqual(preconditions(s,body,r,q,a).map(t=>t.index),[0,2]);
  a.delete(s.label([4,3]).i);
  assert.equal(preconditions(s,body,r,q,a),undefined);
});
test('two hidden permissions can be revised independently after indistinguishable openings',()=>{
  for(const tr of [0,3,5,6]){
    const t={series:2,width:3,start:5,end:12,tr};
    const w=crossing(t);
    const p=new ContactExperiments(optionsFor('combine'));
    p.observe(w.initial,w.scene,{d:w.start},false);
    const choice=p.propose(w.scene,[1,2,3,4],42);
    assert.equal(choice.proof.premise.requirements.length,2);
    const runs=[0,1,2,3].map(permitted=>travel({...t,permitted},'combine'));
    for(const result of runs){
      assert.equal(result.won,1);
      assert.equal(result.late,0);
      assert.equal(result.entry,2);
      assert.equal(result.actions[0],choice.command.d);
      assert.ok(result.steps>=result.shortest);
    }
  }
});
test('the original comparison can be withdrawn or used with a changed scale',()=>{
  assert.ok(configuration('factoredroutedetours').routeDetours);
  assert.ok(!configuration('factoredroutedetourswithoutroutedetours').routeDetours);
  const t={start:5,end:12,width:13,size:2};
  for(const tr of [0,3]){
    const a=travel({...t,tr},'one'),b=travel({...t,tr},'combine');
    assert.ok(a.steps<2&&!a.won);assert.equal(b.won,1);
  }
});
