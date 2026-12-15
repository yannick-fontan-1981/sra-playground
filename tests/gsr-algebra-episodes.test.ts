import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NativeReasoningMemory } from '../src/logos-engine/v6-reasoning-memory.ts';
import { contrasts, type Trial } from '../src/sic/algebra/contrasts.ts';
import { episodes } from '../src/sic/algebra/episodes.ts';
import { projectTransition } from '../src/sic/algebra/transition.ts';

const {click} = JSON.parse(readFileSync(new URL('./fixtures/gsr-algebra/protocol.json', import.meta.url), 'utf8'));
const scope = 'one:epoch:1';
const trials: Trial[] = click.x.map((x: number, i: number) => ({
  source: 'trial/' + (i + 1), scope, revision: i + 1, command: 'ACTION6', role: 'cell',
  before: { color: click.initial, x, neighbor: click.neighbor[i] }, outcome: click.result[i],
}));

test('lot 01 conflicts survive every prefix, duplicate and permutation', () => {
  const lookup = episodes([...trials,trials[0]!].reverse());
  for (let asOf = 0; asOf <= trials.length; asOf++) {
    const prefix = lookup({scope,asOf}).trials;
    assert.deepEqual(prefix,trials.slice(0,asOf));
    assert.deepEqual(contrasts(prefix,scope,asOf,28),contrasts(trials,scope,asOf,28));
    for (const outcome of [3,4]) {
      const q = {scope, asOf, outcome, before:{x:2}};
      assert.deepEqual(lookup(q),episodes(trials.slice(0,asOf))(q));
      assert.deepEqual(lookup(q).trials,prefix.filter(t => t.outcome === outcome && t.before.x === 2));
    }
  }
  assert.throws(() => episodes([...trials,{...trials[0]!,outcome:4}]), /Conflicting source/);
});

test('typed effects, missing measurements, repeated variables and distinct roles', () => {
  const outcomes = [false,0,'0',undefined,true];
  const data = outcomes.map((outcome,i) => ({
    ...trials[i]!, outcome, before:{a:i,b:i%2}, role:i===3?'other':'cell',
  }));
  const q = {scope, asOf:5};
  const v = {variable:'p'};
  for (const mode of ['scan','indexed'] as const) {
    const lookup = episodes(data,mode);
    for (const outcome of [false,0,'0',true]) assert.deepEqual(
      lookup({...q,outcome}).trials.map(t=>t.outcome),[outcome]);
    assert.equal(lookup({...q,unreadable:true}).trials[0]?.role,'other');
    assert.equal(lookup({...q,unreadable:false}).trials.length,4);
    assert.equal(lookup({...q,role:'cell',unreadable:true}).trials.length,0);
    assert.equal(lookup({...q,command:'ACTION5'}).trials.length,0);
    assert.equal(lookup({...q,before:{missing:0}}).trials.length,0);
    assert.deepEqual(lookup({...q,before:{a:v,b:v}}).trials,data.slice(0,2));
    assert.throws(()=>lookup({...q,asOf:-1}));
  }
});

test('a revision gap stays empty, equal revision ties use the source, and epochs never mix', () => {
  const first = trials[0]!, later = trials[3]!, alternate = {...later,source:'alternate'};
  const q = {scope,asOf:4};
  const next = {...first,scope:'one:epoch:2',outcome:0};
  const lookup = episodes([later,next,alternate,first]);
  assert.deepEqual(lookup({...q,asOf:3}).trials,[first]);
  assert.deepEqual(lookup(q).trials,[first,alternate,later]);
  assert.deepEqual(lookup({...q,scope:next.scope}).trials,[next]);
  assert.deepEqual(lookup({...q,scope:'other'}).trials,[]);
});

test('reconstruct a view from restored Logos traces without changing the native snapshot', () => {
  const memory = new NativeReasoningMemory({clock:()=>1});
  for (const t of trials.slice(0,3)) memory.nativeTrace(scope,'trial',t);
  const old = memory.dynamicState();
  const recover = () => episodes(memory.dynamicState().traces.map(t => t.body));
  const q = {scope,asOf:8};
  const original = recover()(q);
  for (const t of trials.slice(3)) memory.nativeTrace(scope,'trial',t);
  assert.equal(recover()(q).trials.length,8);
  memory.restoreDynamic(JSON.parse(JSON.stringify(old)));
  assert.deepEqual(recover()(q),original);
  assert.deepEqual(memory.dynamicState(),old);
  assert.equal(original.trials.length,3);
  memory.close();
});

test('a derived view owns measurements and never exposes mutable evidence', () => {
  const before = {x:1};
  const lookup = episodes([{...trials[0]!,before}]);
  before.x = 99;
  const q = {scope,asOf:1,before:{x:1}};
  const {trials:result} = lookup(q);
  assert.equal(result[0]?.before.x,1);
  assert.ok(Object.isFrozen(result[0]) && Object.isFrozen(result[0]!.before));
  result.pop();
  assert.equal(lookup(q).trials.length,1);
});

test('only contiguous native transitions within one session and level bind evidence', () => {
  const stamp = (revision:number, epoch=1, session='one') => ({
    observation_ref:session + ':epoch:' + epoch + ':revision:' + revision + ':frame:same',
    revision,level_epoch:epoch,levels_completed:epoch-1,state:'IN_PROGRESS',
  });
  const t = {before:stamp(2),after:stamp(3),command:{action_ref:'ACTION6',data:{x:5,y:0}}};
  const measure = {role:'cell', before:{color:1}, outcome:1};
  const p = projectTransition(t,measure);
  assert.equal(p.status,'observed');
  assert.equal(p.issued,'ACTION6:5,0');
  assert.equal(p.trial.scope,scope);
  assert.equal(p.trial.outcome,1);
  assert.deepEqual(JSON.parse(p.trial.source),[t.before.observation_ref,t.after.observation_ref]);
  assert.equal(episodes([p.trial])({scope,asOf:2}).trials.length,0);
  assert.equal(projectTransition({...t,after:stamp(4)},measure).status,'gap');
  assert.equal(projectTransition({...t,after:stamp(3,2)},measure).status,'boundary');
  assert.equal(projectTransition({...t,after:{...stamp(3),state:'WIN'}},measure).status,'boundary');
  assert.equal(projectTransition({...t,after:stamp(3,1,'two')},measure).status,'unbound');
  assert.equal(projectTransition({...t,command:{action_ref:'ACTION6',data:{}}},measure).status,'unbound');
});
