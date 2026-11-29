import assert from 'node:assert/strict';
import test from 'node:test';
import { NativeV6Runtime } from '../src/logos-engine/v6-native-runtime.ts';
import { V6AgentService } from '../src/runtime/v6-agent-service.ts';
import { createNativeEffectComposer, nativeEffectComposerId, type NativeEffectOffer,
  type NativeEffectSituation } from '../src/sic/native-effect-composer.ts';
import type { NativeFamily, NativeObservation, NativeRows } from '../src/logos-engine/v6-native-types.ts';

const condition = (fact: string, value: boolean) => ({ fact, value });
const proofs = ['public-control-return', 'public-access-return', 'public-contact-return'];
function readSituation(observation: NativeObservation, rows: NativeRows): NativeEffectSituation {
  const [tick, access, armed, finished] = rows[0]!;
  return { scope: `public-epoch:${observation.level_epoch}`, tick: tick!, evidence: [...proofs, observation.observation_ref],
    facts: Object.fromEntries(Object.entries({ access: !!access, armed: !!armed, finished: !!finished })
      .map(([key, value]) => [key, { value, evidence: [observation.observation_ref] }])),
    goal: { id: 'observed_completion', conditions: [condition('finished', true)] } };
}
function fixtureOwners() {
  const calls: { owner: string; method: string }[] = [];
  const definitions = [
    { id: 'observed-contact', action: 'ACTION3', requires: [condition('armed', true)], writes: { finished: true }, proof: proofs[2]! },
    { id: 'observed-control', action: 'ACTION2', requires: [condition('access', true)], writes: { armed: true }, proof: proofs[0]! },
    { id: 'observed-access', action: 'ACTION1', requires: [condition('access', false)], writes: { access: true }, proof: proofs[1]! },
  ];
  const families = definitions.map(definition => {
    let records = 0;
    const family: NativeFamily = {
      id: definition.id,
      propose: () => null,
      effectOffers: observation => [{ id: definition.id, scope: `public-epoch:${observation.level_epoch}`,
        command: { action_ref: definition.action, data: {} },
        proposal: { status: 'proposed', kind: definition.id, actions: [{ action_ref: definition.action, data: {} }], steps: [{}] },
        requires: definition.requires, maintains: [], writes: definition.writes,
        confirmation: Object.entries(definition.writes).map(([fact, value]) => condition(fact, value!)),
        evidence: [definition.proof], reopen: ['observed_completion'] }],
      before: (_proposal, index, packet, observation) => {
        assert.equal(index, 0); calls.push({ owner: definition.id, method: 'before' });
        const situation = readSituation(observation, packet.frame_rows);
        return { admitted: definition.requires.every(test => situation.facts[test.fact]?.value === test.value), reason: 'original_owner_guard' };
      },
      after: () => { calls.push({ owner: definition.id, method: 'after' }); return { matched: true, seal_prefix: false, reason: 'original_owner_return' }; },
      record: (_before, _after, _command, _first, _second, _proposal, index) => {
        assert.equal(index, 0); records++; calls.push({ owner: definition.id, method: 'record' }); return { events: [] };
      },
      observePublicOutcome: () => { calls.push({ owner: definition.id, method: 'observe' }); },
      state: () => ({ records }), restore: state => { records = Number(state.records); },
    };
    return family;
  });
  return { families, calls };
}
function packet(tick: number, access: number, armed: number, finished: number) {
  const frame = Array.from({ length: 64 }, () => Array<number>(64).fill(0));
  frame[0]!.splice(0, 4, tick, access, armed, finished);
  return { frame, frames: [frame], level: 1, levelsCompleted: finished ? 1 : 0,
    state: finished ? 'WIN' : 'NOT_FINISHED', availableActionIds: [1, 2, 3], stepIndex: tick };
}

test('the native service releases and seals a three-owner P09 prefix through real WHY/ACT authority', async () => {
  const { families, calls } = fixtureOwners();
  const runtime = new NativeV6Runtime({ sourceDigest: 'p09-three-native-owners', maxPointOccurrences: 250, families,
    authorityPolicy: { provided_objective: { definition: 'Observe official completion' } },
    effectComposition: { readSituation, budget: { states: 100, commands: 8 } } });
  const service = new V6AgentService(() => runtime);
  let result = await service.handle({ type: 'init', sessionId: 'p09-prefix', sequence: 0,
    observation: packet(0, 0, 0, 0), budgets: { targetLevels: 1, levelActionCaps: [8] } });
  const actions: number[] = [], tickets: string[] = [];
  for (let index = 0; index < 3; index++) {
    assert.equal(result.kind, 'action', result.reason ?? 'missing native action');
    assert.ok(result.ticket);
    actions.push(Number(result.ticket.actionRef.slice(6))); tickets.push(result.ticket.id);
    result = await service.handle({ type: 'advance', sessionId: 'p09-prefix', sequence: index + 1,
      ticketId: result.ticket.id, observation: packet(index + 1, 1, Number(index >= 1), Number(index >= 2)), executionMs: 0.01 });
  }
  assert.deepEqual(actions, [1, 2, 3]);
  assert.equal(new Set(tickets).size, 3);
  assert.equal(result.snapshot.levelsCompleted, 1);
  assert.equal(result.snapshot.actions, 3);
  assert.equal(calls.filter(call => call.method === 'record').length, 3);
  assert.deepEqual(calls.filter(call => call.method === 'record').map(call => call.owner),
    ['observed-access', 'observed-control', 'observed-contact']);
  assert.deepEqual(families.map(family => family.state().records), [1, 1, 1]);
  for (const family of families) assert.equal(calls.filter(call => call.owner === family.id && call.method === 'observe').length, 2,
    'Every other owner receives the public return, while the executing owner records it once.');
  const prefix = result.snapshot.trace.filter(event => (event as { kind: string }).kind === 'sealed_prefix') as { family: string; acquired_actions: number }[];
  assert.deepEqual(prefix.map(value => [value.family, value.acquired_actions]), [[nativeEffectComposerId, 3]]);
  assert.ok(result.snapshot.graphChain);
});

test('an unknown contact composes its access preparation and then stops for its public return', async () => {
  const { families } = fixtureOwners();
  families[0]!.effectOffers = observation => [{ id: 'unknown-contact', scope: `public-epoch:${observation.level_epoch}`,
    command: { action_ref: 'ACTION3', data: {} },
    proposal: { status: 'proposed', kind: 'unknown-contact', actions: [{ action_ref: 'ACTION3', data: {} }], steps: [{}] },
    requires: [condition('armed', true)], maintains: [], writes: {}, confirmation: [],
    evidence: [proofs[2]!], reopen: ['observed_completion'], inquiry: true } satisfies NativeEffectOffer];
  const family = createNativeEffectComposer({ families, readSituation, budget: { states: 100, commands: 8 } });
  const observation = { level_epoch: 1, observation_ref: 'public:initial', available_action_refs: ['ACTION1', 'ACTION2', 'ACTION3'] } as NativeObservation;
  const proposal = await family.propose(observation, packet(0, 0, 0, 0).frame, [], 8);
  assert.ok(proposal);
  assert.deepEqual(proposal.effectSteps.map(step => step.owner), ['observed-access', 'observed-control', 'observed-contact']);
  assert.equal(proposal.effectSteps.at(-1)!.offer.inquiry, true);
  assert.equal(proposal.actions.length, 3);
  assert.ok(proposal.explored > 3, 'Both the solution search and the question search are charged.');
});

test('an exact game-clock wait can prepare a window without inventing a factual effect', async () => {
  const command = { action_ref: 'ACTION5', data: {} };
  const finish = { action_ref: 'ACTION3', data: {} };
  const family: NativeFamily = {
    id: 'measured-clock-owner', propose: () => null,
    effectOffers: () => [
      { id: 'wait', scope: 'public-epoch:1', command,
        proposal: { status: 'proposed', kind: 'wait', actions: [command], steps: [{}] },
        requires: [], maintains: [], writes: {}, confirmation: [], evidence: [proofs[0]!], reopen: ['window'] },
      { id: 'finish-in-window', scope: 'public-epoch:1', command: finish,
        proposal: { status: 'proposed', kind: 'finish', actions: [finish], steps: [{}] },
        requires: [], maintains: [], writes: { finished: true }, confirmation: [condition('finished', true)],
        window: { start: 3, end: 3, evidence: [proofs[1]!] }, evidence: [proofs[2]!], reopen: ['window'] },
    ],
    before: () => ({ admitted: true, reason: 'measured_tick' }),
    after: () => ({ matched: true, seal_prefix: false, reason: 'measured_tick' }),
    record: () => ({ events: [] }), state: () => ({}), restore() {},
  };
  const composer = createNativeEffectComposer({ families: [family], readSituation, budget: { states: 100, commands: 8 } });
  const before = { level_epoch: 1, observation_ref: 'tick:0', available_action_refs: ['ACTION5', 'ACTION3'] } as NativeObservation;
  const proposal = await composer.propose(before, packet(0, 0, 0, 0).frame, [], 8);
  assert.ok(proposal);
  assert.deepEqual(proposal.actions.map(command => command.action_ref), ['ACTION5', 'ACTION5', 'ACTION3']);
  const after = { ...before, observation_ref: 'tick:2' };
  const verdict = await composer.after(proposal, 0, before, after, packet(0, 0, 0, 0).frame, packet(2, 0, 0, 0).frame);
  assert.equal(verdict.matched, false, 'A wait returning two game ticks cannot confirm an exact one-tick law.');
  assert.equal(verdict.reason, 'effect_duration_contradicted');
});

test('a disabled native owner cannot contribute an offer or retain action authority', async () => {
  const { families } = fixtureOwners(), disabled = new Set(['observed-control']);
  const composer = createNativeEffectComposer({ families, readSituation,
    familyEnabled: id => !disabled.has(id), budget: { states: 100, commands: 8 } });
  const observation = { level_epoch: 1, observation_ref: 'public:initial', available_action_refs: ['ACTION1', 'ACTION2', 'ACTION3'] } as NativeObservation;
  const rows = packet(0, 0, 0, 0).frame;
  assert.equal(await composer.propose(observation, rows, [], 8), null);
  disabled.clear();
  const plan = await composer.propose(observation, rows, [], 8);
  assert.ok(plan);
  disabled.add('observed-access');
  const verdict = await composer.before(plan, 0, { frame_rows: rows } as any, observation);
  assert.equal(verdict.admitted, false);
});
