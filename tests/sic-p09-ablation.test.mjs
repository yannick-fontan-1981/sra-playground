import assert from 'node:assert/strict';
import test from 'node:test';
import { generateCases } from '../experiments/sic-p09-compositions/generator.mjs';
import { runEpisode } from '../experiments/sic-p09-compositions/runner.mjs';
import { captureAblationDecision, verifyAblation } from '../experiments/sic-p09-compositions/ablation.mjs';

test('withholding a consumed P05 return or timed inscription changes an exactly reconstructed native decision, then restoration restores it', async () => {
  const spec = generateCases({ cycle: 1, perFamily: 1 })[0];
  let capture = null, repeatedCaptures = 0;
  const episode = await runEpisode(spec, { onDecision(context) {
    const offered = captureAblationDecision(context, spec.budget);
    if (offered) { assert.equal(capture, null); capture = offered; repeatedCaptures++; }
  } });
  assert.ok(capture);
  assert.equal(repeatedCaptures, 1);
  assert.equal(capture.packet.level, 2);
  assert.equal(capture.ticket.actionIndex, 0);
  assert.ok(episode.nativeTickets > 0);
  assert.ok(episode.plans.some(plan => plan.actions.length > 1));
  const original = JSON.stringify(capture), result = await verifyAblation(capture);
  assert.equal(result.exactReference, true);
  assert.equal(result.p05Tested, true);
  assert.equal(result.temporalOrMaintenanceTested, true);
  assert.equal(result.executedCommands, 0);
  assert.equal(result.originalTicketUnchanged, true);
  assert.equal(result.planChanged, true);
  assert.equal(result.restored, true);
  assert.equal(JSON.stringify(capture), original);
  const p05 = result.results.find(row => row.kind === 'p05-positive-return');
  assert.ok(p05.evidenceConsumed);
  assert.equal(p05.p05Claims.reference, 1);
  assert.equal(p05.p05Claims.ablated, 0);
  assert.equal(p05.p05Claims.restored, 1);
  assert.equal(p05.ablated, null);
  assert.ok(result.results.every(row => row.actualConsumers.length > 0 && row.searchStates.ablated <= row.budget.remainingStatesAtDecision));
});
