import { observeIntervention, testPersistence, assessPersistence, type Intervention, type PersistenceTest } from './selective-dependence.ts';
import { ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import type { NativeBox, NativeCommand, NativeFamily, NativeObservation, NativePoint, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { observedCompletionFrame, observedSettledRegions, observedTrackedRegions } from './completion-evidence.ts';
import { sicNeedId } from './need-identity.ts';
import { catalogueRecallRationale } from './choice-recalled-rationales.ts';
import { visibleConfigurationChoiceRationale } from './choice-visible-configuration-rationale.ts';

export const visibleConfigurationCoverageId = 'sic_cover_visible_configurations';
export const visibleConfigurationStrategies = {
  cover_next_configuration: 'Change one factor to reach an unvisited configuration',
  test_visible_factor_cycle: 'Test the next value of a newly encountered factor',
} as const;

type Factor = { box: NativeBox; values: number[]; active: number; swatches: { box: NativeBox; value: number }[] };
type Card = { box: NativeBox; values: number[]; border: number };
type Catalogue = { factors: Factor[]; cards: Card[]; current: number[]; visited: string[] };
type FactorEvidence = { values: number[]; input: string; ref: string };
type Calibration = { intervention?:Intervention; epoch: number; factors: FactorEvidence[]; visitedBorder: number };
type Witness = { epoch: number; factors: FactorEvidence[]; visitedBorder: number; boundary: string };
type Choice = { viaCoverage?: boolean; factor: number; expected: number[]; target: Card; distance: number; nearestCards: number };
type Proposal = NativeProposal & { dependence?:PersistenceTest; choice: Choice; current: Catalogue; needId: string };

const key = (values: readonly number[]) => values.join(',');
const width = (box: NativeBox) => box[2] - box[0] + 1;
const height = (box: NativeBox) => box[3] - box[1] + 1;
const center = ([left, top, right, bottom]: NativeBox): NativePoint => [Math.floor((left + right) / 2), Math.floor((top + bottom) / 2)];
const inside = ([left, top, right, bottom]: NativeBox, [x, y]: NativePoint) => left <= x && x <= right && top <= y && y <= bottom;

function groups<T>(items: readonly T[], signature: (item: T) => string): T[][] {
  const result = new Map<string, T[]>();
  for (const item of items) {
    const id = signature(item);
    const matching = result.get(id) ?? [];
    matching.push(item);
    result.set(id, matching);
  }
  return [...result.values()];
}

function hasBorder(rows: NativeRows, [left, top, right, bottom]: NativeBox, value: number): boolean {
  if (left < 0 || top < 0 || right >= rows[0]!.length || bottom >= rows.length) return false;
  for (let x = left; x <= right; x++) if (rows[top]![x] !== value || rows[bottom]![x] !== value) return false;
  for (let y = top + 1; y < bottom; y++) if (rows[y]![left] !== value || rows[y]![right] !== value) return false;
  return true;
}

function readFactors(observation: NativeObservation, rows: NativeRows): Factor[][] {
  const squares = observation.entities.filter(part => width(part.bbox) === height(part.bbox));
  const controls = squares.flatMap(part => {
    const box = part.bbox, [, , , b] = box, size = width(box);
    if (size < 5 || size > rows[0]!.length / 3) return [];
    if (!hasBorder(rows, box, part.palette_value)) return [];
    const [x, y] = center(box), active = rows[y]![x]!;
    const swatches = squares.filter(other => other.rectangular && width(other.bbox) >= 2 && width(other.bbox) < size / 2
      && other.bbox[0] >= box[0] && other.bbox[2] <= box[2] && other.bbox[1] > b + 1 && other.bbox[1] - b < size);
    const legend = groups(swatches, item => key([item.bbox[1], width(item.bbox)]))
      .filter(group => group.length >= 2 && group.length <= 4 && new Set(group.map(item => item.palette_value)).size === group.length);
    if (legend.length !== 1) return [];
    const ordered = legend[0]!.sort((a, z) => a.bbox[0] - z.bbox[0]);
    const values = ordered.map(item => item.palette_value);
    const legendSwatches = ordered.map(item => ({ box: item.bbox, value: item.palette_value }));
    return values.includes(active) ? [{ box, values, active, swatches: legendSwatches }] : [];
  });
  const outer = groups(controls, factor => key(center(factor.box)))
    .map(matches => matches.sort((a, b) => width(b.box) - width(a.box))[0]!);
  return groups(outer, factor => key([factor.box[1], width(factor.box)]))
    .filter(group => group.length >= 2 && group.length <= 4)
    .map(group => group.sort((a, b) => a.box[0] - b.box[0]));
}

export function readCatalogue(observation: NativeObservation, rows: NativeRows, visitedBorder: number | null = null): Catalogue | null {
  if (!observation.available_action_refs.includes('ACTION6')) return null;
  const candidates = readFactors(observation, rows).flatMap(factors => {
    const count = factors.reduce((total, factor) => total * factor.values.length, 1);
    if (count > 64) return [];
    const rectangles = observation.entities.filter(part => height(part.bbox) >= 3 && height(part.bbox) < width(factors[0]!.box) / 2
      && width(part.bbox) >= factors.length + 2 && part.bbox[1] > factors[0]!.box[3]
      && hasBorder(rows, part.bbox, part.palette_value));
    return groups(rectangles, part => key([width(part.bbox), height(part.bbox)]))
      .filter(group => group.length === count).flatMap(group => {
        const strips = group.map(part => {
          const [, y] = center(part.bbox);
          return rows[y]!.slice(part.bbox[0] + 1, part.bbox[2]);
        });
        const slots: number[] = [], backing = new Set<number>();
        for (const [index, value] of strips[0]!.entries()) {
          if (strips.every(strip => strip[index] === value)) backing.add(value);
          else slots.push(index);
        }
        if (backing.size !== 1 || slots.length !== factors.length) return [];
        const cards: Card[] = group.map((part, index) => ({ box: part.bbox, border: part.palette_value,
          values: slots.map(slot => strips[index]![slot]!) }));
        const borders = new Set(cards.map(card => card.border));
        if (cards.some(card => card.values.some((value, i) => !factors[i]!.values.includes(value)))
          || new Set(cards.map(card => key(card.values))).size !== count || borders.size < 2 || borders.size > 3) return [];
        const current = factors.map(factor => factor.active);
        const active = cards.find(card => key(card.values) === key(current));
        if (!active || cards.filter(card => card.border === active.border).length !== 1) return [];
        return [{ factors, cards, current, visited: cards.filter(card => card === active || card.border === visitedBorder).map(card => key(card.values)) }];
      });
  });
  return candidates.length === 1 ? candidates[0]! : null;
}

function nextValue(factor: Factor, current: number): number {
  return factor.values[(factor.values.indexOf(current) + 1) % factor.values.length]!;
}

export function chooseConfiguration(scene: Catalogue): Choice | null {
  const visited = new Set(scene.visited);
  const unvisited = new Map(scene.cards.filter(card => !visited.has(key(card.values))).map(card => [key(card.values), card]));
  const queue = [{ values: scene.current, first: null as Pick<Choice, 'factor' | 'expected'> | null, distance: 0 }];
  const reached = new Set([key(scene.current)]);
  for (const { values, first, distance } of queue) {
    const target = unvisited.get(key(values));
    if (target && first) {
      const nearestCards = queue.filter(item => item.distance === distance && unvisited.has(key(item.values))).length;
      return { ...first, target, distance, nearestCards };
    }
    for (const [factor, control] of scene.factors.entries()) {
      const expected = values.map((value, index) => index === factor ? nextValue(control, value) : value);
      const signature = key(expected);
      if (reached.has(signature)) continue;
      reached.add(signature);
      queue.push({ values: expected, first: first ?? { factor, expected }, distance: distance + 1 });
    }
  }
  return null;
}

export function verifyChange(previous: Catalogue, next: Catalogue, expected: readonly number[]): boolean {
  return key(next.current) === key(expected)
    && previous.factors.every((factor, i) => key(next.factors[i]?.values ?? []) === key(factor.values))
    && next.visited.slice().sort().join(';') === [...new Set([...previous.visited, key(expected)])].sort().join(';');
}

function inputTargets(command: NativeCommand, box: NativeBox): boolean {
  const { x, y } = command.data;
  return command.action_ref === 'ACTION6' && typeof x === 'number' && typeof y === 'number' && inside(box, [x, y]);
}

function confirmsClosingVisit(scene: Catalogue, choice: Choice, rows: NativeRows, visitedBorder: number): boolean {
  const active = scene.cards.find(card => key(card.values) === key(scene.current));
  if (!active || !scene.factors.every((factor, index) => {
    const [x, y] = center(factor.box);
    return rows[y]?.[x] === choice.expected[index];
  })) return false;
  return scene.cards.every(card => hasBorder(rows, card.box, card === choice.target ? active.border : visitedBorder));
}

function explainCatalogueChoice(scene: Catalogue, choice: Choice, cycleSupport: FactorEvidence | null, evidence: readonly string[]) {
  const known = cycleSupport !== null;
  const factor = scene.factors[choice.factor]!;
  const from = factor.values.indexOf(factor.active) + 1;
  const to = factor.values.indexOf(choice.expected[choice.factor]!) + 1;
  const unseen = scene.cards.length - scene.visited.length;
  const clicks = choice.distance === 1 ? 'only one click' : `${choice.distance} clicks`;
  const distance = choice.viaCoverage || choice.nearestCards === 1 ? `The nearest unvisited card needs ${clicks}.`
    : `${choice.nearestCards} unvisited cards need ${clicks}. SIC tries the controls from left to right to choose among equally short routes.`;
  const facts = { visited: scene.visited.length, total: scene.cards.length, distance: choice.distance,
    ties: choice.nearestCards, ...(choice.viaCoverage ? { viaCoverage: true } : {}), factor: choice.factor, from: factor.active, to: choice.expected[choice.factor]!, cycle: factor.values,
    known, current: scene.current, expected: choice.expected, target: choice.target.values };
  return {
    choice: visibleConfigurationChoiceRationale({ ...facts, cycleSupport, controls: scene.factors, cards: scene.cards,
      visitedKeys: scene.visited }, evidence) ?? catalogueRecallRationale(facts, evidence),
    boardFocus: catalogueFocus(scene, choice),
    why: `${scene.visited.length} of ${scene.cards.length} cards are marked as visited, leaving ${unseen}. ${distance}${known ? '' : ' This control’s cycle has yet to be verified here.'}`,
    expected: `Control ${choice.factor + 1} should change from swatch ${from} to ${to}, leaving the other controls at their current values. ${choice.distance === 1
      ? 'The new combination’s card should join the visited set.' : 'This step reuses a card already marked as visited.'}`,
  };
}

function catalogueFocus(scene: Catalogue, choice: Choice) {
  const selected = scene.factors[choice.factor]!;
  const context = [...scene.factors.map(factor => factor.box), ...scene.cards.map(card => card.box)];
  return [
    { label: 'Selected control', box: selected.box },
    { label: 'Displayed cycle swatches', box: encloseReturnRegions(selected.swatches[0]!.box, selected.swatches.map(swatch => swatch.box)) },
    { label: 'Unvisited target card', box: choice.target.box },
    { label: 'Controls and catalogue', box: encloseReturnRegions(selected.box, context) },
  ];
}

function catalogueReturn(scene: Catalogue, next: Catalogue, choice: Choice) {
  const factor = next.factors[choice.factor]!;
  const swatch = factor.values.indexOf(factor.active) + 1;
  const change = `Control ${choice.factor + 1} reached swatch ${swatch}. The other controls kept their values.`;
  return next.visited.length > scene.visited.length ? `${change} The visited count rose from ${scene.visited.length} to ${next.visited.length} of ${next.cards.length}.`
    : `${change} This combination was already marked as visited.`;
}

function catalogueCompletion(scene: Catalogue, choice: Choice, border: number, frames: readonly NativeRows[]) {
  if (scene.visited.length !== scene.cards.length - 1 || key(choice.expected) !== key(choice.target.values)) return undefined;
  const regions = [...scene.factors.map(factor => factor.box), ...scene.cards.map(card => card.box)];
  const witness = observedCompletionFrame(frames, encloseReturnRegions(choice.target.box, regions),
    frame => confirmsClosingVisit(scene, choice, frame, border));
  return witness ? { events: [], resolutionCompletion: witness,
    reviewEvidence: `The winning animation shows the final listed combination active and the other ${scene.cards.length - 1} cards marked as visited.` } : undefined;
}

export type CatalogueAcquisition = { learned?: Calibration; witness?: Witness };

export function acquireCatalogueReturn(previousState: CatalogueAcquisition | undefined, before: NativeObservation, after: NativeObservation,
  command: NativeCommand, first: NativeRows, second: NativeRows, frames: readonly NativeRows[]): CatalogueAcquisition | undefined {
  const learned = previousState?.learned, witness = previousState?.witness;
  const calibration = learned?.epoch === before.level_epoch ? learned : null;
  const knownBorder = calibration?.visitedBorder ?? (witness?.epoch === before.level_epoch ? witness.visitedBorder : null);
  const current = readCatalogue(before, first, knownBorder);
  if (!current) return previousState;
  const previous = calibration?.factors ?? [];
  if (after.levels_completed > before.levels_completed) {
    if (knownBorder === null || previous.length < 2 || current.visited.length !== current.cards.length - 1) return previousState;
    const choice = chooseConfiguration(current);
    if (choice && key(choice.expected) === key(choice.target.values) &&
      (inputTargets(command, current.factors[choice.factor]!.box) || frames.some(frame => confirmsClosingVisit(current, choice, frame, knownBorder)))) {
      return { ...previousState, witness: { epoch: after.level_epoch, factors: previous, visitedBorder: knownBorder, boundary: after.observation_ref } };
    }
    return previousState;
  }
  let next = before.level_epoch === after.level_epoch ? readCatalogue(after, second, knownBorder) : null;
  if (!next) return previousState;
  const currentValues = next.current;
  const differences = current.current.flatMap((value, index) => value === currentValues[index] ? [] : [index]);
  if (differences.length !== 1) return previousState;
  const priorCard = next.cards.find(card => key(card.values) === key(current.current));
  if (!priorCard || next.cards.find(card => key(card.values) === key(currentValues))?.border === priorCard.border) return previousState;
  const border = knownBorder ?? priorCard.border;
  if (knownBorder === null) next = readCatalogue(after, second, border);
  if (!next) return previousState;
  const index = differences[0]!, factor = current.factors[index]!;
  if (next.current[index] !== nextValue(factor, factor.active) || !verifyChange(current, next, next.current)) return previousState;
  const intervention = observeIntervention(before.observation_ref,after.observation_ref,
    command.action_ref==='ACTION6'?'ACTION6:'+command.data.x+','+command.data.y:command.action_ref,current.current,next.current);
  return { ...previousState, learned: { intervention, epoch: before.level_epoch, visitedBorder: border, factors: [...previous.filter(entry => key(entry.values) !== key(factor.values)),
    { values: factor.values, input: command.action_ref, ref: after.observation_ref }] } };
}

export function projectRecalledCatalogue(transfer: CatalogueAcquisition, observation: NativeObservation, rows: NativeRows, remaining: number) {
  const { witness } = transfer;
  if (witness?.epoch !== observation.level_epoch) return null;
  const scene = readCatalogue(observation, rows, witness.visitedBorder);
  if (!scene || scene.cards.length - scene.visited.length > remaining) return null;
  const reused = witness.factors.filter(known => scene.factors.some(factor => key(factor.values) === key(known.values)));
  if (reused.length < 2 && witness.factors.filter(known => known.input === 'ACTION6').length < 2) return null;
  const choice = chooseConfiguration(scene);
  if (!choice) return null;
  const factor = scene.factors[choice.factor]!;
  const proof = [...new Set([...witness.factors, ...transfer.learned?.factors ?? []].map(item => item.ref))];
  const cycleSupport = [...witness.factors, ...transfer.learned?.factors ?? []].find(known => key(known.values) === key(factor.values)) ?? null;
  const novelty = cycleSupport === null;
  return { scene, choice, border: witness.visitedBorder, box: factor.box, point: center(factor.box), evidence: [...proof, witness.boundary],
    novelty, explanation: explainCatalogueChoice(scene, choice, cycleSupport, [observation.observation_ref, ...proof, witness.boundary]) };
}

export function checkRecalledCatalogue({ scene, choice, border }: NonNullable<ReturnType<typeof projectRecalledCatalogue>>,
  after: NativeObservation, rows: NativeRows) {
  const next = readCatalogue(after, rows, border);
  return next && verifyChange(scene, next, choice.expected) ? { matched: true, observed: catalogueReturn(scene, next, choice) } : { matched: false };
}

export function observeRecalledCatalogueCompletion({ scene, choice, border }: NonNullable<ReturnType<typeof projectRecalledCatalogue>>,
  frames: readonly NativeRows[]) {
  return catalogueCompletion(scene, choice, border, frames);
}

export function createSicVisibleConfigurationCoverage(): NativeFamily<Proposal> {
  let learned: Calibration | null = null;
  let witness: Witness | null = null;
  let stopped: number | null = null;
  return {
    id: visibleConfigurationCoverageId,
    observePublicOutcome(before, after, command, first, second, frames = []) {
      const retained = acquireCatalogueReturn({ ...(learned ? { learned } : {}), ...(witness ? { witness } : {}) },
        before, after, command, first, second, frames);
      learned = retained?.learned ?? null;
      witness = retained?.witness ?? null;
    },
    async propose(observation, rows, _inputs, remaining, execution) {
      if (remaining < 1 || stopped === observation.level_epoch) return null;
      const recalled = witness?.epoch === observation.level_epoch ? witness : null;
      const local = learned?.epoch === observation.level_epoch ? learned : null;
      const border = recalled?.visitedBorder ?? local?.visitedBorder;
      if(border===undefined)return null;
      const current = readCatalogue(observation, rows, border);
      if (!current) return null;
      const transferable = (recalled?.factors??[]).filter(known => current.factors.some(factor => key(factor.values) === key(known.values)));
      const clickEvidence = (recalled?.factors??[]).filter(known => known.input === 'ACTION6');
      const established = !!recalled && (transferable.length>=2||clickEvidence.length>=2);
      if (current.cards.length - current.visited.length > remaining) return null;
      const frame = execution?.relations;
      const active = frame?.mode === 'active' && frame.ref === observation.observation_ref;
      const selected = active ? frame.catalogue?.evaluation.selected : undefined;
      const target = selected && current.cards.find(card => key(card.values) === key(selected.edit.expected));
      const choice = selected && target
        ? { viaCoverage: true, factor: selected.edit.axis, expected: selected.edit.expected, target,
            distance: 1, nearestCards: frame!.catalogue!.evaluation.alternatives.length }
        : chooseConfiguration(current);
      if (!choice) return null;
      const factor = current.factors[choice.factor]!;
      const fact=local?.intervention;
      const dependence = active ? selected?.trial : !established && fact && choice.distance===1 && choice.factor!==fact.axis
        ? testPersistence(fact,observation.observation_ref,current.current,'ACTION6:'+center(factor.box).join(','),fact.axis)
        : undefined;
      if (selected && (!target || selected.edit.action !== 'ACTION6:'+center(factor.box).join(','))) return null;
      if (!established && !dependence)return null;
      const learnedHere = local?.factors ?? [];
      const observations = [...transferable, ...learnedHere];
      const cycleSupport = observations.find(entry => key(entry.values) === key(factor.values)) ?? null;
      const known = cycleSupport !== null;
      const strategy = known ? 'cover_next_configuration' : 'test_visible_factor_cycle', label = visibleConfigurationStrategies[strategy];
      const ref = observation.observation_ref, parent = 'G_official_completion';
      const support = transferable.length >= 2 ? observations : [...clickEvidence, ...observations];
      const evidence: [string, ...string[]] = [ref, ...new Set([...(established ? [recalled!.boundary] : []), ...(dependence ? [dependence.fact.before,dependence.fact.after] : []), ...support.map(entry => entry.ref)].filter(item => item !== ref))];
      const [x, y] = center(factor.box), action = { action_ref: 'ACTION6', data: { x, y } }, actions = [action];
      const pointBinding = await ObservedInputDomain.makeLocusWitness(observation, rows, [x, y], { reason: label, evidence });
      const goal = { kind: 'cover_displayed_tuple_catalogue', scope: ref.split(':revision:', 1)[0]!,
        subjects: ['visible_factor', 'unvisited_configuration'], parentObjective: parent,
        satisfactionContract: 'displayed_tuples_acquired_and_official_progress' };
      const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence };
      const id = `configuration-coverage:${need.id}`;
      return { status: 'proposed', kind: visibleConfigurationCoverageId, actions, choice, current, needId: need.id, ...(dependence?{dependence}:{}), ...(selected ? { relationSource: ref } : {}),
        steps: [{ action, point_binding: pointBinding, expected_after: choice.expected,
          resolutionExplanation: { ...explainCatalogueChoice(current, choice, cycleSupport, evidence), evidence } }],
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        sicSituationCard: { strategy, need: 'Visit the remaining configurations shown in the catalogue',
          situation: label, mode: known ? 'solving' : 'exploration', agenda: [], evidence, factor: factor.box,
          target: choice.target.box, visited: current.visited.length, total: current.cards.length },
        question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${parent}`] }],
        sicLocalDecision: { strategy, objective: { id, label, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label, preconditions: {},
          preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, _packet, observation) {
      const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref;
      return { admitted, reason: admitted ? 'displayed_factor_bound' : 'visible_catalogue_changed' };
    },
    after(proposal, _index, before, after, _first, second) {
      if (after.levels_completed > before.levels_completed) {
        return { matched: true, seal_prefix: true, reason: 'official_boundary', sic_need: { id: proposal.needId, status: 'satisfied' } };
      }
      const next = readCatalogue(after, second, witness?.epoch===before.level_epoch ? witness.visitedBorder : learned?.visitedBorder);
      const matched = !!next && verifyChange(proposal.current, next, proposal.choice.expected);
      return { matched, seal_prefix: true, reason: matched ? 'configuration_and_visit_confirmed' : 'visible_factor_prediction_contradicted' };
    },
    record(before, after, command, first, second, proposal, _index, frames) {
      const border = witness?.epoch===before.level_epoch ? witness.visitedBorder : learned?.visitedBorder;
      this.observePublicOutcome!(before, after, command, first, second, frames);
      const proof = border !== undefined && after.levels_completed > before.levels_completed
        ? catalogueCompletion(proposal.current, proposal.choice, border, frames) : undefined;
      const completion = proof && { ...proof, resolutionObservation: {
        schema: 'sic.catalogue-closure.v1', beforeRef: before.observation_ref, afterRef: after.observation_ref,
        frame: proof.resolutionCompletion.frameIndex, total: proposal.current.cards.length,
        visited: proposal.current.visited.length, expected: proposal.choice.expected, factor: proposal.choice.factor,
      } };
      if (before.level_epoch === after.level_epoch) {
        const next = readCatalogue(after, second, border);
        const verdicts=proposal.dependence && assessPersistence(proposal.dependence,next?.current,
          next?.current[proposal.choice.factor]===proposal.choice.expected[proposal.choice.factor]);
        if ((verdicts && verdicts.selective !== 'confirmed') || !next || !verifyChange(proposal.current, next, proposal.choice.expected)) {
          stopped = before.level_epoch;
          return {events:[],...(verdicts?{dependenceVerdicts:verdicts}:{})};
        }
        else {
          if (completion) return completion;
          const focus = catalogueFocus(proposal.current, proposal.choice);
          const animation = observedTrackedRegions(frames ?? [], second, focus) ?? observedSettledRegions(first, second, focus);
          return { events: [], ...(verdicts?{dependenceVerdicts:verdicts}:{}),reviewEvidence: catalogueReturn(proposal.current, next, proposal.choice),
            ...(animation ? { resolutionAnimation: animation } : {}) };
        }
      }
      return completion ?? { events: [] };
    },
    state: () => ({ learned, witness, stopped }),
    restore(value: NativeRecord) {
      learned = structuredClone((value.learned as Calibration | undefined) ?? null);
      witness = structuredClone((value.witness as Witness | undefined) ?? null);
      stopped = typeof value.stopped === 'number' ? value.stopped : null;
    },
  };
}
