import assert from 'node:assert/strict';
import test from 'node:test';
import { createNativeBridge } from '../experiments/sic-blind-composition/native.mjs';
import { CausalTemporalAccess, type CausalBudget } from '../src/sic/causal-temporal-access.ts';
import type { CausalFrame, CausalTask } from '../src/sic/causal-temporal-evidence.ts';
import { generateCorpus, transformScenario } from '../scripts/sic-p14-causal/generator.mjs';
import { agentInput, initialState, step as physicalStep } from '../scripts/sic-p14-causal/environment.mjs';

type Signal = { view: string; outcome: 'win' | 'loss' | null };
type PublicInput = CausalTask & { budget: CausalBudget; initialFrame: CausalFrame };
type Decision = NonNullable<ReturnType<CausalTemporalAccess['decide']>>;

/**
 * Constructed interface tests, outside the development corpus quotas.
 * The two generated physical causes are retained. The public action card is
 * explicitly reduced to one tick per command, two preparation steps and 32 ticks.
 * This permits the COMPLETE public alphabet to fit the existing V6 bridge's
 * three-pixel view index. No reachable-state table or solution path is encoded.
 */
function constructedScenario(family: 'held' | 'queue', presentation: number) {
  const corpus = generateCorpus({ count: 7, negativeCount: 0, seed: 26112814 });
  const source = corpus.positive.find(({ spec }: { spec: { family: string } }) => spec.family === family)!.spec;
  const spec = presentation ? transformScenario(source, presentation) : structuredClone(source);
  spec.public.prepareSteps = 2;
  spec.public.crossDuration = 1;
  spec.public.actions = spec.public.actions.map((action: { duration: number }) => ({ ...action, duration: 1 }));
  spec.budget = { actions: 32, ticks: 32, states: 100000 };
  return spec;
}

/** Only a public action card, budget and opening frame enter this adapter. */
function nativeSubject(input: PublicInput) {
  const { budget, initialFrame, ...task } = structuredClone(input);
  for (const key of ['worlds', 'world', 'family', 'seed', 'id', 'expected', 'law']) {
    assert.equal(Object.hasOwn(task, key), false, 'Private scenario metadata crossed the agent boundary');
  }
  assert.equal(task.controls.length, 2);
  assert.ok(task.actions.every(action => action.duration === 1));
  const access = new CausalTemporalAccess(task, budget, initialFrame);
  const views: Record<string, { view: string }> = {};
  const viewKey = (time: number, first: number, second: number, gate: number | null, stage: number, prepared: number) =>
    JSON.stringify([time, first, second, gate, stage, prepared]);
  // Independent Cartesian alphabet: missing observations and all intermediate
  // stages are included even when a selected physical world never emits them.
  for (let time = 0; time <= budget.ticks; time++) for (const first of [0, 1]) for (const second of [0, 1]) {
    for (const gate of [0, 1, null]) for (const stage of [0, 1, 2]) {
      for (let prepared = 0; prepared <= task.prepareSteps; prepared++) {
        const view = viewKey(time, first, second, gate, stage, prepared);
        views[view] = { view };
      }
    }
  }
  assert.equal(Object.keys(views).length, 3564);
  function encode(frame: CausalFrame): Signal {
    assert.equal(frame.ref, `t:${frame.time}:c:${frame.time}`);
    const view = viewKey(frame.time, frame.controllers[task.controls[0]!]!, frame.controllers[task.controls[1]!]!,
      frame.channels[task.channels.gate]!, frame.channels[task.channels.stage]!, frame.prepared);
    assert.ok(Object.hasOwn(views, view));
    return { view, outcome: frame.status === 'CROSSED' ? 'win' : frame.status === 'FAILED' ? 'loss' : null };
  }
  function decode(signal: Signal): CausalFrame {
    assert.ok(Object.hasOwn(views, signal.view));
    const [time, first, second, gate, stage, prepared] = JSON.parse(signal.view);
    return { ref: `t:${time}:c:${time}`, time,
      controllers: { [task.controls[0]!]: first, [task.controls[1]!]: second },
      channels: { [task.channels.gate]: gate, [task.channels.stage]: stage }, prepared,
      status: signal.outcome === 'win' ? 'CROSSED' : signal.outcome === 'loss' ? 'FAILED' : 'RUNNING',
      score: signal.outcome === 'win' ? 1 : 0 };
  }
  assert.deepEqual(decode(encode(initialFrame)), initialFrame);
  const received = new Set([initialFrame.ref]);
  const played: { decision: Decision; frame: CausalFrame; before: CausalFrame }[] = [];
  let pending: Decision | undefined;
  const bridge = createNativeBridge({
    actions: task.actions.map(action => action.id), budget: { commands: budget.actions, states: budget.states },
    worlds: [{ start: encode(initialFrame).view, nodes: views }],
  }, {
    decide() {
      const decision = access.decide() ?? { stop: 'no_remaining_public_action' };
      if ('action' in decision && decision.action) {
        assert.ok(decision.evidence.every(ref => received.has(ref)), 'A decision used an unreceived observation');
        for (const prediction of decision.predictions) {
          assert.ok(prediction.evidence.every(ref => received.has(ref)), 'A forecast was promoted to an observation');
        }
        pending = structuredClone(decision);
      }
      return decision;
    },
    expects(signal: Signal) {
      if (!pending || !('action' in pending) || !pending.action) return false;
      const action = task.actions.find(action => action.id === pending!.action)!;
      const frame = decode(signal);
      return frame.time === access.belief.latest.time + action.duration;
    },
    record(signal: Signal) {
      assert.ok(pending && 'action' in pending && pending.action);
      const before = structuredClone(access.belief.latest), frame = decode(signal);
      const action = task.actions.find(action => action.id === pending!.action)!;
      assert.equal(frame.time, before.time + action.duration);
      assert.ok(!received.has(frame.ref), 'A sealed return must be new');
      // This call is reached through V6's after/record path, after a guarded
      // ticket actually returned. The physical simulator never calls consume.
      access.consume(action.id, [frame]);
      received.add(frame.ref);
      played.push({ decision: pending, before, frame });
      pending = undefined;
      return { received: true, beforeRef: before.ref, afterRef: frame.ref,
        receipt: { action: action.id, kind: action.kind, start: before.time, end: frame.time, accepted: true,
          crossing: action.kind === 'cross' ? { attempted: true, success: frame.status === 'CROSSED' } : null } };
    },
    checkpoint: () => null,
    restore() { throw new Error('This test requires one live V6 session and actual public returns'); },
  });
  return { bridge, access, played, received, encode, task, budget };
}

for (const [family, presentation] of [['held', 0], ['queue', 17]] as const) {
  test(`constructed ${family} process feeds P14/P09 through guarded V6 tickets and sealed public receipts`, async t => {
    const spec = constructedScenario(family, presentation);
    const input = agentInput(spec);
    const subject = nativeSubject(input);
    let state = initialState(spec), decision = await subject.bridge.start(), sealed = 0;
    const commands: string[] = [];
    while (decision?.action && sealed < spec.budget.actions) {
      assert.equal(decision.nativeTicket, true, 'The component must not execute a command without a V6 ticket');
      assert.equal(subject.access.commands, sealed);
      const observedBefore = structuredClone(subject.access.belief.latest);
      const actual = physicalStep(spec, state, decision.action);
      assert.equal(actual.receipt.accepted, true);
      assert.equal(actual.frames.length, 1);
      // A physical transition has happened but the subject has not acquired it:
      // neither the simulator state nor an oracle route is fed to the component.
      assert.deepEqual(subject.access.belief.latest, observedBefore);
      assert.equal(subject.access.commands, sealed);
      const result = await subject.bridge.advance(subject.encode(actual.frames[0]));
      assert.equal(result.nativeSealed, true);
      assert.equal(result.acquisition.received, true);
      assert.equal(result.acquisition.beforeRef, observedBefore.ref);
      assert.equal(result.acquisition.afterRef, actual.frames[0].ref);
      const { crossing, ...receipt } = actual.receipt;
      assert.deepEqual(result.acquisition.receipt, { ...receipt,
        crossing: crossing ? { attempted: crossing.attempted, success: crossing.success } : null });
      sealed++;
      commands.push(decision.action);
      state = actual.state;
      assert.equal(subject.access.commands, sealed);
      assert.deepEqual(subject.access.belief.latest, actual.frames[0]);
      assert.equal(subject.played.length, sealed);
      decision = result.decision;
    }
    assert.equal(state.status, 'CROSSED');
    assert.equal(state.score, 1);
    assert.equal(decision, null, 'A terminal public return must close the native episode');
    assert.equal(state.actions, sealed);
    assert.equal(state.time, sealed);
    assert.ok(sealed > 2 && sealed <= spec.budget.actions && state.time <= spec.budget.ticks);
    assert.ok(subject.access.explored <= spec.budget.states);
    assert.equal(subject.received.size, sealed + 1);
    const crossing = subject.played.at(-1)!;
    assert.ok('action' in crossing.decision && crossing.decision.action);
    assert.equal(subject.task.actions.find(action => action.id === crossing.decision.action)!.kind, 'cross');
    assert.equal(crossing.before.prepared, 2);
    assert.equal(crossing.frame.status, 'CROSSED');
    assert.equal(crossing.frame.channels[subject.task.channels.gate], 1);
    assert.equal(crossing.decision.composition.primitive, 'P09');
    assert.ok(crossing.decision.composition.commands.includes(crossing.decision.action));
    assert.ok(crossing.decision.predictions.length > 0);
    assert.ok(crossing.decision.predictions.every(prediction => prediction.validUntil >= crossing.frame.time
      && prediction.values.filter(value => value.time >= crossing.before.time).every(value => value.value === 1)));
    t.diagnostic(JSON.stringify({ scope: 'constructed scenario through native V6 tickets', family, presentation,
      nativeGameVictories: 0, constructedCrossings: 1, tickets: sealed, sealedReceipts: subject.played.length,
      ticks: state.time, expanded: subject.access.explored,
      commandKinds: commands.map(id => subject.task.actions.find(action => action.id === id)!.kind) }));
  });
}
