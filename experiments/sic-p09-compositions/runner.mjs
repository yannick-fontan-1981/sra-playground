import assert from 'node:assert/strict';
import { resolve, join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';
import { createWorld } from './environment.mjs';
import { decodePacket } from './codec.mjs';
import { createPublicProviders } from './providers.mjs';
import { hydrateNativeState, isNativeStateGraph } from '../../src/logos-engine/v6-native-state-graph.ts';
import { decodeNativeState } from '../../src/logos-engine/v6-knowledge-store.ts';

export const BASE_SHA = 'a4c62cc70ea41f1046983212e0ae4e61c54a7927';
export const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const load = (root, file) => import(pathToFileURL(join(root, file)).href);
const copy = value => structuredClone(value);
export function servicePacket(packet) {
  return { frame: packet.frame_rows, frames: packet.frame_packet, level: packet.level,
    levelsCompleted: packet.levels_completed, state: packet.state, stepIndex: packet.step_index,
    availableActionIds: packet.available_action_refs.map(action => Number(action.slice(6))) };
}
export function familyState(runtime, id) {
  const graph = runtime.inspectKnowledge(), node = graph.nodes[`family_state:${id}`];
  if (!node?.value) return null;
  return isNativeStateGraph(node.value) ? hydrateNativeState(node.value, key => graph.nodes[key].value)
    : decodeNativeState(node.value);
}
function planReceipt(proposal, revision) {
  if (!proposal) return null;
  return { revision, family: proposal.kind, scope: proposal.compositionScope ?? proposal.control?.scope,
    goal: proposal.compositionGoal ?? null, explored: proposal.explored ?? 0,
    evidence: copy(proposal.compositionEvidence ?? proposal.control?.evidence ?? []),
    actions: copy(proposal.actions),
    effects: proposal.effectSteps?.map(step => ({ owner: step.owner, id: step.offer.id, start: step.start, end: step.end,
      requires: step.offer.requires, maintains: step.offer.maintains, writes: step.offer.writes,
      confirmation: step.offer.confirmation, reopen: step.offer.reopen, evidence: step.consumed,
      inquiry: !!step.offer.inquiry, window: step.offer.window ?? null })) ?? [] };
}

/** The evaluator owns the world; the runtime is given detached public frames only. */
export async function runEpisode(spec, { arm = 'candidate', frozenRoot, onDecision, recordTrace = true,
  withoutEvidence = [], runtimeRoot, ownerOrder } = {}) {
  if (arm === 'frozen' && !frozenRoot && !runtimeRoot) throw new Error('The frozen arm needs the actual base checkout.');
  const codeRoot = resolve(runtimeRoot ?? (arm === 'frozen' ? frozenRoot : ROOT));
  const [{ NativeV6Runtime }, { V6AgentService }] = await Promise.all([
    load(codeRoot, 'src/logos-engine/v6-native-runtime.ts'), load(codeRoot, 'src/runtime/v6-agent-service.ts'),
  ]);
  const world = createWorld(spec), providers = createPublicProviders({ withoutEvidence, ...(ownerOrder ? { ownerOrder } : {}) });
  let charged = 0;
  const runtime = new NativeV6Runtime({ sourceDigest: `${arm}-p09-public-multiple-offers`, maxPointOccurrences: 64,
    families: providers.families, authorityPolicy: { provided_objective: { definition: 'Observe official completion' } },
    ...(arm === 'candidate' ? { effectComposition: { readSituation: providers.readSituation,
      budget: { states: spec.budget.states, commands: spec.budget.commands, maxTick: spec.budget.ticks },
      chargeState() { if (charged >= spec.budget.states) return false; charged++; return true; } } } : {}) });
  const service = new V6AgentService(() => runtime);
  const sessionId = `p09-${arm}`;
  let packet = world.read(), sequence = 0, result, wallStart = performance.now(), executionMs = 0;
  const trace = [], plans = [], seenPlans = new Set(), tickets = new Set(), seals = new Map();
  const captureSeals = result => {
    for (const event of result.snapshot.trace) if (event?.kind === 'sealed_prefix') {
      const key = JSON.stringify([event.revision, event.family, event.acquired_actions, event.evidence_ref,
        event.from, event.to, event.observation_ref, event.reason]);
      if (!seals.has(key)) seals.set(key, copy(event));
    }
  };
  try {
    result = await service.handle({ type: 'init', sessionId, sequence: 0, observation: servicePacket(packet),
      budgets: { targetLevels: 2, levelActionCaps: [spec.budget.commands, spec.budget.commands],
        maxActions: spec.budget.commands, levelActiveTimeCapsMs: [60_000, 60_000], parallelWorkers: 1 } });
    while (true) {
      captureSeals(result);
      if (result.kind === 'boundary') {
        result = await service.handle({ type: 'resume', sessionId, sequence });
        continue;
      }
      if (result.kind !== 'action') break;
      assert.ok(result.ticket?.id && result.ticket.graphChain && result.ticket.nativeExecutionDigest, 'Native authorization is mandatory.');
      assert.equal(result.phase, 'authorised_not_executed');
      assert.ok(!tickets.has(result.ticket.id), 'A native ticket cannot be played twice.');
      tickets.add(result.ticket.id);
      const publicBefore = decodePacket(packet), proposal = result.snapshot.proposal;
      if (!seenPlans.has(result.ticket.decisionRevision)) {
        seenPlans.add(result.ticket.decisionRevision);
        plans.push(planReceipt(proposal, result.ticket.decisionRevision));
      }
      if (onDecision) await onDecision({ publicBefore, packet: copy(packet), result, providers, runtime, sequence, charged });
      const command = { action_ref: result.command.actionRef, data: result.command.data };
      const issued = copy(result.ticket), began = performance.now();
      packet = world.step(command);
      const spent = performance.now() - began; executionMs += spent;
      const publicAfter = decodePacket(packet);
      sequence++;
      const row = { index: sequence, level: publicBefore.level, gameTick: publicBefore.tick, elapsed: publicAfter.lastReturn.elapsed,
        command, ticket: { id: issued.id, observationRef: issued.observationRef, frameHash: issued.frameHash,
          decisionRevision: issued.decisionRevision, actionIndex: issued.actionIndex,
          graphChain: issued.graphChain, nativeExecutionDigest: issued.nativeExecutionDigest },
        owner: proposal?.effectSteps?.[issued.actionIndex]?.owner ?? proposal?.kind,
        effect: proposal?.effectSteps?.[issued.actionIndex]?.offer.id ?? proposal?.control?.id,
        before: { facts: publicBefore.facts, goal: publicBefore.goal },
        after: { facts: publicAfter.facts, goal: publicAfter.goal, official: publicAfter.official,
          accepted: publicAfter.lastReturn.accepted, reason: publicAfter.lastReturn.reason },
        animationFacts: packet.frame_packet.map(frame => decodePacket({ frame_rows: frame })?.facts) };
      if (recordTrace) trace.push(row);
      result = await service.handle({ type: 'advance', sessionId, sequence, ticketId: issued.id,
        executionMs: spent, observation: servicePacket(packet) });
      assert.equal(result.snapshot.actions, sequence, 'Every played gesture must be acquired by the service.');
      if (sequence >= spec.budget.commands && result.kind === 'action') throw new Error('Native command ceiling exceeded.');
    }
    captureSeals(result);
    const evaluation = world.evaluation(), state = familyState(runtime, 'sic_native_effect_composer');
    const owners = providers.checkpoint();
    const acquisitions = Object.values(owners).flatMap(owner => owner.executions);
    assert.equal(acquisitions.length, sequence, 'Native owners must reconcile each actual gesture exactly once.');
    assert.equal(new Set(acquisitions.map(receipt => receipt.after)).size, sequence, 'Duplicate owner record.');
    assert.equal(state?.examined ?? 0, charged, 'The host state meter must agree with the persistent composer meter.');
    const distinctOwners = Math.max(0, ...plans.map(plan => new Set(plan.effects.map(effect => effect.owner)).size));
    return { id: spec.id, family: spec.family, cycle: spec.cycle, signature: spec.signature, arm,
      solved: evaluation.done && result.snapshot.levelsCompleted === 2,
      commands: sequence, gameTicks: evaluation.elapsedTicks, searchStates: charged,
      wallMs: performance.now() - wallStart, executionMs, activeSeconds: result.snapshot.activeSeconds,
      nativeTickets: tickets.size, ownerRecords: acquisitions.length, nativeSeals: [...seals.values()],
      maxOwnersInPlan: distinctOwners, continuedCommands: trace.filter(row => row.ticket.actionIndex > 0).length,
      confirmations: state?.confirmed ?? 0, composedCommands: state?.executed ?? 0,
      revisions: state?.revisions ?? [], goalRevisions: owners.sic_panel_p13?.revisions ?? [],
      lastDecision: state?.lastDecision ?? null, stopReason: result.reason,
      learned: providers.acquired(), plans, trace, ownerStates: owners,
      composerRecords: state?.records ?? [], limits: copy(spec.budget),
      kind: 'constructed_native_two_levels', strictPack: false };
  } finally { runtime.close('p09_episode_completed'); }
}

export function firstDifference(frozen, candidate) {
  const size = Math.max(frozen.trace.length, candidate.trace.length);
  for (let i = 0; i < size; i++) {
    const left = frozen.trace[i], right = candidate.trace[i];
    if (!left || !right || JSON.stringify(left.command) !== JSON.stringify(right.command)) {
      return { index: i + 1, samePublicPrefix: true,
        before: copy(left?.before ?? right?.before), gameTick: left?.gameTick ?? right?.gameTick,
        frozen: left ? { command: left.command, owner: left.owner, effect: left.effect, after: left.after } : { stop: frozen.stopReason },
        candidate: right ? { command: right.command, owner: right.owner, effect: right.effect, after: right.after } : { stop: candidate.stopReason },
        candidatePlan: candidate.plans.find(plan => plan.revision === right?.ticket.decisionRevision) ?? null };
    }
  }
  return null;
}
