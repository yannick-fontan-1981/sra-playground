import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { CausalTemporalAccess } from '../src/sic/causal-temporal-access.ts';
import { CausalTemporalBelief } from '../src/sic/causal-temporal-evidence.ts';
import { agentInput, initialState, publicFrame, step } from '../scripts/sic-p14-causal/environment.mjs';
import { families, generateCorpus, generateScenario, seededDraw, transformScenario } from '../scripts/sic-p14-causal/generator.mjs';

const fixture = JSON.parse(readFileSync(new URL('./fixtures/sic-p14-causal-renewal.json', import.meta.url), 'utf8'));
const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
function subjectFor(spec, world = 0, variant = 'universal') {
  const { budget, initialFrame, ...task } = agentInput(spec, world);
  return new CausalTemporalAccess(task, budget, initialFrame, variant);
}
function matchingTruth(law, world) {
  return ['kind', 'effectControl', 'delay', 'width', 'period', 'phase', 'service']
    .every(key => world[key] === undefined || JSON.stringify(law[key]) === JSON.stringify(world[key]));
}
function shape(spec, id) {
  const action = spec.public.actions.find(value => value.id === id);
  return [action.kind, action.control === undefined ? -1 : spec.public.controls.indexOf(action.control),
    action.value ?? -1, action.duration];
}

function execute(spec, { world = 0, variant = 'universal', prefix = [] } = {}) {
  const subject = subjectFor(spec, world, variant);
  let state = initialState(spec, world);
  const played = [];
  for (const action of prefix) {
    const result = step(spec, state, action);
    assert.equal(result.receipt.accepted, true);
    subject.consume(action, result.frames);
    state = result.state;
    played.push({ action, receipt: result.receipt, frames: result.frames });
  }
  const checkpoint = structuredClone(state), prefixHash = hash(played), decisions = [];
  while (state.status === 'RUNNING' && state.actions < spec.budget.actions && state.time < spec.budget.ticks) {
    const decision = subject.decide();
    if (!decision?.action) break;
    const result = step(spec, state, decision.action);
    if (!result.receipt.accepted) break;
    decisions.push(decision);
    played.push({ action: decision.action, receipt: result.receipt, frames: result.frames });
    subject.consume(decision.action, result.frames);
    state = result.state;
  }
  return { subject, state, checkpoint, prefixHash, decisions, played };
}

test('the physical causal law survives longer public command histories in every family', () => {
  const corpus = generateCorpus({ count: 14, negativeCount: 0, seed: 26112914 });
  const draw = seededDraw(918271);
  const covered = new Set();
  for (const { spec } of corpus.positive) for (let world = 0; world < spec.worlds.length; world++) {
    const { budget, initialFrame, ...task } = agentInput(spec, world);
    const belief = new CausalTemporalBelief(task, initialFrame);
    let state = initialState(spec, world);
    const actions = task.actions.filter(action => action.kind !== 'cross');
    covered.add(spec.worlds[world].kind);
    for (let index = 0; index < 24; index++) {
      const action = actions[draw(actions.length)];
      const result = step(spec, state, action.id);
      assert.equal(result.receipt.accepted, true);
      belief.consume(action.id, result.frames);
      state = result.state;
      // Private truth is consulted only by this assertion, after subject consumption.
      assert.ok(belief.alternatives.some(alternative => matchingTruth(alternative.law, spec.worlds[world])),
        `${spec.id}, world ${world}, command ${index}: true causal account was discarded`);
      for (const alternative of belief.alternatives) assert.equal(alternative.state.time, state.time);
    }
  }
  assert.deepEqual([...covered].sort(), ['delay', 'expiry', 'held', 'next-command', 'periodic', 'queue', 'stages']);
});

test('an unobserved gate keeps rivals that a reliable closed gate excludes', () => {
  const spec = generateScenario('stages', seededDraw(19));
  const { budget, initialFrame, ...task } = agentInput(spec);
  const missing = structuredClone(initialFrame), closed = structuredClone(initialFrame);
  missing.channels[task.channels.gate] = null;
  closed.channels[task.channels.gate] = 0;
  const unknown = new CausalTemporalBelief(task, missing), observed = new CausalTemporalBelief(task, closed);
  assert.ok(unknown.alternatives.length > observed.alternatives.length);
  assert.ok(unknown.alternatives.some(a => a.state.gate === 1));
  assert.ok(observed.alternatives.every(a => a.state.gate === 0));
});

test('a two-tick preparation is acquired only in the final returned frame', () => {
  const spec = generateScenario('delay', seededDraw(117));
  const preparation = spec.public.actions.find(action => action.kind === 'prepare');
  preparation.duration = 2;
  spec.public.prepareSteps = 2;
  const { budget, initialFrame, ...task } = agentInput(spec);
  const belief = new CausalTemporalBelief(task, initialFrame);
  const result = step(spec, initialState(spec), preparation.id);
  assert.deepEqual(result.frames.map(frame => frame.prepared), [0, 1]);
  belief.consume(preparation.id, result.frames);
  assert.ok(belief.alternatives.length > 0);
  assert.ok(belief.alternatives.every(alternative => alternative.state.prepared === 1));
  assert.equal(belief.latest.prepared, 1);
});

test('delay and next-command worlds expose the same input and decision until a discriminating return', () => {
  const spec = generateScenario('ambiguous', seededDraw(84));
  assert.deepEqual(agentInput(spec, 0), agentInput(spec, 1));
  const learners = [subjectFor(spec, 0), subjectFor(spec, 1)];
  assert.deepEqual(learners[0].decide(), learners[1].decide());
  const controller = spec.public.controls[spec.worlds[0].effectControl];
  const activate = spec.public.actions.find(action => action.kind === 'set' && action.control === controller && action.value === 1);
  let states = spec.worlds.map((_, world) => initialState(spec, world));
  const first = states.map(state => step(spec, state, activate.id));
  assert.deepEqual(first[0].frames, first[1].frames);
  first.forEach((result, world) => learners[world].consume(activate.id, result.frames));
  assert.deepEqual(learners[0].decide(), learners[1].decide());
  states = first.map(result => result.state);
  const wait = spec.public.actions.find(action => action.kind === 'wait' && action.duration === 1);
  const delay = spec.worlds.find(world => world.kind === 'delay').delay;
  let last;
  for (let i = 1; i < delay; i++) {
    last = states.map(state => step(spec, state, wait.id));
    last.forEach((result, world) => learners[world].consume(wait.id, result.frames));
    states = last.map(result => result.state);
  }
  assert.notDeepEqual(last[0].frames, last[1].frames);
  assert.ok(learners.every((learner, world) => learner.belief.alternatives.some(a => matchingTruth(a.law, spec.worlds[world]))));
});

test('search states remain cumulatively charged across repeated decisions', () => {
  const spec = generateScenario('delay', seededDraw(99));
  spec.budget.states = 12;
  const subject = subjectFor(spec);
  let previous = 0;
  for (let i = 0; i < 4; i++) {
    subject.decide();
    assert.ok(subject.explored >= previous);
    assert.ok(subject.explored <= spec.budget.states);
    assert.equal(subject.remaining().states, spec.budget.states - subject.explored);
    previous = subject.explored;
  }
  assert.equal(subject.explored, spec.budget.states);
});

test('the subject boundary contains no scenario selector, true law or private state', () => {
  const corpus = generateCorpus();
  for (const { spec } of [...corpus.positive, ...corpus.negative]) {
    const input = agentInput(spec);
    assert.deepEqual(Object.keys(input).sort(), ['actions', 'bounds', 'budget', 'channels', 'controls',
      'crossDuration', 'initialFrame', 'prepareSteps']);
    for (const forbidden of ['worlds', 'world', 'family', 'seed', 'negative', 'expected', 'effectControl']) assert.equal(forbidden in input, false);
    const changed = { ...spec, id: 'unrelated-label', seed: 987654321, family: 'unrelated-label', expected: 'unrelated-label' };
    assert.deepEqual(agentInput(changed), input);
    assert.deepEqual(input.bounds, corpus.positive[0].spec.public.bounds);
  }
});

test('opaque renaming and action reordering preserve the complete chosen command sequence', () => {
  const corpus = generateCorpus({ count: 7, negativeCount: 0, seed: 26112814 });
  for (const family of ['delay', 'held', 'queue']) {
    const spec = corpus.positive.find(item => item.spec.family === family).spec;
    const transformed = transformScenario(spec, 2);
    const first = execute(spec), second = execute(transformed);
    assert.equal(first.state.status, second.state.status, family);
    assert.deepEqual(first.played.map(row => shape(spec, row.action)), second.played.map(row => shape(transformed, row.action)), family);
    assert.equal(first.state.time, second.state.time, family);
  }
});

test('exchanging opaque controller identities preserves successful access', () => {
  const corpus = generateCorpus({ count: 7, negativeCount: 0, seed: 26112814 });
  for (const family of ['delay', 'held', 'queue']) {
    const spec = corpus.positive.find(item => item.spec.family === family).spec;
    const first = execute(spec), second = execute(transformScenario(spec, 1));
    assert.equal(first.state.status, 'CROSSED', family + ' original');
    assert.equal(second.state.status, 'CROSSED', family + ' exchanged');
  }
});

test('reissuing a known queued effect wins the remaining window after the other controller closed it', () => {
  const before = execute(fixture.spec, { variant: fixture.baselineVariant, prefix: fixture.prefixActions });
  const after = execute(fixture.spec, { variant: fixture.candidateVariant, prefix: fixture.prefixActions });
  assert.equal(before.prefixHash, after.prefixHash, 'same public executed prefix');
  assert.deepEqual(before.checkpoint, after.checkpoint, 'same physical checkpoint');
  assert.equal(after.checkpoint.time, 16);
  assert.equal(after.checkpoint.prepared, 1);
  assert.deepEqual(after.checkpoint.controllers, [1, 0]);
  assert.equal(fixture.spec.budget.ticks - after.checkpoint.time, 3);
  assert.equal(before.state.status, 'RUNNING', 'historical pruning misses the feasible deadline without risking a crossing');
  assert.equal(shape(fixture.spec, before.decisions[0].action)[0], 'inspect');
  assert.equal(after.state.status, 'CROSSED', 'candidate must actually play the crossing');
  assert.equal(after.state.time, fixture.expectedCrossingTime);
  assert.deepEqual(shape(fixture.spec, after.decisions[0].action).slice(0, 3), ['set', 0, 1]);
  assert.ok(after.played.at(-1).receipt.crossing.success);
  let witness = structuredClone(after.checkpoint);
  for (const action of fixture.witnessActions) witness = step(fixture.spec, witness, action).state;
  assert.equal(witness.status, 'CROSSED');
  assert.equal(witness.time, after.state.time);
});
