/** Native owners for the declared public panel. No evaluator/model import. */
import { P05AcquisitionLedger, p05ConditionsHold } from '../../src/sic/p05-acquisition.ts';
import { ObservedInputDomain } from '../../src/logos-engine/v6-native-observer.ts';
import { decodeRows } from './codec.mjs';

const clone = value => structuredClone(value);
const unique = items => [...new Set(items)];
const same = (left, right) => JSON.stringify(left) === JSON.stringify(right);
const holds = (facts, conditions = []) => conditions.every(({ fact, value }) => facts[fact] === value);
const commandKey = command => JSON.stringify([command.action_ref, Object.entries(command.data ?? {}).sort()]);
const primitives = ['P05', 'P07', 'P14', 'P13'];
const asObservation = (panel, ref, epoch) => ({ ref, epoch, tick: panel.tick, selected: 'controller',
  subjects: [{ id: 'controller', position: [0, 0] }],
  context: { interface: panel.available.filter(action => action !== 'ACTION6').join(',') }, reserve: 1,
  remote: Number(panel.facts.armed === true) });

export function createPublicProviders({ withoutEvidence = [], ownerOrder = primitives } = {}) {
  const withdrawn = new Set(withoutEvidence);
  const memories = Object.fromEntries(primitives.map(id => [id, { receipts: [], executions: [], observations: [],
    invalidated: [], revisions: [] }]));
  const kept = refs => unique(refs).filter(ref => !withdrawn.has(ref));
  function ledger() {
    let learner = new P05AcquisitionLedger({ maxLatency: 0 });
    for (const receipt of memories.P05.receipts) learner.addReturn(receipt);
    for (const ref of withdrawn) if (memories.P05.receipts.some(receipt => receipt.id === ref && receipt.after)) {
      learner = learner.withoutReturn(ref);
    }
    return learner;
  }
  function claim() { return ledger().claims().find(effect => effect.remoteDelta === 1 && effect.delay === 0 && effect.resourceCost === 0); }
  function retainedEvidence() {
    return kept(memories.P05.receipts.flatMap(receipt => [receipt.id, receipt.before?.ref, receipt.after?.ref].filter(Boolean)));
  }
  function readSituation(observation, rows) {
    const panel = decodeRows(rows);
    if (!panel || panel.level !== 2) return null;
    const factRef = observation.observation_ref;
    const evidence = kept([factRef, ...panel.controls.map(control => control.proofKey), ...retainedEvidence()]);
    return { scope: panel.scope, tick: panel.tick, evidence,
      facts: Object.fromEntries(Object.entries(panel.facts).map(([fact, value]) => [fact, { value, evidence: [factRef] }])),
      goal: clone(panel.goal) };
  }
  async function proposal(observation, rows, primitive, control, calibration = false) {
    const command = clone(control.command);
    const composition = `public-effect:${control.scope}:${primitive}:${control.id}`;
    const reason = control.label ?? control.id;
    const bindingEvidence = unique([observation.observation_ref, ...control.evidence]);
    const point = command.action_ref === 'ACTION6'
      ? await ObservedInputDomain.makeLocusWitness(observation, rows, [command.data.x, command.data.y],
        { reason: 'Read the current public service button', evidence: control.evidence }) : null;
    return { status: 'proposed', kind: `sic_panel_${primitive.toLowerCase()}`, actions: [command],
      steps: [{ expected_after: null, ...(point ? { point_binding: point } : {}) }], control: clone(control), calibration,
      binding: { observation_ref: observation.observation_ref, level_epoch: observation.level_epoch },
      question: { reason, hypothesis_refs: bindingEvidence },
      compositions: [{ id: composition, observed: false, open_question: reason,
        relations: ['contributes_to:G_official_completion'] }],
      bundle_template: { operation_key: 'OP18', composition_ref: composition, objective_ref: 'G_official_completion',
        purpose: reason, preconditions: {}, preserve_refs: [], evidence: bindingEvidence, actions: [command],
        outcome_guard: { path: ['value'], contains: composition } } };
  }
  function applicable(panel, control) {
    return holds(panel.facts, control.requires) && holds(panel.facts, control.maintains)
      && (!control.window || panel.tick + 1 >= control.window.start && panel.tick + control.duration <= control.window.end);
  }
  function hasChange(panel, control) {
    return control.inquiry || Object.entries(control.writes).some(([fact, value]) =>
      value === null ? fact in panel.facts : panel.facts[fact] !== value);
  }
  async function offersFor(primitive, observation, rows) {
    const panel = decodeRows(rows);
    if (!panel || panel.level !== 2) return [];
    const controls = panel.controls.filter(control => control.primitive === primitive).map(control => ({
      ...clone(control), scope: panel.scope, evidence: [control.proofKey],
      ...(control.at ? { window: { start: control.at.min + 1, end: control.at.max, evidence: [control.proofKey] } } : {}),
    }));
    if (primitive === 'P05') {
      const learned = claim();
      if (learned && panel.available.includes(learned.command)
        && p05ConditionsHold(learned.conditions, asObservation(panel, observation.observation_ref, panel.scope))) controls.unshift({ id: 'reuse_observed_opaque_control',
        label: 'Reuse the command distinguished from a real unchanged wait', primitive, scope: panel.scope,
        command: { action_ref: learned.command, data: {} }, requires: [{ fact: 'armed', value: false }], maintains: [],
        writes: { armed: true }, confirmation: [{ fact: 'armed', value: true }], duration: 1,
        evidence: [...learned.supportingReturnIds], reopen: ['acquire_control', panel.goal.id] });
    }
    if (primitive === 'P14' && panel.controls.some(control => control.at)) {
      const wait = memories.P05.receipts.find(receipt => receipt.kind === 'wait' && receipt.before?.remote === 0 && receipt.after?.remote === 0);
      if (wait) controls.push({ id: 'wait_with_measured_tick', label: 'Wait one observed game tick', primitive,
        scope: panel.scope, command: { action_ref: 'ACTION5', data: {} }, requires: [], maintains: [], writes: {},
        confirmation: [], duration: 1, evidence: [wait.id], reopen: ['observe_window', panel.goal.id] });
    }
    const admitted = controls.filter(control => control.evidence.every(ref => !withdrawn.has(ref))
      && !memories[primitive].invalidated.includes(control.proofKey ?? control.id));
    const offers = [];
    for (const control of admitted) offers.push({ ...control, proposal: await proposal(observation, rows, primitive, control) });
    return offers;
  }
  function observe(primitive, before, after, command, firstRows, secondRows) {
    const memory = memories[primitive], prior = decodeRows(firstRows), next = decodeRows(secondRows);
    if (!prior || !next) return;
    if (memory.observations.includes(after.observation_ref)) return;
    memory.observations.push(after.observation_ref);
    if (primitive === 'P05' && prior.level === 1 && next.level === 1) {
      const epoch = `controlled-trial:${before.observation_ref}`;
      memory.receipts.push({ id: after.observation_ref, kind: command.action_ref === 'ACTION5' ? 'wait' : 'command',
        command: command.action_ref, before: asObservation(prior, before.observation_ref, epoch),
        after: asObservation(next, after.observation_ref, epoch), elapsed: next.tick - prior.tick });
    }
    if (primitive === 'P13' && !same(prior.goal, next.goal) && prior.level === next.level) {
      memory.revisions.push({ before: before.observation_ref, after: after.observation_ref,
        oldGoal: clone(prior.goal), newGoal: clone(next.goal), official: clone(next.official),
        retained: Object.keys(prior.facts).filter(fact => prior.facts[fact] === next.facts[fact]) });
    }
  }
  const families = ownerOrder.map(primitive => ({
    id: `sic_panel_${primitive.toLowerCase()}`,
    async effectOffers(observation, rows) { return offersFor(primitive, observation, rows); },
    async propose(observation, rows) {
      const panel = decodeRows(rows);
      if (!panel) return null;
      if (panel.level === 1) {
        if (primitive !== 'P05') return null;
        const action = !panel.calibration.waited || panel.facts.armed ? 'ACTION5'
          : ['ACTION1', 'ACTION2'].find(action => !panel.calibration.tried.includes(action));
        if (!action) return null;
        return proposal(observation, rows, primitive, { id: 'controlled_acquisition', label: 'Measure the opaque public control',
          scope: panel.scope, command: { action_ref: action, data: {} }, evidence: [observation.observation_ref],
          requires: [], maintains: [], writes: {}, confirmation: [], duration: 1, reopen: ['acquire_control'], inquiry: true }, true);
      }
      const offers = await offersFor(primitive, observation, rows);
      const selected = offers.find(offer => applicable(panel, offer) && hasChange(panel, offer));
      if (selected) return selected.proposal;
      if (primitive === 'P14' && panel.controls.some(control => control.at && control.at.min > panel.tick)) {
        return offers.find(offer => offer.id === 'wait_with_measured_tick')?.proposal ?? null;
      }
      return null;
    },
    before(candidate, index, packet, observation) {
      const panel = decodeRows(packet.frame_rows), control = candidate.control;
      const currentLaw = control.proofKey && panel?.controls.find(law => law.proofKey === control.proofKey);
      const inscriptionCurrent = !control.proofKey || currentLaw && ['command', 'requires', 'maintains', 'writes', 'confirmation', 'duration', 'at', 'inquiry', 'submit', 'reopen']
        .every(field => same(currentLaw[field], control[field]));
      const learned = control.id === 'reuse_observed_opaque_control' ? claim() : null;
      const acquisitionCurrent = control.id !== 'reuse_observed_opaque_control' || panel && learned
        && learned.command === control.command.action_ref
        && p05ConditionsHold(learned.conditions, asObservation(panel, observation.observation_ref, panel.scope))
        && learned.supportingReturnIds.every(ref => control.evidence.includes(ref));
      const admitted = index === 0 && panel && panel.scope === control.scope
        && observation.available_action_refs.includes(control.command.action_ref)
        && commandKey(candidate.actions[0]) === commandKey(control.command)
        && inscriptionCurrent && acquisitionCurrent
        && (candidate.calibration || applicable(panel, control))
        && control.evidence.every(ref => !withdrawn.has(ref));
      return { admitted: !!admitted, reason: admitted ? 'current_public_effect_contract' : 'public_effect_guard_refused' };
    },
    after(candidate, _index, before, after, firstRows, secondRows, frames = []) {
      const prior = decodeRows(firstRows), next = decodeRows(secondRows), control = candidate.control;
      if (candidate.calibration) return { matched: true, seal_prefix: true, reason: 'controlled_trial_return' };
      const maintained = next && holds(next.facts, control.maintains)
        && frames.every(rows => holds(decodeRows(rows)?.facts ?? {}, control.maintains));
      const confirmed = next && holds(next.facts, control.confirmation);
      const matched = next?.lastReturn?.accepted === true && maintained && confirmed;
      const revised = prior && next && !same(prior.goal, next.goal);
      return { matched: !!matched, seal_prefix: !matched || revised || !!control.inquiry,
        reason: next?.lastReturn?.reason ?? 'missing_public_return' };
    },
    record(before, after, command, firstRows, secondRows, candidate, index, frames) {
      const memory = memories[primitive], panel = decodeRows(secondRows), control = candidate.control;
      if (memory.executions.some(row => row.after === after.observation_ref)) throw new Error('Duplicate owner acquisition.');
      observe(primitive, before, after, command, firstRows, secondRows);
      if (!candidate.calibration && !holds(panel?.facts ?? {}, control.confirmation)) {
        memory.invalidated.push(control.proofKey ?? control.id);
      }
      const receipt = { owner: primitive, before: before.observation_ref, after: after.observation_ref, command: clone(command),
        effect: control.id, scope: control.scope, evidence: clone(control.evidence), confirmation: clone(control.confirmation),
        accepted: panel?.lastReturn?.accepted ?? false, reason: panel?.lastReturn?.reason ?? 'missing_return',
        frames: frames.length, index };
      memory.executions.push(receipt);
      return { events: [{ kind: 'public_panel_effect', ...receipt }] };
    },
    observePublicOutcome(before, after, command, firstRows, secondRows) {
      observe(primitive, before, after, command, firstRows, secondRows);
    },
    state: () => clone(memories[primitive]),
    restore(state) { memories[primitive] = clone(state); },
  }));
  return { families, readSituation,
    checkpoint: () => Object.fromEntries(families.map(family => [family.id, family.state()])),
    restore(states) { for (const family of families) if (states[family.id]) family.restore(states[family.id]); },
    withdraw(ref) { withdrawn.add(ref); }, restoreEvidence(ref) { withdrawn.delete(ref); },
    acquired: () => ({ claims: ledger().claims(), diagnostics: ledger().diagnostics() }),
  };
}
