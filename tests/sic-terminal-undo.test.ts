import assert from 'node:assert/strict';
import test from 'node:test';
import { NativeV6Runtime } from '../src/logos-engine/v6-native-runtime.ts';
import { sicObservedGameOver } from '../src/logos-engine/v6-native-types.ts';
import type { NativeFamily, NativePublicObservation } from '../src/logos-engine/v6-native-types.ts';
import { preparedEffectsId } from '../src/sic/test-prepared-effects.ts';
import { BrowserV6Agent } from '../src/runtime/v6-agent.ts';
import type { V6AgentSnapshot } from '../src/runtime/v6-agent.ts';
import { V6AgentService } from '../src/runtime/v6-agent-service.ts';
import { toV6PublicObservation, v6FrameHash } from '../src/runtime/v6-agent-protocol.ts';
import type { V6AgentOperation, V6AgentTransport } from '../src/runtime/v6-agent-protocol.ts';
import type { GameObservation } from '../src/runtime/browser-games.ts';

// Public packets and an injected family isolate the recovery contract. These
// tests contain no game kernel, official map, author route or arena win claim.
function publicBoard(pixel = 0, changes: Partial<GameObservation> = {}): GameObservation {
  const frame = Array.from({ length: 64 }, () => Array<number>(64).fill(0));
  frame[10]![10] = pixel;
  return { gameCode: 'PUBLIC-UNDO', frame, frames: [frame], state: 'NOT_FINISHED',
    availableActionIds: [1, 2], canUndo: false, canSelectLevel: false,
    level: 1, levelCount: 3, levelsCompleted: 0, defaultFps: 10, ...changes };
}

async function nativePacket(board: GameObservation, sequence: number): Promise<NativePublicObservation> {
  const packet = toV6PublicObservation(board, sequence);
  return { frame_rows: packet.frame, frame_packet: packet.frames, level: packet.level,
    levels_completed: packet.levelsCompleted, state: packet.state, step_index: packet.stepIndex,
    available_action_refs: packet.availableActionIds.map(id => `ACTION${id}`),
    frame_hash: await v6FrameHash(packet.frame) };
}

function recoveryRig(options: { sic?: boolean; maxActions?: number; maxActiveMs?: number } = {}) {
  let acquired = 0, observed = 0;
  const family: NativeFamily = {
    id: preparedEffectsId,
    propose(_observation, _rows, inputs) {
      const command = inputs.find(input => input.action_ref === 'ACTION1') ?? inputs[0];
      if (!command) return null;
      const actions = acquired === 0 ? [command, command] : [command];
      return { status: 'proposed', kind: preparedEffectsId, actions, steps: actions.map(() => ({})),
        ...(options.sic === false ? {} : { sicLocalDecision: { strategy: 'compare_public_input' } }) };
    },
    before: () => ({ admitted: true, reason: 'current_public_packet' }),
    after: () => ({ matched: true, seal_prefix: false, reason: 'observed_public_return' }),
    record: () => { acquired++; return { events: [] }; },
    state: () => ({ acquired }), restore: value => { acquired = Number(value.acquired); },
  };
  const observer: NativeFamily = {
    id: 'public_undo_passive_test', propose: () => null,
    before: () => ({ admitted: false, reason: 'observer_only' }),
    after: () => ({ matched: null, seal_prefix: true, reason: 'observer_only' }),
    record: () => ({ events: [] }),
    observePublicOutcome: () => { observed++; },
    state: () => ({ observed }), restore: value => { observed = Number(value.observed); },
  };
  const backend = new NativeV6Runtime({ families: [family, observer],
    sourceDigest: 'public-terminal-undo-contract', maxPointOccurrences: 32, now: () => 0 });
  const service = new V6AgentService(() => backend);
  const sessionId = 'public-terminal-undo';
  const budgets = { targetLevels: 3, levelActionCaps: [6, 6, 6], maxActions: options.maxActions ?? 6,
    levelActiveTimeCapsMs: Array<number>(3).fill(options.maxActiveMs ?? 85_000) };
  const entry = publicBoard(), preceding = publicBoard(1, { canUndo: true });
  async function acquire(terminal: Partial<GameObservation> = { state: 'GAME_OVER' }) {
    const first = await service.handle({ type: 'init', sessionId, sequence: 0, budgets,
      observation: toV6PublicObservation(entry, 0) });
    assert.ok(first.ticket);
    await assert.rejects(service.handle({ type: 'undo_action', sessionId, sequence: 0,
      observation: toV6PublicObservation(entry, 0) }), /outstanding command/);
    const second = await service.handle({ type: 'advance', sessionId, sequence: 1,
      ticketId: first.ticket.id, executionMs: 1, observation: toV6PublicObservation(preceding, 1) });
    assert.ok(second.ticket, 'the confirmed first primitive must retain its committed second ticket');
    const stopped = await service.handle({ type: 'advance', sessionId, sequence: 2,
      ticketId: second.ticket.id, executionMs: 1,
      observation: toV6PublicObservation(publicBoard(2, { canUndo: true, ...terminal }), 2) });
    return { first, second, stopped };
  }
  return { backend, service, sessionId, budgets, entry, preceding, acquire,
    learned: () => ({ acquired, observed }) };
}

test('terminal Undo restores the preceding acquired prefix, retains fatal evidence and issues a fresh alternative ticket', async () => {
  const rig = recoveryRig();
  const { second, stopped } = await rig.acquire();
  assert.equal(stopped.reason, sicObservedGameOver);
  assert.equal(stopped.snapshot.canUndoAction, true);
  assert.equal(stopped.snapshot.actions, 2);
  assert.equal(stopped.snapshot.activeSeconds, 0.002);
  assert.deepEqual(rig.learned(), { acquired: 2, observed: 2 });
  const fatal = Object.values(rig.backend.inspectKnowledge().nodes).find(node => node.component === 'public_fatal_choice');
  assert.ok(fatal, 'the real terminal return must have its own retained refutation');

  const restored = await rig.service.handle({ type: 'undo_action', sessionId: rig.sessionId, sequence: 2,
    observation: toV6PublicObservation(rig.preceding, 2) });
  assert.equal(restored.kind, 'boundary');
  assert.equal(restored.command, null);
  assert.equal(restored.ticket, null);
  assert.equal(restored.snapshot.canUndoAction, false);
  assert.equal(restored.snapshot.actions, 2, 'Undo never refunds an acquired native action');
  assert.equal(restored.snapshot.activeSeconds, stopped.snapshot.activeSeconds, 'Undo never resets the active clock');
  assert.deepEqual(rig.backend.inspectKnowledge().nodes[fatal.id], fatal);
  await assert.rejects(rig.service.handle({ type: 'undo_action', sessionId: rig.sessionId, sequence: 2,
    observation: toV6PublicObservation(rig.preceding, 2) }), /acquired boundary/);

  const next = await rig.service.handle({ type: 'resume', sessionId: rig.sessionId, sequence: 2 });
  assert.deepEqual(rig.learned(), { acquired: 1, observed: 1 }, 'the earlier selected and passive acquisitions survive');
  assert.ok(next.ticket);
  assert.equal(next.ticket.actionRef, 'ACTION2', 'the fatal command is excluded from the restored public state');
  assert.notEqual(next.ticket.id, second.ticket!.id);
  assert.notEqual(next.ticket.observationRef, second.ticket!.observationRef);
  await assert.rejects(rig.service.handle({ type: 'advance', sessionId: rig.sessionId, sequence: 3,
    ticketId: second.ticket!.id, executionMs: 1, observation: toV6PublicObservation(publicBoard(3), 3) }), /authorization/);
  const continued = await rig.service.handle({ type: 'advance', sessionId: rig.sessionId, sequence: 3,
    ticketId: next.ticket.id, executionMs: 1, observation: toV6PublicObservation(publicBoard(3), 3) });
  assert.equal(continued.snapshot.actions, 3);
  assert.equal(continued.snapshot.activeSeconds, 0.003);
});

test('terminal Undo verifies the restored public frame, scope, available commands and cumulative sequence', async () => {
  const rig = recoveryRig();
  await rig.acquire();
  const wrong = [
    await nativePacket(rig.entry, 2),
    await nativePacket({ ...rig.preceding, availableActionIds: [1] }, 2),
    await nativePacket({ ...rig.preceding, level: 2 }, 2),
    await nativePacket({ ...rig.preceding, levelsCompleted: 1 }, 2),
    await nativePacket({ ...rig.preceding, state: 'GAME_OVER' }, 2),
    await nativePacket(rig.preceding, 1),
  ];
  const before = rig.backend.inspectKnowledge().chain;
  for (const packet of wrong) {
    await assert.rejects(rig.backend.undoAction(packet, { yieldControl: async () => {} }), /observed board before the lost action/);
    assert.equal(rig.backend.snapshot().canUndoAction, true);
    assert.equal(rig.backend.inspectKnowledge().chain, before);
  }
  const restored = await rig.service.handle({ type: 'undo_action', sessionId: rig.sessionId, sequence: 2,
    observation: toV6PublicObservation(rig.preceding, 2) });
  assert.equal(restored.kind, 'boundary');
});

test('terminal Undo cannot be acquired from another owner, a level or score transition, a win, or an exhausted budget', async () => {
  const cases = [
    { label: 'other authority', options: { sic: false }, terminal: { state: 'GAME_OVER' } },
    { label: 'another level', options: {}, terminal: { state: 'GAME_OVER', level: 2 } },
    { label: 'changed score', options: {}, terminal: { state: 'GAME_OVER', levelsCompleted: 1 } },
    { label: 'win', options: {}, terminal: { state: 'WIN' } },
    { label: 'ordinary return', options: {}, terminal: { state: 'NOT_FINISHED' } },
    { label: 'action ceiling', options: { maxActions: 2 }, terminal: { state: 'GAME_OVER' } },
    { label: 'time ceiling', options: { maxActiveMs: 2 }, terminal: { state: 'GAME_OVER' } },
  ];
  for (const item of cases) {
    const rig = recoveryRig(item.options);
    const { stopped } = await rig.acquire(item.terminal);
    assert.equal(stopped.snapshot.canUndoAction, false, item.label);
    assert.equal(stopped.snapshot.actions, 2, item.label);
  }
});

function browserRig(options: { pauseBeforeUndo?: boolean; reset?: boolean; hostUndo?: boolean;
  nativeUndo?: boolean; omitUndo?: boolean; omitUndoCheck?: boolean;
  mutateAtUndo?: (current: GameObservation) => GameObservation } = {}) {
  const rig = recoveryRig(), operations: V6AgentOperation[] = [], actions: number[] = [];
  let current = rig.entry, history = [current], undos = 0, resets = 0, paused = false;
  let agent: BrowserV6Agent;
  const transport: V6AgentTransport = {
    async request(operation) {
      operations.push(operation);
      const result = await rig.service.handle(operation);
      return options.nativeUndo === false
        ? { ...result, snapshot: { ...result.snapshot, canUndoAction: false } } : result;
    },
    reset: () => assert.fail('recovery must retain its current native session'), dispose() {},
  };
  agent = new BrowserV6Agent({
    transport, getObservation: () => current, canDispatch: () => current.state === 'NOT_FINISHED',
    actionsPerLevel: 6, maxSessionActions: 6,
    ...(options.omitUndoCheck ? {} : { canUndoAction: () => options.hostUndo !== false && current.canUndo }),
    ...(options.omitUndo ? {} : { undoAction: async () => {
      undos++;
      history.pop();
      current = { ...history.at(-1)!, canUndo: history.length > 1 };
      return current;
    } }),
    ...(options.reset ? { canResetLevel: () => true, resetLevel: async () => {
      resets++; current = publicBoard(); history = [current]; return current;
    } } : {}),
    dispatch: async action => {
      assert.equal(current.state, 'NOT_FINISHED');
      actions.push(action.id);
      const opening = current.frame[10]![10] === 0;
      current = publicBoard(opening ? 1 : action.id === 1 ? 2 : 3, {
        state: !opening && action.id === 1 ? 'GAME_OVER' : 'NOT_FINISHED',
        canUndo: options.hostUndo !== false,
      });
      history.push(current);
      return { observation: current, executionMs: 1 };
    },
    onState(snapshot: V6AgentSnapshot) {
      if (snapshot.status !== 'acting' || !snapshot.message.startsWith('Undoing')) return;
      if (options.mutateAtUndo) current = options.mutateAtUndo(current);
      if (options.pauseBeforeUndo && !paused) { paused = true; agent.pause(); }
    },
  });
  return { ...rig, agent, actions, operations,
    result: () => ({ current, undos, resets }) };
}

test('BrowserV6Agent chooses public terminal Undo without Reset and can resume a pause before that Undo', async () => {
  for (const pauseBeforeUndo of [false, true]) {
    for (const omitUndoCheck of [false, true]) {
      const rig = browserRig({ pauseBeforeUndo, omitUndoCheck });
      await rig.agent.run(3);
      if (pauseBeforeUndo) {
        assert.equal(rig.agent.snapshot.status, 'paused');
        assert.equal(rig.result().current.state, 'GAME_OVER');
        assert.equal(rig.result().undos, 0);
        assert.equal(rig.agent.snapshot.canStep, true);
        await rig.agent.step();
      }
      assert.notEqual(rig.agent.snapshot.status, 'error', rig.agent.snapshot.message);
      assert.deepEqual(rig.actions, [1, 1, 2]);
      assert.equal(rig.result().undos, 1);
      assert.equal(rig.result().resets, 0);
      assert.equal(rig.agent.snapshot.actionCount, 3);
      assert.equal(rig.agent.snapshot.activeSeconds, 0.003);
      assert.deepEqual(rig.operations.map(operation => [operation.type, operation.sequence]),
        [['init', 0], ['advance', 1], ['advance', 2], ['undo_action', 2], ['resume', 2], ['advance', 3]]);
      assert.equal(new Set(rig.operations.map(operation => operation.sessionId)).size, 1);
      rig.agent.dispose();
    }
  }
});

test('BrowserV6Agent keeps Reset as fallback when public or native Undo is unavailable', async () => {
  for (const denied of [{ hostUndo: false }, { nativeUndo: false }, { omitUndo: true },
    { hostUndo: false, omitUndoCheck: true }]) {
    const rig = browserRig({ ...denied, reset: true });
    await rig.agent.run(4);
    assert.notEqual(rig.agent.snapshot.status, 'error', rig.agent.snapshot.message);
    assert.deepEqual(rig.actions, [1, 1, 1, 2]);
    assert.equal(rig.result().undos, 0);
    assert.equal(rig.result().resets, 1);
    assert.equal(rig.agent.snapshot.actions, 4);
    assert.equal(rig.operations.filter(operation => operation.type === 'reset_level').length, 1);
    assert.equal(rig.operations.filter(operation => operation.type === 'undo_action').length, 0);
    rig.agent.dispose();
  }
});

test('BrowserV6Agent stops without a recovery control and rejects a changed public board before Undo', async () => {
  const absent = browserRig({ hostUndo: false });
  await absent.agent.run(3);
  assert.equal(absent.result().current.state, 'GAME_OVER');
  assert.equal(absent.agent.snapshot.canStep, false);
  assert.equal(absent.result().undos, 0);
  assert.equal(absent.result().resets, 0);
  assert.equal(absent.actions.length, 2);
  absent.agent.dispose();
  for (const mutateAtUndo of [
    (current: GameObservation) => ({ ...current, gameCode: 'OTHER' }),
    (current: GameObservation) => ({ ...current, level: 2 }),
    (current: GameObservation) => ({ ...current, levelsCompleted: 1 }),
    (current: GameObservation) => ({ ...current, availableActionIds: [1] }),
    (current: GameObservation) => ({ ...current, ...publicBoard(9, { state: 'GAME_OVER', canUndo: true }) }),
  ]) {
    const rig = browserRig({ mutateAtUndo });
    await rig.agent.run(3);
    assert.equal(rig.agent.snapshot.requiresNewSession, true);
    assert.equal(rig.result().undos, 0);
    assert.equal(rig.result().resets, 0);
    assert.equal(rig.actions.length, 2);
    rig.agent.dispose();
  }
});
