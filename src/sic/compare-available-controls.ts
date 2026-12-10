import { digest } from '../logos-engine/canonical.ts';
import type { NativeBox, NativeCommand, NativeFamily, NativeProgramHandle, NativeProposal } from '../logos-engine/v6-native-types.ts';
import { sicNeedId } from './need-identity.ts';
import { situationChoiceWorkflow } from './situation-choice-workflow.ts';
import { colorName } from './contact-discoveries.ts';
import { describeDisplacement, measureDirectionalMotion, type ComponentTranslation, type DirectionalMotion } from './observed-translation.ts';
import { observedCompletionFrame } from './completion-evidence.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { publicActionLabels } from './public-command-label.ts';
import { controlComparisonRationale } from './choice-family-rationales.ts';

export const compareAvailableControlsId = 'sic_compare_available_controls';
export const compareAvailableControlsStrategies = {
  probe_unmeasured_input: 'Test an available control',
  compare_alternative: 'Compare the other control with the observed effect',
} as const;
const moduleId = 'sic.compare_available_controls';
export const chooseAvailableControl = moduleId + '.choose';
type Proposal = NativeProposal & { needId: string; initial: boolean;
  comparedMove?: { command: string; translation: ComponentTranslation } };

const diagonalTranslations = (receipt: DirectionalMotion) => receipt.translations.filter(({ displacement }) => displacement.every(value => value !== 0));

export async function availableControlsModule() {
  const workflows = [situationChoiceWorkflow(chooseAvailableControl, [
    { situation: 'compare', strategy: 'compare_alternative' },
    { situation: 'probe', strategy: 'probe_unmeasured_input' },
  ])];
  const hash = await digest(workflows);
  return {
    module_id: moduleId, source_name: 'src/sic/compare-available-controls.ts', source_hash: hash, semantic_hash: hash,
    imports: [], workflows,
  };
}

export function createSicCompareAvailableControls(): NativeFamily<Proposal> {
  let choose: NativeProgramHandle | undefined;
  let probedEpoch: number | null = null;
  let stoppedEpoch: number | null = null;
  return {
    id: compareAvailableControlsId,
    async attachPrograms(registry) {
      choose = await registry.registerProgram(chooseAvailableControl, {}, await availableControlsModule());
    },
    async propose(observation, _rows, inputs, remaining, execution) {
      const { level_epoch: epoch, observation_ref: ref } = observation;
      const keys = observation.available_action_refs.filter(key => key !== 'ACTION7');
      if (!choose || remaining < 1 || stoppedEpoch === epoch || keys.length !== 2 ||
        !keys.every(key => /^ACTION[1-4]$/.test(key))) return null;
      const receipt = execution?.readDirectionalMotion?.();
      const moves = execution?.readAnimatedCells && receipt?.afterRef === ref && receipt.levelEpoch === epoch
        ? diagonalTranslations(receipt) : [];
      const comparison = moves.length === 1 && receipt && keys.includes(receipt.command) ? receipt : null;
      const probe = probedEpoch !== epoch && !receipt && remaining >= 2;
      const situation = { probe, compare: !!comparison, mode: execution?.reasoningMode ?? 'exploration' };
      const { result, receipt: audit } = await choose.run({ situation }, { signal: execution?.signal });
      if (result !== 'probe_unmeasured_input' && result !== 'compare_alternative') return null;
      const initial = result === 'probe_unmeasured_input';
      const candidates = keys.filter(key => inputs.some(command => command.action_ref === key));
      const key = initial ? (probe ? candidates[0] : null) : comparison && candidates.find(key => key !== comparison.command);
      if (!key) return null;
      const command: NativeCommand = { action_ref: key, data: {} };
      const evidence = [ref, ...(initial || !comparison ? [] : [comparison.beforeRef])];
      const subject: NativeBox | null = initial ? null : moves[0]?.to ?? null;
      const candidate = publicActionLabels[key];
      const other = initial ? candidates.find(input => input !== key) : undefined;
      const prior = comparison && moves[0];
      const parent = 'G_official_completion';
      const label = initial ? 'Test a visible input before assigning its effect' : 'Test the other input after a distinct observed displacement';
      const goal = { kind: 'compare_two_control_effects', scope: ref.split(':revision:', 1)[0]!,
        subjects: [...keys], parentObjective: parent, satisfactionContract: 'observe_and_compare_control_returns' };
      const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence };
      return { status: 'proposed', kind: compareAvailableControlsId, initial, needId: need.id, actions: [command],
        ...(!initial && prior && comparison ? { comparedMove: { command: comparison.command, translation: prior } } : {}),
        steps: [{ action: command, expected_after: null, resolutionExplanation: {
          choice: controlComparisonRationale({ command: key, available: candidates,
            ...(prior && comparison ? { prior: { command: comparison.command, color: prior.color,
              from: prior.from, to: prior.to, displacement: prior.displacement } } : {}),
          }, evidence),
          why: prior && comparison ? `After ${publicActionLabels[comparison.command]}, SIC found the same ${colorName(prior.color, observation.palette ?? [])} outline ${describeDisplacement(prior.displacement)} from its earlier position. Test ${candidate} to see whether the same outline shifts again or a different shape responds.`
            : `SIC is checking which visible shape each direction can move. ${candidate} comes first in the available control order.${other ? ` Its return gives SIC an observation to compare with ${publicActionLabels[other]}.` : ''}`,
          expected: initial ? 'Compare shape positions in the returned images. Check which shape moves and by how much, or whether the shapes stay in place.'
            : 'Compare the returned position of each shape and check whether the command moved the same shape, moved another, or had no visible effect.',
          mode: 'measurement',
          ...(!initial && comparison ? { primaryEvidence: comparison.afterRef } : {}),
          ...(other ? { alternatives: [{ id: publicActionLabels[other], applicability: 'applicable', result: 'lower_priority',
            reason: `Both effects are unmeasured here. ${candidate} comes first in the available control order.` }] } : {}),
        } }], binding: { observation_ref: ref, level_epoch: epoch },
        sicSrcDecision: { workflow: audit.workflow, hash: audit.src_hash, instructions: audit.instructions,
          edited: 'edited' in audit && audit.edited === true, situation },
        sicSituationCard: { strategy: result, need: 'Identify which effects the available controls produce',
          situation: label, evidence, subject, mode: situation.mode, agenda: [] },
        question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id: need.id, observed: false, open_question: label, relations: ['contributes_to:' + parent] }],
        sicLocalDecision: { strategy: result, objective: { id: need.id, label, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: need.id, objective_ref: parent, purpose: label,
          preconditions: {}, preserve_refs: [], evidence, actions: [command], outcome_guard: { path: ['value'], contains: need.id } },
      };
    },
    before(proposal, index, _packet, observation) {
      const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref;
      return { admitted, reason: admitted ? 'input_comparison_bound' : 'input_comparison_context_changed' };
    },
    after(proposal, _index, before, after) {
      return after.levels_completed > before.levels_completed
        ? { matched: true, seal_prefix: true, reason: 'official_boundary', sic_need: { id: proposal.needId, status: 'satisfied' } }
        : { matched: null, seal_prefix: true, reason: 'observe_response_to_available_input' };
    },
    record(before, after, command, first, second, proposal, _index, frames) {
      if (proposal.initial) probedEpoch = before.level_epoch;
      else stoppedEpoch = before.level_epoch;
      if (before.level_epoch === after.level_epoch && before.state === after.state) {
        const receipt = measureDirectionalMotion(first, second, { command: command.action_ref, family: compareAvailableControlsId,
          beforeRef: before.observation_ref, afterRef: after.observation_ref, levelEpoch: before.level_epoch });
        const comparable = receipt.translations.length === 1 ? receipt.translations : diagonalTranslations(receipt);
        if (comparable.length === 1) {
          const { color, displacement, from, to } = comparable[0]!;
          const shapeColor = colorName(color, before.palette ?? []);
          const previous = proposal.comparedMove;
          const returnedToStart = previous && color === previous.translation.color
            && from.every((value, index) => value === previous.translation.to[index])
            && to.every((value, index) => value === previous.translation.from[index]);
          const shift = describeDisplacement(displacement);
          const observed = returnedToStart
            ? `The matching ${shapeColor} outline shifted ${shift} and returned to its position before ${publicActionLabels[previous.command]}.`
            : `The return shows a matching ${shapeColor} outline ${shift} from its earlier position.`;
          const bounds = encloseReturnRegions(from, [to]);
          const evidence = observedCompletionFrame(frames, bounds, frame => [from, to].every(([l, t, r, b]) =>
            second.slice(t, b + 1).every((row, y) => row.slice(l, r + 1).every((value, x) => frame[t + y]![l + x] === value))));
          return { events: [], reviewEvidence: observed,
            ...(evidence ? { resolutionAnimation: { ...evidence, comparison: 'tracked_sites' as const, focus: [
              { label: 'Departure area', box: from }, { label: 'Arrival area', box: to },
            ] } } : {}) };
        }
      }
      return { events: [] };
    },
    state: () => ({ probedEpoch, stoppedEpoch }),
    restore(value) {
      probedEpoch = typeof value.probedEpoch === 'number' ? value.probedEpoch : null;
      stoppedEpoch = typeof value.stoppedEpoch === 'number' ? value.stoppedEpoch : null;
    },
  };
}
