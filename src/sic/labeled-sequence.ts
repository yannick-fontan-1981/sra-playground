import { inferComposedLabeledSequence } from '../logos-engine/v6-labeled-sequence-composition.ts';
import { measureLabeledSequence } from '../logos-engine/v6-labeled-sequence-observation.ts';
import { ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import { symbolicDigest } from '../logos-engine/v6-hash.ts';
import type { NativeBox, NativeCommand, NativeFamily, NativePoint, NativeProgramHandle, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { cropReturn, encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { colorName } from './contact-discoveries.ts';
import { navigationPrimitives } from './navigation-primitives.ts';
import { commonRecommendation } from './inner-voice-rivals.ts';
import { sicNeedId } from './need-identity.ts';
import { chooseInteraction, interactionModule } from './observed-interaction-card.ts';
import { compileStrategyGraph, resolveStrategyGraph } from './strategy-agenda.ts';
import { explainLabeledRule, measureLabeledSequenceProgress } from './labeled-sequence-explanation.ts';
import { observedCompletionFrame } from './completion-evidence.ts';
import { labeledChoiceRationale } from './choice-family-rationales.ts';
import { predicateKey } from './predicate-equivalence.ts';
import { labeledRuleChoiceRationale, type LabeledPredicate } from './choice-labeled-rule-rationale.ts';

export const labeledSequenceId = 'sic_labeled_sequence';
export const learnLabeledSequenceId = 'sic_apply_consensus_after_observed_submission';
export const labeledSequenceStrategies = {
  P02: navigationPrimitives.P02,
  P05: navigationPrimitives.P05,
  compare_labeled_examples: 'Compare the sequence with both groups of examples',
  reuse_labeled_examples: 'Classify the new sequence using the same visible examples',
} as const;
const graph = compileStrategyGraph({ id: 'classify_with_consistent_examples', version: 1, order: 'FALLBACK',
  priorities: ['reuse_labeled_examples', 'compare_labeled_examples'],
  strategies: {
    compare_labeled_examples: [{ fact: 'consensus', expected: true, label: 'All compatible rules agree on the same label and visible control' }],
    reuse_labeled_examples: [
      { fact: 'consensus', expected: true, label: 'All compatible rules agree on the same label and visible control' },
      { fact: 'reusedExamples', expected: true, label: 'The examples and controls remain the same as in the previous observation' },
    ],
  },
}, ['consensus', 'reusedExamples']);

type Bounds = { bbox: NativeBox };
type ExamplePanel = Bounds & { label: number; words: readonly { values: readonly number[] }[] };
type Button = Bounds & { label: number; point: NativePoint };
type TrainingCache = NativeRecord & { epoch: number; context_ref: string; controls: Button[] };
type Submission = { query: string; beforeRef: string; afterRef: string };
type State = { cache: TrainingCache; ref: string; attempted: string[]; submission?: Submission;
  progress?: { observationRef: string; filled: number; marks: number; bounds?: NativeBox } };
type Proposal = NativeProposal & { cache: TrainingCache; attempt: string; needId: string; query?: string;
  submitted: { color: string; bounds: NativeBox; sequence?: string; ink?: number; queryBounds?: NativeBox } };

/** Resolve each predicted label to an executable point before taking the
 * intersection. Distinct predicates can share the same training examples. */
export function labelRecommendation(history: string, buttons: readonly Button[],
  compatible: readonly NativeRecord[], predictions: readonly NativeRecord[], grammar: readonly LabeledPredicate[]) {
  const identity = (row: NativeRecord) => typeof row.model_ref === 'string' && row.model_ref &&
    typeof row.predicate_ref === 'string' && row.predicate_ref ? JSON.stringify([row.model_ref, row.predicate_ref]) : '';
  const controls = buttons.map(b => JSON.stringify(['ACTION6', ...b.point]));
  const models = compatible.map(c => c.observation_check_complete === true ? identity(c) : '');
  const pending = new Set(models);
  if (pending.has('') || pending.size !== models.length) return;
  const nodes = new Map(grammar.map(n => [n.node_ref, n]));
  const votes = new Map<string,string>();
  for (const p of predictions) {
    if (!pending.delete(identity(p)) || p.submission_precondition !== true || p.query_ref !== 'current_query') return;
    const key = predicateKey(String(p.predicate_ref), nodes);
    const allowed = controls.filter((_, i) => String(buttons[i]!.label) === p.predicted_label_ref);
    if (!key || allowed.length !== 1 || votes.has(key) && votes.get(key) !== allowed[0]) return;
    votes.set(key, allowed[0]!);
  }
  if (pending.size) return;
  const views = [...votes].map(([model, command]) => ({ history, model, allowed: [command] }));
  const recommendation = commonRecommendation(history, controls, [...votes.keys()], views);
  if (!recommendation) return;
  return { recommendation: { ...recommendation, predicates: models.length }, control: buttons[controls.indexOf(recommendation.command)]! };
}

function labelCompletion(proposal: Proposal, progress: State['progress'], beforeRef: string,
  first: NativeRows, frames: readonly NativeRows[]) {
  const { ink, color } = proposal.submitted;
  const bounds = progress?.bounds;
  if (ink !== undefined && bounds && progress.observationRef === beforeRef && progress.filled + 1 === progress.marks) {
    const labels = proposal.cache.controls.map(control => control.label);
    const strip = cropReturn(first, bounds, 1);
    const complete = observedCompletionFrame(frames, bounds, frame => {
      const measured = measureLabeledSequenceProgress(strip, cropReturn(frame, bounds, 1), null, labels, ink);
      return measured?.filled === progress.marks && measured.marks === progress.marks;
    });
    if (complete) return { resolutionCompletion: { ...complete, focus: [{ label: 'Progress marks', box: bounds }] },
      reviewEvidence: `The animation shows the last progress mark fill with ${color}. All ${progress.marks} marks are filled, and the game confirms completion.` };
  }
  return { resolutionCompletion: { frameIndex: null, bounds: proposal.submitted.bounds },
    reviewEvidence: `The game accepted the ${color} label for the sequence shown at submission.` };
}

export function createSicLabeledSequence(config: NativeRecord, now: () => number, family = labeledSequenceId): NativeFamily<Proposal> {
  const learns = family === learnLabeledSequenceId;
  let state: State | null = null;
  // Geometry may be visible even when the predictions are incomplete. The
  // pre-action reading alone is not a receipt and is never persisted.
  let inspected: { ref: string; context: string; controls: Button[]; query: ExamplePanel } | null = null;
  type Receipt = { epoch: number; before: string; after: string; context: string; controls: Button[];
    progress: NonNullable<State['progress']> };
  let receipt: Receipt | null = null;
  let decide: NativeProgramHandle | undefined;
  return {
    id: family,
    async attachPrograms(registry) {
      if (learns) decide = await registry.registerProgram(chooseInteraction, {}, await interactionModule());
    },
    observePublicOutcome(before, after, issued, first, second) {
      const seen = inspected;
      inspected = null;
      receipt = null;
      if (!seen || seen.ref !== before.observation_ref || issued.action_ref !== 'ACTION6'
        || before.level_epoch !== after.level_epoch || before.levels_completed !== after.levels_completed
        || before.state !== after.state || before.frame_hash === after.frame_hash) return;
      const clicked = seen.controls.filter(b => b.point[0] === issued.data.x && b.point[1] === issued.data.y);
      if (clicked.length !== 1) return;
      const returned = measureLabeledSequence(second, seen.controls);
      const query = returned?.query as ExamplePanel | undefined;
      if (!query || returned?.context_ref !== seen.context || !seen.query.bbox.every((v, i) => v === query.bbox[i])
        || symbolicDigest(query.words) === symbolicDigest(seen.query.words)) return;
      const progress = measureLabeledSequenceProgress(first, second, seen.query.bbox,
        seen.controls.map(b => b.label), clicked[0]!.label);
      if (!progress) return;
      receipt = { epoch: after.level_epoch, before: seen.ref, after: after.observation_ref, context: seen.context,
        controls: seen.controls, progress: { ...progress, observationRef: after.observation_ref } };
    },
    async propose(observation, rows, _inputs, remaining, execution) {
      if (remaining < 1 || !observation.available_action_refs.includes('ACTION6')) return null;
      const prior = state?.cache.epoch === observation.level_epoch ? state : null;
      const handoff = !prior && receipt?.epoch === observation.level_epoch && receipt.after === observation.observation_ref ? receipt : null;
      const scene = measureLabeledSequence(rows, prior?.cache.controls ?? handoff?.controls ?? null);
      if (!scene || handoff && scene.context_ref !== handoff.context) return null;
      if (!prior) inspected = { ref: observation.observation_ref, context: scene.context_ref,
        controls: scene.buttons as Button[], query: scene.query as ExamplePanel };
      const deadline = Math.min(now() + 1000, execution?.deadlineMs ?? Infinity);
      const result = inferComposedLabeledSequence(scene, observation, deadline, config, prior?.cache ?? null, now);
      const induction = result?.induction;
      if (!result || induction?.status !== 'COMPLETE' || induction.domain_complete !== true) return null;
      const values = induction.values;
      const models = values.observation_compatible_version_space.length;
      const selection = labelRecommendation(observation.observation_ref, scene.buttons as Button[],
        values.observation_compatible_version_space, values.label_predictions, result.grammar);
      if (!selection || values.robust_answer_and_submission_agreement !== true) return null;
      const { control, recommendation } = selection, [x, y] = control.point;
      const color = colorName(control.label, observation.palette ?? []);
      const panels = scene.panels as ExamplePanel[], sequence = scene.query as ExamplePanel;
      const examples = panels.reduce((count, panel) => count + panel.words.length, 0);
      const rule = explainLabeledRule(values.observation_compatible_version_space, result.grammar,
        result.query_features.values.model_feature_rows[0]?.features ?? [], observation.palette ?? [], panels[0]?.label === control.label);
      const submitted = { color, ink: control.label, queryBounds: sequence.bbox,
        bounds: encloseReturnRegions(sequence.bbox, [control.bbox]), sequence: symbolicDigest(sequence.words[0]?.values ?? []) };
      const attempt = `${observation.frame_hash}:${x},${y}`;
      if (prior?.attempted.includes(attempt)) return null;
      const ref = observation.observation_ref;
      const command: NativeCommand = { action_ref: 'ACTION6', data: { x, y } };
      const mode = execution?.reasoningMode ?? 'exploration';
      const query = learns ? symbolicDigest(scene.query) : null;
      const submission = prior?.submission;
      const repeated = submission?.afterRef === ref && result.training_reused && submission.query !== query;
      const progress = prior?.progress?.observationRef === ref && result.training_reused ? prior.progress : handoff?.progress;
      const evidence: [string, ...string[]] = [ref, ...new Set([
        ...(handoff ? [handoff.before] : []), ...(result.training_reused && prior ? [prior.ref] : []), ...(repeated ? [submission.beforeRef] : []),
      ])];
      const facts = { repeatSupportedInteraction: repeated, probeNeededInteraction: !repeated, mode };
      const decision = learns ? await decide?.run({ situation: facts }, { signal: execution?.signal }) : null;
      const primitive = repeated ? 'P02' : 'P05';
      if (learns && decision?.result !== primitive) return null;
      const agenda = learns ? null : resolveStrategyGraph({ graph, mode: 'active', facts: {
        consensus: { value: true, evidence }, reusedExamples: { value: result.training_reused, evidence },
      }, planners: { compare_labeled_examples: () => command, reuse_labeled_examples: () => command } });
      const strategy = learns ? primitive : agenda?.selected?.id;
      if (!strategy) return null;
      const label = labeledSequenceStrategies[strategy], parent = 'G_official_completion';
      const goal = { kind: 'classify_visible_sequence', scope: ref.split(':revision:', 1)[0]!, subjects: [scene.context_ref],
        parentObjective: parent, satisfactionContract: 'observe_official_progress_from_agreed_submissions' };
      const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence };
      const id = `labeled-sequence:${need.id}`, actions = [command];
      const pointBinding = await ObservedInputDomain.makeLocusWitness(observation, rows, control.point, { reason: label, evidence });
      if (learns && !pointBinding) return null;
      return { status: 'proposed', kind: family, actions, recommendation, attempt, cache: result.training_cache, needId: need.id, submitted,
        ...(query ? { query } : {}),
        steps: [{ action: command, expected_after: null, point_binding: pointBinding, resolutionExplanation: {
          choice: labeledRuleChoiceRationale({ models, examples, label: control.label, reused: result.training_reused,
            domainComplete: induction.domain_complete, robustAgreement: values.robust_answer_and_submission_agreement,
            compatible: values.observation_compatible_version_space, predictions: values.label_predictions,
            grammar: result.grammar, features: result.query_features.values.model_feature_rows[0]?.features ?? [],
            positiveLabel: panels[0]!.label, negativeLabel: panels[1]!.label,
            controlPoint: control.point, queryValues: sequence.words[0]?.values ?? [], queryBounds: sequence.bbox,
            ...(progress ? { progress } : {}),
          }, evidence) ?? labeledChoiceRationale({ models, examples, label: control.label, reused: result.training_reused,
            agreeingLabels: [String(control.label)], domainComplete: induction.domain_complete,
            robustAgreement: values.robust_answer_and_submission_agreement,
          }, evidence),
          purpose: `Test whether the ${color} group fits this sequence`,
          why: `${result.training_reused ? 'The visible examples match the preceding round. ' : ''}${models === 1
            ? `One tested rule fits all ${examples} examples and places this sequence in the ${color} group.`
            : `All ${models} tested rules that fit the ${examples} examples place this sequence in the ${color} group.`}${rule ? ' ' + rule : ''}`,
          expected: progress ? progress.filled + 1 === progress.marks
            ? `The counter has ${progress.filled} of ${progress.marks} marks filled. Test whether this submission fills it and completes the level.`
            : `Check for the next sequence and the next mark filled with ${color}, bringing the counter to ${progress.filled + 1} of ${progress.marks}.`
            : `Submit the ${color} label. Check whether the game accepts it and shows the next sequence or completes the level.`,
          ...(progress ? { primaryEvidence: progress.observationRef } : {}),
        } }],
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        ...(decision ? { sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true, situation: facts } } : {}),
        sicSituationCard: { strategy, need: 'Choose a label supported by the visible examples',
          mode: learns ? mode : result.training_reused ? 'assimilation' : 'solving',
          situation: result.native_composition
            ? `${models} compatible rules in the tested AND/OR grammar agree on this label. The submission still needs a return.`
            : `${models} compatible rules agree on this label. The result of the submission is still open.`,
          agenda: agenda?.entries ?? [], evidence, examples: (scene.panels as Bounds[]).map(panel => panel.bbox),
          ...(decision ? { triggerCard: decision.receipt.workflow } : {}),
          query: (scene.query as Bounds).bbox, addressedRegion: control.bbox },
        question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${parent}`] }],
        sicLocalDecision: { strategy, objective: { id, label, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, _packet, observation) {
      const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref;
      return { admitted, reason: admitted ? 'current_labeled_sequence_bound' : 'labeled_sequence_changed' };
    },
    after(proposal, _index, before, after) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true,
        reason: 'official_boundary', sic_need: { id: proposal.needId, status: 'satisfied' } };
      const changed = before.frame_hash !== after.frame_hash;
      return { matched: changed ? null : false, seal_prefix: true, reason: changed ? 'observe_next_submission_context'
        : 'labeled_submission_left_observation_unchanged' };
    },
    record(before, after, _command, first, second, proposal, _index, frames = []) {
      inspected = null;
      receipt = null;
      const prior = state?.cache.epoch === before.level_epoch ? state : null;
      const proof = after.levels_completed > before.levels_completed
        ? labelCompletion(proposal, prior?.progress, before.observation_ref, first, frames) : undefined;
      const completion = proof && { ...proof, ...(proof.resolutionCompletion.frameIndex !== null && prior?.progress
        ? { resolutionObservation: { schema: 'sic.label-progress.v1', beforeRef: before.observation_ref, afterRef: after.observation_ref,
          frame: proof.resolutionCompletion.frameIndex, marks: prior.progress.marks, filled: prior.progress.filled + 1,
          ink: proposal.submitted.ink, bounds: prior.progress.bounds } } : {}) };
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [], ...completion };
      state = { cache: proposal.cache, ref: prior && prior.cache.context_ref === proposal.cache.context_ref ? prior.ref : before.observation_ref,
        attempted: [...(prior?.attempted.slice(-63) ?? []), proposal.attempt],
        ...(proposal.query && before.frame_hash !== after.frame_hash
          ? { submission: { query: proposal.query, beforeRef: before.observation_ref, afterRef: after.observation_ref } } : {}) };
      if (completion) return { events: [], ...completion };
      if (before.frame_hash === after.frame_hash) return { events: [],
        reviewEvidence: `The sequence and visible controls stayed the same after the ${proposal.submitted.color} submission. Acceptance remains unverified.` };
      const returned = measureLabeledSequence(second, proposal.cache.controls);
      const newSequence = (returned?.query as ExamplePanel | undefined)?.words[0]?.values;
      if (!newSequence || !proposal.submitted.sequence || symbolicDigest(newSequence) === proposal.submitted.sequence) return { events: [],
        reviewEvidence: `The display changed after the ${proposal.submitted.color} submission. The return leaves a new sequence unverified.` };
      const { ink, queryBounds } = proposal.submitted;
      const returnedBounds = (returned?.query as ExamplePanel | undefined)?.bbox;
      if (ink !== undefined && queryBounds && queryBounds.every((value, i) => value === returnedBounds?.[i])
        && returned?.context_ref === proposal.cache.context_ref) {
        const progress = measureLabeledSequenceProgress(first, second, queryBounds, proposal.cache.controls.map(control => control.label), ink);
        if (progress) {
          state.progress = { ...progress, observationRef: after.observation_ref };
          const observed = `The board displayed the next sequence and filled the next progress mark with ${proposal.submitted.color}. ${progress.filled} of ${progress.marks} marks in that sequence counter are now filled.`;
          const strip = JSON.stringify(cropReturn(second, progress.bounds, 1));
          const animation = observedCompletionFrame(frames, progress.bounds,
            frame => JSON.stringify(cropReturn(frame, progress.bounds, 1)) === strip);
          return { events: [], reviewEvidence: observed, resolutionFinding: { verdict: 'supported', observed },
            resolutionObservation: { schema: 'sic.label-progress.v1', beforeRef: before.observation_ref, afterRef: after.observation_ref,
              marks: progress.marks, filled: progress.filled, ink, bounds: progress.bounds },
            ...(animation ? { resolutionAnimation: { ...animation, comparison: 'tracked_sites' } } : {}) };
        }
      }
      const context = returned?.context_ref === proposal.cache.context_ref ? ' The labeled examples stayed the same.' : ' SIC will read the examples again.';
      return { events: [], reviewEvidence: `The board displayed a new sequence after the ${proposal.submitted.color} submission.${context}` };
    },
    state: () => ({ state, ...(receipt ? { receipt } : {}) }),
    restore(value: NativeRecord) {
      inspected = null;
      state = structuredClone(value.state as State | null);
      receipt = structuredClone((value.receipt as Receipt | undefined) ?? null);
    },
  };
}
