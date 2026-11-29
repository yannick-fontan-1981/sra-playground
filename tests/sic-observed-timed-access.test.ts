import assert from 'node:assert/strict';
import test from 'node:test';
import { composeObservedTimedAccess, type ObservedTimedAccess } from '../src/sic/observed-timed-access.ts';
import { P05AcquisitionLedger, type P05Observation, type P05PublicReturn } from '../src/sic/p05-acquisition.ts';
import { bindControlledPulse, createTemporalEvidence, inferControlledPulse, type ControlledPhaseSample } from '../src/sic/temporal-evidence.ts';
import { createNativeBridge } from '../experiments/sic-blind-composition/native.mjs';
import { qualifyHydraulicPrefix, reservedLoadAccessRank } from '../src/sic/observed-hydraulic-relay.ts';

test('reserved load reachability stays local to a free region and obstacle layout', () => {
  const bank = new Set([65, 66, 67, 68, 69, 70, 71, 132]);
  const rank = reservedLoadAccessRank(bank, [new Map([[66, 2], [67, 1]])], new Map([[66, 3]]), 0, 1);
  const pose = (holder: number, courier: number, reflectors: number[] = []) =>
    ({ actors: [holder, courier], loads: [66], reflectors, supports: [] });
  assert.equal(rank(pose(69, 65)), 0);
  assert.equal(rank(pose(69, 70)), 11);
  assert.equal(rank(pose(69, 71)), 11);
  assert.equal(rank(pose(69, 1)), 0);
  assert.equal(rank(pose(69, 65, [67])), 11);
  assert.equal(rank(pose(67, 65)), 11);
  assert.equal(rank(pose(69, 65)), 0);
});
import type { RelayState } from '../src/sic/observed-relay-plan.ts';

test('an observed hydraulic phase qualifies a crossing only while its controller remains held', () => {
  const bank: RelayState = { actors: [10, 20], loads: [], reflectors: [], supports: [] };
  const crossing = { actor: 0, action: 'step', before: bank, after: { ...bank, actors: [11, 20] }, projected: [] };
  const platforms = [{ cell: 11, control: 20, activeWhenPressed: true }];
  assert.deepEqual(qualifyHydraulicPrefix([crossing], platforms, 'measured-phase'), [crossing]);
  assert.equal(qualifyHydraulicPrefix([{ ...crossing, after: { ...bank, actors: [11, 21] } }],
    platforms, 'measured-phase'), undefined);
});

// The executor owns the cause and timing of the gate. The policy receives its returns only.
function room(epoch: string) {
  let tick = 0, position = 'start', reserve = 1, readyAt = Infinity;
  const observation = (): P05Observation => ({ ref: `${epoch}:${tick}`, epoch, tick, selected: 'body',
    subjects: [{ id: 'body', position: [position === 'exit' ? 1 : 0, 0] }],
    context: { floor: 'panel' }, reserve, remote: Number(tick >= readyAt) });
  const frame = () => ({ tick, ref: `${epoch}:clock:${tick}`, reliable: true, value: Number([2, 3].includes(tick % 5)) });
  function step(command: string) {
    const before = observation(), frames = [];
    if (command === 'press') {
      assert.equal(reserve, 1);
      reserve--;
      readyAt = tick + 3;
    }
    const duration = command === 'cross' ? 2 : 1;
    for (let i = 0; i < duration; i++) { tick++; frames.push(frame()); }
    if (command === 'cross' && frames.every(item => item.value === 1 && item.tick >= readyAt)) position = 'exit';
    const after = observation();
    const receipt: P05PublicReturn = { id: after.ref, kind: command === 'wait' ? 'wait' : 'command',
      command, before, after, elapsed: duration };
    return { frames, receipt };
  }
  return { observation, step, position: () => position, frame };
}

test('P05 acquisition and dated P14 evidence yield an executed two-tick P07 crossing via P09', () => {
  const ledger = new P05AcquisitionLedger({ maxLatency: 2 }), trial = room('probe'), control = room('control');
  for (const action of ['wait', 'wait', 'wait']) ledger.addReturn(control.step(action).receipt);
  for (const action of ['press', 'wait', 'wait']) ledger.addReturn(trial.step(action).receipt);
  const claim = ledger.claims()[0];
  assert.ok(claim);
  assert.equal(claim.delay, 2);
  assert.equal(claim.remoteDelta, 1);

  const world = room('play'), clock = createTemporalEvidence({ witnesses: 4 });
  clock.observe(world.frame());
  let moves = 6; // Both acquisition trials are real commands in the common budget.
  for (let i = 0; i < 22; i++) {
    clock.observe(world.step('wait').frames[0]!);
    moves++;
  }
  let explored = 0, pendingUntil: number | undefined;
  function input(): ObservedTimedAccess {
    const observation = world.observation();
    return { observation, position: world.position(), target: 'exit', activation: { command: 'press', from: 'start' },
      wait: 'wait', pendingUntil, enabled: observation.reserve ? ['press', 'wait', 'cross'] : ['wait', 'cross'],
      edges: [{ command: 'cross', from: 'start', to: 'exit', duration: 2, timed: true }], ledger,
      windowAt: tick => clock.predict(tick), budget: { commands: 64 - moves, states: 12_000, lastTick: 40 },
      chargeState: () => { if (explored >= 12_000) return false; explored++; return true; } };
  }
  const ablated = ledger.withoutReturn(claim.supportingReturnIds[0]!);
  assert.equal(composeObservedTimedAccess({ ...input(), ledger: ablated }).step, null);
  assert.equal(composeObservedTimedAccess({ ...input(), windowAt: () => undefined }).step, null);
  const played: string[] = [];
  while (world.position() !== 'exit' && moves < 64) {
    const at = input(), decision = composeObservedTimedAccess(at);
    assert.ok(decision.step);
    const { command, openingTicks } = decision.step;
    if (command === 'press') assert.ok(decision.evidence.includes(claim.supportingReturnIds[0]!));
    if (command === 'cross') {
      assert.equal(at.observation.remote, 1);
      assert.equal(openingTicks.length, 2);
      assert.ok(decision.evidence.some(ref => ref.startsWith('play:clock:')));
      for (const tick of openingTicks) {
        const partial = composeObservedTimedAccess({ ...at, budget: { ...at.budget, lastTick: openingTicks.at(-1)! },
          windowAt: next => next === tick ? undefined : at.windowAt(next) });
        assert.equal(partial.step, null);
      }
    }
    const result = world.step(command);
    if (command === 'press') pendingUntil = result.receipt.after!.tick + claim.delay;
    for (const frame of result.frames) clock.observe(frame);
    played.push(command);
    moves++;
  }
  assert.equal(world.position(), 'exit');
  assert.equal(played.filter(action => action === 'press').length, 1);
  assert.equal(played.at(-1), 'cross');
  assert.ok(explored < 12_000);
  assert.equal(composeObservedTimedAccess({ ...input(), position: 'start', chargeState: () => false }).explored, 0);
});

test('the composed crossing needs a real terminal return through V6 tickets', async () => {
  const ledger = new P05AcquisitionLedger({ maxLatency: 2 }), trial = room('probe'), control = room('control');
  for (const action of ['wait', 'wait', 'wait']) ledger.addReturn(control.step(action).receipt);
  for (const action of ['press', 'wait', 'wait']) ledger.addReturn(trial.step(action).receipt);
  const world = room('play'), frames = [world.frame()];
  for (let i = 0; i < 22; i++) frames.push(world.step('wait').frames[0]!);

  // Encode the public alphabet independently of the actual room timing.
  const views: Record<string, { view: string }> = {};
  const encode = (tick: number, position: string, reserve: number, remote: number, bits: number[]) =>
    JSON.stringify([tick, position, reserve, remote, bits]);
  for (let tick = 22; tick <= 40; tick++) for (const position of ['start', 'exit']) {
    for (const reserve of [0, 1]) for (const remote of [0, 1]) for (const bits of [[0], [1], [0, 0], [0, 1], [1, 0], [1, 1]]) {
      const key = encode(tick, position, reserve, remote, bits);
      views[key] = { view: key };
    }
  }
  const initial = encode(22, 'start', 1, 0, [world.frame().value]);
  let recent = initial, pendingUntil: number | undefined, issued: string | undefined, states = 0, actions = 0;
  const clock = createTemporalEvidence({ witnesses: 4 });
  for (const sample of frames) clock.observe(sample);
  const runtime = createNativeBridge({ actions: ['press', 'wait', 'cross'], budget: { commands: 36, states: 12_000 },
    worlds: [{ start: initial, nodes: views }] }, {
    decide() {
      const [tick, position, reserve, remote] = JSON.parse(recent);
      const observation: P05Observation = { tick, ref: `play:${tick}`, epoch: 'play', selected: 'body',
        subjects: [{ id: 'body', position: [position === 'exit' ? 1 : 0, 0] }], context: { floor: 'panel' }, reserve, remote };
      const decision = composeObservedTimedAccess({ observation, position, target: 'exit',
        activation: { command: 'press', from: 'start' }, pendingUntil, wait: 'wait',
        enabled: reserve ? ['press', 'wait', 'cross'] : ['wait', 'cross'],
        edges: [{ command: 'cross', from: 'start', to: 'exit', duration: 2, timed: true }], ledger,
        windowAt: next => clock.predict(next), budget: { commands: 36 - actions, states: 12_000, lastTick: 40 },
        chargeState() { if (states >= 12_000) return false; states++; return true; } });
      issued = decision.step?.command;
      return issued ? { action: issued } : { stop: 'no_verified_route' };
    },
    expects: ({ view }: { view: string }) => Object.hasOwn(views, view),
    record({ view }: { view: string }) {
      const [tick, , , , bits] = JSON.parse(view);
      for (let i = 0; i < bits.length; i++) {
        const at = tick + i + 1 - bits.length;
        clock.observe({ tick: at, ref: `play:clock:${at}`, reliable: true, value: bits[i] });
      }
      if (issued === 'press') pendingUntil = tick + ledger.claims()[0]!.delay;
      recent = view;
      actions++;
      return { received: true };
    },
    // The authored fixture stays in one service session without rehydration.
    checkpoint: () => null,
    restore() { throw new Error('The fixture must replay from public returns'); },
  });

  let decision = await runtime.start(), sealed = 0;
  while (decision?.action && sealed < 36) {
    assert.equal(decision.nativeTicket, true);
    const actual = world.step(decision.action);
    const { tick, reserve, remote } = actual.receipt.after!;
    const outcome = world.position() === 'exit' ? 'win' : null;
    const next = await runtime.advance({ view: encode(tick, world.position(), reserve, remote,
      actual.frames.map(frame => frame.value)), outcome });
    assert.equal(next.nativeSealed, true);
    sealed++;
    decision = next.decision;
  }
  assert.equal(world.position(), 'exit');
  assert.equal(actions, sealed);
  assert.ok(sealed > 1 && actions + 28 <= 64 && states <= 12_000);
});

for (const [driver, keeper, wait, cross, delay] of [
  ['left', 'right', 'wait', 'step', 2],
  ['copper', 'silver', 'look', 'advance', 3],
] as const) test(`two-controller P14 window feeds guarded P07/P09 access with ${driver}`, async () => {
  const before = { [driver]: false, [keeper]: true };
  function terrain(start: number, session: string, held = true) {
    let tick = start, position = 'bank', armedAt = Infinity;
    let controllers = { ...before, [keeper]: held };
    const read = (): ControlledPhaseSample => ({ tick, ref: `${session}:${tick}`, reliable: true, controllers: { ...controllers },
      value: Number(controllers[driver] && controllers[keeper] && tick >= armedAt && tick < armedAt + 3) });
    function execute(action: string) {
      if (action === driver) { controllers[driver] = true; armedAt = tick + 1 + delay; }
      if (action === keeper) controllers[keeper] = false;
      const result = Array.from({ length: action === cross ? 2 : 1 }, () => { tick++; return read(); });
      if (action === cross && result.every(sample => sample.value === 1)) position = 'exit';
      return result;
    }
    return { read, execute, position: () => position };
  }

  function trial(start: number, tag: string, action: string, held = true) {
    const world = terrain(start, tag, held);
    return [world.read(), ...world.execute(action), ...Array.from({ length: delay + 3 }, () => world.execute(wait)[0]!)];
  }
  const trials = [trial(3, 'a', driver), trial(11, 'b', driver),
    trial(3, 'quiet-a', wait), trial(11, 'quiet-b', wait),
    trial(3, 'rival', keeper), trial(11, 'released', driver, false)];
  const law = inferControlledPulse(trials, driver, before);
  assert.ok(law);
  assert.equal(law.delay, delay);
  assert.equal(law.width, 3);
  assert.equal(inferControlledPulse(trials, keeper, before), undefined);
  assert.equal(inferControlledPulse(trials.slice(0, 3), driver, before), undefined);
  const contradictory = trials[1]!.map((sample, index) => index === delay + 1 ? { ...sample, value: 0 } : sample);
  assert.equal(inferControlledPulse([trials[0]!, contradictory, ...trials.slice(2)], driver, before), undefined);

  const world = terrain(17, 'actual');
  const returns = [world.read(), ...world.execute(driver)];
  let observedPosition = 'bank';
  const route = (history = returns, preserves: Record<string, string> = { [wait]: 'wait-keeps-both', [cross]: 'cross-keeps-both' }) => {
    const { tick, ref, value } = history.at(-1)!;
    return composeObservedTimedAccess({ observation: { ref, tick, remote: value!, epoch: 'actual', selected: 'body',
      subjects: [], context: {}, reserve: 0 }, controlled: { law, returns: history, preserves },
      position: observedPosition, target: 'exit', wait, enabled: [wait, cross, keeper],
      edges: [{ command: keeper, from: 'bank', to: 'exit', duration: 1, timed: false },
        { command: cross, from: 'bank', to: 'exit', duration: 2, timed: true }],
      budget: { commands: 6, states: 128, lastTick: 25 },
    });
  };
  assert.equal(route(returns, { [wait]: 'wait-keeps-both' }).step, null);
  assert.equal(bindControlledPulse(law, [returns[0]!, { ...returns[1]!, controllers: { [driver]: true, [keeper]: false } }]), undefined);
  const encode = (sample: ControlledPhaseSample, position: string, bits: number[]) =>
    JSON.stringify([sample.tick, position, sample.controllers[driver], sample.controllers[keeper], bits]);
  const views: Record<string, {view: string}> = {};
  for (let tick = 18; tick <= 25; tick++) for (const position of ['bank', 'exit']) {
    for (const held of [true, false]) for (const bits of [[0], [1], [0, 0], [0, 1], [1, 0], [1, 1]]) {
      const view = JSON.stringify([tick, position, true, held, bits]);
      views[view] = { view };
    }
  }
  const bridge = createNativeBridge({ actions: [wait, cross, keeper], budget: {commands: 6, states: 128},
    worlds: [{ start: encode(world.read(), observedPosition, [world.read().value!]), nodes: views }] }, {
    decide() {
      const choice = route();
      if (!choice.step) return { stop: 'no_verified_route' };
      assert.ok(choice.evidence.includes(returns[1]!.ref));
      assert.ok(choice.evidence.includes('cross-keeps-both'));
      return { action: choice.step.command };
    },
    expects: ({ view }: {view: string}) => Object.hasOwn(views, view),
    record({ view }: {view: string}) {
      const [tick, position, active, held, bits] = JSON.parse(view);
      observedPosition = position;
      for (const [index, value] of (bits as number[]).entries()){
        const at = tick + index + 1 - bits.length;
        returns.push({ tick: at, value, ref: `actual:${at}`, reliable: true, controllers: { [driver]: active, [keeper]: held } });
      }
      return { received: true };
    },
    checkpoint: () => null,
    restore() { throw new Error('Unexpected rehydration of the fixture'); },
  });
  const commands = [];
  let decision = await bridge.start();
  while (decision?.action && commands.length < 6) {
    assert.equal(decision.nativeTicket, true);
    commands.push(decision.action);
    const samples = world.execute(decision.action);
    const result = await bridge.advance({ view: encode(samples.at(-1)!, world.position(), samples.map(sample => sample.value!)),
      outcome: world.position() === 'exit' ? 'win' : null });
    assert.equal(result.nativeSealed, true);
    decision = result.decision;
  }
  assert.deepEqual(commands, [...Array(delay).fill(wait), cross]);
  assert.equal(world.position(), 'exit');
  assert.equal(bindControlledPulse(law, returns.filter((_, i) => i !== 2)), undefined);
});
