import { extractFields, measuredFields, periodicHypotheses, symmetryEvidence, type ConstraintTable,
  type RegularField, type SymmetryPolicy } from '../logos-engine/v6-field-constraints.ts';
import { ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import type { NativeBox, NativeFamily, NativePoint, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { resolveStrategyGraph, compileStrategyGraph } from './strategy-agenda.ts';
import { sicNeedId } from './need-identity.ts';
import { independentPredictionSupport } from './independent-prediction.ts';
import { commonChoices } from './inner-voice-rivals.ts';
import { correctionModels, mirrorQuestions, preservationQuestion, retainedProgress, type RepairModel } from './repair-coherences.ts';
import { fieldConsensus } from './field-consensus.ts';
import { maximumCommittedActions } from './plan-step.ts';
import type { SicNeed } from './need-registry.ts';
import { protectedWindowBoxes } from './binary-field-effects.ts';
import { observedCompletionFrame } from './completion-evidence.ts';
import { publicCompletionFrames } from './observed-role-completion.ts';
import { colorName } from './contact-discoveries.ts';
import { checkRewrite } from './field-repair-return.ts';
import { fieldRepairStep } from './choice-field-repair-step.ts';

export const fieldRepairId = 'sic_field_repair';
const objective = 'G_official_completion';
const needKind = 'verify_local_correspondence';
const graph = compileStrategyGraph({
  id: needKind, version: 1, order: 'FALLBACK', priorities: ['test_local_repair', 'apply_local_repair'],
  strategies: {
    test_local_repair: [{ fact: 'unanimousTarget', expected: true, label: 'Supported correspondences agree on a target value' },
      { fact: 'effectKnown', expected: false, label: 'The local command effect needs testing' }],
    apply_local_repair: [{ fact: 'unanimousTarget', expected: true, label: 'Supported correspondences agree on a target value' },
      { fact: 'effectKnown', expected: true, label: 'This local effect has been witnessed at distinct sites' }],
  },
}, ['unanimousTarget', 'effectKnown']);

type Repair = { point: NativePoint; size: NativePoint; before: number; expected: number; support: number;
  bounds: readonly [number, number, number, number]; sources: { point: NativePoint; value: number }[]; fits: number };
type Fit = RepairModel & { table: ConstraintTable };
type ObservedRepair = { point: NativePoint; before: number; expected: number; ref: string };

type FieldProposal = NativeProposal & { repair: Repair; route?: Repair[]; sicLocalDecision: {
  strategy: string; objective: { id: string; label: string; parent: string }; need: SicNeed;
} };

function repairs(fields: readonly RegularField[], policy: SymmetryPolicy, source: string, without?: 'C03' | 'C27') {
  const alternatives: Map<string, Repair>[] = [];
  for (const field of fields) {
    const opened = mirrorQuestions(source, field, policy.isometries);
    const axes = opened.map(q => q.axis);
    const transforms = policy.isometries.filter(name => name === 'half_turn' || axes.includes(name));
    const preserve = (table: ConstraintTable) => preservationQuestion(source, field, table)?.id === 'C27';
    const symmetry: Fit[] = transforms.flatMap(name => {
      const reading = symmetryEvidence(field, name);
      return reading ? [{ table: reading[0], matched: Number(reading[1].unchanged_pairs),
        preserve: preserve(reading[0]), changes: reading[0].size, axes: axes.filter(t => t === name), rigid: true, pooled: false }] : [];
    });
    const periodic: Fit[] = Array.from(periodicHypotheses(field, policy.maximum_hypothetically_omitted_values ?? 0),
      ([, table, evidence]) => ({ table, matched: Number(evidence.unchanged_pairs),
        preserve: preserve(table), changes: table.size, axes: [], rigid: false, pooled: false }));
    const consensus: Fit[] = fieldConsensus(field, transforms).map(fit => ({
      table: fit.table, matched: fit.unchanged, changes: fit.table.size, rigid: false, pooled: true,
      preserve: preserve(fit.table), axes: axes.filter(t => fit.transforms?.includes(t)) }));
    const models = [...symmetry, ...periodic, ...consensus];
    const undominated = correctionModels(models, without);
    const bounds = [field.xs[0]!, field.ys[0]!, field.xs.at(-1)! + field.size[0], field.ys.at(-1)! + field.size[1]] as const;
    for (const { table } of undominated) {
      alternatives.push(new Map([...table].flatMap(([cell, value]) => {
        if (value.eq.size !== 1 || value.eq.has(value.actual)) return [];
        const expected = [...value.eq][0]!;
        const point = cell.split(',').map(Number) as [number, number];
        const sources = [...value.sources].flatMap(address => {
          const actual = field.values.get(address);
          if (actual === undefined) return [];
          const point = address.split(',').map(Number) as [number, number];
          return [{ point, value: actual }];
        });
        const repair = { point, size: field.size, before: value.actual, expected, support: value.sources.size, bounds, sources, fits: 0 };
        return [[JSON.stringify([point, field.size, expected]), repair]];
      })));
    }
  }
  const first = alternatives[0];
  if (!first) return [];
  // The input set is scoped to one public observation or one projected step.
  const shared = commonChoices(source, alternatives.map(a => ({ history: source, allowed: [...a.keys()] })));
  return shared.map(key => ({ ...first.get(key)!, fits: alternatives.length }))
    .sort((left, right) => right.support - left.support || left.point[0] - right.point[0] || left.point[1] - right.point[1]);
}

function hasValue(rows: NativeRows, [x, y]: NativePoint, [width, height]: NativePoint, value: number): boolean {
  for (let row = y; row < y + height; row++) for (let column = x; column < x + width; column++) {
    if (rows[row]?.[column] !== value) return false;
  }
  return true;
}

const trialKey = (repair: Repair) => JSON.stringify([repair.point, repair.before, repair.expected]);
const matchingSources = (repair: Repair) => repair.sources.filter(source => source.value === repair.expected);
const boardPixel = ([x, y]: NativePoint) => `(${x}, ${y})`;

function explainRepair(repair: Repair, supported: boolean, palette: readonly string[]) {
  const previous = colorName(repair.before, palette), expected = colorName(repair.expected, palette);
  const [oldColor, newColor] = previous === expected ? [`${previous} (color ${repair.before})`, `${expected} (color ${repair.expected})`]
    : [previous, expected];
  const sources = matchingSources(repair);
  const examples = sources.slice(0, 2).map(source => boardPixel(source.point)).join(' and ');
  const support = sources.length > 1 ? `The corresponding cells include ${examples}, which have that color.`
    : sources.length === 1 ? `The corresponding cell at ${examples} has that color.` : '';
  const test = supported ? 'An earlier click showed that a cell could change in place.'
    : 'This click tests whether the cell can change in place.';
  return {
    why: [`The supported patterns agree that the cell at ${boardPixel(repair.point)} should be ${newColor}.`, support, test]
      .filter(Boolean).join(' '),
    expected: `Check that the cell changes from ${oldColor} to ${newColor} and the rest of the pattern stays unchanged.`,
  };
}

function describeRepairReturn(repair: Repair, rows: NativeRows, palette: readonly string[], check: ReturnType<typeof checkRewrite>) {
  const [x, y] = repair.point;
  const value = rows[y]?.[x];
  const label = `The selected cell at ${boardPixel(repair.point)}`;
  const actualName = value === undefined ? undefined : colorName(value, palette);
  const expectedName = colorName(repair.expected, palette);
  const ambiguous = value !== repair.expected && actualName === expectedName;
  const actual = ambiguous ? `${actualName} (color ${value})` : actualName;
  const expected = ambiguous ? `${expectedName} (color ${repair.expected})` : expectedName;
  const cell = value === undefined ? 'The selected cell could not be located in the return.'
    : !hasValue(rows, repair.point, repair.size, value) ? `${label} is no longer a single color. The predicted ${expected} fill did not appear.`
    : value === repair.before ? `${label} stayed ${actual}. SIC expected ${expected}.`
    : `${label} turned ${actual}${value === repair.expected ? ' as predicted.' : `. SIC expected ${expected}.`}`;
  const field = check.otherFieldPixelsChanged ? 'Other parts of the pattern changed too.' : 'The rest of the pattern stayed unchanged.';
  return [cell, field, check.peripheralChanges ? 'The area outside the pattern also changed.' : ''].filter(Boolean).join(' ');
}

export function createSicFieldRepair(policy: SymmetryPolicy): NativeFamily<FieldProposal> {
  let level: number | null = null;
  let attempts: string[] = [];
  let known: ObservedRepair[] = [];
  return {
    id: fieldRepairId,
    async propose(observation, rows, inputs, remaining, execution) {
      if (remaining < 1 || !observation.available_action_refs.includes('ACTION6')) return null;
      const ref = observation.observation_ref;
      const attempted = level === observation.level_epoch ? attempts : [];
      const measured = level === observation.level_epoch ? known : [];
      const fields = measuredFields(observation);
      let protectedRegions: readonly NativeBox[] | undefined;
      const findCommand = ({ point: [x, y], size: [width, height] }: Repair) => {
        const bound = inputs.filter(command => command.action_ref === 'ACTION6' && command.data.x! >= x && command.data.x! < x + width
          && command.data.y! >= y && command.data.y! < y + height);
        if (bound.length !== 1) return null;
        protectedRegions ??= [...extractFields(observation, rows).flatMap(protectedWindowBoxes),
          ...(execution?.readControlledClickRegions?.() ?? [])];
        const command = bound[0]!, { x: clickX, y: clickY } = command.data;
        return protectedRegions.some(([l, t, r, b]) => l <= clickX! && clickX! <= r && t <= clickY! && clickY! <= b) ? null : command;
      };
      const candidates = repairs(fields, policy, ref);
      for (const repair of candidates) {
        if (attempted.includes(trialKey(repair))) continue;
        const command = findCommand(repair);
        if (!command) continue;
        const analogous = measured.filter(example => example.before === repair.before);
        const hypothesis = 'observed_local_rewrite';
        const support = independentPredictionSupport([hypothesis], analogous.map(example => ({
          address: example.point.join(','), ref: example.ref, expected: example.expected,
          actual: example.expected, hypotheses: [hypothesis],
        })))[0]!.matches;
        const effectKnown = support.length >= 2 && support.some(example => example.expected === repair.expected);
        const proof: [string, ...string[]] = [ref, ...support.map(example => example.ref)];
        const { selected } = resolveStrategyGraph({ graph, mode: 'active',
          facts: { unanimousTarget: { value: true, evidence: [ref] }, effectKnown: { value: effectKnown, evidence: proof } },
          planners: { test_local_repair: () => command, apply_local_repair: () => command } });
        if (!selected) continue;
        const goal = { kind: needKind, scope: ref.split(':revision:', 1)[0]!, subjects: [JSON.stringify(repair.point)],
          parentObjective: objective, satisfactionContract: 'observe_expected_local_value_and_preserve_the_other_field_cells' };
        const need: SicNeed = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence: proof };
        const id = `repair:${need.id}`;
        const label = effectKnown ? 'Restore a correspondence using an effect observed at other sites'
          : 'Test whether this command restores the correspondence in the selected cell';
        const facts = { unanimous_target: true, local_command_bound: true };
        const locus = await ObservedInputDomain.makeLocusWitness(observation, rows, [command.data.x!, command.data.y!], { reason: label, evidence: proof });
        const palette = observation.palette ?? [];
        const eligible = candidates.filter(option => !attempted.includes(trialKey(option)) && findCommand(option));
        const explain = (selected: Repair, input: typeof command, prefix: readonly Repair[], options: readonly Repair[], modeledFields = fields) => {
          const choice = fieldRepairStep({ point: selected.point, before: selected.before, expected: selected.expected,
            fits: selected.fits, support: selected.support, sources: selected.sources, effectKnown,
            priorRewrites: support, candidates: options.map(option => ({ point: option.point, support: option.support })),
            continuation: !!prefix.length, unchangedSources: true, modelInputs: { policy, fields: modeledFields.map(field => ({
              xs: field.xs, ys: field.ys, size: field.size, values: [...field.values] })) } }, proof, { ref, rows, command: input, size: selected.size, palette,
                earlier: prefix.map(({ point, before, expected }) => ({ point, before, expected })) });
          return { ...explainRepair(selected, !!prefix.length || effectKnown, palette), ...(choice ? { choice } : {}) };
        };
        const route = [repair], actions = [command], steps = [{ action: command, expected_after: { value: repair.expected },
          point_binding: locus, resolutionExplanation: explain(repair, command, [], eligible) }];
        if (support.length && locus && fields.length === 1) {
          const field = fields[0]!, projected = { ...field, values: new Map(field.values) };
          const changed = new Set<string>();
          for (let index = 1; index < Math.min(remaining, maximumCommittedActions); index++) {
            const previous = route[index - 1]!, address = previous.point.join(',');
            changed.add(address);
            projected.values.set(address, previous.expected);
            const nextCandidates = repairs([projected], policy, ref);
            const next = nextCandidates.find(option => !attempted.includes(trialKey(option)) && findCommand(option));
            if (!next || next.before !== repair.before || changed.has(next.point.join(',')) || !next.sources.length
              || next.sources.some(source => changed.has(source.point.join(',')))) break;
            const action = findCommand(next)!;
            const binding = await ObservedInputDomain.makeLocusWitness(observation, rows, [action.data.x!, action.data.y!],
              { reason: label, evidence: proof });
            if (!binding) break;
            route.push(next);
            actions.push(action);
            steps.push({ action, expected_after: { value: next.expected }, point_binding: binding,
              resolutionExplanation: explain(next, action, route.slice(0, -1), nextCandidates.filter(option => !attempted.includes(trialKey(option)) && findCommand(option)), [projected]) });
          }
        }
        return { status: 'proposed', kind: fieldRepairId, repair, actions,
          ...(route.length > 1 ? { route } : {}),
          constraint_plan: { cell_size: repair.size, projection_bbox: repair.bounds,
            selected_cells: route.map(cell => ({ p: cell.point, before: cell.before, equal: [cell.expected], expected_value: cell.expected })) },
          steps,
          facts, binding: { observation_ref: ref, level_epoch: observation.level_epoch, levels_completed: observation.levels_completed },
          compositions: [{ id, role: 'information_question', observed: false, open_question: label, relations: [`contributes_to:${objective}`] }],
          question: { reason: label, hypothesis_refs: proof }, route_refs: proof,
          sicLocalDecision: { strategy: selected.id, objective: { id, label, parent: objective }, need },
          bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: objective, preserve_refs: [], purpose: label,
            preconditions: facts, evidence: proof, actions, outcome_guard: { path: ['value'], contains: id } } };
      }
      return null;
    },
    before(proposal, index, packet, observation) {
      const cell = proposal.route?.[index];
      const admitted = index === 0 ? proposal.binding?.observation_ref === observation.observation_ref
        : !!cell && proposal.binding?.level_epoch === observation.level_epoch
          && retainedProgress(observation.observation_ref, proposal.sicLocalDecision.need.id, proposal.route!.slice(0, index).map(done => ({ key: done.point.join(','),
            met: hasValue(packet.frame_rows, done.point, done.size, done.expected) })),
            { key: cell.point.join(','), met: hasValue(packet.frame_rows, cell.point, cell.size, cell.before) ? false : null })
          && cell.sources.every(source => hasValue(packet.frame_rows, source.point, cell.size, source.value));
      return { admitted, reason: admitted ? 'current_repair_target_bound' : 'repair_observation_changed' };
    },
    after(proposal, index, before, after, oldRows, newRows) {
      const boundary = before.level_epoch !== after.level_epoch || before.levels_completed !== after.levels_completed
        || before.state !== after.state;
      if (boundary) return { matched: null, seal_prefix: true, reason: 'official_boundary' };
      const { fieldMatched, peripheralChanges } = checkRewrite(proposal.route?.[index] ?? proposal.repair, oldRows, newRows);
      return { matched: fieldMatched, seal_prefix: !fieldMatched || index + 1 === proposal.actions.length,
        reason: fieldMatched ? 'local_correspondence_restored' : 'local_repair_prediction_contradicted',
        peripheral_changes: peripheralChanges, sic_need: { id: proposal.sicLocalDecision.need.id, status: fieldMatched ? 'satisfied' : 'refuted' } };
    },
    record(before, after, _command, oldRows, newRows, proposal, index, frames = []) {
      if (level !== before.level_epoch) { level = before.level_epoch; attempts = []; known = []; }
      const repair = proposal.route?.[index] ?? proposal.repair;
      const { point, before: value, expected } = repair;
      attempts.push(trialKey(repair));
      const sameLevel = before.level_epoch === after.level_epoch && before.state === after.state;
      const checked = sameLevel ? checkRewrite(repair, oldRows, newRows) : undefined;
      if (checked?.fieldMatched) known.push({ point, before: value, expected, ref: after.observation_ref });
      if (checked && after.levels_completed === before.levels_completed && oldRows.length === newRows.length
        && oldRows.every((row, y) => row.length === newRows[y]?.length)) {
        const [x, y] = point, [w, h] = repair.size;
        const inks = [...new Set(newRows.slice(y, y + h).flatMap(row => row.slice(x, x + w)))];
        const failedFill = inks.length > 1 && !checked.fieldMatched && hasValue(oldRows, point, repair.size, value);
        return { events: [], reviewEvidence: describeRepairReturn(repair, newRows, before.palette ?? [], checked),
          ...(failedFill ? { resolutionObservation: { schema: 'sic.mixed-fill-return.v1',
            beforeRef: before.observation_ref, afterRef: after.observation_ref, point, size: repair.size,
            value, expected, inks, otherChanges: checked.otherFieldPixelsChanged, outside: checked.peripheralChanges,
            commandPoint: [_command.data.x, _command.data.y] } } : {}) };
      }
      if (after.levels_completed > before.levels_completed && hasValue(oldRows, point, repair.size, value)) {
        const [left, top, right, bottom] = repair.bounds;
        const visible = new Set(publicCompletionFrames(before, after, newRows, frames));
        const completion = observedCompletionFrame(frames, [left, top, right - 1, bottom - 1],
          frame => visible.has(frame) && checkRewrite(repair, oldRows, frame).fieldMatched);
        if (completion) {
          const [width, height] = repair.size;
          const cell = ([x, y]: NativePoint): NativeBox => [x, y, x + width - 1, y + height - 1];
          return { events: [], reviewEvidence: 'The selected cell changed to the value predicted by the pattern. The other cells in the field stayed unchanged.',
            resolutionCompletion: { ...completion,
              bounds: encloseReturnRegions(cell(point), matchingSources(repair).slice(0, 2).map(source => cell(source.point))) } };
        }
      }
      return { events: [] };
    },
    state: () => ({ level, attempts, known }),
    restore(state: NativeRecord) {
      level = state.level as number | null;
      attempts = [...state.attempts as string[]];
      known = structuredClone(state.known as ObservedRepair[]);
    },
  };
}
