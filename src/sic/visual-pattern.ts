import { ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import type { NativeBox, NativeFamily, NativeObservation, NativePoint, NativeProgramHandle, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { explainVisual, visualInterior, visualLayout, visualSequenceConfiguration } from '../logos-engine/v6-visual-sequences.ts';
import { observedCompletionFrame } from './completion-evidence.ts';
import { colorName } from './contact-discoveries.ts';
import { chooseFromFeedback, feedbackChoiceFacts, feedbackChoiceModule } from './feedback-choice-card.ts';
import { sicNeedId } from './need-identity.ts';
import { visualRelation, visualRelationDescriptions } from './visual-sequence-relations.ts';
import { visualPatternChoiceRationale, type VisualPatternChoiceFacts } from './choice-visual-pattern.ts';

export const visualPatternId = 'sic_visual_pattern';
export const verifyPatternChoiceId = 'sic_verify_pattern_choice';
export const visualPatternStrategies = {
  complete_visible_pattern: 'Complete the pattern with the only compatible option',
} as const;

type Raster = readonly (readonly number[])[];
type State = { epoch: number; stopped: boolean; evidence: string[] };
type Proposal = NativeProposal & { target: NativeBox; preserve: NativeBox[]; expected: Raster; needId: string };
const sameRaster = (first: Raster, second: Raster) => first.length === second.length && first.every((row, y) =>
  row.length === second[y]!.length && row.every((color, x) => color === second[y]![x]));

function combinedCycles(explanation: Awaited<ReturnType<typeof explainVisual>>) {
  const layers = explanation?.layers as { laws: { model?: string; period?: number }[] }[] | undefined;
  const periods = [...new Set(layers?.flatMap(layer => layer.laws.flatMap(law =>
    law.model === 'mask_cycle' && law.period && law.period > 1 ? [law.period] : [])))].sort((a, b) => a - b);
  return periods.length > 1 ? `Match the independent cycles of ${periods.join(' and ')} cards at the missing rank` : null;
}

type Rule = { model?: string; period?: number; quarter_turn_step?: number; support_ranks?: number[] };

function repeatEvidence(rule: Rule | undefined, missing: number, subject: string): string | undefined {
  if (!rule?.period) return undefined;
  if (rule.period === 1) return `${subject} stays the same across the visible cards.`;
  const sample = rule.support_ranks?.filter(rank => (rank - missing) % rule.period! === 0)
    .sort((a, b) => Math.abs(a - missing) - Math.abs(b - missing))[0];
  return `${subject} repeats every ${rule.period} cards.` + (sample !== undefined ? ` At the gap it should match card ${sample + 1}.` : '');
}

function geometryEvidence(rules: Rule[] | undefined, missing: number, subject: string): string | undefined {
  const rule = rules?.[0];
  if (!rule) return undefined;
  switch (rule.model) {
    case 'mask_cycle': return repeatEvidence(rule, missing, subject);
    case 'rigid_card_rotation': {
      const turn = ((rule.quarter_turn_step! % 4) + 4) % 4;
      return turn ? `${subject} turns ${turn === 2 ? 'halfway around' : `a quarter turn ${turn === 1 ? 'clockwise' : 'counterclockwise'}`} from card to card.` : undefined;
    }
    case 'center_preserving_solid_rectangle': return `${subject} keeps the same center, with width and height following the visible pattern.`;
    case 'identical_unit_count_on_measured_lattice': return `${subject} follows the measured count of identical pieces and their observed spacing.`;
    case 'shape_and_enclosed_fill': return `${subject} follows both the outer shape pattern and the pattern of filled interiors.`;
  }
}

function describePattern(explanation: Awaited<ReturnType<typeof explainVisual>>, missing: number, palette: readonly string[]) {
  if (!explanation) return '';
  const { color_laws, geometry_laws, layers } = explanation as { color_laws?: Rule[]; geometry_laws?: Rule[];
    layers?: { palette_value: number; laws: Rule[] }[] };
  const descriptions = layers?.map(({ palette_value, laws }) => geometryEvidence(laws, missing, `The ${colorName(palette_value, palette)} shape`))
    ?? [repeatEvidence(color_laws?.[0], missing, 'The color'), geometryEvidence(geometry_laws, missing, 'The shape')];
  return descriptions.filter(Boolean).join(' ');
}

export function fillsTarget(proposal: Pick<Proposal, 'target' | 'preserve' | 'expected'>, first: NativeRows, second: NativeRows) {
  return sameRaster(visualInterior(second, proposal.target), proposal.expected) &&
    proposal.preserve.every(box => sameRaster(visualInterior(first, box), visualInterior(second, box)));
}

export async function uniquePatternOption(observation: NativeObservation, rows: NativeRows,
  configuration?: ReturnType<typeof visualSequenceConfiguration>) {
  const strict = await visualLayout(observation, rows);
  const layout = strict ?? await visualLayout(observation, rows, true);
  if (!layout || layout.options.length > 12 || layout.active.rasters.length > 12) return null;
  const { active, options, background } = layout;
  const cards = active.rasters.map((raster, index) => index === active.missing ? null : raster);
  const config = configuration ?? visualSequenceConfiguration();
  let choice: (typeof options)[number] | undefined;
  let relation: ReturnType<typeof visualRelation> = null;
  let cycles: string | null = null;
  let pattern = '';
  let patternLaws: VisualPatternChoiceFacts['laws'];
  for (const option of options) {
    const explanation = await explainVisual(cards, active.missing, option.raster, background, config);
    if (!explanation) continue;
    if (choice) return null;
    choice = option;
    patternLaws = explanation as VisualPatternChoiceFacts['laws'];
    pattern = describePattern(explanation, active.missing, observation.palette ?? []);
    if (!strict) cycles = combinedCycles(explanation);
  }
  if (!choice) {
    for (const option of options) {
      const measured = visualRelation(cards, active.missing, option.raster, background);
      if (!measured) continue;
      if (choice) return null;
      choice = option;
      relation = measured;
    }
  }
  if (!choice) return null;
  return { layout, choice, relation, cycles, pattern, patternLaws };
}

/** Read only the already selected cycle and its witnessed reference card.
 * No new law, score, tie-break or post-click observation enters this report. */
export function cycleMismatches(cards: readonly Raster[], missing: number, options: readonly Raster[],
  selected: number, background: number, laws: VisualPatternChoiceFacts['laws']) {
  const exclusions: Array<NonNullable<VisualPatternChoiceFacts['exclusions']>[number]> = [];
  if (!laws || !options[selected]) return exclusions;
  const inkOf = (r: Raster) => {
    const inks = new Set(r.flat().filter(v => v !== background));
    return inks.size === 1 ? [...inks][0] : undefined;
  };
  const mask = (r: Raster, ink?: number) => r.map(row => row.map(v => Number(ink === undefined ? v !== background : v === ink)));
  function compare(law: { period?: number; support_ranks?: readonly number[] } | undefined, dimension: 'color'|'shape', layer?: number) {
    const period = law?.period;
    if (!period || period <= 0 || !Number.isSafeInteger(period)) return;
    const ref = law?.support_ranks?.filter(rank => rank !== missing && Number.isInteger(rank) && !!cards[rank]
      && (rank - missing) % period === 0).sort((a,b) => Math.abs(a-missing)-Math.abs(b-missing))[0];
    if (ref === undefined) return;
    const card = cards[ref]!;
    const matches = (raster: Raster) => dimension === 'color'
      ? inkOf(card) !== undefined && inkOf(raster) === inkOf(card) : sameRaster(mask(card, layer), mask(raster, layer));
    if (!matches(options[selected]!)) return;
    options.forEach((raster, i) => {
      if (i === selected || exclusions.some(x => x.rank === i+1) || matches(raster)) return;
      if (dimension === 'color' && inkOf(raster) === undefined) return;
      exclusions.push({ rank:i+1, dimension, reference:ref+1, ...(layer === undefined ? {} : { layer }) });
    });
  }
  if (laws.color_laws?.[0]?.law === 'finite_cyclic_value') compare(laws.color_laws[0], 'color');
  if (laws.geometry_laws?.[0]?.model === 'mask_cycle') compare(laws.geometry_laws[0], 'shape');
  for (const layer of laws.layers ?? []) if (layer.laws[0]?.model === 'mask_cycle')
    compare(layer.laws[0], 'shape', layer.palette_value);
  return exclusions;
}

export function createSicVerifyPatternChoice(): NativeFamily<Proposal> {
  let state: State | null = null;
  let configuration: ReturnType<typeof visualSequenceConfiguration> | undefined;
  let decide: NativeProgramHandle | undefined;
  return {
    id: verifyPatternChoiceId,
    async attachPrograms(registry) {
      decide = await registry.registerProgram(chooseFromFeedback, {}, await feedbackChoiceModule());
    },
    async propose(observation, rows, _inputs, remaining, execution) {
      if (remaining < 1 || !observation.available_action_refs.includes('ACTION6')) return null;
      const prior = state?.epoch === observation.level_epoch ? state : null;
      if (prior?.stopped) return null;
      const measured = await uniquePatternOption(observation, rows, configuration ??= visualSequenceConfiguration());
      if (!measured) return null;
      const { layout, choice, relation, cycles, pattern, patternLaws } = measured, { active, options } = layout;
      const exclusions = cycleMismatches(active.rasters, active.missing, options.map(o => o.raster),
        options.indexOf(choice), layout.background, patternLaws);
      const [l, t, r, b] = choice.box;
      const point: NativePoint = [Math.floor((l + r) / 2), Math.floor((t + b) / 2)];
      const command = { action_ref: 'ACTION6', data: { x: point[0], y: point[1] } };
      const ref = observation.observation_ref;
      const evidence: [string, ...string[]] = [ref, ...(prior?.evidence ?? [])];
      const verifiedSelection = !!prior?.evidence.length;
      const mode = execution?.reasoningMode ?? 'solving';
      const facts = feedbackChoiceFacts(mode, { feedbackSupportsOneChoice: verifiedSelection, modelMatchNeedsTest: !verifiedSelection });
      const decision = await decide?.run({ situation: facts }, { signal: execution?.signal });
      const strategy = verifiedSelection ? 'P02' : 'P05';
      if (decision?.result !== strategy) return null;
      const target = active.boxes[active.missing]!, preserve = layout.grid.flat().filter(box => box !== target);
      const parent = 'G_official_completion', label = visualPatternStrategies.complete_visible_pattern;
      const goal = { kind: 'fill_missing_pattern_card', scope: layout.question_ref, subjects: ['visible_pattern', 'missing_card'],
        parentObjective: parent, satisfactionContract: 'the predicted card fills the gap and other cards are preserved' };
      const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence };
      const id = `visual-pattern:${need.id}`, actions = [command];
      const binding = await ObservedInputDomain.makeLocusWitness(observation, rows, point, { reason: label, evidence });
      const orbit = relation?.orbit;
      const reading = pattern || (orbit ? `The ${colorName(orbit.ink, observation.palette ?? [])} marker moves around ${orbit.period} landmarks. This card fits the pattern of increasing each clockwise step by ${orbit.difference}, counting around the ring.`
        : relation ? `${visualRelationDescriptions[relation.kind]}.` : 'The colors and shapes on the visible cards predict which one fills the gap.');
      return { status: 'proposed', kind: verifyPatternChoiceId, actions, target, preserve, expected: choice.raster, needId: need.id,
        steps: [{ action: command, expected_after: null, point_binding: binding,
          resolutionExplanation: {
            choice: visualPatternChoiceRationale({ options: options.length, missing: active.missing,
              cards: active.boxes, target, option: choice.box, optionBoxes: options.map(o => o.box), click: point,
              laws: patternLaws, relation: relation?.kind, orbit: relation?.orbit,
              ...(exclusions.length ? { exclusions } : {}) }, evidence),
            why: `${reading} Only one of the ${options.length} available cards fits at position ${active.missing + 1}.`,
            expected: 'The missing space should show the chosen card. The other cards should stay the same.',
          } }],
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true,
          situation: facts },
        sicSituationCard: { strategy, need: 'Fill the missing card', mode,
          situation: relation ? visualRelationDescriptions[relation.kind] : cycles
            ?? `One of ${options.length} options fits the measured color and shape relations. Acceptance still needs a return.`,
          agenda: [], evidence, triggerCard: decision.receipt.workflow,
          target, option: choice.box, examples: active.boxes.filter(box => box !== target) },
        question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${parent}`] }],
        sicLocalDecision: { strategy, objective: { id, label, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, _packet, observation) {
      const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref;
      return { admitted, reason: admitted ? 'visible_pattern_bound' : 'visible_pattern_changed' };
    },
    after(proposal, _index, before, after, first, second) {
      const boundary = after.levels_completed > before.levels_completed;
      const matched = boundary || fillsTarget(proposal, first, second);
      return { matched, seal_prefix: true, reason: boundary ? 'official_boundary' : matched ? 'predicted_card_observed' : 'predicted_card_unconfirmed',
        ...(!boundary && matched ? { resolutionObservation: {schema:'sic.filled-card.v1',beforeRef:before.observation_ref,
          afterRef:after.observation_ref,target:proposal.target,preserve:proposal.preserve}, observed: 'The missing space now shows the chosen card. The other cards stayed the same.' } : {}),
        ...(matched ? { sic_need: { id: proposal.needId, status: 'satisfied' } } : {}) };
    },
    record(before, after, _command, first, second, proposal, _index, frames = []) {
      if (before.level_epoch === after.level_epoch && before.state === after.state) {
        const previous = state?.epoch === before.level_epoch ? state.evidence : [];
        state = { epoch: before.level_epoch, stopped: !fillsTarget(proposal, first, second), evidence: [...previous.slice(-3), after.observation_ref] };
      }
      if (after.levels_completed > before.levels_completed) {
        const resolutionCompletion = observedCompletionFrame(frames, encloseReturnRegions(proposal.target, proposal.preserve),
          frame => fillsTarget(proposal, first, frame));
        if (resolutionCompletion) return { events: [], resolutionCompletion,
          resolutionObservation:{schema:'sic.filled-card.v1',beforeRef:before.observation_ref,afterRef:after.observation_ref,
            frameIndex:resolutionCompletion.frameIndex,target:proposal.target,preserve:proposal.preserve},
          reviewEvidence: 'The winning animation shows the predicted card filling the gap. The other cards in the pattern stayed the same.' };
      }
      return { events: [] };
    },
    state: () => ({ state }),
    restore(value: NativeRecord) { state = structuredClone(value.state as State | null); },
  };
}
