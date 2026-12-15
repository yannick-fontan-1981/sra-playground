import { bandInput, chooseBandProbe, observeBandProbe } from './framed-control-reach.ts';
import type { ReachTest } from './inner-voice-control-reach.ts';
import { phasePlan } from './decision-phases.ts';
import { supportReception, type ReceptionOrigins } from './framed-reception-transfer.ts';
import { framedChoice } from './choice-framed-rationale.ts';
import { compareUnicode } from '../logos-engine/canonical.ts';
import { candidates, extract, measureFramedMaskCorrespondences, transition, type FramedOffer, type FramedRecord } from '../logos-engine/v6-framed-transfer-observation.ts';
import { FramedPolicy } from '../logos-engine/v6-framed-transfer-policy.ts';
import type { NativeBox, NativeCommand, NativeFamily, NativeObservation, NativeProgramHandle, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { observedCompletionFrame, observedTrackedRegions } from './completion-evidence.ts';
import { navigationPrimitives } from './navigation-primitives.ts';
import { sicNeedId } from './need-identity.ts';
import { chooseInteraction, interactionModule } from './observed-interaction-card.ts';
import { boardPixelLocation } from './public-command-label.ts';
import { compileStrategyGraph, resolveStrategyGraph } from './strategy-agenda.ts';

export const framedReceptionId = 'sic_framed_reception';
export const learnFramedReceptionId = 'sic_follow_observed_framed_transfer';
export const framedReceptionStrategies = {
  P02: navigationPrimitives.P02,
  P05: navigationPrimitives.P05,
  test_reception_by_analogy: 'Test whether a matching frame responds like the one already observed',
  test_matching_reception: 'Test the matching frame at its measured entry',
  prepare_uniform_reception: 'Test whether moving the receiving frame opens an entry',
  reuse_measured_offset: 'Reuse the observed offset at the two current endpoints',
  test_banded_control: 'Test whether the paired bands control a displacement',
} as const;

const priorities = ['test_reception_by_analogy', 'test_matching_reception', 'prepare_uniform_reception', 'reuse_measured_offset', 'test_banded_control'] as const;
const graph = compileStrategyGraph({
  id: 'reconcile_motion_and_frame_reception', version: 1, order: 'FALLBACK', priorities,
  strategies: {
    test_reception_by_analogy: [{ fact: 'analogy', expected: true, label: 'One current entry matches the shape of a previously observed reception' }],
    test_matching_reception: [{ fact: 'matching', expected: true, label: 'One current entry is supported by a matching frame and a measured displacement' }],
    prepare_uniform_reception: [{ fact: 'prepare', expected: true, label: 'The displacement can be tested at the frame even though its interior does not match yet' }],
    reuse_measured_offset: [{ fact: 'offset', expected: true, label: 'An observed displacement can be tested again at a uniquely bound point between the current endpoints' }],
    test_banded_control: [{ fact: 'probe', expected: true, label: 'Two aligned bands uniquely pair around a point that has yet to be tested in this view' }],
  },
}, ['analogy', 'matching', 'prepare', 'offset', 'probe']);

type State = { epoch: number; extentRefuted?: string; origins?: ReceptionOrigins; spans: FramedRecord[]; receipts: FramedRecord[]; attempts: string[];
  evidence: string[]; emptyReturns: number };
type ReceptionView = { source: NativeBox; marker: NativeBox };
type Proposal = NativeProposal & { local: State; offer: FramedOffer; needId: string; reception?: ReceptionView; reach?: ReachTest };
const byPoint = (a: FramedOffer, b: FramedOffer) =>
  a.point_x - b.point_x || a.point_y - b.point_y || compareUnicode(a.candidate_ref, b.candidate_ref);

function explainReception(strategy: typeof priorities[number], { facts }: FramedOffer) {
  const delta = Number(facts.framed_reception_locus_expected_delta);
  const travel = `${Math.abs(delta)} ${Math.abs(delta) === 1 ? 'pixel' : 'pixels'}`;
  const direction = facts.framed_reception_locus_axis === 'column' ? (delta < 0 ? 'left' : 'right') : (delta < 0 ? 'up' : 'down');
  if (strategy === 'test_banded_control') return {
    why: 'The two parallel bands have a unique match. The point between them gives SIC a specific place to test for movement.',
    expected: 'Compare the bands and nearby pieces before and after the click to see what moves.',
  };
  if (strategy === 'reuse_measured_offset') return {
    why: 'The current endpoints match those from a measured displacement, so the earlier click offset can be tested again here.',
    expected: `Check whether the same support shifts by ${facts.point_span_locus_expected_distance} pixels along the measured axis.`,
  };
  const basis = strategy === 'test_reception_by_analogy' ? 'The earlier reception used the same shape outline. The current interior is different, so this reception is still a hypothesis.'
    : strategy === 'test_matching_reception' ? 'The shape and receiving frame have matching outlines and a previously tested control links the two positions.'
      : 'An earlier displacement gives a point to try even though the receiving interior differs from the visible shape.';
  return { why: basis,
    expected: `Check whether a shift of ${travel} ${direction} lines up the receiving frame with the shape and whether the shape enters.`,
  };
}

function observedFramedArrival({ reception, offer }: Proposal, first: NativeRows, frames: readonly NativeRows[]) {
  if (!reception) return;
  const { source, marker } = reception;
  const [left, top, right, bottom] = source;
  const delta = Number(offer.facts.framed_reception_locus_expected_delta);
  if (!Number.isSafeInteger(delta) || !delta) return;
  const dx = offer.facts.framed_reception_locus_axis === 'column' ? delta : 0;
  const dy = offer.facts.framed_reception_locus_axis === 'row' ? delta : 0;
  const shifted: NativeBox = [marker[0] + dx, marker[1] + dy, marker[2] + dx, marker[3] + dy];
  const matches = (rows: NativeRows, [x, y, r, b]: NativeBox) =>
    r - x === right - left && b - y === bottom - top && first.slice(top, bottom + 1).every((row, index) =>
      row.slice(left, right + 1).every((value, column) => rows[y + index]?.[x + column] === value));
  const sites = [marker, shifted].filter(([x, y, r, b]) =>
    x >= 0 && y >= 0 && r < first[0]!.length && b < first.length
    && (r < left || right < x || b < top || bottom < y));
  const bounds = encloseReturnRegions(source, [marker, ...sites]);
  return observedCompletionFrame(frames, bounds, frame => !matches(frame, source)
    && sites.filter(site => matches(frame, site)).length === 1 && sites.every(site => !matches(first, site)));
}

function applicableOffers(offers: readonly FramedOffer[]) {
  const available = offers.filter(({ facts }) => facts.parallel_solid_band_mutually_unique === true && facts.candidate_execution_count === 0);
  available.sort(byPoint);
  const supported = available.filter(({ facts }) => facts.framed_reception_locus_complete === true && facts.framed_reception_locus_binding_count === 1);
  const ordinary = available.filter(({ facts }) => facts.framed_reception_analogy === false && facts.parallel_solid_band_domain_complete === true);
  const reception = supported.filter(({ facts }) => facts.framed_reception_analogy === false);
  return {
    analogy: supported.find(({ facts }) => facts.framed_reception_analogy === true),
    matching: reception.find(({ facts }) => facts.framed_reception_locus_same_mask_marker === true),
    prepare: reception.find(({ facts }) => facts.framed_reception_locus_same_mask_marker === false),
    offset: ordinary.find(({ facts }) => facts.point_span_recall_domain_complete === true && facts.point_span_locus_binding_count === 1
      && facts.point_span_current_support_exact === true && facts.point_span_locus_expected_distance > 0),
    probe: ordinary[0], probes: ordinary,
  };
}

async function measureReturn(first: NativeRows, second: NativeRows, before: NativeObservation, after: NativeObservation,
  command: NativeCommand, measurement: FramedPolicy, local: State) {
  const [motion, replacement] = await transition(first, second, before, after, command, measurement, local.spans);
  const spans = [...local.spans], receipts = [...local.receipts], origins = { ...local.origins };
  const records: readonly [string, FramedRecord[], FramedRecord[]][] = [
    ['policy.record_observed_point_motion_span', motion.point_motion_span_rows, spans],
    ['policy.record_observed_framed_replacement', replacement.framed_replacement_rows, receipts],
  ];
  for (const [policy, factsByTransition, target] of records) for (const facts of factsByTransition) {
    const result = measurement.projectRecord({ policy, facts });
    if (result.status !== 'derived' || target.some(record => record.source_claim_ref === result.record.source_claim_ref)) continue;
    target.push(result.record);
    if (target === receipts && command.action_ref === 'ACTION6'
      && Number.isSafeInteger(command.data.x) && Number.isSafeInteger(command.data.y)) {
      origins[result.record.source_claim_ref] = { before: before.observation_ref, after: after.observation_ref,
        input: 'point/' + [command.data.x,command.data.y].join(',') };
    }
  }
  return { spans, receipts, origins, learned: spans.length > local.spans.length || receipts.length > local.receipts.length };
}

function framedBounds(value: unknown): NativeBox | undefined {
  if (!Array.isArray(value) || value.length !== 4 || !value.every(Number.isSafeInteger)) return undefined;
  const [top, left, bottom, right] = value;
  return [left, top, right, bottom];
}

function frameReturnEvidence(receipt: FramedRecord | undefined, span: FramedRecord | undefined) {
  if (receipt) {
    const source = framedBounds(receipt.source_frame_bbox), marker = framedBounds(receipt.marker_frame_bbox);
    if (!source || !marker) return undefined;
    return { observed: `The measured frame pattern from ${boardPixelLocation(source[0], source[1])} appears inside the frame at ${boardPixelLocation(marker[0], marker[1])}.`,
      focus: [{ label: 'Earlier frame', box: source }, { label: 'Frame showing the returned pattern', box: marker }] };
  }
  if (!span) return;
  const { before_interval: first, after_interval: next, orthogonal_interval: across, delta, axis } = span;
  if (![first, next, across, delta].every(pair => Array.isArray(pair) && pair.length === 2 && pair.every(Number.isSafeInteger))
    || (axis !== 'column' && axis !== 'row')) return;
  const horizontal = axis === 'column';
  const bounds = ([low, high]: number[]): NativeBox => horizontal
    ? [low!, across[0], high!, across[1]] : [across[0], low!, across[1], high!];
  const source = bounds(first), destination = bounds(next);
  const distance = delta[horizontal ? 1 : 0], amount = Math.abs(distance);
  const direction = horizontal ? distance > 0 ? 'right' : 'left' : distance > 0 ? 'down' : 'up';
  return { observed: `The support marked by the bands moved ${amount} ${amount === 1 ? 'pixel' : 'pixels'} ${direction}. Its upper-left corner moved from ${boardPixelLocation(source[0], source[1])} to ${boardPixelLocation(destination[0], destination[1])}. SIC kept the click’s position relative to the support for another test.`,
    focus: [{ label: 'Support before the click', box: source }, { label: 'Observed position of the moving support', box: destination }] };
}

export function createSicFramedReception(family = framedReceptionId): NativeFamily<Proposal> {
  const learns = family === learnFramedReceptionId;
  let state: State | null = null;
  let decide: NativeProgramHandle | undefined;
  let measurement: Promise<FramedPolicy> | null = null;
  const getMeasurement = () => measurement ??= FramedPolicy.create();
  return {
    id: family,
    async attachPrograms(registry) {
      if (learns) decide = await registry.registerProgram(chooseInteraction, {}, await interactionModule());
    },
    async propose(observation, rows, _inputs, remaining, execution) {
      if (remaining < 1 || !observation.available_action_refs.includes('ACTION6')) return null;
      const ref = observation.observation_ref;
      const prior = state?.epoch === observation.level_epoch ? state : null;
      if (learns && !prior && !execution?.readPriorClickScene) return null;
      let local: State = prior ?? {
        epoch: observation.level_epoch, spans: [], receipts: [], attempts: [], evidence: [], emptyReturns: 0,
      };
      if (local.attempts.length >= 24 || local.emptyReturns >= 3) return null;
      const policy = await getMeasurement();
      if (learns && !prior) {
        const receipt = await execution?.readPriorClickScene?.(async (first, before, command) => {
          const previous = await candidates(first, before, policy);
          if (!applicableOffers(previous).probe) return null;
          const result = await measureReturn(first, rows, before, observation, command, policy, local);
          if (!result.learned) return null;
          const attempt = previous.find(offer => offer.point_x === command.data.x && offer.point_y === command.data.y);
          return { spans: result.spans, receipts: result.receipts, origins: result.origins, attempts: attempt ? [attempt.candidate_ref] : [] };
        });
        if (!receipt || receipt.afterRef !== ref || receipt.levelEpoch !== observation.level_epoch) return null;
        local = { ...local, ...receipt.scene, evidence: [receipt.beforeRef, ref] };
      }
      const offers = await candidates(rows, observation, policy, local.spans, local.receipts,
        Object.fromEntries(local.attempts.map(key => [key, { unchanged: true }])));
      const measured = !learns && offers.some(o => o.facts.framed_reception_analogy === true)
        ? await extract(rows, ref) : null;
      const pairs = measured ? measureFramedMaskCorrespondences(measured[0], measured[1], policy.mask).framed_mask_pairs : [];
      const choices = applicableOffers(!measured ? offers : offers.flatMap(o => {
        if (!o.facts.framed_reception_analogy) return [o];
        const proved = supportReception(o, ref, observation.level_epoch, pairs ?? [],
          local.receipts, local.spans, local.origins ?? {});
        return proved ? [proved] : [];
      }));
      const proof = choices.analogy?.facts.analogy_proof as string[] | undefined;
      const evidence: [string, ...string[]] = [ref, ...(proof ?? local.evidence).filter(value => value !== ref)];
      const { selected, entries } = resolveStrategyGraph({
        graph, mode: 'active',
        facts: {
          analogy: { value: !!choices.analogy, evidence }, matching: { value: !!choices.matching, evidence },
          prepare: { value: !!choices.prepare, evidence }, offset: { value: !!choices.offset, evidence },
          probe: { value: !!choices.probe, evidence },
        },
        planners: {
          test_reception_by_analogy: () => choices.analogy ?? null, test_matching_reception: () => choices.matching ?? null,
          prepare_uniform_reception: () => choices.prepare ?? null, reuse_measured_offset: () => choices.offset ?? null,
          test_banded_control: () => choices.probe ?? null,
        },
      });
      if (!selected) return null;
      const strategy = selected.id, label = framedReceptionStrategies[strategy], parent = 'G_official_completion';
      const reach = !learns && !local.extentRefuted && strategy === 'test_banded_control'
        ? chooseBandProbe(choices.probes, local.spans, ref, remaining) : undefined;
      const offer = reach ? choices.probes.find(o => bandInput(o) === reach.selected)! : selected.plan;
      for (const cited of reach?.refs ?? []) if (!evidence.includes(cited)) evidence.push(cited);
      const mode = execution?.reasoningMode ?? 'exploration';
      const repeated = strategy === 'reuse_measured_offset';
      const facts = { repeatSupportedInteraction: repeated, probeNeededInteraction: !repeated, mode };
      const decision = learns ? await decide?.run({ situation: facts }, { signal: execution?.signal }) : null;
      const primitive = repeated ? 'P02' : 'P05';
      if (learns && decision?.result !== primitive) return null;
      const selectedStrategy = learns ? primitive : strategy;
      const objective = { kind: 'reconcile_motion_and_frame_reception', scope: ref.split(':revision:', 1)[0]!,
        subjects: ['paired_bands', 'framed_piece', 'candidate_reception'], parentObjective: parent,
        satisfactionContract: 'official_progress_after_a_measured_framed_reception' };
      const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
      const id = 'framed-reception:' + need.id;
      const { point_x: x, point_y: y } = offer, action = { action_ref: 'ACTION6', data: { x, y } }, actions = [action];
      const binding = { observation_ref: ref, level_epoch: observation.level_epoch, frame_hash: observation.frame_hash };
      const [left, top, right, bottom] = offer.bbox;
      const control: NativeBox = [left!, top!, right!, bottom!];
      const pointBinding = { ...binding, entity_ref: offer.component_ref, signature: offer.signature,
        bbox: control, point: [x, y], palette_value: offer.point_value, source: 'measured_paired_bands' };
      const sourceRef = offer.facts.framed_reception_locus_source_ref, markerRef = offer.facts.framed_reception_locus_marker_ref;
      let source: NativeBox | null = null, marker: NativeBox | null = null;
      if (typeof sourceRef === 'string' || typeof markerRef === 'string') {
        const [, components] = measured ?? await extract(rows, ref);
        const componentBox = (id: unknown): NativeBox | null => {
          const box = components.find(component => component.component_id === id)?.bbox;
          return box ? [box.left, box.top, box.right, box.bottom] : null;
        };
        source = componentBox(sourceRef);
        marker = componentBox(markerRef);
      }
      const choice = framedChoice(strategy, offer, ref, local.spans, local.receipts, source, marker, reach);
      const phases = reach ? phasePlan(family, ref, reach.refs[0] ?? ref, evidence, actions, [
          { phase: 'intervention', question: 'measure_new_channel', rules: ['C13', 'C15'] },
        ]) : proof && strategy === 'test_reception_by_analogy'
        ? phasePlan(family, ref, proof[0]!, evidence, actions, [
          { phase: 'intervention', question: 'test_observed_shape', rules: ['C01', 'C24'] },
        ]) : undefined;
      return { status: 'proposed', kind: family, actions, local, offer, needId: need.id, binding,
        ...(phases ? { phasePlan: phases } : {}), ...(reach ? { reach, viability: reach.viability } : {}),
        ...(source && marker ? { reception: { source, marker } } : {}),
        steps: [{ action, expected_after: null, point_binding: pointBinding, resolutionExplanation: {
          ...explainReception(strategy, offer), ...(choice ? { choice, evidence: choice.evidence } : {}) } }],
        ...(decision ? { sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true, situation: facts } } : {}),
        sicSituationCard: { strategy: selectedStrategy, need: 'Find which controls move a piece into a compatible frame',
          situation: label, evidence, agenda: entries, mode: learns ? mode : repeated ? 'assimilation' : 'exploration',
          control, point: [x, y, x, y], source, marker, ...(decision ? { triggerCard: decision.receipt.workflow } : {}) },
        question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: label, relations: ['contributes_to:' + parent] }],
        sicLocalDecision: { strategy: selectedStrategy, objective: { id, label, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, packet, observation) {
      const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref
        && proposal.binding.frame_hash === packet.frame_hash;
      return { admitted, reason: admitted ? 'paired_bands_and_test_point_bound' : 'paired_bands_or_test_point_changed' };
    },
    after(proposal, _index, before, after) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true, reason: 'official_boundary',
        sic_need: { id: proposal.needId, status: 'satisfied' } };
      return { matched: null, seal_prefix: true, reason: 'compare_framed_displacement_and_reception' };
    },
    async record(before, after, command, first, second, proposal, _index, animation) {
      const observed = { schema: 'sic.framed-return.v1', beforeRef: before.observation_ref,
        afterRef: after.observation_ref, completed: after.levels_completed > before.levels_completed };
      if (observed.completed) {
        const witness = observedFramedArrival(proposal, first, animation ?? []);
        return witness ? { events: [], resolutionCompletion: witness,
          resolutionObservation: { ...observed, kind: 'animation', frameIndex: witness.frameIndex,
            source: proposal.reception!.source, target: proposal.reception!.marker },
          reviewEvidence: 'The animation shows the original shape at one predicted receiving position. Its earlier position no longer has that pattern.' }
          : { events: [] };
      }
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [] };
      const { local } = proposal, measurement = await getMeasurement();
      const { spans, receipts, origins, learned } = await measureReturn(first, second, before, after, command, measurement, local);
      state = { ...local, spans, receipts, origins, attempts: [...local.attempts, proposal.offer.candidate_ref],
        evidence: [...local.evidence.slice(-5), after.observation_ref], emptyReturns: learned ? 0 : local.emptyReturns + 1 };
      const trial = proposal.reach && observeBandProbe(proposal.reach, before.observation_ref,
        after.observation_ref, command, first, second, spans.slice(local.spans.length));
      if (trial?.withinExtent === false) state.extentRefuted = trial.after;
      const events = trial ? [{ kind: 'sic_control_response', ...trial }] : [];
      const receipt = receipts[local.receipts.length], span = spans[local.spans.length];
      const effect = frameReturnEvidence(receipt, span);
      if (effect) {
        const proof = observedTrackedRegions(animation ?? [], second, effect.focus);
        return { events, reviewEvidence: effect.observed, ...(proof ? { resolutionAnimation: proof } : {}),
          resolutionObservation: { ...observed, frameIndex: null,
            source: effect.focus[0]!.box, target: effect.focus[1]!.box,
            ...(receipt ? { kind: 'reception', claim: receipt.source_claim_ref }
              : { kind: 'motion', claim: span!.source_claim_ref, axis: span!.axis, delta: span!.delta }) } };
      }
      return { events, reviewEvidence: receipts.length > local.receipts.length
        ? 'SIC recorded a frame replacement after comparing the position and shape before and after the click.'
        : spans.length > local.spans.length ? 'SIC measured a displacement and retained the click position relative to the moving support.'
          : 'This click produced no new verified displacement or frame replacement.' };
    },
    state: () => ({ state }),
    restore(value: NativeRecord) { state = structuredClone(value.state as State | null); },
  };
}
