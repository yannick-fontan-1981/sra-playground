import assert from 'node:assert/strict';
import test from 'node:test';
import { generateCases } from '../experiments/sic-p09-compositions/generator.mjs';
import { createWorld } from '../experiments/sic-p09-compositions/environment.mjs';
import { createPublicProviders } from '../experiments/sic-p09-compositions/providers.mjs';
import { decodePacket, encodePanel } from '../experiments/sic-p09-compositions/codec.mjs';
import { runEpisode } from '../experiments/sic-p09-compositions/runner.mjs';
import { auditNativeEpisode } from '../experiments/sic-p09-compositions/oracle.mjs';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';

const copy = value => structuredClone(value);
const opaque = offer => offer.id === 'reuse_observed_opaque_control';
const command = action_ref => ({ action_ref, data: {} });
const measure = (packet, revision) => measureNativeObservation(packet, revision, 'p09-provider-contract');

async function changed(packet, mutate, revision) {
  const panel = decodePacket(packet); mutate(panel);
  const rows = encodePanel(panel);
  const next = { ...copy(packet), frame_rows: rows, frame_packet: [rows],
    available_action_refs: [...panel.available], frame_hash: await publicFrameHash(rows) };
  return { packet: next, observation: await measure(next, revision), panel };
}

/** Real calibration commands chosen by the native P05 owner, with actual public
 * returns. No private positive-command identity is consulted by this driver. */
async function calibrated(scenario = generateCases({ cycle: 1, perFamily: 1 })[1]) {
  const providers = createPublicProviders(), world = createWorld(scenario), history = [];
  const p05 = providers.families.find(family => family.id === 'sic_panel_p05');
  let packet = world.read(), observation = await measure(packet, 0), revision = 0;
  while (packet.level === 1 && revision < 6) {
    const proposal = await p05.propose(observation, packet.frame_rows, [], scenario.budget.commands - revision);
    assert.ok(proposal);
    assert.equal((await p05.before(proposal, 0, packet, observation)).admitted, true);
    const action = proposal.actions[0], before = { packet, observation };
    packet = world.step(action); observation = await measure(packet, ++revision);
    const after = { packet, observation };
    await p05.after(proposal, 0, before.observation, observation, before.packet.frame_rows, packet.frame_rows, packet.frame_packet);
    await p05.record(before.observation, observation, action, before.packet.frame_rows, packet.frame_rows, proposal, 0, packet.frame_packet);
    for (const family of providers.families) if (family !== p05) {
      await family.observePublicOutcome(before.observation, observation, action, before.packet.frame_rows, packet.frame_rows, packet.frame_packet);
    }
    history.push({ action, proposal, before, after });
  }
  assert.equal(packet.level, 2);
  return { providers, world, p05, packet, observation, revision, history, scenario };
}

test('P05 is acquired from a real stationary counter-wait and a changed public return, then reused after the level boundary', async () => {
  const subject = await calibrated();
  const { providers, p05, observation, packet, history, scenario } = subject;
  const learned = providers.acquired().claims;
  assert.equal(learned.length, 1);
  assert.equal(learned[0].command, scenario.private.positiveCommand, 'Private identity is read only for this evaluation assertion.');
  const wait = history.find(row => decodePacket(row.after.packet).lastReturn.reason === 'counter_wait_stationary');
  const trial = history.find(row => decodePacket(row.after.packet).lastReturn.reason === 'opaque_control_changed_armed');
  assert.ok(wait && trial);
  assert.deepEqual(decodePacket(wait.before.packet).facts, decodePacket(wait.after.packet).facts);
  assert.equal(decodePacket(trial.before.packet).facts.armed, false);
  assert.equal(decodePacket(trial.after.packet).facts.armed, true);
  assert.ok(learned[0].supportingReturnIds.includes(wait.after.observation.observation_ref));
  assert.ok(learned[0].supportingReturnIds.includes(trial.after.observation.observation_ref));
  assert.equal(decodePacket(packet).facts.armed, false, 'The task room starts without the effect; only knowledge transfers.');
  const reuse = (await p05.effectOffers(observation, packet.frame_rows, [], 20)).find(opaque);
  assert.ok(reuse);
  assert.equal(reuse.command.action_ref, learned[0].command);
  assert.equal((await p05.before(reuse.proposal, 0, packet, observation)).admitted, true);
  assert.equal(Object.values(providers.checkpoint()).reduce((sum, memory) => sum + memory.executions.length, 0), history.length);
});

test('a successful flag or positive return without the matching counter-wait cannot create a reusable P05 claim', async () => {
  const scenario = generateCases({ cycle: 1, perFamily: 1 })[1], providers = createPublicProviders(), world = createWorld(scenario);
  let before = world.read(), beforeObservation = await measure(before, 0), revision = 0;
  const p05 = providers.families.find(family => family.id === 'sic_panel_p05');
  for (const action of [scenario.private.positiveCommand, 'ACTION5']) {
    const after = world.step(action), afterObservation = await measure(after, ++revision);
    await p05.observePublicOutcome(beforeObservation, afterObservation, command(action), before.frame_rows, after.frame_rows, after.frame_packet);
    before = after; beforeObservation = afterObservation;
  }
  assert.equal(decodePacket(before).calibration.successfulTrial, true);
  assert.equal(decodePacket(before).calibration.waited, false);
  assert.deepEqual(providers.acquired().claims, []);
  const actual = await calibrated(scenario), cold = createPublicProviders();
  const coldOwner = cold.families.find(family => family.id === 'sic_panel_p05');
  assert.equal((await coldOwner.effectOffers(actual.observation, actual.packet.frame_rows, [], 20)).some(opaque), false,
    'A public success flag cannot replace the retained command/return proof.');
});

test('removing either consumed P05 observation suppresses the claim and stale authority, while restoring it restores the same acquisition', async () => {
  const { providers, p05, observation, packet, history } = await calibrated();
  const learned = copy(providers.acquired().claims[0]);
  const reuse = (await p05.effectOffers(observation, packet.frame_rows, [], 20)).find(opaque);
  assert.ok(reuse);
  const refs = history.filter(row => ['counter_wait_stationary', 'opaque_control_changed_armed']
    .includes(decodePacket(row.after.packet).lastReturn.reason)).map(row => row.after.observation.observation_ref);
  for (const ref of refs) {
    assert.ok(reuse.evidence.includes(ref));
    providers.withdraw(ref);
    assert.deepEqual(providers.acquired().claims, []);
    assert.equal((await p05.effectOffers(observation, packet.frame_rows, [], 20)).some(opaque), false);
    assert.equal((await p05.before(reuse.proposal, 0, packet, observation)).admitted, false);
    providers.restoreEvidence(ref);
    assert.deepEqual(providers.acquired().claims[0], learned);
    assert.equal((await p05.effectOffers(observation, packet.frame_rows, [], 20)).some(opaque), true);
  }
});

test('P05 reuse revalidates its measured interface both when offered and immediately before execution', async () => {
  const { p05, packet, observation, revision } = await calibrated();
  const reuse = (await p05.effectOffers(observation, packet.frame_rows, [], 20)).find(opaque);
  assert.ok(reuse);
  const altered = await changed(packet, panel => { panel.available.push('ACTION3'); }, revision + 1);
  assert.equal((await p05.effectOffers(altered.observation, altered.packet.frame_rows, [], 20)).some(opaque), false);
  assert.equal((await p05.before(reuse.proposal, 0, altered.packet, altered.observation)).admitted, false,
    'A still-present command with a changed measured context cannot retain stale authority.');
});

test('a local law mutated under the same proof key is refused by the original native owner', async () => {
  const { providers, p05, packet, observation, revision } = await calibrated();
  const p07 = providers.families.find(family => family.id === 'sic_panel_p07');
  const armed = await changed(packet, panel => { panel.facts.armed = true; }, revision + 1);
  // This is a controlled current-state guard test, not a claim of an executed
  // effect. Calibration itself above was established by actual returns.
  const offers = await p07.effectOffers(armed.observation, armed.packet.frame_rows, [], 20);
  const chosen = offers.find(offer => offer.requires.every(test => armed.panel.facts[test.fact] === test.value));
  assert.ok(chosen?.proofKey);
  assert.equal((await p07.before(chosen.proposal, 0, armed.packet, armed.observation)).admitted, true);
  for (const mutate of [
    law => { law.writes = { ...law.writes, unexpected_loss: true }; },
    law => { law.duration += 1; },
    law => { law.confirmation.push({ fact: 'unobserved_confirmation', value: true }); },
    law => { law.inquiry = !law.inquiry; },
  ]) {
    const altered = await changed(armed.packet, panel => {
      const law = panel.controls.find(control => control.proofKey === chosen.proofKey);
      mutate(law); assert.equal(law.proofKey, chosen.proofKey);
    }, revision + 2);
    assert.equal((await p07.before(chosen.proposal, 0, altered.packet, altered.observation)).admitted, false,
      'The proof label does not authenticate changed law contents.');
  }
  assert.ok((await p05.effectOffers(observation, packet.frame_rows, [], 20)).some(opaque),
    'An unrelated current-law refusal must not erase the acquired opaque control.');
});

test('the actual P13 owner retains an official goal revision from a command executed by another native owner', async () => {
  const scenario = generateCases({ cycle: 1, perFamily: 1 })[5], firstSubmit = scenario.private.refusal.commandId;
  for (const rules of [scenario.controls, scenario.private.rules]) rules.find(rule => rule.id === firstSubmit).primitive = 'P07';
  const episode = await runEpisode(scenario);
  assert.equal(episode.solved, true);
  assert.equal(auditNativeEpisode(scenario, episode).valid, true);
  const refusal = episode.trace.find(row => row.after.reason === 'official_goal_refused');
  assert.ok(refusal); assert.equal(refusal.owner, 'sic_panel_p07');
  const revisions = episode.ownerStates.sic_panel_p13.revisions;
  assert.equal(revisions.length, 1);
  assert.deepEqual(revisions[0].oldGoal, refusal.before.goal);
  assert.deepEqual(revisions[0].newGoal, refusal.after.goal);
  assert.equal(revisions[0].official.outcome, 'refused');
  for (const fact of revisions[0].retained) assert.deepEqual(refusal.before.facts[fact], refusal.after.facts[fact]);
  assert.ok(revisions[0].retained.includes('armed'));
  assert.equal(episode.ownerRecords, episode.commands);
  assert.equal(episode.nativeTickets, episode.commands);
});

test('replaying an observed calibration return is idempotent, while recording its executed gesture twice is refused', async () => {
  const { providers, p05, history } = await calibrated();
  const row = history[0], before = providers.checkpoint();
  await p05.observePublicOutcome(row.before.observation, row.after.observation, row.action,
    row.before.packet.frame_rows, row.after.packet.frame_rows, row.after.packet.frame_packet);
  assert.deepEqual(providers.checkpoint(), before);
  assert.throws(() => p05.record(row.before.observation, row.after.observation, row.action,
    row.before.packet.frame_rows, row.after.packet.frame_rows, row.proposal, 0, row.after.packet.frame_packet), /Duplicate owner acquisition/);
  assert.deepEqual(providers.checkpoint(), before);
});
