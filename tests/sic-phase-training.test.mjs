import test from 'node:test';
import assert from 'node:assert/strict';
import { measurePhaseWitness, compareMeasuredPhase, readPhaseWitness } from '../src/sic/observed-phase-witness.ts';
import { searchSubgoalPolicies } from '../scripts/sic-subgoal-search.mjs';
import { trainPhasePolicies } from '../scripts/sic-phase-training.mjs';

test('a return measured in either direction binds both appearances to the same control, site and receipt',()=>{
  for(const on of [true,false]){
    const sample=measurePhaseWitness(2,9,'current',on?'A':'B',on?'B':'A',on);
    assert.equal(readPhaseWitness(sample,2,9,'current','A'),false);
    assert.equal(readPhaseWitness(sample,2,9,'current','B'),true);
    for(const [control,site,ref,view] of [[3,9,'current','B'],[2,8,'current','B'],[2,9,'old','B'],[2,9,'current','C']])
      assert.equal(readPhaseWitness(sample,control,site,ref,view),undefined);
    assert.equal(compareMeasuredPhase(sample,2,9,'current','A',true,()=>true),false);
    assert.equal(compareMeasuredPhase(sample,2,9,'current','B',true,()=>false),true);
    assert.equal(compareMeasuredPhase(undefined,2,9,'current','B',true,()=>false),false);
    assert.equal(compareMeasuredPhase(sample,2,9,'current','B',true,()=>false,'features'),false);
  }
  assert.equal(measurePhaseWitness(2,9,'current','A','A',true),undefined);
});

test('the search can join two neutral mutations, but declines transfer after a regression',()=>{
  const result=searchSubgoalPolicies({axes:{open:[false,true],close:[false,true]},initial:{open:false,close:false},
    budget:2,training:[1],transfer:{a:[1],b:[-1]},run:(p,world)=>({won:world===1?p.open&&p.close:!p.open,
      actions:1,violations:0,trace:'go'})});
  assert.equal(result.population.length,4);
  assert.equal(result.population[result.best].generation,2);
  assert.equal(result.validation.b.lost,1);
  assert.equal(result.accepted,false);
});

test('the same seed reproduces the phase tournament and its separate validation cases',()=>{
  const result=trainPhasePolicies(64,130);
  assert.deepEqual(result,trainPhasePolicies(64,130));
  assert.equal(result.population.length,18);
  assert.equal(result.validation.delay.violations,0);
  assert.equal(result.validation.handoff.violations,0);
  assert.equal(result.accepted,true);
});


test('the next cycle replays failures, protects old wins and stops the exhausted search',()=>{
  const result=trainPhasePolicies(128,130,8,4);
  assert.ok(result.history.length>=2);
  const [first,second]=result.history;
  assert.equal(second.previousFailures,first.total-first.wins);
  assert.equal(second.total,first.total+second.fresh);
  assert.ok(second.wins>=first.wins);
  assert.equal(result.history.at(-1).repaired,0);
});
