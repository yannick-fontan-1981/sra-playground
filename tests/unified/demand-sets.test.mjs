import assert from 'node:assert/strict';
import test from 'node:test';
import {hypothesisSets,conditionalVisits,acquired} from '../../src/gsa/factors/demand-sets.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

test('absence of a measurement is not evidence of a missing prerequisite',()=>{
  const partial=hypothesisSets(['a','b','c'],[{effect:true,yes:['a'],no:['c']},
    {effect:false,yes:['a'],no:['c']}]);
  assert.deepEqual(partial.list.map(t=>t.mask),[2,3]);
  assert.equal(partial.possible(['a']).likelihood,0);
  assert.ok(partial.possible(['b']).informative>0);
  assert.equal(partial.possible(['a','b']).likelihood,1);
  assert.equal(partial.refuted,6);
  assert.equal(hypothesisSets(Array.from({length:10},(_,i)=>i)).list.length,1024);
  assert.equal(hypothesisSets(['a','a']),undefined);
  assert.equal(hypothesisSets(['a'],[{effect:false,yes:['a']}]).possible([]),undefined);
});
test('facts may be accumulated, or lost before another event starts',()=>{
  const s=hypothesisSets(['a','b','c']);
  assert.deepEqual(acquired(s,['a'],[{acquire:['b']},{acquire:['c']}]),['a','b','c']);
  assert.deepEqual(acquired(s,['a'],[{acquire:['b']},{keep:['b'],acquire:['c']}]),['b','c']);
});
const branch=new Map([
  ['origin',[{to:'goal',action:'ask'},{to:'x',action:'left'},{to:'y',action:'right'}]],
  ['x',[{to:'origin',action:'leave'}]],['y',[{to:'origin',action:'leave'}]]
]);
const supplies=new Map([['x',['p']],['y',['q']]]);
test('a useful detour can return to the very same place in a changed condition',()=>{
  const z=hypothesisSets(['p','q'],[],[{needs:['p','q'],weight:2}]);
  const visit=left=>conditionalVisits(branch,'origin','goal',z,supplies,[],left);
  const best=visit(5);
  assert.equal(best.path.length,5);assert.equal(best.extra,4);
  assert.equal(best.rating.compatible,4);assert.equal(best.paths,4);
  assert.equal(visit(1).path.length,1);
  assert.equal(conditionalVisits(branch,'origin','goal',z,supplies,[],0),undefined);
  assert.equal(conditionalVisits(branch,'origin','goal',z,supplies,[],5,{limit:1}).cut,true);
});
test('a negative result at a destination rules out a retry under an identical condition',()=>{
  const s=hypothesisSets(['p','q'],[{yes:['p'],effect:false}]);
  const path=conditionalVisits(branch,'origin','goal',s,supplies,['p'],5);
  assert.deepEqual(path.path.map(x=>x.action),['right','leave','ask']);
  assert.equal(conditionalVisits(branch,'origin','goal',s,supplies,['p'],2).paths,0);
  const both=hypothesisSets(['p','q'],[{yes:['p'],effect:false},{yes:['p','q'],effect:false}]);
  assert.equal(conditionalVisits(branch,'origin','goal',both,supplies,[],10),undefined);
});
test('the contact planner works without speculation about the requirements',()=>{
  assert.deepEqual(configuration('factoredconditionalarrivalwithoutconditionalarrival'),configuration('factoredcontactintent'));
});

import {exercise,tasks} from '../../scripts/unified/conditional-arrival-lab.mjs';
test('the form of evidence is kept distinct from a sufficient condition',()=>{
  const conditions=tasks();
  assert.equal(conditions.length,1024);
  for(const mechanism of ['exactlyOne','transient']){
    const t={mechanism};
    const joint=exercise(t),revision=exercise(t,undefined,{opportunity:true});
    assert.equal(joint.tracked,1);
    assert.equal(joint.won,0);
    assert.equal(revision.won,1);
    assert.ok(revision.revised&&revision.steps<joint.steps);
    assert.equal(revision.correct,1);
  }
});
test('a premature appearance is compatible with rejection and subsequent recovery',()=>{
  const t=exercise({mechanism:'premature'},undefined,{opportunity:true});
  assert.equal(t.refusals,1);
  assert.ok(t.refutedSets>0);
  assert.equal(t.announced,2);
  assert.equal(t.won,1);
});
test('absence of feedback need not prevent a useful preparation',()=>{
  const t=exercise({mechanism:'invisible',tr:5,scale:4,style:1},undefined,{opportunity:true});
  assert.equal(t.won,1);
  assert.equal(t.revised,0);
});

import {guardedVisit} from '../../src/gsa/factors/demand-sets.mjs';
test('a reversible question budgets the refused action and the return trip',()=>{
  const s=hypothesisSets(['p','q'],[],[{needs:['p','q'],weight:2}]);
  const plan=left=>guardedVisit(branch,'origin','goal',s,supplies,['p'],left);
  assert.equal(plan(4).immediate,true);
  assert.equal(plan(4).reserve,3);
  assert.equal(plan(4).path.length,1);
  assert.equal(plan(3).immediate,false);
  assert.deepEqual(plan(3).path.map(t=>t.action),['right','leave','ask']);
  assert.ok(guardedVisit(branch,'origin','goal',s,supplies,['p'],5,3).expanded<=3);
});
test('the quick question must not acquire a fact along the way',()=>{
  const graph=new Map([['x',[{action:'touch',to:'y'}]],['y',[{action:'ask',to:'end'}]]]);
  const s=hypothesisSets(['p','q']);
  const z=guardedVisit(graph,'x','end',s,supplies,['p'],9);
  assert.equal(z.immediate,false);
  assert.deepEqual(z.rating.conditions,['p','q']);
  assert.equal(z.reserve,undefined);
  assert.deepEqual(configuration('factoredreservedarrivalwithoutreservearrival'),configuration('factoredarrivalopportunity'));
});
