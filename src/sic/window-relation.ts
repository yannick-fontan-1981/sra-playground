import { acceptsConstraint, extractFields, fieldConstraints, induceFields, type Constraint, type FieldCorrespondence } from '../logos-engine/v6-field-constraints.ts';
import { ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import type { NativeBox, NativeFamily, NativePoint, NativeProgramHandle, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { navigationPrimitives } from './navigation-primitives.ts';
import { sicNeedId } from './need-identity.ts';
import { maximumCommittedActions } from './plan-step.ts';
import { observedCompletionFrame } from './completion-evidence.ts';
import { chooseInteraction, interactionModule } from './observed-interaction-card.ts';
import { colorName } from './contact-discoveries.ts';
import type { AgendaEntry } from './strategy-agenda.ts';
import type { ChoiceRationale } from './choice-rationale.ts';
import { fieldChoiceRationale, fieldExplanationContext, type FieldChoiceFacts, type FieldExplanationContext, type FieldAlignmentProof, type FieldTemporaryTradeoff } from './choice-field-rationale.ts';
import { actionFootprint, binaryChanges, binaryEffectClass, followsBinaryEffect, readBinaryField, solveBinaryField,
  type BinaryField, type BinaryFieldComparison, type FieldChange } from './binary-field-effects.ts';

export const windowRelationId = 'sic_reconcile_observed_fields';
export const learnWindowRelationId = 'sic_learn_window_relation';
export const windowRelationStrategies = {
  P02: navigationPrimitives.P02,
  P05: navigationPrimitives.P05,
  test_inconsistent_cell: 'Test a cell that disagrees with the examples',
  apply_observed_cell_rewrite: 'Apply a change already seen on comparable cells',
} as const;

type Rule = Parameters<typeof fieldConstraints>[1];
type GroupedEffects = { marked: boolean; ordinary: boolean; stopped: boolean; confirmed?: string[];
  confirmations?: Record<string, string> };
type State = { epoch: number; rule: Rule; size: NativePoint; pitch: NativePoint; rejected: string[];
  effects: { address: string; from: number; to: number; ref?: string }[]; firstRef: string; evidence: string[]; count: number;
  recalled?: boolean; grouped?: GroupedEffects; alignmentProof?: FieldAlignmentProof; explanationContext?: FieldExplanationContext };
type Transfer = { epoch: number; rule: Rule; evidence: string[]; alignmentProof?: FieldAlignmentProof };
type Cell = { box: NativeBox; address: string; actual: number; expected: number | null; intermediate: boolean; sourcePoints: NativePoint[];
  correspondences?: FieldCorrespondence[];
  successorPath?: { values: number[]; reachesAllowed: boolean };
  binary?: { marked: boolean; effect?: string; projected?: true; changes: FieldChange[];
    offsets?: NativePoint[]; mark?: { ink: number; glyph: number[][] };
    effectEvidence?: string;
    tradeoffs?: FieldTemporaryTradeoff[];
    comparison?: BinaryFieldComparison; constraintCount: number; mismatchesBefore: number; mismatchesAfter: number;
    selectedControls: string[]; omittedControlMismatches: number } };
type ReferenceCell = { box: NativeBox; rows: NativeRows };
type Proposal = NativeProposal & { local: State; cell: Cell; field: NativeBox; route?: { cell: Cell; references: ReferenceCell[] }[]; needId: string };
const point = (key: string): NativePoint => { const [x, y] = key.split(',').map(Number); return [x!, y!]; };
const pointOrder = (a: NativePoint, b: NativePoint) => a[0] - b[0] || a[1] - b[1];
const cellBox = ([x, y]: NativePoint, [w, h]: NativePoint): NativeBox => [x, y, x + w - 1, y + h - 1];
const equalPoint = (a: NativePoint, b: NativePoint) => pointOrder(a, b) === 0;
const inside = ([l, t, r, b]: NativeBox, x: number, y: number) => l <= x && x <= r && t <= y && y <= b;
const boardCell = ([x, y]: NativePoint) => `row ${y + 1}, column ${x + 1}`;
const list = new Intl.ListFormat('en', { type: 'conjunction' });

/** Retain the actual induction receipt for explanation only. These values never
 * participate in selection, guards, effect confirmation or transfer eligibility. */
function retainAlignmentProof(fit: Record<string, unknown> | undefined, sourceRef: string,
  sourceLevel: number, equivalentFits: number): FieldAlignmentProof | undefined {
  if (!fit) return;
  const fields = ['window_count', 'holdout_correct', 'holdout_total', 'perfect_holdout_count', 'constant_baseline_correct'];
  if (!fields.every(name => typeof fit[name] === 'number' && Number.isFinite(fit[name]))) return;
  return { sourceRef, sourceLevel, windowCount: fit.window_count as number, correct: fit.holdout_correct as number,
    checks: fit.holdout_total as number, perfectPatterns: fit.perfect_holdout_count as number,
    baselineCorrect: fit.constant_baseline_correct as number, equivalentFits };
}

function fieldChanges(changes: readonly FieldChange[], palette: readonly string[]) {
  const first = changes.slice(0, 3).map(({ box: [x, y], from, to }) => {
    const source = colorName(from, palette), destination = colorName(to, palette);
    const colors = source === destination ? `from ${source} (color ${from}) to ${destination} (color ${to})`
      : `from ${source} to ${destination}`;
    return `${boardCell([x, y])} ${colors}`;
  });
  if (changes.length > 3) first.push(`${changes.length - 3} more cells`);
  return list.format(first);
}
function uniformValue(rows: NativeRows, [l, t, r, b]: NativeBox): number | null {
  const value = rows[t]?.[l];
  return value !== undefined && rows.slice(t, b + 1).every(row => row.slice(l, r + 1).every(sample => sample === value)) ? value : null;
}
function constraintSignature(table: ReadonlyMap<string, Constraint>): string {
  return JSON.stringify([...table].sort(([a], [b]) => pointOrder(point(a), point(b))).map(([p, c]) => [p, [...c.eq].sort(), [...c.ne].sort()]));
}

function fieldBounds(field: ReturnType<typeof extractFields>[number]): NativeBox {
  const [w, h] = field.size, places = field.groups.flatMap(group => [...group.keys()].map(point));
  const xs = places.map(p => p[0]), ys = places.map(p => p[1]);
  return [Math.min(...xs) - 1, Math.min(...ys) - 1, Math.max(...xs) + w, Math.max(...ys) + h];
}

function fieldUnchangedOutside(bounds: NativeBox, cell: NativeBox, first: NativeRows, second: NativeRows): boolean {
  const [left, top, right, bottom] = bounds;
  for (let y = Math.max(0, top); y <= Math.min(bottom, first.length - 1); y++) {
    for (let x = Math.max(0, left); x <= Math.min(right, first[y]!.length - 1); x++) {
      if (!inside(cell, x, y) && first[y]![x] !== second[y]?.[x]) return false;
    }
  }
  return true;
}

function cellRows(rows: NativeRows, [l, t, r, b]: NativeBox): NativeRows | null {
  if (l < 0 || t < 0 || b >= rows.length) return null;
  const values = rows.slice(t, b + 1).map(row => row.slice(l, r + 1));
  return values.every(row => row.length === r - l + 1) ? values : null;
}

function observedSuccessors(effects: State['effects']): Map<number, number> {
  const evidence = new Map<number, { destinations: Set<number>; addresses: Set<string> }>();
  for (const { from, to, address } of effects) {
    const entry = evidence.get(from) ?? { destinations: new Set<number>(), addresses: new Set<string>() };
    entry.destinations.add(to);
    entry.addresses.add(address);
    evidence.set(from, entry);
  }
  const successors = new Map<number, number>();
  for (const [from, { destinations, addresses }] of evidence) {
    if (destinations.size === 1 && addresses.size >= 2) successors.set(from, [...destinations][0]!);
  }
  return successors;
}

function nextObservedValue(constraint: Constraint, address: string, successors: ReadonlyMap<number, number>,
  rejected: ReadonlySet<string>, retain?: (path: NonNullable<Cell['successorPath']>) => void): number | null | undefined {
  const { actual } = constraint, expected = successors.get(actual);
  if (expected === undefined) return null;
  const seen = new Set([actual]);
  const values = [actual];
  let value: number | undefined = expected;
  while (value !== undefined) {
    values.push(value);
    if (acceptsConstraint(constraint, value)) { retain?.({ values, reachesAllowed: true }); return expected; }
    if (seen.has(value) || rejected.has(address + ',' + value)) return undefined;
    seen.add(value);
    value = successors.get(value);
  }
  retain?.({ values, reachesAllowed: false });
  return expected;
}

function groupedCells(field: BinaryField, effects: GroupedEffects): Cell[] {
  let comparison: BinaryFieldComparison | undefined;
  const solution = solveBinaryField(field, value => { comparison = value; });
  if (!solution?.length) return [];
  const planned = [...solution].sort((a, b) => Number(b.marked) - Number(a.marked));
  const confirmed = new Set([...(effects.confirmed ?? []), ...(effects.marked ? ['marked'] : []), ...(effects.ordinary ? ['ordinary'] : [])]);
  const active = [...new Set(field.controls.map(binaryEffectClass))];
  const pending = [...active.filter(effect => effect !== 'ordinary'), ...active.filter(effect => effect === 'ordinary')]
    .find(effect => !confirmed.has(effect)) ?? null;
  const direction = active.length === 1 && planned[0]?.offsets?.length === 1 ? planned[0]!.offsets![0] : null;
  if (direction) {
    const [dx, dy] = direction;
    planned.sort((a, b) => (a.point[0] - b.point[0]) * dx + (a.point[1] - b.point[1]) * dy);
  }
  const choices = pending === null ? planned : [planned.find(control => binaryEffectClass(control) === pending
    && (!control.marked || actionFootprint(field, control).length > 1)) ?? field.controls.find(control => binaryEffectClass(control) === pending
    && (!control.marked || actionFootprint(field, control).length > 1))].filter(control => control !== undefined);
  const projected = direction && pending === null ? new Map<string, number>() : undefined;
  const mismatchCount = (values?: ReadonlyMap<string, number>) => [...field.constraints].filter(([address, constraint]) =>
    !acceptsConstraint(constraint, values?.get(address) ?? constraint.actual)).length;
  // This is a projection of the already selected solution, not another search.
  // It also records why each click is necessary in that combination: omitting
  // it leaves constraints unsatisfied even when its immediate effect is neutral.
  const solutionValues = new Map<string, number>();
  for (const control of solution) for (const { box: [x, y], to } of binaryChanges(field, control, solutionValues)) {
    solutionValues.set([x, y].join(','), to);
  }
  return choices.map(control => {
    const actual = projected?.get(control.address) ?? control.value;
    const mismatchesBefore = mismatchCount(projected);
    const changes = binaryChanges(field, control, projected);
    const correspondences = actionFootprint(field, control).flatMap(item =>
      (field.constraints.get(item.address)?.correspondences ?? []).map(vote => {
        const actual = projected?.get(item.address) ?? vote.actual;
        return { ...vote, actual, satisfied: vote.sameAsReference === (actual === vote.referenceColor) };
      }));
    const after = new Map(projected);
    for (const { box: [left, top], to } of changes) after.set([left, top].join(','), to);
    // Explain a temporary regression from the selected plan itself, never from
    // a later observed action. The last projected restoration must still hold
    // after every remaining selected effect has been applied.
    const newlyMatched = changes.filter(change => {
      const constraint = field.constraints.get(change.box.slice(0, 2).join(','));
      return constraint && !acceptsConstraint(constraint, change.from) && acceptsConstraint(constraint, change.to);
    }).map(change => change.box.slice(0, 2).join(','));
    const tradeoffs: FieldTemporaryTradeoff[] = changes.flatMap(change => {
      const address = change.box.slice(0, 2).join(','), constraint = field.constraints.get(address);
      if (!constraint || !acceptsConstraint(constraint, change.from) || acceptsConstraint(constraint, change.to)) return [];
      let restoration: FieldTemporaryTradeoff['restoration'];
      const values = new Map(after), index = planned.indexOf(control);
      const remaining = index < 0 ? [] : pending === null ? planned.slice(index + 1) : planned.filter(item => item !== control);
      for (const later of remaining) {
        const effects = binaryChanges(field, later, values);
        for (const effect of effects) {
          const affected = effect.box.slice(0, 2).join(',');
          if (affected === address && acceptsConstraint(constraint, effect.to)) restoration = {
            controlBox: later.box, from: effect.from, to: effect.to,
            affectsOnlyRestoredCell: effects.length === 1,
            keepsNewMatches: newlyMatched.filter(point => !effects.some(effect => effect.box.slice(0, 2).join(',') === point)).length,
            preserved: changes.filter(change => newlyMatched.includes(change.box.slice(0, 2).join(','))
              && !effects.some(effect => effect.box.slice(0, 2).join(',') === change.box.slice(0, 2).join(',')))
              .map(change => ({ box: change.box, to: change.to })),
          };
          values.set(affected, effect.to);
        }
      }
      if (!acceptsConstraint(constraint, values.get(address) ?? constraint.actual)) restoration = undefined;
      return [{ box: change.box, from: change.from, to: change.to, ...(restoration ? { restoration } : {}) }];
    });
    const omitted = new Map(solutionValues);
    for (const { box: [x, y], to } of binaryChanges(field, control, solutionValues)) omitted.set([x, y].join(','), to);
    if (projected) for (const { box: [left, top], to } of changes) projected.set([left, top].join(','), to);
    return { box: control.box, address: control.address, actual,
      expected: pending === null ? field.colors.find(color => color !== actual)! : null,
      intermediate: false, correspondences, binary: { marked: control.marked, effect: binaryEffectClass(control), changes, tradeoffs,
        ...(effects.confirmations?.[binaryEffectClass(control)] ? { effectEvidence: effects.confirmations[binaryEffectClass(control)] } : {}),
        ...(control.offsets ? { offsets: control.offsets } : {}), ...(control.mark ? { mark: control.mark } : {}),
        comparison, constraintCount: field.constraints.size, mismatchesBefore, mismatchesAfter: mismatchCount(after),
        selectedControls: solution.map(item => item.address), omittedControlMismatches: mismatchCount(omitted),
        ...(projected ? { projected: true as const } : {}) },
      sourcePoints: [...new Set(actionFootprint(field, control).flatMap(item => [...(field.constraints.get(item.address)?.sources ?? [])]))].map(point) };
  });
}

function acquiredExplanationContext(proposal: Proposal, index: number, beforeRef: string, afterRef: string,
  local: State): FieldExplanationContext | undefined {
  const explanation = proposal.steps?.[index]?.resolutionExplanation as { choice?: ChoiceRationale } | undefined;
  const choice = explanation?.choice;
  const facts = choice?.facts as unknown as FieldChoiceFacts | undefined;
  if (!choice || !facts?.alignment || !facts.fieldBox) return;
  const prior = local.explanationContext;
  const reused = prior && fieldExplanationContext({ ...facts, explanationContext: prior,
    evidence: [beforeRef, ...choice.evidence, prior.sourceRef, prior.returnRef] });
  if (reused) return reused;
  const { shape, anchor, orientation, roles, cellSize, pitch } = facts.alignment;
  return { sourceRef: beforeRef, returnRef: afterRef, sourceClause: choice.clause, fieldBox: facts.fieldBox,
    alignment: { shape, anchor, orientation, roles, cellSize, pitch },
    ...(facts.binary ? { binary: { constraintCount: facts.binary.constraintCount, selectedControls: facts.binary.selectedControls } } : {}) };
}

export function createSicWindowRelation(family = windowRelationId): NativeFamily<Proposal> {
  const learns = family === learnWindowRelationId;
  let state: State | null = null;
  let transfer: Transfer | null = null;
  let decide: NativeProgramHandle | undefined;
  return {
    id: family,
    async attachPrograms(registry) {
      decide = await registry.registerProgram(chooseInteraction, {}, await interactionModule());
    },
    async propose(observation, rows, _inputs, remaining, execution) {
      if (remaining < 1 || !observation.available_action_refs.includes('ACTION6')) return null;
      let prior = state?.epoch === observation.level_epoch ? state : null;
      if (prior && (prior.grouped?.stopped || prior.count >= (prior.grouped ? 64 : 24))) return null;
      if (learns && !prior && !transfer) {
        const click = await execution?.readPriorClickScene?.((first, original, action) => {
          const fits = induceFields(extractFields(original, first));
          const candidates = fits.flatMap(({ field, rule, fit }) => {
            const table = fieldConstraints(field, rule);
            if (!table?.size) return [];
            const addresses = [...table].flatMap(([address, constraint]) => {
              const box = cellBox(point(address), field.size);
              return !acceptsConstraint(constraint, constraint.actual) && inside(box, action.data.x!, action.data.y!) ? [{ address, box }] : [];
            });
            if (addresses.length !== 1) return [];
            const { address, box } = addresses[0]!, from = uniformValue(first, box), to = uniformValue(rows, box);
            if (from === null || to === null || from === to || !fieldUnchangedOutside(fieldBounds(field), box, first, rows)) return [];
            const alignmentProof = retainAlignmentProof(fit, original.observation_ref, original.level_epoch, fits.length);
            return [{ rule, size: field.size, pitch: field.pitch, effects: [{ address, from, to }], sig: constraintSignature(table),
              ...(alignmentProof ? { alignmentProof } : {}) }];
          });
          const match = candidates[0];
          return match && candidates.every(c => c.sig === match.sig) ? match : null;
        });
        if (!click || click.afterRef !== observation.observation_ref || click.levelEpoch !== observation.level_epoch) return null;
        const { rule, size, pitch, effects, alignmentProof } = click.scene;
        prior = { epoch: observation.level_epoch, rule, size, pitch, effects, rejected: [],
          firstRef: click.beforeRef, evidence: [click.afterRef], count: 1,
          ...(alignmentProof ? { alignmentProof } : {}) };
      }
      let fields = extractFields(observation, rows);
      const induced = prior ? [] : induceFields(fields);
      const recalled = !prior && !induced.length && transfer?.epoch === observation.level_epoch - 1 ? transfer : null;
      const groupedRule = prior?.grouped ? prior.rule : recalled?.rule;
      if (!fields.length && groupedRule?.shape.join() === '3,3') fields = extractFields(observation, rows, [3, 3]);
      const options = prior
        ? fields.filter(field => equalPoint(field.size, prior.size) && equalPoint(field.pitch, prior.pitch)).map(field => ({ field, rule: prior.rule }))
        : recalled ? fields.map(field => ({ field, rule: recalled.rule })) : induced;
      const candidates = options.flatMap(({ field, rule }) => {
        const table = fieldConstraints(field, rule);
        return table?.size ? [{ field, rule, table }] : [];
      });
      const current = candidates[0];
      const marked = !learns && (recalled || prior?.grouped) ? options.flatMap(({ field, rule }) => {
        const binary = readBinaryField(field, rule);
        return binary ? [{ field, rule, binary }] : [];
      }) : [];
      const grouped = marked.length === 1 ? marked[0] : null;
      if (!grouped && (prior?.grouped || !current
        || candidates.some(({ table }) => constraintSignature(table) !== constraintSignature(current.table)))) return null;
      const { rule, field } = grouped ?? current!;
      const fitted = induced.find(candidate => candidate.field === field && candidate.rule === rule);
      const alignmentProof = prior?.alignmentProof ?? recalled?.alignmentProof
        ?? retainAlignmentProof(fitted?.fit, observation.observation_ref, observation.level_epoch, induced.length);
      const local: State = prior ?? { epoch: observation.level_epoch, rule, size: field.size, pitch: field.pitch, rejected: [],
        effects: [], firstRef: observation.observation_ref, evidence: recalled?.evidence ?? [], count: 0,
        ...(recalled ? { recalled: true } : {}), ...(grouped ? { grouped: { marked: false, ordinary: false, stopped: false } } : {}),
        ...(alignmentProof ? { alignmentProof } : {}) };
      const [w, h] = field.size, fieldBox = fieldBounds(field);
      const successors = observedSuccessors(local.effects), rejected = new Set(local.rejected);
      const cells: Cell[] = grouped && local.grouped ? groupedCells(grouped.binary, local.grouped) : [...current!.table].flatMap(([address, constraint]) => {
        if (acceptsConstraint(constraint, constraint.actual) || rejected.has(address + ',' + constraint.actual)) return [];
        let successorPath: Cell['successorPath'];
        const expected = nextObservedValue(constraint, address, successors, rejected, path => { successorPath = path; });
        if (expected === undefined) return [];
        return [{ box: cellBox(point(address), field.size), address, actual: constraint.actual, expected,
          ...(successorPath ? { successorPath } : {}),
          ...(constraint.correspondences ? { correspondences: constraint.correspondences } : {}),
          intermediate: expected !== null && !acceptsConstraint(constraint, expected), sourcePoints: [...constraint.sources].map(point) }];
      }).sort((a, b) => b.sourcePoints.length - a.sourcePoints.length || pointOrder(point(a.address), point(b.address)));
      const learned = cells.find(cell => cell.expected !== null);
      const probe = cells.find(cell => cell.expected === null);
      const ref = observation.observation_ref;
      const proof = [local.firstRef, ...local.evidence, ...(local.recalled ? transfer?.evidence ?? [] : []),
        ...(local.alignmentProof ? [local.alignmentProof.sourceRef] : [])];
      const evidence: [string, ...string[]] = [ref, ...new Set(proof.filter(value => value !== ref))];
      const mode = execution?.reasoningMode ?? 'exploration';
      const facts = { repeatSupportedInteraction: !!learned, probeNeededInteraction: !!probe, mode };
      const decision = await decide?.run({ situation: facts }, { signal: execution?.signal });
      if (decision?.result !== 'P02' && decision?.result !== 'P05') return null;
      const strategy = decision.result;
      const cell = strategy === 'P02' ? learned : probe;
      if (!cell) return null;
      const label = strategy === 'P02' ? windowRelationStrategies.apply_observed_cell_rewrite : windowRelationStrategies.test_inconsistent_cell;
      const situation = cell.binary ? strategy === 'P05' ? 'Measure which value carriers this control changes'
        : 'Apply a measured effect as part of the full field repair'
        : cell.intermediate ? 'Take the verified intermediate step and check the remaining color constraint'
        : local.recalled && cell.sourcePoints.length > 1 ? 'Reconcile the agreeing window constraints on this shared cell' : label;
      const parent = 'G_official_completion';
      const [left, top] = cell.box;
      const x = left + Math.floor(w / 2), y = top + Math.floor(h / 2);
      const pointBinding = await ObservedInputDomain.makeLocusWitness(observation, rows, [x, y], { reason: label, evidence });
      if (!pointBinding) return null;
      const action = { action_ref: 'ACTION6', data: { x, y } }, actions = [action];
      const alignment = { ...rule, cellSize: field.size, pitch: field.pitch, recalled: !!local.recalled,
        ...(local.alignmentProof ? { proof: local.alignmentProof } : {}) };
      let committedMismatchCount: number | undefined;
      const explain = (target: Cell, remainingCells: readonly Cell[]) => {
        const [left, top] = target.box;
        const region = boardCell([left, top]);
        const palette = observation.palette ?? [];
        if (target.binary) {
          const choiceEvidence = [...new Set([...evidence, ...(target.binary.effectEvidence ? [target.binary.effectEvidence] : []),
            ...(local.explanationContext ? [local.explanationContext.sourceRef, local.explanationContext.returnRef] : [])])];
          // A nondirectional repair may commit several independent ordinary
          // clicks. Their local deltas were measured against the same planning
          // board, but the later command follows the already committed prefix.
          // Carry only this diagnostic count; selection, guards and effects keep
          // their original facts and commands. Directional projections already
          // retain the same cumulative count and follow this rule unchanged.
          const mismatchesBefore = committedMismatchCount ?? target.binary.mismatchesBefore;
          const mismatchesAfter = mismatchesBefore + target.binary.mismatchesAfter - target.binary.mismatchesBefore;
          committedMismatchCount = mismatchesAfter;
          // Describe the actual marked positions without treating a missing
          // value carrier as a cell. This observation never selects a command
          // or changes the effect model, prefix guard, or projected footprint.
          const neighbors = target.binary.offsets?.map(offset => {
            const [dx, dy] = offset, x = target.box[0] + dx * field.pitch[0], y = target.box[1] + dy * field.pitch[1];
            const box = cellBox([x, y], field.size), address = [x, y].join(',');
            const tile = field.groups[0]?.get(address);
            const background = rows[target.box[1] - 1]?.[target.box[0] - 1];
            const patch = cellRows(rows, box);
            const centerX = (box[0] + box[2]) / 2, centerY = (box[1] + box[3]) / 2;
            const kind = !inside(fieldBox, centerX, centerY) ? 'outside_field' as const
              : grouped?.binary.controls.some(control => control.address === address) ? 'cell' as const
              : tile?.glyph && tile.shape?.join() === rule.shape.join() ? 'pattern' as const
              : background !== undefined && patch?.every(row => row.every(ink => ink === background)) ? 'empty' as const
              : 'unclassified' as const;
            return { offset, box, kind };
          });
          const binary = { ...target.binary, mismatchesBefore, mismatchesAfter, ...(neighbors ? { neighbors } : {}) };
          return { evidence: choiceEvidence, choice: fieldChoiceRationale({ ...target, binary, fieldBox, alignment, allowed: [], excludesActual: false,
            samples: [], alternatives: [], evidence: choiceEvidence, ...(local.explanationContext ? { explanationContext: local.explanationContext } : {}) }), why: target.expected === null
            ? `The marking at ${region} suggests a control. SIC needs to verify which cells it changes to decide whether it can make the field match the examples.`
            : `The repair uses the measured effect of the control at ${region} to make the field match the examples.`,
          expected: `Check for predicted color changes at ${fieldChanges(target.binary.changes, palette)}. The rest of the field should stay as it was.` };
        }
        const count = target.sourcePoints.length;
        const locations = list.format(target.sourcePoints.slice(0, 3).map(boardCell));
        const sources = count > 3 ? `${locations} and ${count - 3} more` : locations;
        const mismatch = count === 1 ? `The example at ${sources} disagrees with the cell at ${region}.`
          : count > 1 ? `The cell at ${region} disagrees with the constraints from example positions at ${sources}.`
            : `The cell at ${region} disagrees with the pattern of the field.`;
        const constraint = current?.table.get(target.address);
        const allowed = constraint && [...constraint.eq].filter(value => acceptsConstraint(constraint, value));
        const color = colorName(target.actual, palette);
        const difference = allowed?.length === 1 ? ` The cell is ${color} and the examples call for ${colorName(allowed[0]!, palette)}.`
          : constraint?.ne.has(target.actual) ? ` The examples rule out the cell’s current color, ${color}.` : '';
        const comparable = remainingCells.filter(other => other !== target && !other.binary
          && (other.expected === null) === (target.expected === null)).slice(0, 3);
        const alternatives: AgendaEntry[] = comparable.map(other => ({
          id: `Cell at ${boardCell(point(other.address))}`, applicability: 'applicable', result: 'lower_priority',
          reason: count > other.sourcePoints.length
            ? `This cell has ${other.sourcePoints.length} example positions to compare, versus ${count} for the chosen cell.`
            : 'The same number of example positions apply. The chosen cell comes first in board order.',
        }));
        const firstComparison = comparable[0];
        const order = !firstComparison ? '' : count > firstComparison.sourcePoints.length
          ? ' SIC tries the cell with more example positions to compare first.'
          : ' SIC breaks the tie by checking the leftmost cell first, then the uppermost.';
        const effects = local.effects.filter(effect => effect.from === target.actual);
        const destinations = new Set(effects.map(effect => effect.to));
        const samples = [...new Map(effects.map(effect => [effect.address, effect])).values()];
        const refOfLastSample = effects.at(-1)?.ref;
        const pending = destinations.size === 1 && samples.length === 1
          ? ` One earlier click changed ${color} to ${colorName(samples[0]!.to, palette)}. SIC needs the same change at a second cell before reusing it.`
          : ' SIC still needs to measure the effect of the click.';
        const confirmed = ` Clicks at ${samples.length} distinct cells changed ${color} to ${colorName(target.expected ?? target.actual, palette)}.`
          + (target.intermediate ? ' That gives an intermediate color on the way to a match.' : ' The examples allow that color here.');
        const pathSamples = local.effects.filter(effect => target.successorPath?.values.slice(0, -1).includes(effect.from));
        const choiceEvidence = [...new Set([...evidence, ...samples.flatMap(sample => sample.ref ? [sample.ref] : []),
          ...pathSamples.flatMap(sample => sample.ref ? [sample.ref] : []),
          ...(local.explanationContext ? [local.explanationContext.sourceRef, local.explanationContext.returnRef] : [])])];
        return { evidence: choiceEvidence,
          choice: fieldChoiceRationale({ ...target, fieldBox, alignment, allowed: allowed ?? [], excludesActual: constraint?.ne.has(target.actual) ?? false,
            samples, alternatives: remainingCells.filter(other => other !== target && !other.binary
              && (other.expected === null) === (target.expected === null)).map(other => ({ address: other.address, sources: other.sourcePoints.length })),
            evidence: choiceEvidence, ...(local.explanationContext ? { explanationContext: local.explanationContext } : {}) }),
          ...(refOfLastSample ? { primaryEvidence: refOfLastSample } : {}),
          why: mismatch + difference + order + (target.expected === null ? pending : confirmed), alternatives,
          expected: target.expected === null ? 'Measure the new cell value and check whether the other cells stay in place.'
            : `The cell at ${region} should become ${colorName(target.expected, palette)} while the other cells stay unchanged.` };
      };
      const steps = [{ action, point_binding: pointBinding, expected_after: cell.expected, resolutionExplanation: explain(cell, cells) }];
      const referencesFor = (cell: Cell) => cell.sourcePoints.flatMap(point => {
        const box = cellBox(point, field.size), observed = cellRows(rows, box);
        return observed ? [{ box, rows: observed }] : [];
      });
      const route = [{ cell, references: referencesFor(cell) }];
      if (strategy === 'P02' && !cell.intermediate && (!cell.binary?.marked || cell.binary.projected)) {
        for (const next of cells.slice(cells.indexOf(cell) + 1)) {
          if (next.expected === null) continue;
          if (next.binary?.marked && !next.binary.projected
            || route.length >= Math.min(remaining, maximumCommittedActions, (local.grouped ? 64 : 24) - local.count)) break;
          const references = referencesFor(next);
          if (references.length !== next.sourcePoints.length || next.sourcePoints.some(point =>
            route.some(leg => equalPoint(point, [leg.cell.box[0], leg.cell.box[1]])))) break;
          const [l, t] = next.box, x = l + Math.floor(w / 2), y = t + Math.floor(h / 2);
          const witness = await ObservedInputDomain.makeLocusWitness(observation, rows, [x, y], { reason: label, evidence });
          const projected = next.binary?.projected && rows[y]?.[x] !== next.actual
            ? await ObservedInputDomain.projectLocusWitness(witness, next.actual) : witness;
          const command = { action_ref: 'ACTION6', data: { x, y } };
          route.push({ cell: next, references });
          actions.push(command);
          steps.push({ action: command, point_binding: projected, expected_after: next.expected,
            resolutionExplanation: explain(next, cells.slice(cells.indexOf(next) + 1)) });
          if (next.intermediate) break;
        }
      }
      const objective = { kind: 'reconcile_repeated_window_examples', scope: ref.split(':revision:', 1)[0]!,
        subjects: ['example_windows', 'inconsistent_cell'], parentObjective: parent,
        satisfactionContract: 'official_progress_after_reconciling_local_constraints' };
      const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
      const id = 'window-relation:' + need.id;
      return { status: 'proposed', kind: family, actions, local, cell, field: fieldBox, needId: need.id,
        ...(route.length > 1 ? { route } : {}),
        binding: { observation_ref: ref, level_epoch: observation.level_epoch }, steps,
        sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true, situation: facts },
        sicSituationCard: { strategy, need: 'Make the field agree with its repeated examples', situation, evidence, agenda: [],
          mode, cell: cell.box, triggerCard: decision.receipt.workflow,
          references: cell.sourcePoints.map(position => cellBox(position, field.size)),
          ...(cell.binary ? { affected: cell.binary.changes.map(change => change.box) } : {}) },
        question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: label, relations: ['contributes_to:' + parent] }],
        sicLocalDecision: { strategy, objective: { id, label, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, packet, observation) {
      const leg = proposal.route?.[index], cell = leg?.cell ?? proposal.cell;
      const bound = index === 0 ? proposal.binding?.observation_ref === observation.observation_ref
        : proposal.local.epoch === observation.level_epoch && !!leg
          && leg.references.every(({ box, rows }) => JSON.stringify(cellRows(packet.frame_rows, box)) === JSON.stringify(rows));
      const value = cell.binary ? packet.frame_rows[cell.box[1]]?.[cell.box[0]] : uniformValue(packet.frame_rows, cell.box);
      const admitted = bound && value === cell.actual && (!cell.binary?.projected
        || cell.binary.changes.every(({ box: [x, y], from }) => packet.frame_rows[y]?.[x] === from));
      return { admitted, reason: admitted ? 'current_cell_and_example_bound' : 'cell_or_example_changed' };
    },
    after(proposal, index, before, after, first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true, reason: 'official_boundary',
        sic_need: { id: proposal.needId, status: 'satisfied' } };
      const cell = proposal.route?.[index]?.cell ?? proposal.cell, expected = cell.expected;
      if (cell.binary) {
        const matched = followsBinaryEffect(proposal.field, cell.binary.changes, first, second);
        return { matched, seal_prefix: !matched || index + 1 >= proposal.actions.length,
          reason: matched ? 'observed_field_footprint_confirmed' : 'observed_field_footprint_contradicted' };
      }
      const matched = expected === null ? null : uniformValue(second, cell.box) === expected;
      return { matched, seal_prefix: !matched || index + 1 >= proposal.actions.length
        || !fieldUnchangedOutside(proposal.field, cell.box, first, second), reason: 'compare_local_cell_return' };
    },
    record(before, after, _command, first, second, proposal, index, frames) {
      const { field } = proposal, cell = proposal.route?.[index]?.cell ?? proposal.cell;
      const local = (index > 0 && state?.epoch === before.level_epoch ? state : null) ?? proposal.local;
      if (after.levels_completed > before.levels_completed) {
        transfer = { epoch: before.level_epoch, rule: local.rule, evidence: [local.firstRef, before.observation_ref, after.observation_ref],
          ...(local.alignmentProof ? { alignmentProof: local.alignmentProof } : {}) };
        const [left, top, right, bottom] = field;
        const bounds: NativeBox = [Math.max(0, left), Math.max(0, top), Math.min(first[0]!.length - 1, right), Math.min(first.length - 1, bottom)];
        const fieldEdits = cell.binary?.changes;
        const fieldBound = !!fieldEdits?.length && fieldEdits.every(({ box: [x, y], from, to }) => from !== to && first[y]?.[x] === from);
        const witness = observedCompletionFrame(frames, bounds, frame => cell.binary
          ? fieldBound && followsBinaryEffect(field, cell.binary.changes, first, frame)
          : cell.expected !== null && cell.expected !== cell.actual && uniformValue(frame, cell.box) === cell.expected
            && fieldUnchangedOutside(field, cell.box, first, frame));
        return { events: [], ...(witness ? { resolutionCompletion: witness, reviewEvidence: cell.binary
          ? 'The winning animation shows all the predicted field edits, with the other cells preserved.'
          : 'The winning animation shows the selected cell taking the value predicted by the examples, with the other cells preserved.' } : {}) };
      }
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [] };
      if (cell.binary && local.grouped) {
        const matched = followsBinaryEffect(field, cell.binary.changes, first, second);
        const grouped = { ...local.grouped, stopped: !matched };
        const effect = cell.binary.effect ?? (cell.binary.marked ? 'marked' : 'ordinary');
        if (matched) {
          if (effect === 'marked' || effect === 'ordinary') grouped[effect] = true;
          else grouped.confirmed = [...new Set([...(grouped.confirmed ?? []), effect])];
          grouped.confirmations = { ...grouped.confirmations, [effect]: after.observation_ref };
        }
        const { explanationContext: previousContext, ...remainingLocal } = local;
        const explanationContext = matched ? acquiredExplanationContext(proposal, index, before.observation_ref, after.observation_ref, local) : undefined;
        state = { ...remainingLocal, grouped, count: local.count + 1,
          ...(explanationContext ? { explanationContext } : {}), evidence: [...local.evidence.slice(-4), after.observation_ref] };
        const predicted = fieldChanges(cell.binary.changes, before.palette ?? []);
        return { events: [], reviewEvidence: matched ? `The predicted color changes appeared at ${predicted}. The rest of the field stayed the same.`
          : `The return differed from the predicted color changes at ${predicted} or changed another part of the field. SIC stopped this repair plan.` };
      }
      const value = uniformValue(second, cell.box);
      const outsideStayed = fieldUnchangedOutside(field, cell.box, first, second);
      const localRewrite = value !== null && value !== cell.actual && outsideStayed;
      const { explanationContext: previousContext, ...remainingLocal } = local;
      const explanationContext = localRewrite ? acquiredExplanationContext(proposal, index, before.observation_ref, after.observation_ref, local) : undefined;
      state = { ...remainingLocal, count: local.count + 1,
        ...(explanationContext ? { explanationContext } : {}), evidence: [...local.evidence.slice(-4), after.observation_ref],
        rejected: localRewrite ? local.rejected : [...local.rejected, cell.address + ',' + cell.actual],
        effects: localRewrite ? [...local.effects, { address: cell.address, from: cell.actual, to: value, ref: after.observation_ref }] : local.effects };
      const palette = before.palette ?? [];
      const [x, y] = cell.box;
      const observed = value === null ? `The cell at ${boardCell([x, y])} returned without a uniform color.`
        : value === cell.actual ? `The cell at ${boardCell([x, y])} stayed ${colorName(value, palette)}.`
          : `The cell at ${boardCell([x, y])} changed from ${colorName(cell.actual, palette)} to ${colorName(value, palette)}.`;
      const reviewEvidence = `${observed} ${outsideStayed ? 'The rest of the field stayed the same.' : 'Other parts of the field also changed.'}`;
      const focus = [{ box: cell.box, label: 'Tested cell' }, ...cell.sourcePoints.slice(0, 2)
        .map(point => ({ box: cellBox(point, proposal.local.size), label: 'Example cell' }))];
      const frameIndex = localRewrite ? frames.findIndex(frame => uniformValue(frame, cell.box) === value
        && fieldUnchangedOutside(field, cell.box, first, frame)) : -1;
      return { events: [], reviewEvidence,
        ...(localRewrite && cell.expected === null ? { resolutionFinding: { verdict: 'supported', observed: reviewEvidence } } : {}),
        ...(frameIndex < 0 ? {} : { resolutionAnimation: {
          frameIndex, bounds: encloseReturnRegions(cell.box, focus.slice(1).map(subject => subject.box)), focus, comparison: 'tracked_sites',
        } }),
      };
    },
    state: () => ({ state, transfer }),
    restore(value: NativeRecord) {
      state = structuredClone(value.state as State | null);
      transfer = structuredClone(value.transfer as Transfer | null) ?? null;
    },
  };
}
