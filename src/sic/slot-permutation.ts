import { spatialPriority, type SpatialFocus } from './spatial-priority.ts';
import { ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { fitOrbit, measureOrbitField, orbitCycles, orbitRoute, orbitValues, type OrbitField, type OrbitOpening } from '../logos-engine/v6-orbit-constraints.ts';
import type { NativeBox, NativeCommand, NativeFamily, NativeObservation, NativePoint, NativeProgramHandle, NativeProposal, NativeRecord, NativeRecordResult } from '../logos-engine/v6-native-types.ts';
import { chooseLanding, landingModule } from './highlighted-route-card.ts';
import { sicNeedId } from './need-identity.ts';
import { maximumCommittedActions } from './plan-step.ts';
import { diagonalSlotContours, fitDisjointSlotCycles, measureBentSlotCycles, projectionWithinLimit, radialSlotPermutations } from './slot-field-transforms.ts';
import { observedCompletionFrame, observedTrackedRegions } from './completion-evidence.ts';
import { colorName } from './contact-discoveries.ts';
import type { SlotChoiceFacts } from './choice-family-rationales.ts';
import { slotStepChoice, type SlotRevision } from './choice-slot-step.ts';

export const slotPermutationId = 'sic_slot_permutation';
export const verifySlotPermutationId = 'sic_verify_slot_permutation';
export const learnSlotPermutationId = 'sic_learn_slot_permutation';
export const slotPermutationStrategies = {
  test_slot_permutation: 'Test how a visible control rearranges the slots',
  apply_slot_permutation: 'Apply a measured rearrangement toward the marked target',
  distinguish_slot_permutations: 'Retest on a different arrangement to distinguish possible effects',
} as const;

type Model = { key: NativePoint; permutations: number[][]; evidence: string; tried: string[] };
type State = { layout: string; models: Record<string, Model>; count: number; revision?: SlotRevision };
type Board = { positions: NativePoint[]; size: number; targetSlots: number[]; targetValues: [number, number][] };
type Track = { across: 0 | 1; lanes: number[]; indices: number[]; alternating: number[] };
type Geometry = { layout: string; tracks: Track[]; rings?: number[][]; radial?: number[][]; bent?: number[][]; diagonals?: number[][] };
type SlotAlternative = { id: string; applicability: 'applicable'; result: 'lower_priority'; reason: string };
type SlotLeg = { control: NativePoint; values: number[]; prediction: number[] | null; reviewSlot?: number };
type Proposal = NativeProposal & { local: State; board: Board; route: SlotLeg[]; needId: string };
const key = (value: unknown) => JSON.stringify(value);
const sortedControls = (scene: OrbitField) => [...scene.controls.values()].sort((a, b) => a.key[0] - b.key[0] || a.key[1] - b.key[1]);
const layoutKey = (epoch: number, scene: OrbitField) =>
  key([epoch, scene.positions, scene.size, [...scene.targets], sortedControls(scene).map(control => control.key)]);
const predict = (permutation: readonly number[], values: readonly number[]) => permutation.map(i => values[i]!);
const maxProjectedStates = 32 ** 3;
const maxMeasuredSlots = 128;

// This history only explains the next choice. It never supplies an operator,
// a search priority or an observation to the planner.
export function recordSlotRevision(local: State, leg: SlotLeg, positions: NativePoint[],
  actual: number[], model: Model): SlotRevision | undefined {
  const { control, prediction, values } = leg;
  const prior = local.models[key(control)];
  if (!model.evidence || key(control) !== key(model.key) || !actual.length || actual.length !== positions.length
    || values.length !== actual.length) return;
  if (prediction) {
    const i = prediction.findIndex((ink, index) => actual[index] !== ink);
    if (i < 0 || prediction.length !== actual.length || model.permutations.length || !prior?.evidence
      || prior.evidence === model.evidence || key(prior.key) !== key(control) || prior.permutations.length !== 1
      || key(predict(prior.permutations[0]!, values)) !== key(prediction)) return;
    return { layout: local.layout, control, point: positions[i]!, predicted: prediction[i]!, observed: actual[i]!,
      remaining: model.permutations.length, returnRef: model.evidence, measurements: [] };
  }
  const revision = local.revision;
  if (!revision || prior || revision.layout !== local.layout || model.permutations.length !== 1
    || key(predict(model.permutations[0]!, values)) !== key(actual)) return;
  return { ...revision, measurements: [...revision.measurements, { control, returnRef: model.evidence }] };
}

export function slotRevisionForChoice(local: State, ref: string, path: readonly NativePoint[] | null) {
  const r = local.revision;
  if (!r || r.layout !== local.layout || !ref || (r.measurements.at(-1) ?? r).returnRef !== ref) return;
  const matches = (control: NativePoint, source: string, remaining: number) => {
    const model = local.models[key(control)];
    return model && key(model.key) === key(control) && model.evidence === source && model.permutations.length === remaining;
  };
  if (!matches(r.control, r.returnRef, 0) || !r.measurements.every(m => matches(m.control, m.returnRef, 1))) return;
  return { ...r, path: path ?? [] };
}

export function nextSlotMatch(values: readonly number[], targets: ReadonlyMap<number, number>,
  permutations: readonly (readonly number[])[]) {
  let arrangement = values;
  for (const [index, permutation] of permutations.entries()) {
    arrangement = predict(permutation, arrangement);
    const match = [...targets].find(([slot, ink]) => values[slot] !== ink && arrangement[slot] === ink);
    if (!match) continue;
    const [target, ink] = match;
    let to = target;
    for (let remaining = index; remaining > 0; remaining--) to = permutations[remaining]![to]!;
    return { target, ink, from: permutations[0]![to]!, to, clicks: index + 1 };
  }
}

function slotShiftNeeded(values: readonly number[], prediction: readonly number[], targets: ReadonlyMap<number, number>,
  route: readonly (readonly number[])[]) {
  const later = route.slice(1);
  const without = later.reduce<readonly number[]>((word, move) => predict(move, word), values);
  const withClick = later.reduce<readonly number[]>((word, move) => predict(move, word), prediction);
  const affected = [...targets].find(([target, ink]) => withClick[target] === ink && without[target] !== ink);
  if (!affected) return undefined;
  const [target, ink] = affected;
  const slot = later.reduceRight((index, move) => move[index]!, target);
  return { slot, target, ink, without: without[target]! };
}

function slotLocation(positions: readonly NativePoint[], slot: number): string {
  const [column, row] = positions[slot]!;
  return `row ${row}, column ${column}`;
}

function slotBounds([column, row]: NativePoint, size: number): NativeBox {
  return [column, row, column + size - 1, row + size - 1];
}

function slotAlternative([column, row]: NativePoint, reason: string): SlotAlternative {
  return { id: `Click the control at row ${row}, column ${column}`, applicability: 'applicable', result: 'lower_priority', reason };
}

function explainMeasuredOpenings(openings: readonly OrbitOpening[], targetCount: number, selectedClicks: number) {
  const length = selectedClicks === 1 ? 'one click' : `${selectedClicks} clicks`;
  return openings.map(({ key, matching, clicks }) => {
    const effect = `After this click, ${matching} of ${targetCount} marked slots have the target color in the model.`;
    const comparison = clicks === selectedClicks
      ? `It can also match all marks in ${length}. SIC found the selected route first.`
      : `The search found no route within ${length} with this opening and the measured controls.`;
    return slotAlternative(key, `${effect} ${comparison}`);
  });
}

function explainSlotMove(leg: SlotLeg, targets: ReadonlyMap<number, number>, positions: readonly NativePoint[],
  size: number, palette: readonly string[], route: readonly number[][], model?: Model, trialReason?: string,
  choices: readonly SlotAlternative[] = [], rationaleEvidence: readonly string[] = [],
  selection?: SlotChoiceFacts['selection'], projected = false, openings?: readonly OrbitOpening[],
  revision?: ReturnType<typeof slotRevisionForChoice>) {
  const { values, prediction } = leg;
  const at = (slot: number) => slotLocation(positions, slot);
  const color = (ink: number) => colorName(ink, palette);
  const focus = (slot: number, label: string) => ({ label, box: slotBounds(positions[slot]!, size) });
  const evidence = model ? { primaryEvidence: model.evidence } : {};
  const comparison = choices.length ? { alternatives: choices } : {};
  const captured = { control: leg.control, alternatives: model?.permutations.length ?? 0,
    selection, projected, compared: openings };
  if (!prediction) {
    const alternatives = model?.permutations.map(permutation => predict(permutation, values)) ?? [];
    const slot = values.findIndex((_, i) => alternatives.some(option => option[i] !== alternatives[0]?.[i]));
    if (slot >= 0) {
      leg.reviewSlot = slot;
      const colors = [...new Set(alternatives.map(option => color(option[slot]!)))];
      return {
        ...evidence,
        choice: slotStepChoice({ ...captured, phase: 'distinguish', distinguishing: {
          position: positions[slot]!, colors: [...new Set(alternatives.map(option => option[slot]!))],
        } }, rationaleEvidence, model?.evidence),
        why: `${alternatives.length} rearrangements fit the earlier return for this control. They predict different colors at ${at(slot)} in the current layout.`,
        expected: `Check the color at ${at(slot)}. The candidate rearrangements predict ${colors.join(' or ')} there.`,
        boardFocus: [focus(slot, 'Slot that distinguishes the effects')],
      };
    }
    const [target, ink] = [...targets].find(([i, wanted]) => values[i] !== wanted)!;
    return {
      ...evidence,
      ...comparison,
      choice: slotStepChoice({ ...captured, phase: 'measure', target: positions[target]!, targetInk: ink }, rationaleEvidence, undefined, undefined, revision),
      why: `The mark at ${at(target)} needs ${color(ink)}. ${trialReason ?? 'SIC needs to measure what this control does on the current layout.'} Testing it can reveal a way to move colors toward their marks.`,
      expected: 'Compare the position of each color before and after the click.',
      boardFocus: [focus(target, 'Marked destination')],
    };
  }
  const matched = [...targets].filter(([slot, ink]) => prediction[slot] === ink).length;
  const previously = [...targets].filter(([slot, ink]) => values[slot] === ink).length;
  const match = nextSlotMatch(values, targets, route);
  const movement = match && match.from !== match.to && values[match.to] !== match.ink ? match : null;
  const needed = !movement ? slotShiftNeeded(values, prediction, targets, route) : undefined;
  const changed = prediction.findIndex((ink, slot) => values[slot] !== ink);
  const comparisonSlot = movement?.to ?? needed?.slot ?? (changed >= 0 ? changed : undefined);
  if (comparisonSlot !== undefined) leg.reviewSlot = comparisonSlot;
  const intermediate = comparisonSlot === undefined ? ''
    : movement ? ` This click brings ${color(movement.ink)} from ${at(movement.from)} to ${at(movement.to)}.`
      : ` This click is projected to change ${at(comparisonSlot)} from ${color(values[comparisonSlot]!)} to ${color(prediction[comparisonSlot]!)}.`;
  const sourceSlot = comparisonSlot === undefined ? undefined : route[0]?.[comparisonSlot];
  const progress = match
    ? `The shortest route using measured controls is projected to match the ${color(match.ink)} mark at ${at(match.target)} in ${match.clicks} ${match.clicks === 1 ? 'click' : 'clicks'}, counting this one.`
    : 'This click is part of the shortest measured route to the marked colors.';
  const finish = choices.length && match && match.clicks < route.length
    ? ` The complete route matches all ${targets.size} marked slots in ${route.length} clicks.` : '';
  const consequence = needed
    ? ` With only the later clicks, the model would leave ${color(needed.without)} at ${at(needed.target)}, which needs ${color(needed.ink)}.` : '';
  return {
    ...evidence,
    ...comparison,
    choice: slotStepChoice({ ...captured, phase: 'route', routeLength: route.length, targetCount: targets.size,
      matchesBefore: previously, matchesAfter: matched,
      movement: movement ? { from: positions[movement.from]!, to: positions[movement.to]!, ink: movement.ink,
        target: positions[movement.target]!, clicks: movement.clicks } : undefined,
      necessary: needed ? { target: positions[needed.target]!, wanted: needed.ink, without: needed.without } : undefined,
    }, rationaleEvidence, model?.evidence, model && match && comparisonSlot !== undefined && sourceSlot !== undefined ? {
      modelRef: model.evidence,
      source: { point: positions[sourceSlot]!, ink: values[sourceSlot]! },
      focus: { point: positions[comparisonSlot]!, before: values[comparisonSlot]!, predicted: prediction[comparisonSlot]! },
      marks: [...targets].map(([i, wanted]) => ({ point: positions[i]!, wanted, before: values[i]!, predicted: prediction[i]! })),
      milestone: { point: positions[match.target]!, wanted: match.ink, clicks: match.clicks },
    } : undefined, revision),
    why: `${progress}${finish}${intermediate}${consequence}${matched < previously
      ? ` The route temporarily reduces the number of matches from ${previously} to ${matched}.` : ''}`,
    expected: `${comparisonSlot === undefined ? '' : `Check for ${color(prediction[comparisonSlot]!)} at ${at(comparisonSlot)}. `}SIC expects ${matched} of ${targets.size} target colors in place after this click.`,
    ...(match ? { boardFocus: [
      ...(movement ? [focus(movement.from, 'Starting slot'), ...(movement.to === match.target ? [] : [focus(movement.to, 'Next slot')])] : []),
      ...(!movement && comparisonSlot !== undefined && comparisonSlot !== match.target
        ? [focus(comparisonSlot, 'Slot with a projected color change')] : []),
      focus(match.target, 'Marked destination'),
    ] } : {}),
  };
}

function visibleControlInputs(observation: NativeObservation): NativeCommand[] {
  return observation.entities.flatMap(entity => {
    if (entity.rectangular || entity.mask.length === 0 || entity.area < 4) return [];
    const [left, top, right, bottom] = entity.bbox;
    const distance = ([x, y]: NativePoint) => Math.abs(2 * x + left - right) + Math.abs(2 * y + top - bottom);
    const [x, y] = entity.mask.reduce((best, point) => distance(point) < distance(best) ? point : best);
    return [{ action_ref: 'ACTION6', data: { x: x + left, y: y + top } }];
  });
}

function distributedTracks(positions: readonly NativePoint[]): Track[] {
  const tracks: Track[] = [];
  for (const across of [0, 1] as const) {
    const along = across === 0 ? 1 : 0;
    const lines = new Map<number, number[]>();
    for (const [index, position] of positions.entries()) {
      const lane = lines.get(position[across]) ?? [];
      lane.push(index);
      lines.set(position[across], lane);
    }
    const profiles = new Map<string, { lanes: number[]; segments: number[][] }>();
    for (const [lane, indices] of [...lines].sort(([a], [b]) => a - b)) {
      indices.sort((a, b) => positions[a]![along] - positions[b]![along]);
      const coordinates = indices.map(i => positions[i]![along]);
      if (coordinates.length < 4) continue;
      const gaps = coordinates.slice(1).map((value, i) => value - coordinates[i]!);
      const pitch = Math.min(...gaps);
      const boundaries = [0, ...gaps.flatMap((gap, i) => gap > pitch ? [i + 1] : []), indices.length];
      if (boundaries.length < 3 || boundaries.slice(1).some((end, i) => end - boundaries[i]! < 2)) continue;
      const profile = profiles.get(key(coordinates)) ?? { lanes: [], segments: [] };
      profile.lanes.push(lane);
      profile.segments.push(indices);
      profiles.set(key(coordinates), profile);
    }
    for (const { lanes, segments } of profiles.values()) {
      if (lanes.length < 2) continue;
      tracks.push({ across, lanes, indices: segments.flat(),
        alternating: segments.flatMap((line, i) => i % 2 === 0 ? line : [...line].reverse()) });
    }
  }
  return tracks;
}

function latticeChain(positions: readonly NativePoint[]): number[] {
  const pitches = ([0, 1] as const).map(axis => {
    const values = [...new Set(positions.map(point => point[axis]))].sort((a, b) => a - b);
    return Math.min(...values.slice(1).map((value, i) => value - values[i]!));
  });
  if (pitches.some(value => !Number.isFinite(value))) return [];
  const [dx, dy] = pitches as [number, number];
  const byPoint = new Map(positions.map((point, i) => [key(point), i]));
  const neighbors = positions.map(([x, y]) => [[x - dx, y], [x + dx, y], [x, y - dy], [x, y + dy]].flatMap(point => {
    const index = byPoint.get(key(point));
    return index === undefined ? [] : [index];
  }));
  const ends = neighbors.flatMap((adjacent, i) => adjacent.length === 1 ? [i] : []);
  if (ends.length !== 2 || neighbors.some(adjacent => adjacent.length < 1 || adjacent.length > 2)) return [];
  const chain = [ends[0]!];
  while (chain.at(-1) !== ends[1]) {
    const next = neighbors[chain.at(-1)!]!.find(index => index !== chain.at(-2));
    if (next === undefined) return [];
    chain.push(next);
  }
  return chain.length === positions.length ? chain : [];
}

function slotContours(positions: readonly NativePoint[], tracks: readonly Track[]): number[][] {
  const chain = latticeChain(positions);
  return [...orbitCycles(positions), ...tracks.flatMap(track => [track.indices, track.alternating]), ...(chain.length ? [chain] : [])];
}

function fitSlotPermutations(before: readonly number[], after: readonly number[], geometry: Geometry,
  positions: readonly NativePoint[], targetSlots: readonly number[]) {
  if (before.length !== after.length || before.every((value, i) => value === after[i])) return [];
  if (geometry.bent?.length) {
    geometry.diagonals ??= diagonalSlotContours(positions);
    const single = fitOrbit(before, after, geometry.diagonals);
    const coupled = geometry.bent.filter(permutation => permutation.every((source, i) => before[source] === after[i]));
    const fitted = [...new Map([...single, ...coupled].map(permutation => [key(permutation), permutation])).values()];
    if (fitted.length) return fitted;
  }
  geometry.rings ??= slotContours(positions, geometry.tracks);
  const contour = fitOrbit(before, after, geometry.rings);
  if (contour.length && !geometry.radial) return contour;
  geometry.radial ??= radialSlotPermutations(positions, targetSlots);
  const radial = geometry.radial.filter(permutation => permutation.every((source, i) => before[source] === after[i]));
  const options = [...new Map([...contour, ...radial].map(permutation => [key(permutation), permutation])).values()];
  return options.length ? options : fitDisjointSlotCycles(before, after, positions, geometry.rings);
}

function prioritizeTrials(tracks: readonly Track[], focus: SpatialFocus, controls: ReturnType<typeof sortedControls>, models: State['models']) {
  const { size } = focus;
  const compare = spatialPriority(focus);
  const unmeasured = controls.filter(control => !models[key(control.key)])
    .sort((a, b) => compare(a.key, b.key));
  const first = unmeasured[0];
  if (!first) return null;
  const axis = (point: NativePoint) => {
    const alignments = new Set(tracks.filter(track => track.lanes.some(lane =>
      lane <= point[track.across] && point[track.across] < lane + size)).map(track => track.across));
    return alignments.size === 1 ? [...alignments][0]! : null;
  };
  const covered = Object.values(models).map(model => axis(model.key));
  const newAlignment = (point: NativePoint) => {
    const aligned = axis(point);
    return aligned !== null && !covered.includes(aligned);
  };
  const novel = unmeasured.find(control => newAlignment(control.key));
  const control = novel ?? first;
  const tied = unmeasured.some(candidate => candidate !== control && (!novel || newAlignment(candidate.key))
    && compare(candidate.key, control.key) === 0);
  const reason = novel
    ? `This control lines up with a ${axis(novel.key) === 0 ? 'column' : 'row'} of slots. SIC is starting with an alignment it has yet to test.`
    : unmeasured.length === 1 ? 'This is the only untested control on this layout.'
      : tied ? 'The closest controls tie. SIC uses column and then row to break the tie.'
      : 'This untested control is closest to the average position of the marks.';
  const choices = unmeasured.filter(candidate => candidate !== control).slice(0, 3).map(candidate => {
    const comparison = novel && !newAlignment(candidate.key)
      ? 'SIC prioritizes the control with a visible alignment it has yet to test.'
      : compare(control.key, candidate.key) < 0 ? 'The selected control is closer to the average position of the marks.'
      : 'At equal distance, SIC uses column and then row to break the tie.';
    return slotAlternative(candidate.key, `Its effect is still open. ${comparison}`);
  });
  return { control, reason, choices, selection: { novelAlignment: !!novel, axis: axis(control.key),
    unmeasured: unmeasured.length, order: 'target_distance' as const, focus, covered,
    alternatives: unmeasured.filter(candidate => candidate !== control).map(candidate => ({
      point: candidate.key, newAlignment: newAlignment(candidate.key),
    })),
  } };
}

export function createSicVerifySlotPermutation(family = verifySlotPermutationId, transferObservedPermutation = false): NativeFamily<Proposal> {
  const learns = family === learnSlotPermutationId;
  let state: State | null = null;
  let decide: NativeProgramHandle | undefined;
  let geometry: Geometry | null = null;
  let retained: { epoch: number; refs: string[] } | null = null;
  type Success = { epoch: number; score: number; ref: string; measured: string };
  let success: Success | null = null;
  const witness = (o: NativeObservation) => {
    if (!success || success.epoch + 1 !== o.level_epoch || success.score !== o.levels_completed) return null;
    return { status: 'conditional_acquired_continuation', observation_ref: o.observation_ref,
      score: success.score, success_ref: success.ref, source_kind: family,
      evidence_refs: [success.measured, success.ref] };
  };
  return {
    id: family,
    retainedSuccessWitness: witness,
    acquiredContinuationWitness(p, o) {
      const prior = witness(o);
      if (!prior || p.binding?.observation_ref !== o.observation_ref ||
          p.binding.level_epoch !== o.level_epoch || p.kind !== family ||
          !p.route.length || !p.board.targetValues.some(([index, ink]) => p.route[0]!.values[index] !== ink)) return null;
      const models = Object.values(p.local.models);
      if (models.some(m => !m.permutations.length)) return null;
      return { ...prior, evidence_refs: [...prior.evidence_refs, ...models.map(m => m.evidence)],
        current_slots: p.board.positions.length, targets: p.board.targetValues.length,
        local_controls: models.length, predicted: !!p.route[0]!.prediction };
    },
    async attachPrograms(registry) {
      decide = await registry.registerProgram(chooseLanding, {}, await landingModule());
    },
    async propose(observation, rows, _inputs, remaining, execution) {
      if (remaining < 1 || !observation.available_action_refs.includes('ACTION6')) return null;
      const scene = measureOrbitField(observation, visibleControlInputs(observation));
      if (!scene || scene.positions.length > maxMeasuredSlots || scene.targets.size > 3) return null;
      const { positions, size, targets } = scene, controls = sortedControls(scene);
      const targetSlots = [...targets.keys()];
      const layout = layoutKey(observation.level_epoch, scene);
      if (geometry?.layout !== layout) geometry = { layout, tracks: distributedTracks(positions) };
      const extended = positions.length > 64 || positions.length ** targets.size > maxProjectedStates;
      if (extended && !(geometry.radial ??= radialSlotPermutations(positions, targetSlots)).length
        && !(geometry.bent ??= measureBentSlotCycles(positions, targetSlots)).length) return null;
      const { tracks } = geometry;
      if (controls.length > (tracks.length ? 32 : 8)) return null;
      let local: State = state?.layout === layout ? state : { layout, models: {}, count: 0 };
      if (local.count >= 32) return null;
      const values = orbitValues(rows, positions, size);
      if (!values.length || [...targets].every(([i, color]) => values[i] === color)) return null;
      const recalled = transferObservedPermutation && retained?.epoch === observation.level_epoch - 1 ? retained : null;
      if (learns && !recalled && !local.count) {
        const evidence = await execution?.readPriorClickScene?.((first, previous, action) => {
          const prior = measureOrbitField(previous, visibleControlInputs(previous));
          const point: NativePoint = [action.data.x!, action.data.y!];
          if (!prior || key(prior.positions) !== key(positions) || prior.size !== size || key([...prior.targets]) !== key([...targets])
            || !prior.controls.has(key(point)) || !scene.controls.has(key(point))) return null;
          const before = orbitValues(first, positions, size);
          if (key(before) === key(values)) return null;
          const permutations = fitSlotPermutations(before, values, geometry!, positions, targetSlots);
          return permutations.length === 1 ? { point, before, permutations } : null;
        });
        if (!evidence || evidence.afterRef !== observation.observation_ref || evidence.levelEpoch !== observation.level_epoch) return null;
        const { point, before, permutations } = evidence.scene;
        local = { layout, count: 1, models: { [key(point)]: { key: point, permutations, evidence: evidence.afterRef, tried: [key(before)] } } };
      }
      const operators = new Map(Object.entries(local.models).flatMap(([ref, model]) =>
        model.permutations.length === 1 ? [[ref, { key: model.key, permutation: model.permutations[0]! }] as const] : []));
      const openings: OrbitOpening[] = [];
      const searched = !extended || projectionWithinLimit(targets, operators.values(), maxProjectedStates);
      const path = searched
        ? orbitRoute(values, targets, operators, Math.min(remaining, 32 - local.count), openings) : null;
      const next = path?.length ? scene.controls.get(key(path[0])) : null;
      if (learns && !recalled && !next) return null;
      const unmeasured = prioritizeTrials(tracks, { origins: targetSlots.map(i => positions[i]!), size }, controls, local.models);
      const arrangement = key(values);
      const ambiguous = controls.find(control => {
        const model = local.models[key(control.key)];
        return model && model.permutations.length > 1 && !model.tried.includes(arrangement)
          && new Set(model.permutations.map(permutation => key(predict(permutation, values)))).size > 1;
      });
      const ref = observation.observation_ref;
      const evidence: [string, ...string[]] = [ref, ...new Set([...(recalled?.refs ?? []), ...Object.values(local.models).map(model => model.evidence)])];
      const trial = unmeasured?.control ?? ambiguous;
      const mode = execution?.reasoningMode ?? (next ? 'solving' : 'exploration');
      const facts = { routeSupported: !!next, eligibleProbe: !!trial, knownInteraction: false, mode };
      const decision = await decide?.run({ situation: facts }, { signal: execution?.signal });
      const strategy = decision?.result;
      if (!decision || (strategy !== 'P07' && strategy !== 'P05')) return null;
      const control = strategy === 'P07' ? next : trial;
      if (!control) return null;
      const phase = strategy === 'P07' ? 'apply_slot_permutation' : unmeasured ? 'test_slot_permutation' : 'distinguish_slot_permutations';
      const label = slotPermutationStrategies[phase], parent = 'G_official_completion';
      const goal = { kind: 'match_visible_marked_slots', scope: ref.split(':revision:', 1)[0]!, subjects: ['marked_slot_field'],
        parentObjective: parent, satisfactionContract: 'observe_official_progress_after_matching_marked_slots' };
      const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence };
      const id = `${learns ? family : 'slot-permutation'}:${need.id}`;
      const [x, y] = control.key, command = { action_ref: 'ACTION6', data: { x, y } }, actions = [command];
      const pointBinding = await ObservedInputDomain.makeLocusWitness(observation, rows, control.key, { reason: label, evidence });
      const operator = operators.get(key(control.key));
      const prediction = operator ? predict(operator.permutation, values) : null;
      const route: SlotLeg[] = [{ control: control.key, values, prediction }];
      const palette = observation.palette ?? [];
      const permutations = strategy === 'P07' ? path!.map(target => operators.get(key(target))!.permutation) : [];
      const choices = phase === 'test_slot_permutation' ? unmeasured?.choices
        : phase === 'apply_slot_permutation' ? explainMeasuredOpenings(openings, targets.size, permutations.length) : undefined;
      const steps = [{ action: command, expected_after: prediction, point_binding: pointBinding,
        resolutionExplanation: explainSlotMove(route[0]!, targets, positions, size, palette, permutations,
          local.models[key(control.key)], phase === 'test_slot_permutation' ? unmeasured?.reason : undefined, choices,
          evidence, phase === 'test_slot_permutation' ? unmeasured?.selection : undefined, false, openings,
          searched ? slotRevisionForChoice(local, ref, path) : undefined) }];
      if (strategy === 'P07') for (const target of path!.slice(1, maximumCommittedActions)) {
        const next = operators.get(key(target)), previous = route.at(-1)!.prediction;
        if (!next || !previous) break;
        const [x, y] = target;
        const action = { action_ref: 'ACTION6', data: { x, y } };
        const witness = key(target) === key(control.key) ? pointBinding
          : await ObservedInputDomain.makeLocusWitness(observation, rows, target, { reason: label, evidence });
        const prediction = predict(next.permutation, previous);
        route.push({ control: target, values: previous, prediction });
        actions.push(action);
        steps.push({ action, expected_after: prediction, point_binding: witness,
          resolutionExplanation: explainSlotMove(route.at(-1)!, targets, positions, size, palette,
            permutations.slice(route.length - 1), local.models[key(target)], undefined, [], evidence, undefined, true) });
      }
      const moving = operator?.permutation.flatMap((from, to) => from === to ? [] : [to]) ?? [];
      const distributed = tracks.find(track => track.indices.length === moving.length && track.indices.every(i => moving.includes(i)));
      const slot = (i: number) => slotBounds(positions[i]!, size);
      const targetColors = new Set(targets.values());
      const motion = (distributed || geometry.radial?.length) && operator ? moving.flatMap(to => {
        const from = operator.permutation[to]!;
        return values[from] !== values[to] && targetColors.has(values[from]!) ? [{ source: slot(from), destination: slot(to) }] : [];
      }).slice(0, 3) : [];
      const situation = distributed && next ? `This control rearranges ${moving.length} slots across ${distributed.lanes.length} lines. ${path!.length} moves remain.`
        : strategy === 'P07' ? `The measured rearrangements give a route in ${path!.length} moves.` : label;
      return { status: 'proposed', kind: family, actions, local, route,
        board: { positions, size, targetSlots, targetValues: [...targets] }, needId: need.id, steps,
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true,
          situation: facts },
        sicSituationCard: { strategy, need: 'Bring the marked slots to their displayed target colors', mode,
          situation,
          agenda: [], evidence, triggerCard: decision.receipt.workflow,
          ...(recalled && !local.count ? { newLevelConfiguration: 'Measure the permutations of the controls on the current slot layout' } : {}),
          control: control.box, distance: strategy === 'P07' ? path!.length : null,
          targets: targetSlots.map(slot), ...(motion.length ? { motion } : {}) },
        question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${parent}`] }],
        sicLocalDecision: { strategy, objective: { id, label, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, packet, observation) {
      const { positions, size } = proposal.board;
      const field = index > 0 ? measureOrbitField(observation, visibleControlInputs(observation)) : null;
      const admitted = index === 0 ? proposal.binding?.observation_ref === observation.observation_ref
        : !!field && proposal.binding?.level_epoch === observation.level_epoch
          && layoutKey(observation.level_epoch, field) === proposal.local.layout
          && key(orbitValues(packet.frame_rows, positions, size)) === key(proposal.route[index]!.values);
      return { admitted, reason: admitted ? 'slot_permutation_bound' : 'slot_permutation_changed' };
    },
    after(proposal, index, before, after, _first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true,
        reason: 'official_boundary', sic_need: { id: proposal.needId, status: 'satisfied' } };
      const actual = orbitValues(second, proposal.board.positions, proposal.board.size);
      const { prediction } = proposal.route[index]!;
      const matched = prediction ? key(actual) === key(prediction) : null;
      return { matched, seal_prefix: !matched || index + 1 >= proposal.route.length, reason: matched === false ? 'slot_permutation_contradicted'
        : matched ? 'slot_permutation_confirmed' : 'observe_slot_rearrangement' };
    },
    record(before, after, _command, _first, second, proposal, index, frames = []) {
      if (transferObservedPermutation && after.levels_completed > before.levels_completed && proposal.route[index]?.prediction) {
        const proven = Object.values((state?.layout === proposal.local.layout ? state : proposal.local).models)
          .filter(model => model.permutations.length === 1).map(model => model.evidence);
        if (proven.length) retained = { epoch: before.level_epoch, refs: [...new Set(proven)].slice(-8) };
      }
      let result: NativeRecordResult = { events: [] };
      if (after.levels_completed > before.levels_completed) {
        const { positions, size, targetValues } = proposal.board;
        const leg = proposal.route[index];
        const prediction = leg?.prediction;
        success = null;
        if (prediction && positions.length && targetValues?.length && targetValues.every(([slot, color]) => prediction[slot] === color)
          && targetValues.some(([slot, color]) => leg.values[slot] !== color)) {
          const source = proposal.local.models[key(leg.control)];
          if (source?.permutations.length === 1 && after.levels_completed === before.levels_completed + 1 &&
              key(predict(source.permutations[0]!, leg.values)) === key(prediction)) {
            success = { epoch: before.level_epoch, score: after.levels_completed, ref: after.observation_ref, measured: source.evidence };
          }
          const boxes = positions.map(([x, y]): NativeBox => [x, y, x + size - 1, y + size - 1]);
          const completion = observedCompletionFrame(frames, encloseReturnRegions(boxes[0]!, boxes.slice(1)),
            frame => key(orbitValues(frame, positions, size)) === key(prediction));
          if (completion) {
            const n = targetValues.length;
            result = { events: [], reviewEvidence: n === 1 ? 'The marked slot reached its displayed target color after the rearrangement.'
              : `All ${n} marked slots reached their displayed target colors after the rearrangement.`,
              resolutionCompletion: completion };
          }
        }
      }
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) return result;
      const local = (index > 0 && state?.layout === proposal.local.layout ? state : null) ?? proposal.local;
      const { positions, size, targetSlots, targetValues } = proposal.board;
      const { control, values, prediction, reviewSlot } = proposal.route[index]!;
      const actual = orbitValues(second, positions, size);
      const prior = local.models[key(control)];
      let permutations: number[][] = [];
      if (prediction && key(prediction) === key(actual) && key(values) !== key(actual)) {
        permutations = prior?.permutations ?? [];
      } else if (actual.length) {
        if (geometry?.layout !== local.layout) geometry = { layout: local.layout, tracks: distributedTracks(positions) };
        const possible = fitSlotPermutations(values, actual, geometry, positions, targetSlots);
        permutations = prior ? possible.filter(option => prior.permutations.some(previous => key(previous) === key(option))) : possible;
      }
      if (!permutations.length || (prediction && key(actual) !== key(prediction))) success = null;
      const model = { key: control, permutations, evidence: after.observation_ref, tried: [...(prior?.tried ?? []), key(values)] };
      const revision = recordSlotRevision(local, proposal.route[index]!, positions, actual, model);
      state = { layout: local.layout, models: { ...local.models, [key(control)]: model }, count: local.count + 1,
        ...(revision ? { revision } : {}) };
      if (result.resolutionCompletion || !actual.length) return result;
      const changedSlots = actual.flatMap((ink, i) => values[i] !== ink ? [i] : []);
      const changed = changedSlots.length;
      const palette = after.palette ?? before.palette ?? [];
      const received = reviewSlot === undefined ? '' : `The slot at ${slotLocation(positions, reviewSlot)} ${values[reviewSlot] === actual[reviewSlot]
        ? `still shows ${colorName(actual[reviewSlot]!, palette)}`
        : `changed from ${colorName(values[reviewSlot]!, palette)} to ${colorName(actual[reviewSlot]!, palette)}`}.`;
      const matches = targetValues.filter(([slot, ink]) => actual[slot] === ink).length;
      const matchesBefore = targetValues.filter(([slot, ink]) => values[slot] === ink).length;
      const count = `The marked slots show ${matches} of ${targetValues.length} target colors${matches === matchesBefore
        ? ', as before' : `, compared with ${matchesBefore} before the click`}.`;
      const difference = prediction?.findIndex((ink, slot) => actual[slot] !== ink) ?? -1;
      const compatible = permutations.length === 1 ? 'One of the tested rearrangements fits all the observed positions.'
        : permutations.length ? `${permutations.length} tested rearrangements still fit all the observed positions.`
          : 'The observed positions rule out the rearrangements SIC tested.';
      const reviewEvidence = prediction ? key(prediction) === key(actual)
        ? [received, count, `Colors changed at ${changed} ${changed === 1 ? 'slot' : 'slots'} as projected.`].filter(Boolean).join(' ')
        : `At ${slotLocation(positions, difference)}, the model projected ${colorName(prediction[difference]!, palette)} and the return shows ${colorName(actual[difference]!, palette)}. ${count} SIC must check which rearrangement still fits.`
        : [received, changed ? `The click changed the colors at ${changed} ${changed === 1 ? 'slot' : 'slots'}.`
          : 'The returned colors stayed in the same positions.', changed || reviewSlot !== undefined ? compatible : ''].filter(Boolean).join(' ');
      const changedMark = changedSlots.find(slot => targetSlots.includes(slot));
      const shown = [...new Set([reviewSlot, changedMark, ...changedSlots, targetSlots[0]])]
        .filter((slot): slot is number => slot !== undefined).slice(0, 2);
      const focus = shown.map(slot => ({
        label: `${targetSlots.includes(slot) ? 'Marked slot' : 'Color slot'} at ${slotLocation(positions, slot)}`,
        box: slotBounds(positions[slot]!, size),
      }));
      const animation = observedTrackedRegions(frames, second, focus);
      if (prediction) return { ...result, reviewEvidence, ...(animation ? { resolutionAnimation: animation } : {}) };
      const verdict = !changed ? 'undecided' : permutations.length === 1 ? 'supported'
        : prior && !permutations.length ? 'refuted' : 'undecided';
      return { ...result, reviewEvidence, resolutionFinding: { verdict, observed: reviewEvidence },
        ...(animation ? { resolutionAnimation: animation } : {}) };
    },
    state: () => ({ state, ...(success ? { success } : {}), ...(retained ? { retained } : {}) }),
    restore(value: NativeRecord) {
      state = structuredClone(value.state as State | null);
      success = structuredClone((value.success ?? null) as Success | null);
      retained = structuredClone((value.retained ?? null) as typeof retained);
    },
  };
}
