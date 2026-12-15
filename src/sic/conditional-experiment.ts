import { sicReversibleProbe } from '../logos-engine/v6-native-types.ts';
import { canonical } from '../logos-engine/canonical.ts';
import { reviewStep, type Projection, type TransitionPilot } from './algebra/transitions.ts';
import { counters, projectCounters } from './transition-readers.ts';
import { chooseExperiment, reviewExperiment, type Experiment } from './algebra/experiment.ts';
import { recoverInference } from './inner-voice-return.ts';
import type { NativeFamily, NativeProposal, NativeObservation, NativeRows } from '../logos-engine/v6-native-types.ts';
import { ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import type { ContrastTrial } from './contrast-trial.ts';
import { sicNeedId } from './need-identity.ts';
import {
  readChoices,
  compareChoice,
  counterGoal,
  offeredControls,
  rankChoices,
  compareReturns,
  measuredContrast,
  bindPreparedContrast,
  conditionalReadings,
  assessExperiment,
  freshBelief,
  type Belief,
  type Scene,
} from './conditional-choice.ts';

export const conditionalId = 'sic_compare_conditional_effects';
export const conditionalStrategies = {
  distinguish_effects: 'Test which of two visible effects applies',
  use_effects: 'Use the remaining charges to fill the visible targets',
} as const;
type Leg = { scene: Scene; ranking: ReturnType<typeof rankChoices> };
type Trial = NativeProposal & {
  series?: Projection;
  experiment?: Experiment;
  budget: number;
  reversible: boolean;
  legs: Leg[];
  belief: Belief;
  needId: string;
};
function sameScene(a: Scene | undefined, b: Scene) {
  return !!a && JSON.stringify(a) === JSON.stringify(b);
}
function actualProjection(trial: Trial, i: number, before: NativeObservation, rows: NativeRows) {
  const leg = trial.legs[i]!,
    chosen = leg.ranking.chosen;
  if (i === 0) return chosen.projection;
  if (
    !chosen.informative ||
    trial.binding?.level_epoch !== before.level_epoch ||
    trial.binding.observation_ref === before.observation_ref ||
    !sameScene(readChoices(rows), leg.scene)
  )
    return;
  return bindPreparedContrast(
    { ...leg.scene, energy: Math.min(leg.scene.energy, trial.budget - i) },
    trial.belief,
    chosen.index,
    chosen.projection,
    before.observation_ref,
  );
}

// Development pilot, explicitly supplied by a caller. A shadow reading
// never enters a proposal, the family checkpoint or the native trace.
export type ExperimentPilot = {
  mode: 'observe' | 'activate';
  observe: (source: string, plan: Experiment | undefined) => void;
  review: (result: ReturnType<typeof reviewExperiment>) => void;
};

export function createConditionalExperiment(pilot?: ExperimentPilot, transitions?: TransitionPilot): NativeFamily<Trial> {
  const scope = (frame: NativeObservation) =>
    frame.frame_hash &&
    JSON.stringify([frame.level_epoch, frame.levels_completed, frame.state, frame.frame_hash]);
  let memory:
    | {
        at: string;
        epoch: number;
        belief?: Belief;
        contrast?: { source: string; scope: string; model: number; after: string };
      }
    | undefined;
  return {
    id: conditionalId,
    state: () => ({ memory: memory ?? null }),
    restore(value) {
      memory = value.memory ? structuredClone(value.memory as NonNullable<typeof memory>) : undefined;
    },
    stateAfterActionUndo(entry, { cause, observed, restored }) {
      const result = memory?.contrast,
        belief = memory?.belief;
      if (
        cause !== sicReversibleProbe ||
        !result ||
        !belief ||
        memory?.at !== observed.observation_ref ||
        result.after !== memory.at ||
        belief.models.length !== 1 ||
        belief.models[0] !== result.model
      )
        return entry;
      const recovered = recoverInference(
        { kind: 'relation', scope: result.scope, verdict: 'confirmed', refs: belief.proof },
        conditionalReadings(result.source, result.after),
        {
          observed: observed.observation_ref,
          restored: restored.observation_ref,
          scope: scope(restored),
          rebound:
            memory.epoch === restored.level_epoch &&
            observed.level_epoch === restored.level_epoch &&
            observed.levels_completed === restored.levels_completed &&
            restored.available_action_refs.includes('ACTION6'),
        },
      );
      if (!recovered) return entry;
      // Undo supplies the positions and resources. The inference carries only
      // the measured law, never the old plan or a second right to rebind.
      return {
        memory: {
          at: recovered.restored,
          epoch: restored.level_epoch,
          belief: { models: [...belief.models], proof: recovered.refs },
        },
      };
    },
    async propose(observation, rows, _inputs, remaining, execution) {
      if (
        remaining < 1 ||
        !observation.available_action_refs.includes('ACTION6') ||
        observation.available_action_refs.some((a) => /^ACTION[1-5]$/.test(a))
      )
        return null;
      const scene = readChoices(rows);
      if (!scene) return null;
      const ref = observation.observation_ref;
      const belief =
        memory?.at === ref && memory.epoch === observation.level_epoch ? memory.belief : freshBelief();
      if (!belief) return null;
      const reversible = execution?.supportsUndo === true && belief.models.length > 1 && remaining >= 3;
      const rank = (s: Scene, n: number) =>
        rankChoices(
          { ...s, energy: Math.min(s.energy, n) },
          belief,
          reversible ? 'reversible' : 'adaptive',
          n,
          s===scene?ref:undefined,
        );
      let ranking = rank(scene, remaining);
      let experiment: Experiment | undefined;
      if (pilot && belief.models.length > 1) {
        const { options, chosen, information } = ranking;
        // Keep the native cost and coverage guarantees. No speculative Undo.
        const plan = information ? chooseExperiment({
          source: ref, goal: counterGoal(scene),
          models: belief.models, available: offeredControls(scene), remaining,
          common: information.common,
        }, options.filter(o => !o.undos && o.wins >= chosen.wins && o.cost <= chosen.cost)) : undefined;
        pilot.observe(ref, plan);
        if (pilot.mode === 'activate' && plan) {
          const selected = options.find(o => o.projection?.action === plan.input)!;
          ranking = { ...ranking, chosen: selected, comparisons: compareChoice(selected, options) };
          experiment = plan;
        }
      }
      const { chosen } = ranking;
      const strategy = chosen.informative ? 'distinguish_effects' : 'use_effects';
      const purpose = conditionalStrategies[strategy];
      const evidence: [string, ...string[]] = [ref, ...belief.proof.filter((p) => p !== ref)];
      const contrasts: (ContrastTrial | null)[] = [];
      const steps = [],
        legs: Leg[] = [];
      let visible = scene,
        plan = ranking;
      for (let i = 0; i < Math.min(remaining, scene.energy, 16); i++) {
        const {
          box: [x, y, right, bottom],
          index,
          predictions,
          informative,
        } = plan.chosen;
        const px = Math.floor((x + right) / 2),
          py = Math.floor((y + bottom) / 2);
        const witness = await ObservedInputDomain.makeLocusWitness(observation, rows, [px, py], {
          reason: purpose,
          evidence,
        });
        if (!witness) return null;
        steps.push({
          action: { action_ref: 'ACTION6', data: { x: px, y: py } },
          point_binding: witness,
          expected_after: informative ? null : predictions[0]!,
        });
        if (execution?.relations) {
          const available = plan.options.filter(o => o.contrast).length;
          const selected = plan.chosen.contrast;
          const fixed = plan.options.find(o=>o.index===plan.information?.fixed)?.box;
          const action = 'ACTION6:' + px + ',' + py;
          // Model indices address the current offer list. Bind the probe and
          // its comparator to actual clicks before this list can change.
          contrasts.push(available ? { available, action,
            ...(selected ? { selected: {...selected,action} } : {}),
            ...(fixed && selected ? { comparison: { policy:'fixed',
              action:'ACTION6:'+Math.floor((fixed[0]+fixed[2])/2)+','+Math.floor((fixed[1]+fixed[3])/2) }} : {}),
          } : null);
        }
        legs.push({ scene: visible, ranking: plan });
        if (
          informative ||
          predictions[0]!.every((v, j) => v === scene.capacity[j]) ||
          i + 1 >= Math.min(remaining, scene.energy, 16)
        )
          break;
        visible = {
          ...visible,
          energy: visible.energy - 1,
          values: predictions[0]!,
          offers: visible.offers.filter((_, k) => k !== index),
        };
        plan = rank(visible, remaining - i - 1);
      }
      const actions = steps.map((step) => step.action);
      const series = transitions && actions.length > 1 ? projectCounters(ref,scene,belief,actions) : undefined;
      if (series) transitions!.planned(series);
      const parent = 'G_official_completion';
      const goal = {
        kind: strategy,
        scope: ref.split(':revision:', 1)[0]!,
        subjects: scene.ink.map(String),
        parentObjective: parent,
        satisfactionContract: 'measure_target_counts_against_prediction',
      };
      const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence };
      const id = conditionalId + ':' + need.id;
      return {
        status: 'proposed',
        kind: conditionalId,
        ...(experiment ? { experiment } : {}),
        ...(series ? { series } : {}),
        ...(contrasts.some(Boolean) ? { contrasts } : {}),
        ...(ranking.viability ? {viability:ranking.viability} : {}),
        budget: remaining,
        reversible,
        legs,
        belief,
        needId: need.id,
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        actions,
        steps,
        sicSituationCard: {
          strategy,
          mode: chosen.informative ? 'exploration' : 'solving',
          need: purpose,
          situation: purpose,
          target: chosen.box,
          evidence,
          agenda: [],
        },
        question: { reason: purpose, hypothesis_refs: evidence },
        route_refs: evidence,
        compositions: [
          { id, observed: false, open_question: purpose, relations: ['contributes_to:' + parent] },
        ],
        sicLocalDecision: { strategy, objective: { id, label: purpose, parent }, need },
        bundle_template: {
          operation_key: 'OP18',
          composition_ref: id,
          objective_ref: parent,
          purpose,
          preconditions: {},
          preserve_refs: [],
          evidence,
          actions,
          outcome_guard: { path: ['value'], contains: id },
        },
      };
    },
    before(p, i, packet, current) {
      if (p.series && !p.series.steps[i] && !(i === p.actions.length-1 &&
          p.series.status === 'ambiguous' && p.legs[i]?.ranking.chosen.informative))
        return {admitted:false,reason:'missing_counter_projection'};
      const admitted =
        i === 0
          ? p.binding?.observation_ref === current.observation_ref
          : current.level_epoch === p.binding?.level_epoch &&
            !!p.legs[i] &&
            sameScene(readChoices(packet.frame_rows), p.legs[i]!.scene);
      return { admitted, reason: admitted ? 'choice_bound' : 'choice_changed' };
    },
    after(p, i, before, after, rows, returned, _frames, undoAvailable) {
      if (p.series?.steps[i]) {
        const boundary = before.level_epoch !== after.level_epoch || before.levels_completed !== after.levels_completed;
        const scene = boundary ? undefined : readChoices(returned);
        const status = reviewStep(p.series,i,canonical(p.actions[i]),before.observation_ref,after.observation_ref,
          scene ? counters(scene) : null,boundary);
        transitions?.checked(p.series,i,after.observation_ref,status);
        if (status === 'unknown' || status === 'contradicted')
          return {matched:status === 'unknown' ? null : false,seal_prefix:true,reason:'counter_projection_'+status};
      }
      if (after.levels_completed > before.levels_completed)
        return {
          matched: true,
          seal_prefix: true,
          reason: 'official_boundary',
          sic_need: { id: p.needId, status: 'satisfied' },
        };
      const leg = p.legs[i]!;
      if (p.reversible && leg.ranking.chosen.informative) {
        const same =
          before.level_epoch === after.level_epoch &&
          before.levels_completed === after.levels_completed &&
          before.state === after.state;
        const command = p.actions[i]!;
        const undoReview = assessExperiment(
          leg.scene,
          leg.ranking.chosen.index,
          p.belief,
          readChoices(returned),
          before.observation_ref,
          after.observation_ref,
          p.budget - i - 1,
          undoAvailable === true,
          same,
          {
            projection: actualProjection(p, i, before, rows),
            action: command.action_ref + ':' + command.data.x + ',' + command.data.y,
            priorImage: before.frame_hash,
            returnedImage: after.frame_hash,
          },
        );
        return {
          matched: null,
          seal_prefix: true,
          undoReview,
          reason: undoReview.decision === 'undo' ? sicReversibleProbe : 'reassess_observed_effects',
        };
      }
      const next = p.legs[i + 1];
      const matched = next ? sameScene(readChoices(returned), next.scene) : null;
      return {
        matched,
        seal_prefix: !matched,
        reason: matched ? 'confirmed_conditional_path' : 'reassess_observed_effects',
      };
    },
    record(before, after, command, rows, returned, trial, index) {
      const p = { ...trial.legs[index]!, belief: trial.belief };
      const boundary =
        before.level_epoch !== after.level_epoch ||
        before.levels_completed !== after.levels_completed ||
        before.state !== after.state;
      const next = boundary ? undefined : readChoices(returned);
      const projection = actualProjection(trial, index, before, rows);
      const checked = compareReturns(
        p.scene,
        p.ranking.chosen.index,
        p.belief,
        next,
        before.observation_ref,
        after.observation_ref,
        projection
          ? { projection, action: command.action_ref + ':' + command.data.x + ',' + command.data.y }
          : undefined,
      );
      const model = measuredContrast(p.belief, projection, checked);
      if (trial.experiment && index === 0) {
        const result = reviewExperiment(trial.experiment, {
          source: before.observation_ref, after: after.observation_ref,
          subject: counterGoal(p.scene),
          input: command.action_ref + ':' + command.data.x + ',' + command.data.y,
          reading: checked.trial?.reading && next ? next.values : null,
        });
        pilot?.review(result);
        // Both the structural check and the frozen forecast must agree.
        if (model === undefined || result?.unique !== String(model)) checked.belief = undefined;
      }
      const contrast = checked.belief && model !== undefined
        ? { source: before.observation_ref, scope: scope(before), model, after: after.observation_ref }
        : undefined;
      memory = boundary
        ? undefined
        : {
            at: after.observation_ref,
            epoch: after.level_epoch,
            ...(checked.belief ? { belief: checked.belief } : {}),
            ...(contrast ? { contrast } : {}),
          };
      const decision = {
        before: before.observation_ref,
        after: after.observation_ref,
        energy: p.scene.energy,
        values: p.scene.values,
        capacity: p.scene.capacity,
        models: p.belief.models,
        evidence: p.belief.proof,
        candidates: p.ranking.options.map(({projection,...o})=>o),
        ...(checked.trial?{comparison:checked.trial}:{}),
        ...(p.ranking.information ? { information: p.ranking.information } : {}),
        returned: next?.values ?? null,
        verdicts: checked.verdicts,
        boundary,
      };
      const probe = trial.contrasts?.[index]?.selected;
      const answer = probe && next && Object.values(checked.verdicts).filter(v=>v==='confirmed').length===1
        ? next.values[probe.pivot] : undefined;
      return {
        ...(answer !== undefined
          ? { contrastAnswer: { at: before.observation_ref, after: after.observation_ref, outcome: answer } }
          : {}),
        events: [{ kind: 'sic_conditional_effects', ...decision }],
        resolutionObservation: { conditional: decision },
      };
    },
  };
}
