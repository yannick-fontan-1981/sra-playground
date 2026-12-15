import { chooseFeedbackTrialCooperative, type FeedbackConfiguration } from '../logos-engine/v6-feedback-sequences-finite.ts';
import { feedbackBorder, feedbackMatches, feedbackPalette, feedbackValues, initialFeedbackLayout,
  type FeedbackHistoryRow, type FeedbackLayout, type FeedbackSlotRow } from '../logos-engine/v6-feedback-sequences-visual.ts';
import { ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import type { NativeBox, NativeCommand, NativeFamily, NativePoint, NativeProgramHandle, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { chooseFromFeedback, feedbackChoiceFacts, feedbackChoiceModule } from './feedback-choice-card.ts';
import { predictPlacement, recommendPlacement, reviewPlacement, type Placement, type PlacementProof } from './ordered-placement.ts';
import { sicNeedId } from './need-identity.ts';
import { observedMechanicsGroup } from './strategy-agenda.ts';
import { observedPressureRecoveryGroup } from './public-input-exploration.ts';
import type { ChoiceRationale } from './choice-rationale.ts';
import { feedbackChoiceRationale, type FeedbackSubmissionEvidence, type OpeningForecast } from './choice-feedback-trial-rationale.ts';

export const feedbackTrialId = 'sic_feedback_trial';
export const verifyOrderedFeedbackId = 'sic_verify_ordered_feedback';
export const feedbackTrialStrategies = {
  test_ordered_entry: 'Test what the distinctive palette tile enters',
  refine_ordered_trial: 'Choose a trial that separates the remaining answers',
  submit_ordered_trial: 'Submit the complete trial to obtain positional feedback',
} as const;
const configuration: FeedbackConfiguration = { stages: [], allocation_orders: ['LEFT_TO_RIGHT', 'RIGHT_TO_LEFT'],
  measures: ['WORST_NONWINNING_RESIDUAL', 'SUM_SQUARED_RESIDUALS', 'NONWINNING_BRANCHES'],
  maximum_candidates: 8192, maximum_trials: 256, maximum_evaluations: 65536, maximum_bundle: 1,
  group_equivalent_trials: true, prune_dominated_trials: true, question: 'Separate the possible ordered answers' };
type TrialPlan = { values: number[]; candidates: number; revealed: (number | null)[]; worstResidual?: number };
type State = { layout: FeedbackLayout; active: FeedbackSlotRow | null; repeatable: boolean | null; submission: string | null;
  history: FeedbackHistoryRow[]; blocked: string[]; evidence: string[]; stopped: boolean; placementProof?: PlacementProof; plan?: TrialPlan;
  openingForecast?: OpeningForecast; submissionProjection?: TrialPlan; submissionEvidence?: FeedbackSubmissionEvidence };
type EntryEvidence = { completed: number; size: FeedbackLayout['size']; pitch: number; rowOffsets: number[];
  activeOffset: number; submit: string; proof: string[]; submissionEvidence?: FeedbackSubmissionEvidence };
type Choice = { action: NativeCommand; value: number | null; prefix: number[]; candidates: number | null; trial: number[] | null;
  evaluatedTrials?: number; plan?: TrialPlan; continuedPlan?: true; feedbackRuleCount?: number; submissionControls?: string[] };
type Proposal = NativeProposal & { local: State; choice: Choice; placements?: { row: FeedbackSlotRow; plan: Placement }[]; palette: [number, number][]; needId: string };
const equal = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

function activePrefix(rows: NativeRows, layout: FeedbackLayout, active: FeedbackSlotRow) {
  const values = feedbackValues(rows, layout, active.y, layout.count);
  if (!values) return null;
  const selected = values.filter(value => value !== active.empty);
  return selected.every(value => layout.alphabet.includes(value)) &&
    equal(values, [...selected, ...Array(values.length - selected.length).fill(active.empty)]) ? selected : null;
}

// A positional insertion can leave holes. Every occupied cell must still
// match the current control above it, including the original witness.
function columnPrefix(rows: NativeRows, layout: FeedbackLayout, active: FeedbackSlotRow, proof: PlacementProof) {
  const cells = feedbackValues(rows, layout, active.y, active.count);
  if (!cells || cells[proof.column] !== proof.value || cells.some((v,i) => v !== active.empty && v !== layout.alphabet[i])) return null;
  const gap = cells.indexOf(active.empty);
  return gap < 0 ? cells : cells.slice(0, gap);
}

function placementSource(before: string, command: NativeCommand, palette: [number, number][], layout: FeedbackLayout) {
  const { x, y } = command.data;
  const column = palette.findIndex(([left]) => x === left + Math.floor(layout.size[0] / 2));
  return { before, action: JSON.stringify([command.action_ref, x, y]), column, value: palette[column]?.[1] ?? NaN };
}

function measuredEntry(proposal: Proposal, before: string, after: string, issued: NativeCommand,
  first: NativeRows, second: NativeRows) {
  const { placements, palette, local: { layout } } = proposal;
  if (!placements?.length) return;
  const source = placementSource(before, issued, palette, layout);
  const readings = placements.map(({ row, plan }) => ({ row, ...reviewPlacement(plan, source, after,
    feedbackValues(first, layout, row.y, row.count), feedbackValues(second, layout, row.y, row.count)) }));
  if (readings.some(r => Object.values(r.verdicts).includes('suspended'))) return;
  const matches = readings.filter(r => Object.values(r.verdicts).includes('confirmed'));
  return matches.length === 1 ? matches[0] : undefined;
}

function recalledEntry(layout: FeedbackLayout, retained: EntryEvidence | null, completed: number) {
  const offsets = layout.slot_rows.map(row => row.y - layout.palette_y).sort((a, b) => a - b);
  if (!retained || retained.completed !== completed || retained.pitch !== layout.pitch
    || !equal(retained.size, layout.size) || !equal(retained.rowOffsets, offsets)) return null;
  const rows = layout.slot_rows.filter(row => row.y - layout.palette_y === retained.activeOffset);
  return rows.length === 1 ? rows[0]! : null;
}

export function createSicVerifyOrderedFeedback(): NativeFamily<Proposal> {
  let state: State | null = null;
  let retained: EntryEvidence | null = null;
  let decide: NativeProgramHandle | undefined;
  return {
    id: verifyOrderedFeedbackId,
    async attachPrograms(registry) {
      decide = await registry.registerProgram(chooseFromFeedback, {}, await feedbackChoiceModule());
    },
    async proposeInGroup(group, observation, rows, inputs, remaining, execution) {
      if (group !== observedMechanicsGroup && group !== observedPressureRecoveryGroup) return this.propose(observation, rows, inputs, remaining, execution);
      if (!retained?.proof.length || !observation.available_action_refs.includes(retained.submit)) return null;
      const prior = state?.layout.epoch === observation.level_epoch ? state : null;
      const layout = prior?.layout ?? initialFeedbackLayout(observation);
      const active = layout && recalledEntry(layout, retained, observation.levels_completed);
      if (!active || (prior && (prior.active?.y !== active.y || prior.submission !== retained.submit))) return null;
      return this.propose(observation, rows, inputs, remaining, execution);
    },
    async propose(observation, rows, _inputs, remaining, execution) {
      if (remaining < 1 || !observation.available_action_refs.includes('ACTION6')) return null;
      const prior = state?.layout.epoch === observation.level_epoch ? state : null;
      const layout = prior?.layout ?? initialFeedbackLayout(observation);
      if (!layout || prior?.stopped || (prior?.history.length ?? 0) >= 12) return null;
      const palette = feedbackPalette(observation, layout);
      if (!palette) return null;
      const restoredRow = !prior ? recalledEntry(layout, retained, observation.levels_completed) : null;
      const submission = restoredRow && retained && observation.available_action_refs.includes(retained.submit) ? retained.submit : null;
      const local: State = prior ?? { layout, active: restoredRow, repeatable: null, submission, history: [], blocked: [],
        evidence: restoredRow ? retained!.proof : [], stopped: false,
        ...(restoredRow && retained?.submissionEvidence?.command === submission ? { submissionEvidence: retained.submissionEvidence } : {}) };
      const column = local.placementProof?.law === 'column' ? local.placementProof : undefined;
      const inks = palette.map(([, ink]) => ink);
      if (column && (!local.active || !local.repeatable || local.history.length || !equal(inks, layout.alphabet))) return null;
      const readPrefix = (row: FeedbackSlotRow) => column ? columnPrefix(rows, layout, row, column) : activePrefix(rows, layout, row);
      const prefix = local.active ? readPrefix(local.active) : [];
      if (!prefix) return null;
      const [w, h] = layout.size;
      let advice: ReturnType<typeof recommendPlacement>;
      const entry = (requested: number | null, candidates: number | null, trial: number[] | null): Choice | null => {
        if (local.active && (column || trial && !local.placementProof)) {
          const cells = feedbackValues(rows, layout, local.active.y, layout.count);
          if (!cells) return null;
          advice = recommendPlacement(observation.observation_ref, inks, cells, local.active.empty, trial, local.placementProof);
        }
        // Without a shared move the informative sequence trial remains an
        // experiment. A confirmed column needs an explicit recommendation.
        const common = advice?.recommendation;
        const value = common ? inks[Number(common.command)] : column ? null : requested;
        if (value == null) return null;
        const tile = palette.find(([, color]) => color === value);
        if (!tile) return null;
        return { action: { action_ref: 'ACTION6', data: { x: tile[0] + Math.floor(w / 2), y: layout.palette_y + Math.floor(h / 2) } },
          value, prefix, candidates, trial };
      };
      let choice: Choice | null = null;
      if (!local.active) {
        const styles = palette.map(([x]) => feedbackBorder(rows, x, layout.palette_y, w, h));
        const distinct = styles.flatMap((style, i) => styles.filter(other => equal(style, other)).length === 1 ? [i] : []);
        if (distinct.length === 1) choice = entry(palette[distinct[0]!]![1], null, null);
      } else if (prefix.length === layout.count) {
        const plain = observation.available_action_refs.filter(action => /^ACTION[1-5]$/.test(action));
        const submit = local.submission && plain.includes(local.submission) ? local.submission : plain.length === 1 ? plain[0] : null;
        if (submit) choice = { action: { action_ref: submit, data: {} }, value: null, prefix, candidates: null, trial: prefix,
          ...(submit !== local.submission ? { submissionControls: ['ACTION6', ...plain] } : {}) };
      } else if (column) {
        choice = entry(null, null, null);
      } else {
        const other = layout.slot_rows.find(row => row.y !== local.active!.y)!;
        const raw = feedbackValues(rows, layout, other.y, layout.count);
        if (!raw) return null;
        // Use the measured palette order as stable input identities for tie-breaking.
        const indexOf = (color: number) => layout.alphabet.indexOf(color);
        const revealed = raw.map(color => color === other.empty ? null : indexOf(color));
        if (revealed.includes(-1)) return null;
        const plan = local.plan;
        if (local.repeatable && plan && equal(plan.revealed, revealed) && equal(plan.values.slice(0, prefix.length), prefix)
          && plan.values.length === layout.count && layout.count - prefix.length + 1 <= remaining
          && plan.values.slice(prefix.length).every(value => palette.some(([, color]) => color === value))) {
          choice = entry(plan.values[prefix.length]!, plan.candidates, plan.values);
          if (choice) { choice.plan = plan; choice.continuedPlan = true; }
        } else {
          const ordered = layout.alphabet.map((_, index) => index);
          const history = local.history.map(row => ({ ...row, values: row.values.map(indexOf) }));
          const result = await chooseFeedbackTrialCooperative([ordered, layout.count, prefix.map(indexOf), history,
            revealed, local.repeatable, observation, remaining, configuration], execution);
          if (result.status === 'proposed') {
            const trial = (result.trial as number[]).map(index => layout.alphabet[index]!);
            choice = entry(trial[prefix.length]!, Number(result.candidate_count), trial);
            if (choice) {
              const worstResidual = (result.minimax as Record<string, unknown> | undefined)?.WORST_NONWINNING_RESIDUAL;
              choice.plan = { values: trial, candidates: Number(result.candidate_count), revealed,
                ...(typeof worstResidual === 'number' ? { worstResidual } : {}) };
              if (typeof result.evaluated_trial_count === 'number') choice.evaluatedTrials = result.evaluated_trial_count;
              // This count concerns the feedback rules consistent with the
              // current observation, not the number of trials or answers.
              if (!prefix.length && typeof result.law_alternatives === 'number') choice.feedbackRuleCount = result.law_alternatives;
            }
          }
        }
      }
      if (!choice || local.blocked.includes(JSON.stringify([observation.frame_hash, choice.action]))) return null;
      const ref = observation.observation_ref, evidence: [string, ...string[]] = [ref, ...local.evidence.filter(value => value !== ref)];
      const submitting = choice.value === null;
      const byColumn = column && !submitting ? column : undefined;
      if (byColumn) for (const source of [byColumn.before, byColumn.after]) if (!evidence.includes(source)) evidence.push(source);
      const knownSubmission = submitting && local.submission === choice.action.action_ref;
      const singleAnswer = choice.candidates === 1;
      const mode = execution?.reasoningMode ?? 'exploration';
      const facts = feedbackChoiceFacts(mode, { pointedCueNeedsTest: !local.active, feedbackSupportsOneChoice: singleAnswer || !!byColumn,
        trialCanClarifyAlternatives: !!local.active && !submitting && !singleAnswer && !byColumn,
        firstSubmissionNeedsFeedback: submitting && !knownSubmission, submissionControlObserved: knownSubmission });
      const decision = await decide?.run({ situation: facts }, { signal: execution?.signal });
      const strategy = byColumn || singleAnswer || knownSubmission ? 'P02' : 'P05';
      if (decision?.result !== strategy) return null;
      const phase = submitting ? 'submit_ordered_trial' : local.active ? 'refine_ordered_trial' : 'test_ordered_entry';
      const label = feedbackTrialStrategies[phase], parent = 'G_official_completion';
      const objective = { kind: 'infer_ordered_code_from_positions', scope: layout.ref, subjects: ['ordered_slots', 'positional_feedback'],
        parentObjective: parent, satisfactionContract: 'official_progress_after_submitting_the_ordered_answer' };
      const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence }, id = `feedback-trial:${need.id}`;
      const actions = [choice.action];
      const point: NativePoint | null = choice.value === null ? null : [choice.action.data.x!, choice.action.data.y!];
      const binding = point && await ObservedInputDomain.makeLocusWitness(observation, rows, point, { reason: label, evidence });
      const box = (y: number, count: number): NativeBox => [layout.xs[0]!, y, layout.xs[count - 1]! + w - 1, y + h - 1];
      const why = byColumn ? undefined : submitting ? (knownSubmission
        ? 'Every slot is filled and this command produced positional feedback for an earlier trial.'
        : 'Every slot is filled. This is the only available command besides choosing a tile, so it can test a submission.')
        : !local.active ? 'One tile has a different outline from every other palette tile. Clicking it can show where an entry goes.'
          : singleAnswer ? 'Only one answer agrees with the current feedback model. This tile continues entering that answer.'
            : `${choice.candidates} answers fit the current feedback. This tile preserves the chosen trial${choice.plan?.worstResidual === undefined ? '.'
              : `, which leaves at most ${choice.plan.worstResidual} possible answers if it is rejected, the smallest worst case among the trials compared.`}`;
      const expected = submitting ? 'The game accepts the submitted sequence or returns positional marks for the next comparison.'
        : local.active ? `The tile appears in slot ${choice.prefix.length + 1}, with previously entered tiles preserved.`
          : 'Look for a tile appearing in one of the visible entry rows.';
      // This ledger is evidence only. The selected control still depends on
      // local.submission; losing a wording witness must not change the action.
      const submissionEvidence = knownSubmission && local.submissionEvidence?.command === choice.action.action_ref
        ? local.submissionEvidence : undefined;
      const rationaleEvidence = [...new Set([...evidence,
        ...(submissionEvidence ? [submissionEvidence.beforeRef, submissionEvidence.afterRef] : [])])];
      const slotPoints: NativePoint[] | undefined = local.active ? layout.xs.slice(0, layout.count)
        .map(x => [x + Math.floor(w / 2), local.active!.y + Math.floor(h / 2)] as NativePoint) : undefined;
      let projection = choice.plan;
      if (submitting && local.active && local.submissionProjection &&
          equal(local.submissionProjection.values, choice.prefix)) {
        const other = layout.slot_rows.find(row => row.y !== local.active!.y);
        const raw = other && feedbackValues(rows,layout,other.y,layout.count);
        const revealed = other && raw?.map(color => color === other.empty ? null : layout.alphabet.indexOf(color));
        if (revealed && !revealed.includes(-1) && equal(revealed,local.submissionProjection.revealed))
          projection = local.submissionProjection;
      }
      const rationale = feedbackChoiceRationale({
        command: choice.action.action_ref, value: choice.value, slots: layout.count, prefix: choice.prefix,
        candidates: projection?.candidates ?? choice.candidates, active: !!local.active, knownSubmission,
        worstResidual: projection?.worstResidual, evaluatedTrials: choice.evaluatedTrials,
        continuedPlan: choice.continuedPlan, trial: choice.trial, revealed: projection?.revealed,
        ...(choice.submissionControls ? { submissionControls: choice.submissionControls } : {}),
        ...(choice.feedbackRuleCount !== undefined ? { feedbackRuleCount: choice.feedbackRuleCount } : {}),
        ...(local.openingForecast && !prefix.length && local.openingForecast.afterRef === ref
          && (choice.feedbackRuleCount ?? 0) > 1 && (choice.candidates ?? 0) > local.openingForecast.bound
          ? { openingForecast: local.openingForecast } : {}),
        feedbackRows: local.history, ...(point ? { palettePoint: point } : {}),
        ...(slotPoints ? { slotPoints } : {}),
        entryRows: layout.slot_rows.map(row => [layout.xs[0]! + Math.floor(w / 2), row.y + Math.floor(h / 2)] as NativePoint),
        ...(submissionEvidence ? { submissionEvidence } : {}),
        ...(byColumn ? { columnProof: byColumn } : {}),
      }, rationaleEvidence);
      const placements = choice.value === null ? undefined : layout.slot_rows.flatMap(row => {
        if (local.active && local.repeatable !== null && row.y !== local.active.y) return [];
        if (!equal(readPrefix(row), prefix)) return [];
        const source = placementSource(ref, choice.action, palette, layout);
        const plan = predictPlacement(source, feedbackValues(rows, layout, row.y, row.count)!, row.empty, local.placementProof);
        return plan ? [{ row, plan }] : [];
      });
      if (placements && !placements.length) return null;
      return { status: 'proposed', kind: verifyOrderedFeedbackId, actions, local, choice, palette, needId: need.id,
        ...(placements ? { placements } : {}), ...(advice ? { advice } : {}),
        steps: [{ action: choice.action, expected_after: null, ...(binding ? { point_binding: binding } : {}),
          resolutionExplanation: { ...(why ? { why } : {}), expected, evidence, ...(rationale ? { choice: rationale } : {}),
            boardFocus: [
              ...(point ? [{ label: 'Palette tile to enter', box: [point[0] - Math.floor(w / 2), layout.palette_y,
                point[0] - Math.floor(w / 2) + w - 1, layout.palette_y + h - 1] as NativeBox }] : []),
              ...(local.active ? [{ label: submitting ? 'Complete trial to submit' : `Entry slot ${choice.prefix.length + 1}`,
                box: submitting ? box(local.active.y, layout.count) : [layout.xs[choice.prefix.length]!, local.active.y,
                  layout.xs[choice.prefix.length]! + w - 1, local.active.y + h - 1] as NativeBox }] : []),
            ] } }],
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true,
          situation: facts },
        sicSituationCard: { strategy, need: 'Infer the ordered answer from the positional marks', mode,
          situation: choice.candidates === null ? label : singleAnswer ? 'One answer remains compatible with the observed feedback.'
            : choice.evaluatedTrials === undefined ? `${choice.candidates} answers remain compatible. The next tile preserves the current prefix.`
              : `${choice.candidates} answers remain compatible. ${choice.evaluatedTrials} distinct trial patterns were compared.`,
          agenda: [], evidence, triggerCard: decision.receipt.workflow,
          palette: box(layout.palette_y, layout.xs.length), slots: layout.slot_rows.map(row => box(row.y, row.count)) },
        question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${parent}`] }],
        sicLocalDecision: { strategy, objective: { id, label, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, _packet, observation) {
      const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref;
      return { admitted, reason: admitted ? 'ordered_trial_bound' : 'ordered_trial_changed' };
    },
    after(proposal, _index, before, after, first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true, reason: 'official_boundary',
        sic_need: { id: proposal.needId, status: 'satisfied' } };
      const { choice } = proposal;
      const entry = choice.value !== null && before.level_epoch === after.level_epoch && before.state === after.state
        ? measuredEntry(proposal, before.observation_ref, after.observation_ref, choice.action, first, second) : undefined;
      const positional = entry?.verdicts.column === 'confirmed' && entry.verdicts.sequence !== 'confirmed';
      const matched = choice.value !== null ? positional || entry?.verdicts.sequence === 'confirmed' : null;
      return { matched, seal_prefix: true, reason: positional ? 'tile_in_selected_column' :
        matched ? 'ordered_tile_appended' : 'measure_entry_or_feedback_return' };
    },
    async record(before, after, issued, first, second, proposal) {
      const { local, choice, palette } = proposal, { layout } = local;
      const binding = { schema: 'sic.feedback-return.v1', beforeRef: before.observation_ref, afterRef: after.observation_ref,
        command: issued.action_ref, xs: layout.xs.slice(0, layout.count), size: layout.size, paletteY: layout.palette_y };
      let resolutionObservation: NativeRecord | undefined;
      const completeSubmission = choice.value === null && local.active && issued.action_ref === choice.action.action_ref
        && choice.prefix.length === layout.count && equal(activePrefix(first, layout, local.active), choice.prefix);
      if (after.levels_completed > before.levels_completed && choice.value === null && local.active) {
        retained = { completed: after.levels_completed, size: layout.size, pitch: layout.pitch,
          rowOffsets: layout.slot_rows.map(row => row.y - layout.palette_y).sort((a, b) => a - b),
          activeOffset: local.active.y - layout.palette_y, submit: issued.action_ref,
          proof: [...local.evidence.slice(-4), after.observation_ref],
          ...(local.submissionEvidence ? { submissionEvidence: local.submissionEvidence } : {}),
          ...(completeSubmission ? { submissionEvidence: { command: issued.action_ref, beforeRef: before.observation_ref,
            afterRef: after.observation_ref, values: [...choice.prefix], outcome: 'accepted' as const } } : {}) };
        if (choice.prefix.length === layout.count && equal(activePrefix(first, layout, local.active), choice.prefix)) {
          const [w, h] = layout.size, y = local.active.y;
          return { events: [], reviewEvidence: `All ${layout.count} slots contained the submitted sequence when the game accepted it.`,
            ...(completeSubmission ? { resolutionObservation: { ...binding, kind: 'accepted', y, values: choice.prefix } } : {}),
            resolutionCompletion: { frameIndex: null, bounds: [layout.xs[0]!, y, layout.xs[layout.count - 1]! + w - 1, y + h - 1] } };
        }
        return { events: [] };
      }
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [] };
      const next = { ...local, evidence: [...local.evidence.slice(-5), after.observation_ref] };
      delete next.plan;
      delete next.submissionProjection;
      delete next.openingForecast;
      let reviewEvidence: string | undefined;
      if (choice.value === null) {
        const matches = await feedbackMatches(second, after, layout, choice.prefix);
        const cleared = local.active && activePrefix(second, layout, local.active)?.length === 0;
        if (cleared && matches.length === 1) {
          if (completeSubmission && local.active) resolutionObservation = { ...binding, kind: 'feedback', ...matches[0]!,
            entryY: local.active.y, empty: local.active.empty };
          next.history = [...local.history, { ...matches[0]!, ref: after.observation_ref, before: before.observation_ref }];
          next.submission = issued.action_ref;
          // Keep only the opening estimate actually attached to this submission.
          // This witness expires on the next command and never feeds the solver.
          const explanation = (proposal.steps?.[0]?.resolutionExplanation as { choice?: ChoiceRationale } | undefined)?.choice;
          const forecast = explanation?.facts;
          if (completeSubmission && !local.history.length && explanation?.evidence?.includes(before.observation_ref)
            && forecast?.command === issued.action_ref && forecast.value === null && forecast.active === true
            && forecast.slots === layout.count && (forecast.feedbackRuleCount === undefined || forecast.feedbackRuleCount === 1)
            && equal(forecast.feedbackRows, []) && equal(forecast.trial, choice.prefix) && equal(forecast.prefix, choice.prefix)
            && typeof forecast.candidates === 'number' && Number.isSafeInteger(forecast.candidates) && forecast.candidates > 1
            && typeof forecast.worstResidual === 'number' && Number.isSafeInteger(forecast.worstResidual)
            && forecast.worstResidual >= 0 && forecast.worstResidual < forecast.candidates) {
            next.openingForecast = { beforeRef: before.observation_ref, afterRef: after.observation_ref,
              values: [...choice.prefix], bound: forecast.worstResidual };
          }
          if (completeSubmission) next.submissionEvidence = { command: issued.action_ref, beforeRef: before.observation_ref,
            afterRef: after.observation_ref, values: [...choice.prefix], outcome: 'feedback' };
          reviewEvidence = `The submitted trial appeared in a feedback row with ${matches[0]!.marks.length} marks. The entry row cleared for the next trial.`;
        } else next.stopped = true;
      } else {
        const entry = measuredEntry(proposal, before.observation_ref, after.observation_ref, issued, first, second);
        const afterPalette = feedbackPalette(after, layout)?.map(([, color]) => color), beforePalette = palette.map(([, color]) => color);
        const mode = equal(afterPalette, beforePalette) ? true : equal(afterPalette, beforePalette.filter(color => color !== choice.value)) ? false : null;
        const stable = mode !== null && (local.repeatable === null || local.repeatable === mode);
        if (entry?.proof && stable) next.placementProof = entry.proof;
        if (stable && entry?.verdicts.column === 'confirmed' && next.placementProof?.law === 'column') {
          next.active = entry.row;
          next.repeatable = mode;
          // Only complete an unconstrained first trial. Never override a
          // specific trial or ignore feedback in order to fill the row.
          next.stopped = !mode || !!choice.trial || !!local.history.length ||
            !columnPrefix(second, layout, entry.row, next.placementProof);
        } else if (stable && entry?.verdicts.sequence === 'confirmed') {
          next.active = entry.row;
          if (afterPalette && issued.action_ref === choice.action.action_ref) resolutionObservation = {
            ...binding, kind: 'entry', y: next.active.y, empty: next.active.empty, beforePalette, afterPalette,
            values: activePrefix(second, layout, next.active) };
          next.repeatable = mode;
          if (mode && choice.plan) next.plan = choice.plan;
          // This one-step witness is for the explanation on submission. It
          // cannot seed another entry, including when colors are single-use.
          if (choice.plan && choice.prefix.length + 1 === layout.count &&
              issued.action_ref === choice.action.action_ref && equal(choice.plan.values,[...choice.prefix,choice.value]))
            next.submissionProjection = choice.plan;
          reviewEvidence = `The tile appeared in slot ${choice.prefix.length + 1}, with earlier entries preserved.`
            + (local.repeatable === null && mode ? ' The palette kept this color available for another selection.' : '');
        } else next.blocked = [...local.blocked, JSON.stringify([before.frame_hash, choice.action])];
      }
      state = next;
      return { events: [], ...(reviewEvidence ? { reviewEvidence } : {}), ...(resolutionObservation ? { resolutionObservation } : {}) };
    },
    state: () => ({ state, retained }),
    restore(value: NativeRecord) {
      state = structuredClone(value.state as State | null);
      retained = structuredClone((value.retained as EntryEvidence | undefined) ?? null);
    },
  };
}
