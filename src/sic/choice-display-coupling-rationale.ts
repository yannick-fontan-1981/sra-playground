import type { NativeBox, NativePoint } from '../logos-engine/v6-native-types.ts';
import type { CascadeChoice, CascadeReading } from './logic-cascade.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, color, count, input, noun, pair, sentences, site, such, termList, type Clause } from './reasoning-english.ts';

const center = ([left, top, right, bottom]: NativeBox): NativePoint => [Math.floor((left + right) / 2), Math.floor((top + bottom) / 2)];
const at = (point: NativePoint) => site(point[0] + 1, point[1] + 1, 'pixel');
const controlAt = (box: NativeBox) => noun('control', { location: at(center(box)) });
const bit = (setting: number, index: number) => Boolean(setting & (1 << index));
const bits = (setting: number) => setting.toString(2).replaceAll('0', '').length;

export interface DisplayCascadePreviousChoice {
  readonly goalSetting: number;
  readonly nextSetting: number;
  readonly distance: number;
  readonly hypotheses: number;
  readonly sampleCount: number;
  readonly decisionRef: string;
  readonly returnRef: string;
}

export interface DisplayCascadeChoiceFacts extends CascadeChoice {
  readonly current: CascadeReading;
  readonly controls: readonly NativeBox[];
  readonly initial: number;
  readonly activeColor: number | null;
  readonly samples: readonly CascadeReading[];
  readonly signals: readonly { readonly box: NativeBox; readonly cell: NativePoint; readonly ports: readonly NativePoint[]; readonly output: NativePoint }[];
  readonly indicators: readonly { readonly box: NativeBox; readonly ink: number }[];
  readonly parallel: boolean;
  readonly previousChoice?: DisplayCascadePreviousChoice | null;
}

/** The weighted model chooses a goal setting; this command only flips one of
 * its differing controls. Keep those two predictions separate. */
export function displayCascadeDetailRationale(facts: DisplayCascadeChoiceFacts, evidence: readonly string[]) {
  const { ranking, current } = facts, selectedBox = facts.controls[facts.index];
  if (!selectedBox || current.controlInks.length !== facts.controls.length || !facts.indicators.length
    || facts.setting !== (current.setting ^ (1 << facts.index))
    || !bit(current.setting ^ ranking.goalSetting, facts.index)
    || bits(current.setting ^ ranking.goalSetting) !== facts.distance
    || ranking.nextClicks[0]?.index !== facts.index || ranking.nextClicks[0]?.setting !== facts.setting
    || ranking.nextClicks[0]?.seen !== facts.seen || facts.distance < 1
    || facts.predictedActivation < 0 || facts.predictedActivation > 1
    || Math.abs(ranking.preparationCost - 0.12 * (facts.distance - 1)) > 1e-10
    || Math.abs(ranking.score - (facts.predictedActivation - ranking.preparationCost)) > 1e-10
    || ranking.runner && ranking.runner.score > ranking.score) return;
  const control = controlAt(selectedBox), point = center(selectedBox);
  const terminal = facts.parallel
    ? termList(...facts.indicators.map(({ box }) => noun('indicator', { modifier: 'final', location: at(center(box)) })))
    : noun('indicator', { modifier: 'final', location: at(center(facts.indicators[0]!.box)) });
  const goal = noun('setting', { modifier: 'planned' });
  const nextActive = bit(facts.setting, facts.index);
  const changes = facts.controls.flatMap((box, index) => bit(current.setting ^ ranking.goalSetting, index)
    ? [{ index, box, active: bit(ranking.goalSetting, index) }] : []);
  const activate = changes.filter(change => change.active), reset = changes.filter(change => !change.active);
  const scaledActivation = Math.round(facts.predictedActivation * 100);
  const clauses: Clause[] = [];
  const previous = facts.previousChoice;
  const linkedPrevious = previous && evidence.includes(previous.decisionRef) && previous.returnRef === evidence[0]
    && previous.nextSetting === current.setting && facts.samples.some(sample => sample.setting === current.setting)
    ? previous : null;
  const inactive = facts.indicators.filter(indicator => indicator.ink === facts.initial);
  const changedPreparedGoal = !!linkedPrevious && linkedPrevious.distance > 1
    && linkedPrevious.goalSetting !== ranking.goalSetting;
  const reachedWithoutActivation = !!linkedPrevious && linkedPrevious.goalSetting === current.setting && inactive.length > 0;
  if (reachedWithoutActivation) clauses.push(
    action('reach', { subject: noun('click', { modifier: 'earlier' }), object: noun('setting', { modifier: 'planned' }), tense: 'past' }),
    action('remain', { subject: termList(...inactive.map(({ box }) => noun('indicator', { modifier: 'final', location: at(center(box)) }))),
      object: color(facts.initial), tense: 'past' }),
  );
  if (changedPreparedGoal || reachedWithoutActivation) {
    if (linkedPrevious!.sampleCount + 1 === facts.samples.length && linkedPrevious!.hypotheses > facts.hypotheses) clauses.push(
      action('reduce', { subject: noun('observation', { article: 'this' }),
        object: noun('count', { of: noun('hypothesis', { modifier: 'compatible', plural: true }) }), tense: 'past',
        origin: count('hypothesis', linkedPrevious!.hypotheses),
        destination: { preposition: 'to', term: count('hypothesis', facts.hypotheses) } }),
    );
    if (changedPreparedGoal) clauses.push(action('select', { subject: noun('comparison', { article: 'this' }),
      object: noun('setting', { article: 'a', modifier: 'different' }) }));
  }
  if (facts.hypotheses > 0 && facts.samples.length) clauses.push(action('fit', {
    subject: count('hypothesis', facts.hypotheses),
    object: count('observation', facts.samples.length, facts.samples.length, 'recorded'),
  }));
  clauses.push(
    action('compare', { subject: such('SIC'), object: count('setting', facts.settingsCompared, undefined, 'untested'), tense: 'past' }),
    action('project', { subject: facts.hypotheses ? count('hypothesis', facts.hypotheses, undefined, 'compatible') : noun('search'),
      object: noun('activation', { of: terminal }),
      instrument: noun('score', { article: 'a', modifier: 'internal', of: count('point', scaledActivation, 100) }),
      destination: { preposition: 'for', term: goal } }),
  );
  if (facts.distance > 1) clauses.push(action('reduce', {
    subject: noun('cost', { of: count('click', facts.distance - 1, undefined, 'additional') }),
    object: noun('score', { article: 'this', modifier: 'internal' }),
    destination: { preposition: 'by', term: count('point', Math.round(ranking.preparationCost * 100)) },
  }));
  const runner = ranking.runner;
  if (runner) clauses.push(action('rank', { subject: noun('comparison'), object: goal, state: 'first',
    instrument: ranking.score > runner.score ? noun('score', { modifier: 'higher', of: noun('comparison') })
      : facts.distance < runner.distance ? noun('cost', { modifier: 'lower', of: noun('preparation') })
        : noun('order', { of: noun('setting', { plural: true }) }) }));
  if (ranking.skippedInaccessible) clauses.push(
    action('have', { subject: count('setting', ranking.skippedInaccessible), object: noun('score', { modifier: 'higher' }) }),
    action('have', { subject: noun('setting', { article: 'these', plural: true }), object: noun('click', { article: 'a', modifier: 'available' }), negative: true }),
  );
  if (activate.length) clauses.push(action('activate', { subject: noun('plan'), object: termList(...activate.map(change => controlAt(change.box))) }));
  if (reset.length) clauses.push(action('return', { subject: noun('plan'), object: termList(...reset.map(change => controlAt(change.box))),
    destination: { preposition: 'to', term: color(facts.initial) } }));
  clauses.push(action('require', { subject: goal, object: count('click', facts.distance) }));
  const joint = facts.joint;
  if (joint?.required.includes(facts.index)) {
    if (!joint.fixed.some(t => t.index === facts.index && t.value === Number(nextActive))
      || joint.possible < facts.settingsCompared || joint.witness[facts.index] !== Number(nextActive)) return;
    clauses.push(action('require', { subject: count('setting', joint.possible, undefined, 'compatible'),
      object: noun('change', { article: 'a', of: control }) }));
  } else if (ranking.nextClicks.length > 1) clauses.push(ranking.nextClicks[0]!.seen !== ranking.nextClicks[1]!.seen
    ? action('rank', { subject: noun('search'), object: noun('setting', { modifier: 'new' }),
      destination: { preposition: 'before', term: noun('setting', { modifier: 'known' }) } })
    : action('rank', { subject: noun('order', { modifier: 'rightward', of: noun('control', { plural: true }) }),
      object: control, state: 'first', destination: { preposition: 'among', term: count('click', ranking.nextClicks.length, undefined, 'available') } }));
  clauses.push(action('reach', { subject: noun('click', { article: 'this' }), tense: 'can',
    object: facts.distance === 1 ? goal : noun('setting', { article: 'a', modifier: facts.seen ? 'known' : 'new' }),
    ...(facts.distance > 1 ? { purpose: action('prepare', { object: goal }) } : {}) }),
    action('remain', { subject: noun('activation', { of: terminal }), state: 'unconfirmed',
      destination: { preposition: 'for', term: goal } }));
  const nextInk = nextActive ? facts.activeColor : facts.initial;
  const change = action('change', { subject: control, origin: color(current.controlInks[facts.index]!),
    ...(nextInk === null ? {} : { destination: { preposition: 'to' as const, term: color(nextInk) } }) });
  const expected = sentences(check(change),
    ...(nextActive && nextInk === null ? [check(action('be', { subject: control, state: 'active' }))] : []),
    action('keep', { subject: noun('control', { modifier: 'other', plural: true }), object: noun('color', { modifier: 'current', plural: true }), tense: 'should' }),
    action('compare', { object: noun('signal', { modifier: 'intermediate', plural: true }),
      destination: { preposition: 'with', term: noun('value', { article: 'their', modifier: 'earlier', plural: true }) } }),
    action('compare', { object: terminal, destination: { preposition: 'with', term: noun('color', {
      article: facts.indicators.length > 1 ? 'their' : 'its', modifier: 'earlier', ...(facts.indicators.length > 1 ? { plural: true as const } : {}) }) } }),
    ...(facts.distance === 1 ? [check(action('activate', { subject: noun('setting', { article: 'this' }), object: terminal }))] : []));
  return choiceRationale('display_detail.projected_activation_and_next_control', sentences(...clauses),
    { ...facts, goalChanges: changes, nextActive, nextInk, internalScale: 100, scaledActivation,
      scaledPreparationCost: Math.round(ranking.preparationCost * 100), rankingUsesUnroundedScores: true,
      previousChoiceLinked: !!linkedPrevious, changedPreparedGoal, reachedWithoutActivation }, evidence, {
      goal: action('prepare', { object: goal, instrument: input(6, point) }), expected,
    });
}

export interface DisplaySpacingChoiceFacts {
  readonly spacing: null | { readonly period: number; readonly offset: number; readonly fromRight: boolean; readonly wanted: boolean };
  readonly repeated: boolean;
  readonly distance: number;
  readonly options: readonly { readonly index: number; readonly repeated: boolean; readonly distance: number }[];
  readonly coupled: boolean;
  readonly index: number;
  readonly controls: readonly NativeBox[];
  readonly controlInks: readonly number[];
  readonly receivers: readonly NativeBox[];
  readonly receiverInks: readonly number[];
  readonly initial: number;
}

/** The geometry is a reason to test a link, not proof of that link. The scored
 * periodic pattern is separate evidence and has a different next-step check. */
export function displaySpacingDetailRationale(facts: DisplaySpacingChoiceFacts, evidence: readonly string[]) {
  const box = facts.controls[facts.index];
  if (!box || facts.controls.length !== facts.controlInks.length || !facts.receivers.length
    || facts.receivers.length !== facts.receiverInks.length || !facts.options.some(option => option.index === facts.index)) return;
  const point = center(box), control = controlAt(box);
  const remote = noun('row', { modifier: 'separate', of: noun('indicator', { plural: true }), location: at(center(facts.receivers[0]!)) });
  const frequencies = facts.receiverInks.map(ink => facts.receiverInks.filter(value => value === ink).length);
  const minimumFrequency = Math.min(...frequencies);
  const nearest = facts.receivers.flatMap((receiver, index) => frequencies[index] === minimumFrequency
    && Math.abs(box[0] + box[2] - receiver[0] - receiver[2]) / 2 === facts.distance ? [index] : []);
  if (!nearest.length) return;
  const nearestIndex = nearest[0]!;
  const clauses: Clause[] = [];
  const spacing = facts.spacing;
  if (spacing) {
    const offset = spacing.fromRight ? facts.controls.length - 1 - facts.index : facts.index;
    const wanted = offset - spacing.offset >= 0 && (offset - spacing.offset) % spacing.period === 0;
    if (spacing.period < 1 || wanted !== spacing.wanted || (facts.controlInks[facts.index] !== facts.initial) === wanted) return;
    const first = spacing.fromRight ? facts.controls.length - 1 - spacing.offset : spacing.offset;
    if (!facts.controls[first]) return;
    clauses.push(action('support', { subject: noun('return', { modifier: 'successful' }), tense: 'past',
      object: noun('pattern', { modifier: 'periodic', of: noun('control', { modifier: 'active', plural: true }) }) }),
    action('begin', { subject: noun('pattern'), destination: { preposition: 'at', term: controlAt(facts.controls[first]!) } }),
    action('have', { subject: noun('pattern'), object: noun('control', { article: 'a', modifier: 'active' }),
      destination: { preposition: 'every', term: count('position', spacing.period) } }),
    action('differ', { subject: control, destination: { preposition: 'from', term: noun('pattern', { article: 'this' }) } }),
    action('rank', { subject: noun('order', { modifier: spacing.fromRight ? 'leftward' : 'rightward' }),
      object: noun('mismatch', { modifier: 'selected' }), state: 'first',
      origin: noun('edge', { modifier: spacing.fromRight ? 'rightmost' : 'leftmost' }),
      destination: { preposition: 'among', term: noun('mismatch', { modifier: 'available', plural: true }) } }),
    action(wanted ? 'activate' : 'return', { subject: noun('click', { article: 'this' }), object: control, tense: 'should',
      ...(!wanted ? { destination: { preposition: 'to' as const, term: color(facts.initial) } } : {}),
      purpose: action('restore', { object: noun('pattern', { article: 'this' }) }) }));
  } else {
    const compared = facts.options.filter(option => option.repeated === facts.repeated);
    if (facts.distance !== Math.min(...compared.map(option => option.distance))) return;
    if (facts.coupled) clauses.push(action('change', { subject: noun('click', { article: 'a', modifier: 'earlier' }),
      object: pair(noun('control', { article: 'its' }), remote), tense: 'past' }));
    clauses.push(action('rank', { subject: noun('search'), object: noun('setting', { modifier: 'new' }),
      destination: { preposition: 'before', term: noun('setting', { modifier: 'repeated' }) } }),
    action('project', { subject: noun('click', { location: at(point) }), object: noun('setting', { article: 'a', modifier: facts.repeated ? 'repeated' : 'new' }) }),
    action('have', { subject: count('indicator', minimumFrequency, facts.receivers.length), object: noun('color', { ink: facts.receiverInks[nearestIndex]!, with: noun('occurrence', { modifier: 'fewest', plural: true }) }) }),
    action('rank', { subject: noun('click', { location: at(point) }), state: 'first',
      destination: { preposition: 'among', term: count('click', compared.length, undefined, 'compared') },
      instrument: noun('indicator', { modifier: 'nearest', location: at(center(facts.receivers[nearestIndex]!)) }) }),
    action('be', { subject: noun('distance', { article: 'this', modifier: 'horizontal' }), object: count('pixel', facts.distance) }));
    const ties = compared.filter(option => option.distance === facts.distance);
    if (ties.length > 1) clauses.push(action('rank', { subject: noun('order', { modifier: 'rightward', of: noun('control', { plural: true }) }),
      object: control, state: 'first', destination: { preposition: 'among', term: count('control', ties.length, undefined, 'tied') } }));
    clauses.push(action('test', { subject: noun('click', { article: 'this' }), object: noun('interaction', { article: 'a', modifier: 'possible', of: pair(control, remote) }) }));
  }
  const knownActive = facts.controlInks.find(ink => ink !== facts.initial);
  const wantedInk = spacing ? spacing.wanted ? knownActive : facts.initial : undefined;
  const expected = sentences(check(action('change', { subject: control, origin: color(facts.controlInks[facts.index]!),
    ...(wantedInk === undefined ? {} : { destination: { preposition: 'to' as const, term: color(wantedInk) } }) })),
    ...(spacing?.wanted && wantedInk === undefined ? [check(action('be', { subject: control, state: 'active' }))] : []),
    action('compare', { object: remote, destination: { preposition: 'with', term: noun('value', { article: 'its', modifier: 'earlier', plural: true }) } }));
  return choiceRationale(spacing ? 'display_detail.restore_periodic_switch_pattern' : 'display_detail.test_nearest_rare_indicator',
    sentences(...clauses), { ...facts, minimumFrequency, nearestReceivers: nearest, wantedInk: wantedInk ?? null }, evidence, {
      goal: action(spacing ? 'restore' : 'test', { object: spacing ? noun('pattern', { modifier: 'periodic' }) : noun('interaction'), instrument: input(6, point) }), expected,
    });
}
