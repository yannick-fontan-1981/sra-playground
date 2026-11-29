import assert from 'node:assert/strict';
import test from 'node:test';
import { createNativeEffectComposer, type NativeEffectOffer, type NativeEffectSituation,
  type NativeEffectCompositionProposal } from '../src/sic/native-effect-composer.ts';
import type { NativeCommand, NativeFamily, NativeObservation, NativePublicObservation,
  NativeRows, NativeAfterResult } from '../src/logos-engine/v6-native-types.ts';

// These adversarial contracts use an independent public codec. They are not
// native game victories; the campaign separately drives the complete runtime.
const command = (id: string): NativeCommand => ({ action_ref: id, data: {} });
const condition = (fact: string, value: boolean | string | number = true) => ({ fact, value });
function effect(id: string, writes: NativeEffectOffer['writes'], options: Partial<NativeEffectOffer> = {}): NativeEffectOffer {
  const action = command(id);
  return { id, scope: 'room', command: action,
    proposal: { status: 'proposed', kind: 'measured-local-effect', actions: [action] },
    requires: [], maintains: [], writes,
    confirmation: Object.entries(writes).flatMap(([fact, value]) => value !== null && typeof value !== 'object'
      ? [{ fact, value }] : []),
    evidence: [`law:${id}`], reopen: [`need:${id}`], ...options };
}
function family(id: string, offers: NativeEffectOffer[], options: {
  admitted?: boolean; verdict?: NativeAfterResult;
} = {}) {
  const calls = { before: 0, after: 0, record: 0 };
  const owner: NativeFamily = {
    id, propose: () => null, effectOffers: () => offers,
    before() { calls.before++; return { admitted: options.admitted ?? true, reason: 'owner_guard' }; },
    after() { calls.after++; return options.verdict ?? { matched: true, seal_prefix: false, reason: 'owner_confirmed' }; },
    record() { calls.record++; return { events: [{ kind: 'original_owner_record', owner: id }] }; },
    state: () => ({}), restore() {},
  };
  return { owner, calls, offers };
}
function situation(values: Record<string, boolean | number | string>, offers: readonly NativeEffectOffer[], options: {
  tick?: number; scope?: string; omitted?: string[]; goal?: NativeEffectSituation['goal'];
} = {}): NativeEffectSituation {
  const evidence = ['visible', ...offers.flatMap(offer => [...offer.evidence, ...(offer.window?.evidence ?? [])])]
    .filter(ref => !options.omitted?.includes(ref));
  return { scope: options.scope ?? 'room', tick: options.tick ?? 0, evidence,
    facts: Object.fromEntries(Object.entries(values).map(([name, value]) => [name, { value, evidence: ['visible'] }])),
    goal: options.goal ?? { id: 'official-goal', conditions: [condition('done')] } };
}
function packet(state: NativeEffectSituation, ref = `return:${state.tick}`) {
  const rows: NativeRows = [Array.from(new TextEncoder().encode(JSON.stringify(state)))];
  const observation: NativeObservation = { revision: state.tick + 1, level_epoch: 1,
    observation_ref: ref, coordinate_basis: 'screen', entities: [], available_action_refs: ['acquire', 'route', 'finish',
      'repair', 'short', 'detour', 'prepare', 'risky', 'safe', 'submit', 'replacement'], state: 'NOT_FINISHED',
    levels_completed: 0, unknowns: [], provenance: 'independent-contract-audit', frame_hash: ref };
  const publicPacket: NativePublicObservation = { frame_rows: rows, frame_packet: [rows], level: 1,
    levels_completed: 0, state: 'NOT_FINISHED', step_index: state.tick,
    available_action_refs: observation.available_action_refs, frame_hash: ref };
  return { state, rows, observation, publicPacket };
}
const read = (_observation: NativeObservation, rows: NativeRows): NativeEffectSituation =>
  JSON.parse(new TextDecoder().decode(Uint8Array.from(rows.flat())));
function composer(owners: NativeFamily[], states = 2_000) {
  return createNativeEffectComposer({ families: owners, readSituation: read,
    budget: { commands: 12, states, maxTick: 20 } });
}
async function propose(subject: ReturnType<typeof composer>, current: ReturnType<typeof packet>) {
  return subject.propose(current.observation, current.rows,
    current.observation.available_action_refs.map(command), 12) as Promise<NativeEffectCompositionProposal | null>;
}
async function reconcile(subject: ReturnType<typeof composer>, plan: NativeEffectCompositionProposal,
  before: ReturnType<typeof packet>, after: ReturnType<typeof packet>, frames = [after.rows], index = 0) {
  const verdict = await subject.after(plan, index, before.observation, after.observation, before.rows, after.rows, frames);
  const receipt = await subject.record(before.observation, after.observation, plan.actions[index]!,
    before.rows, after.rows, plan, index, frames);
  return { verdict, receipt };
}

test('the same offers produce a new order from current dependencies, then a consumed proof changes the path', async () => {
  const short = effect('short', { ready: true });
  const prepare = effect('prepare', { detour: true });
  const detour = effect('detour', { ready: true }, { requires: [condition('detour')] });
  const finish = effect('finish', { done: true }, { requires: [condition('ready')] });
  const a = family('control-owner', [short]), b = family('access-owner', [prepare, detour]), c = family('goal-owner', [finish]);
  const offers = [short, prepare, detour, finish], subject = composer([a.owner, b.owner, c.owner]);
  const initial = packet(situation({ ready: false, detour: false, done: false }, offers));
  const full = await propose(subject, initial);
  assert.deepEqual(full?.effectSteps.map(step => step.offer.id), ['short', 'finish']);
  assert.deepEqual(full?.effectSteps.map(step => step.owner), ['control-owner', 'goal-owner']);
  assert.ok(full?.compositionEvidence.includes('law:short'));
  const ablated = await propose(subject, packet(situation({ ready: false, detour: false, done: false }, offers,
    { omitted: ['law:short'] })));
  assert.deepEqual(ablated?.effectSteps.map(step => step.offer.id), ['prepare', 'detour', 'finish']);
  const restored = await propose(subject, initial);
  assert.deepEqual(restored?.actions, full?.actions);
  const prepared = await propose(subject, packet(situation({ ready: true, detour: false, done: false }, offers)));
  assert.deepEqual(prepared?.effectSteps.map(step => step.offer.id), ['finish']);
});

test('a destructive access effect requires restoration after access, while an impossible simultaneous invariant is rejected', async () => {
  const route = effect('route', { access: true, preserved: false });
  const repair = effect('repair', { preserved: true }, { requires: [condition('access')] });
  const finish = effect('finish', { done: true }, { requires: [condition('access'), condition('preserved')] });
  const offers = [repair, finish, route], owner = family('measured-owners', offers), subject = composer([owner.owner]);
  const initial = packet(situation({ access: false, preserved: true, done: false }, offers));
  const plan = await propose(subject, initial);
  assert.deepEqual(plan?.effectSteps.map(step => step.offer.id), ['route', 'repair', 'finish']);
  const guarded = family('guarded', [{ ...route, maintains: [condition('preserved')] }, repair, finish]);
  assert.equal(await propose(composer([guarded.owner]), initial), null);
});

test('different arrival times remain distinct even without a window when the common tick ceiling changes feasibility', async () => {
  const slow = effect('short', { stage: 2 }, { duration: 19, requires: [condition('stage', 0)] });
  const prepare = effect('prepare', { stage: 1 }, { requires: [condition('stage', 0)] });
  const fast = effect('detour', { stage: 2 }, { requires: [condition('stage', 1)] });
  const finish = effect('finish', { done: true }, { duration: 2, requires: [condition('stage', 2)] });
  const offers = [slow, prepare, fast, finish], owner = family('different-duration-effects', offers);
  const plan = await propose(composer([owner.owner]), packet(situation({ stage: 0, done: false }, offers)));
  assert.deepEqual(plan?.effectSteps.map(step => step.offer.id), ['prepare', 'detour', 'finish']);
  assert.equal(plan?.effectSteps.at(-1)?.end, 4);
});

test('a declared intermediate loss cannot be hidden by an identical final invariant', async () => {
  const risky = effect('risky', { done: true, preserved: true }, {
    duration: 2, maintains: [condition('preserved')],
    during: [{ offset: 1, writes: { preserved: false } }],
  });
  const owner = family('sequence-owner', [risky]);
  assert.equal(await propose(composer([owner.owner]), packet(situation({ preserved: true, done: false }, [risky]))), null);
});

test('the actual intermediate return stops a planned prefix and invalidates only its responsible effect', async () => {
  const risky = effect('risky', { done: true }, { duration: 2, maintains: [condition('preserved')] });
  const safe = effect('safe', { done: true }, { duration: 3, maintains: [condition('preserved')] });
  const a = family('risky-owner', [risky]), b = family('safe-owner', [safe]), offers = [risky, safe];
  const subject = composer([a.owner, b.owner]);
  const before = packet(situation({ preserved: true, independent: true, done: false }, offers));
  const plan = (await propose(subject, before))!;
  assert.equal(plan.effectSteps[0]!.offer.id, 'risky');
  const middle = packet(situation({ preserved: false, independent: true, done: false }, offers, { tick: 1 }));
  const after = packet(situation({ preserved: true, independent: true, done: true }, offers, { tick: 2 }));
  const { verdict, receipt } = await reconcile(subject, plan, before, after, [middle.rows, after.rows]);
  assert.equal(verdict.matched, false); assert.equal(verdict.seal_prefix, true);
  assert.equal((receipt.effectComposition as any).confirmed, false);
  assert.equal(a.calls.record, 1); assert.equal(b.calls.record, 0);
  const next = await propose(subject, packet(situation({ preserved: true, independent: true, done: false }, offers, { tick: 2 })));
  assert.equal(next?.effectSteps[0]!.offer.id, 'safe');
  assert.equal((subject.state().revisions as any[])[0].offer, 'risky');
  assert.ok(next?.compositionEvidence.includes('law:safe'));
});

test('an original native owner refusal remains authoritative even if the projected confirmation happens to hold', async () => {
  const finish = effect('finish', { done: true });
  const owner = family('native-owner', [finish], { admitted: false,
    verdict: { matched: false, seal_prefix: true, reason: 'owner_detected_unmodelled_loss' } });
  const subject = composer([owner.owner]), before = packet(situation({ done: false }, [finish]));
  const plan = (await propose(subject, before))!;
  assert.equal((await subject.before(plan, 0, before.publicPacket, before.observation)).admitted, false);
  const after = packet(situation({ done: true }, [finish], { tick: 1 }));
  const { verdict, receipt } = await reconcile(subject, plan, before, after);
  assert.equal(verdict.matched, false);
  assert.equal((receipt.effectComposition as any).confirmed, false);
  assert.equal(owner.calls.after, 1, 'Reconciliation consumes the original verdict without calling the owner twice');
  assert.equal(owner.calls.record, 1);
});

test('scope and a revised goal condition cannot silently retain authority under an unchanged goal label', async () => {
  const finish = effect('finish', { done: true });
  const owner = family('native-owner', [finish]), subject = composer([owner.owner]);
  const before = packet(situation({ done: false, alternative: false }, [finish]));
  const plan = (await propose(subject, before))!;
  const revised = packet(situation({ done: false, alternative: false }, [finish], {
    goal: { id: 'official-goal', conditions: [condition('alternative')] },
  }));
  assert.equal((await subject.before(plan, 0, revised.publicPacket, revised.observation)).admitted, false);
  const moved = packet(situation({ done: true }, [finish], { tick: 1, scope: 'another-room' }));
  const { verdict, receipt } = await reconcile(subject, plan, before, moved);
  assert.equal(verdict.matched, false); assert.equal((receipt.effectComposition as any).confirmed, false);
});

test('an internally contradictory effect contract and an unproved confirmation cannot produce a plan', async () => {
  const contradiction = effect('finish', { done: true }, { confirmation: [condition('done', false)] });
  const missing = effect('finish', { done: true }, { confirmation: [] });
  for (const offer of [contradiction, missing]) {
    const owner = family('incorrect-model', [offer]);
    assert.equal(await propose(composer([owner.owner]), packet(situation({ done: false }, [offer]))), null);
  }
});

test('every actual return is recorded once and a complete replay preserves its targeted invalidations', async () => {
  const finish = effect('finish', { done: true });
  const owner = family('native-owner', [finish]), subject = composer([owner.owner]);
  const before = packet(situation({ done: false }, [finish])), plan = (await propose(subject, before))!;
  const after = packet(situation({ done: false }, [finish], { tick: 1 }));
  await reconcile(subject, plan, before, after);
  await assert.rejects(subject.record(before.observation, after.observation, plan.actions[0]!,
    before.rows, after.rows, plan, 0, [after.rows]), /exactly once/);
  assert.equal(owner.calls.record, 1);
  const restored = composer([owner.owner]); restored.restore(subject.state());
  assert.deepEqual(restored.state(), subject.state());
  assert.equal(await propose(restored, after), null);
});

