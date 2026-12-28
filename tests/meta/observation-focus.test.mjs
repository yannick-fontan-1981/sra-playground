import test from 'node:test';
import assert from 'node:assert/strict';
import {ObservationLab} from '../../src/gsa/observation-lab.mjs';
import {ObservationMemory} from '../../src/gsa/observation-episode.mjs';
import {accepts} from '../../src/gsa/observation-focus.mjs';
import initial from '../../docs/meta/M51-checkpoint.json' with {type:'json'};
import trial from '../../docs/meta/M56-checkpoint.json' with {type:'json'};
import failed from '../../docs/meta/M58-checkpoint.json' with {type:'json'};
import revised from '../../docs/meta/M59-checkpoint.json' with {type:'json'};
import active from '../../docs/meta/M61-checkpoint.json' with {type:'json'};

test('a further public reading is requested only on unresolved ambiguity',async()=>{
  const lab=new ObservationLab(initial.observations);
  assert.equal(await lab.expand(()=>assert.fail('premature request')),undefined);
  const {focus,...seed}=trial.observations;
  const expanded=new ObservationLab(seed);
  const index=new Map(seed.events.map((e,i)=>[e.source,{...e,detail:focus.readings[i].detail}]));
  const result=await expanded.expand(source=>index.get(source));
  assert.equal(result.phase,'shadow');
  assert.equal(result.inspected,128);
  assert.equal(expanded.audit().unresolved.length,1);
  const matches=result.winner.sources.map(s=>index.get(s));
  assert.deepEqual(matches[0].facts,matches[1].facts);
  assert.deepEqual(matches[0].view,matches[1].view);
  assert.equal(matches.filter(e=>accepts(result.winner.rule,e.view,e.detail)).length,1);
});
test('a negative transfer forces revision and a second independent confirmation',()=>{
  const lab=new ObservationLab(trial.observations);
  assert.equal(lab.reconsider(),undefined);
  const phases=failed.observations.focus.tests.map(e=>lab.confirm(e));
  assert.deepEqual(phases.slice(0,2),['adopted','withdrawn']);
  const previous=lab.focus().winner.rule;
  assert.equal(lab.reconsider().phase,'shadow');
  assert.notDeepEqual(lab.focus().winner.rule,previous);
  assert.deepEqual(lab.checkpoint(),revised.observations);
  assert.throws(()=>lab.confirm(failed.observations.focus.tests[0]));
  for(const t of active.observations.focus.tests)lab.confirm(t);
  assert.equal(lab.focus().phase,'adopted');
  assert.deepEqual(lab.checkpoint(),active.observations);
  assert.deepEqual(new ObservationMemory(active).checkpoint(),active);
});
test('a permuted public frame and duplicate confirmation are rejected at restart',()=>{
  const a=structuredClone(active.observations);
  a.focus.readings.reverse();
  assert.throws(()=>new ObservationLab(a),/mismatched/);
  const b=structuredClone(active.observations);
  b.focus.tests.push(b.focus.tests[0]);
  assert.throws(()=>new ObservationLab(b),/confirmation/);
});
