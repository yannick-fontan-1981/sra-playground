// One native Solve All from L1. Run with Node 24, without a pre-recorded prefix.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';
import { BrowserV6Agent } from '../../../../src/runtime/v6-agent.ts';
import { V6AgentService } from '../../../../src/runtime/v6-agent-service.ts';
import { V6_MAX_RUN_ACTIONS, V6_REFERENCE_COMMIT } from '../../../../src/runtime/v6-agent-protocol.ts';
import { createNativeV6Runtime } from '../../../../src/logos-engine/v6-native-runtime.ts';
import { defaultRecoveryPack } from '../../../../src/sic/active-recovery.ts';

// Like compare-source100, load the two local declarations used by the browser.
const base = new URL(
  '../../../../reference/v6/' + V6_REFERENCE_COMMIT + '/source/agents/yf_arc3_v6/',
  import.meta.url,
);
const load = async (path) => JSON.parse(await readFile(new URL(path, base), 'utf8'));
const [common, strategy] = await Promise.all([
  load('laya_proto/common_frontier_policy.drm.json'),
  load('morphology_policy/strategy.drm'),
]);

const code = process.argv[2];
const service = new V6AgentService((recovery) => createNativeV6Runtime({ common, strategy }, { recovery }));
const games = createGameDispatcher(async () => {
  throw Error('Unexpected legacy game');
});
let current = await games.dispatch({ type: 'load', code: code });
assert.deepEqual(
  [current.level, current.levelsCompleted, current.levelCount, current.availableActionIds],
  [1, 0, 6, [6]],
);
const recovery = { ...defaultRecoveryPack, solver: 'sic' };
const digest = (value) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const events = [];
let issued,
  limits,
  acquired = 0;
const initial = digest(current.frame);
const trajectory = createHash('sha256');

// Keep observations detached across the same strict service boundary in Node.
// Neither the game handle nor any diagnostic turn labels enter the solver.
const transport = {
  async request(operation) {
    if (operation.type === 'init') {
      assert.ok(!limits);
      limits = operation.budgets;
    }
    if (operation.observation) {
      assert.deepEqual(Object.keys(operation.observation).sort(), [
        'availableActionIds',
        'frame',
        'frames',
        'level',
        'levelsCompleted',
        'palette',
        'state',
        'stepIndex',
      ]);
      trajectory.update(JSON.stringify(operation.observation));
    }
    if (operation.type === 'advance') assert.equal(operation.ticketId, issued.id);
    const result = await service.handle(structuredClone(operation));
    if (operation.type === 'advance') acquired++;
    issued = result.ticket;
    return structuredClone(result);
  },
  reset() {},
  dispose() {},
};

const agent = new BrowserV6Agent({
  transport,
  recoveryConfiguration: () => recovery,
  getObservation: () => current,
  canDispatch: () => true,
  onState() {},
  canResetLevel: () => false,
  async resetLevel() {
    throw Error('Reset');
  },
  async dispatch(action) {
    const plan = agent.snapshot.trace.findLast((t) => t.kind === 'sic_native_plan');
    assert.equal(plan.authority, 'sicOnly');
    if (issued.actionIndex === 0) assert.equal(plan.observationRef, issued.observationRef);
    else {
      assert.equal(plan.observationRef, events.at(-1).plan);
      assert.equal(issued.actionIndex, events.at(-1).index + 1);
    }
    assert.ok(issued.nativeExecutionDigest);
    assert.equal(action.id, 6);
    assert.deepEqual(issued.data, action.data);
    const previous = current;
    current = await games.dispatch({ type: 'action', actionId: 6, data: action.data });
    events.push({
      level: previous.level,
      action: action.data,
      family: plan.family,
      ref: issued.observationRef,
      id: issued.id,
      index: issued.actionIndex,
      plan: plan.observationRef,
      digest: issued.nativeExecutionDigest,
      before: digest(previous.frame),
      after: digest(current.frame),
      credit: current.levelsCompleted,
    });
    console.log('action', events.length, previous.level, action.data, plan.family, current.levelsCompleted);
    return { observation: current, executionMs: 1 };
  },
});
while (current.state === 'NOT_FINISHED' && agent.snapshot.canRun && events.length < 50) {
  const n = events.length;
  await agent.run(process.argv[4] ? 1 : V6_MAX_RUN_ACTIONS);
  if (process.argv[4] || n === events.length || ['error', 'stopped'].includes(agent.snapshot.status)) break;
}
console.log(agent.snapshot.status, agent.snapshot.message, current.state, acquired);
assert.equal(acquired, events.length);
if (!process.argv[4]) {
  assert.equal(current.state, 'WIN');
  assert.equal(current.levelsCompleted, 6);
  assert.ok(events.every((e) => e.family === 'sic_compare_conditional_effects'));
  assert.equal(new Set(events.map((e) => e.id)).size, events.length);
}
const outcomes = agent.snapshot.trace.filter((e) => e.kind === 'actual_outcome');
assert.equal(outcomes.length, events.length);
for (const [i, ticket] of events.entries()) {
  const outcome = outcomes[i];
  assert.equal(outcome.sic_plan, 'sic-plan:' + ticket.plan);
  assert.equal(outcome.index, ticket.index);
  const decision = agent.snapshot.trace.find(e=>e.kind==='sic_resolution_observation'&&e.observation_ref===outcome.observation_ref)?.facts?.conditional;
  if(!decision)console.log('trace events', [...new Set(agent.snapshot.trace.map(t=>t.kind))].join(','));
  assert.equal(decision?.before, ticket.ref);
  assert.equal(decision?.after, outcome.observation_ref);
  if (!decision.boundary) assert.ok(Object.values(decision.verdicts).includes('confirmed'));
  ticket.review = decision;
}
console.log('outcomes', outcomes.length);

if (process.argv[3])
  (await import('node:fs')).writeFileSync(
    process.argv[3],
    JSON.stringify({ code, events, levelsCompleted: current.levelsCompleted, state: current.state }, null, 2) +
      '\n',
  );
agent.dispose();
