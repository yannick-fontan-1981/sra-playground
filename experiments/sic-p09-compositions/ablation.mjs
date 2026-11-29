/** Counterfactual planning from an already released public decision.
 * No evaluator, world transition, solution or private rule is imported here.
 * The original service ticket is never altered or executed by this module. */
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import { measureNativeObservation, ObservedInputDomain } from '../../src/logos-engine/v6-native-observer.ts';
import { createNativeEffectComposer, nativeEffectComposerId } from '../../src/sic/native-effect-composer.ts';
import { createPublicProviders } from './providers.mjs';
import { decodePacket } from './codec.mjs';

const clone = value => structuredClone(value);
const unique = values => [...new Set(values)];
const capturedProviders = new WeakSet();
const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    for (const child of Object.values(value)) freeze(child);
    Object.freeze(value);
  }
  return value;
};
const commandKey = command => command ? [command.action_ref, Object.entries(command.data ?? {}).sort(([a], [b]) => a.localeCompare(b))] : null;
const planKey = proposal => proposal ? JSON.stringify({ actions: proposal.actions.map(commandKey),
  effects: proposal.effectSteps.map(step => [step.owner, step.offer.id, step.start, step.end]) }) : 'no-plan';
const summary = proposal => proposal ? { actions: clone(proposal.actions),
  effects: proposal.effectSteps.map(step => ({ owner: step.owner, id: step.offer.id, start: step.start, end: step.end,
    consumed: clone(step.consumed), inquiry: !!step.offer.inquiry })),
  evidence: clone(proposal.compositionEvidence), explored: proposal.explored } : null;

/** The caller can invoke this on every native ticket. Only the first composed
 * L2 decision of each provider session yields a detached, immutable capture. */
export function captureAblationDecision({ packet, result, providers, sequence, charged }, budget) {
  const panel = decodePacket(packet), proposal = result?.snapshot?.proposal, ticket = result?.ticket;
  if (panel?.level !== 2 || result.kind !== 'action' || ticket?.actionIndex !== 0
    || proposal?.kind !== nativeEffectComposerId || capturedProviders.has(providers)) return null;
  assert.equal(packet.step_index, sequence);
  assert.ok(Number.isSafeInteger(charged) && charged >= proposal.explored);
  const previousStates = charged - proposal.explored;
  assert.ok(Number.isSafeInteger(budget.states) && budget.states > previousStates);
  assert.ok(Number.isSafeInteger(budget.commands) && budget.commands > sequence);
  const state = clone(providers.checkpoint());
  const consumed = new Set(proposal.compositionEvidence);
  const positive = state.sic_panel_p05.receipts.find(receipt => receipt.kind === 'command'
    && receipt.before && receipt.after && receipt.after.remote > receipt.before.remote
    && consumed.has(receipt.id)
    && proposal.effectSteps.some(step => step.owner === 'sic_panel_p05' && step.consumed.includes(receipt.id)));
  const targets = [];
  if (positive) targets.push({ kind: 'p05-positive-return', ref: positive.id,
    command: positive.command, before: positive.before.ref, after: positive.after.ref,
    withdrawal: 'Remove the observed P05 return and its aliases through P05AcquisitionLedger.withoutReturn.' });
  const temporal = proposal.effectSteps.find(step => step.offer.window
    && step.offer.window.evidence.some(ref => consumed.has(ref) && step.consumed.includes(ref)));
  const maintained = proposal.effectSteps.find(step => step.offer.maintains.length
    && step.offer.evidence.some(ref => ref.startsWith('inscription:') && consumed.has(ref) && step.consumed.includes(ref)));
  const supported = temporal ?? maintained;
  if (supported) {
    const refs = temporal ? temporal.offer.window.evidence : maintained.offer.evidence;
    const ref = refs.find(ref => consumed.has(ref) && supported.consumed.includes(ref));
    targets.push({ kind: temporal ? 'temporal-inscription' : 'maintenance-inscription', ref,
      owner: supported.owner, effect: supported.offer.id,
      window: clone(supported.offer.window ?? null), maintains: clone(supported.offer.maintains),
      withdrawal: 'Withhold this public inscription supporting the whole effect offer; this does not isolate one predicate inside the inscription.' });
  }
  capturedProviders.add(providers);
  return freeze({ schema: 'sic-p09-public-ablation-v1', sessionId: 'p09-candidate',
    packet: clone(packet), ticket: clone(ticket), sequence,
    ownerOrder: providers.families.map(family => family.id.slice('sic_panel_'.length).toUpperCase()),
    providerState: state, actualProposal: clone(proposal), targets,
    budget: { commands: budget.commands, states: budget.states, ticks: budget.ticks,
      remainingCommands: budget.commands - sequence, previousStates,
      remainingStatesAtDecision: budget.states - previousStates },
    actualSearchStates: proposal.explored, originalCharged: charged,
    qualification: 'Public counterfactual planning only; no action or native victory is produced by ablation.' });
}

/** Every arm starts with the same public packet, provider checkpoint and
 * remaining quota. Removing a proof is the only controlled intervention. */
export async function verifyAblation(capture) {
  assert.equal(capture?.schema, 'sic-p09-public-ablation-v1');
  const began = performance.now(), snapshot = JSON.stringify(capture);
  const observation = await measureNativeObservation(capture.packet, capture.sequence + 1, capture.sessionId);
  assert.equal(observation.observation_ref, capture.ticket.observationRef,
    'The standalone decision must address exactly the public observation that released the real ticket.');
  assert.equal(observation.frame_hash, capture.ticket.frameHash);
  const providers = createPublicProviders({ ownerOrder: capture.ownerOrder });
  const inputs = new ObservedInputDomain(64).candidates(observation);
  async function propose() {
    let charged = 0;
    const composer = createNativeEffectComposer({ families: providers.families, readSituation: providers.readSituation,
      budget: { commands: capture.budget.commands, states: capture.budget.remainingStatesAtDecision,
        maxTick: capture.budget.ticks },
      chargeState() { if (charged >= capture.budget.remainingStatesAtDecision) return false; charged++; return true; } });
    const proposal = await composer.propose(observation, capture.packet.frame_rows, inputs, capture.budget.remainingCommands);
    assert.equal(composer.state().examined, charged);
    assert.ok(charged <= capture.budget.remainingStatesAtDecision);
    return { proposal, charged, claims: providers.acquired().claims };
  }
  providers.restore(capture.providerState);
  const reference = await propose();
  assert.ok(reference.proposal, 'The unmodified public capture must still yield its released plan.');
  assert.equal(planKey(reference.proposal), planKey(capture.actualProposal),
    'An ablation is inadmissible unless the standalone reference reconstructs the real native plan.');
  assert.deepEqual(reference.proposal.compositionEvidence, capture.actualProposal.compositionEvidence);
  assert.equal(reference.charged, capture.actualSearchStates,
    'The standalone reference must repeat the original search debit.');
  const results = [];
  for (const target of capture.targets) {
    providers.restore(capture.providerState);
    const actualConsumers = capture.actualProposal.effectSteps
      .filter(step => step.consumed.includes(target.ref)).map(step => ({ owner: step.owner, effect: step.offer.id }));
    assert.ok(actualConsumers.length > 0 && capture.actualProposal.compositionEvidence.includes(target.ref));
    assert.ok(reference.proposal.compositionEvidence.includes(target.ref));
    providers.withdraw(target.ref);
    const ablated = await propose();
    assert.ok(!ablated.proposal?.compositionEvidence.includes(target.ref), 'The withdrawn witness cannot remain in the altered plan.');
    if (target.kind === 'p05-positive-return') {
      assert.ok(!ablated.claims.some(claim => claim.supportingReturnIds.includes(target.ref)));
    }
    providers.restoreEvidence(target.ref);
    providers.restore(capture.providerState);
    const restored = await propose();
    const planChanged = planKey(ablated.proposal) !== planKey(reference.proposal);
    const restoredPlan = planKey(restored.proposal) === planKey(reference.proposal);
    assert.ok(restoredPlan, 'Restoring the one witness must restore the same plan.');
    results.push({ ...clone(target), observationRef: observation.observation_ref, budget: clone(capture.budget),
      evidenceConsumed: true, actualConsumers,
      firstBefore: clone(reference.proposal.actions[0] ?? null), firstAfter: clone(ablated.proposal?.actions[0] ?? null),
      firstChanged: JSON.stringify(commandKey(reference.proposal.actions[0])) !== JSON.stringify(commandKey(ablated.proposal?.actions[0])),
      planChanged, restored: restoredPlan,
      reference: summary(reference.proposal), ablated: summary(ablated.proposal), restoration: summary(restored.proposal),
      searchStates: { reference: reference.charged, ablated: ablated.charged, restored: restored.charged },
      p05Claims: { reference: reference.claims.length, ablated: ablated.claims.length, restored: restored.claims.length } });
  }
  assert.equal(JSON.stringify(capture), snapshot, 'Ablation must leave the original packet, plan and ticket intact.');
  return { schema: 'sic-p09-ablation-result-v1', observationRef: observation.observation_ref,
    sourceDecisionRevision: capture.ticket.decisionRevision, sourceTicketId: capture.ticket.id,
    exactReference: true, samePublicPacket: true, sameProviderCheckpoint: true, sameInitialBudget: true,
    originalTicketUnchanged: true, executedCommands: 0, results,
    p05Tested: results.some(result => result.kind === 'p05-positive-return'),
    temporalOrMaintenanceTested: results.some(result => result.kind !== 'p05-positive-return'),
    planChanged: results.length > 0 && results.every(result => result.planChanged),
    restored: results.every(result => result.restored), wallMs: performance.now() - began,
    qualification: capture.qualification };
}
