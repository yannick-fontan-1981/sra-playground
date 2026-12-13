import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';
import { BrowserV6Agent } from '../../../../src/runtime/v6-agent.ts';
import { V6AgentService } from '../../../../src/runtime/v6-agent-service.ts';
import { V6_REFERENCE_COMMIT } from '../../../../src/runtime/v6-agent-protocol.ts';
import { createNativeV6Runtime } from '../../../../src/logos-engine/v6-native-runtime.ts';
import { defaultRecoveryPack } from '../../../../src/sic/active-recovery.ts';
import { room } from './rooms.mjs';
const base = new URL(
  '../../../../reference/v6/' + V6_REFERENCE_COMMIT + '/source/agents/yf_arc3_v6/',
  import.meta.url,
);
const load = async (path) => JSON.parse(await readFile(new URL(path, base), 'utf8'));
const [common, strategy] = await Promise.all([
  load('laya_proto/common_frontier_policy.drm.json'),
  load('morphology_policy/strategy.drm'),
]);

export async function run(
  code,
  config,
  { single = false, control = true, broken = false, cap = 50, exposed = true } = {},
) {
  const service = new V6AgentService((recovery) => createNativeV6Runtime({ common, strategy }, { recovery }));
  const host = config ? room(code, ...config) : null;
  const games = createGameDispatcher(async () => {
    throw Error('legacy');
  });
  let current = host ? host.observe() : await games.dispatch({ type: 'load', code });
  let pending;
  const steps = [],
    tickets = new Set();
  const transport = {
    async request(op) {
      if (op.observation)
        assert.deepEqual(Object.keys(op.observation).sort(), [
          'availableActionIds',
          'frame',
          'frames',
          'level',
          'levelsCompleted',
          'palette',
          'state',
          'stepIndex',
        ]);
      if (op.type === 'advance') assert.equal(op.ticketId, pending.id);
      const result = await service.handle(structuredClone(op));
      pending = result.ticket;
      return structuredClone(result);
    },
    reset() {},
    dispose() {},
  };
  const agent = new BrowserV6Agent({
    transport,
    recoveryConfiguration: () => ({ ...defaultRecoveryPack, solver: 'sic' }),
    getObservation: () => current,
    canDispatch: () => true,
    onState() {},
    actionsPerLevel: cap,
    ...(control
      ? {
          canUndoAction: () => exposed && current.canUndo,
          async undoAction() {
            assert.ok(current.canUndo);
            steps.push({ undo: true, level: current.level });
            current = host ? host.undo() : await games.dispatch({ type: 'undo' });
            if (broken) current.frame[0][0] ^= 1;
            return current;
          },
        }
      : {}),
    async dispatch(action) {
      assert.equal(action.id, 6);
      assert.deepEqual(action.data, pending.data);
      assert.ok(pending.nativeExecutionDigest && !tickets.has(pending.id));
      tickets.add(pending.id);
      steps.push({
        level: current.level,
        at: pending.observationRef,
        xy: [action.data.x, action.data.y],
        index: pending.actionIndex,
      });
      current = host
        ? host.click(action.data)
        : await games.dispatch({ type: 'action', actionId: 6, data: action.data });
      return { observation: current, executionMs: 1 };
    },
  });
  while (current.state === 'NOT_FINISHED' && agent.snapshot.canRun && steps.length < 40) {
    const n = steps.length;
    await agent.run(single ? 1 : 16);
    if (single) assert.ok(steps.length - n <= 1);
    if (steps.length === n || ['error', 'stopped'].includes(agent.snapshot.status)) break;
  }
  const snap = agent.snapshot;
  const trace = snap.trace;
  if (!broken) {
    assert.notEqual(snap.status, 'error', snap.message);
    assert.equal(snap.actionCount, steps.length);
    assert.equal(snap.sequence, tickets.size);
    const outcomes = trace.filter((e) => e.kind === 'actual_outcome');
    const undos = trace.filter((e) => e.kind === 'action_undo');
    assert.equal(outcomes.length, tickets.size);
    assert.equal(undos.length, steps.length - tickets.size);
    let last, restored;
    for (const step of steps) {
      if (step.undo) {
        const receipt = undos.shift();
        assert.equal(receipt.cause, 'sic_reversible_probe');
        assert.equal(receipt.before_observation_ref, last.after);
        assert.equal(last.decision, 'undo');
        restored = receipt.observation_ref;
        continue;
      }
      const actual = outcomes.shift();
      assert.equal(actual.family, 'sic_compare_conditional_effects');
      assert.equal(actual.index, step.index);
      const d = trace.find(
        (e) => e.kind === 'sic_resolution_observation' && e.observation_ref === actual.observation_ref,
      )?.facts.conditional;
      assert.equal(d.before, step.at);
      if (restored) {
        assert.equal(step.at, restored);
        assert.notEqual(restored, last.before);
        assert.ok([last.before, last.after].every((ref) => d.evidence.includes(ref)));
        assert.deepEqual(d.models, [Number(last.model)]);
        assert.equal(step.index, 0);
        step.reused = true;
        restored = null;
      }
      step.models = d.models;
      last = actual.undoReview;
      if (last) step.review = { choice: last.decision, ...last.costs };
      delete step.at;
    }
    assert.ok(!restored);
  }
  agent.dispose();
  return {
    code,
    config,
    state: current.state,
    credits: current.levelsCompleted,
    count: steps.length,
    steps,
    ...(broken ? { status: snap.status, message: snap.message } : {}),
  };
}
