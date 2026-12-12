import type { NativeBox, NativePoint } from '../logos-engine/v6-native-types.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, input, noun, pair, relate, sentences, site, such, termList, type Clause } from './reasoning-english.ts';
import type { SharedRelationClarityContext } from './shared-relation-clarity.ts';

export interface SharedRelationSettingFacts {
  readonly relation: string;
  readonly point: NativePoint;
  readonly switchBox: NativeBox;
  readonly sign: number;
  readonly samples: readonly [NativeBox, NativeBox];
}

export interface SharedRelationChoiceFacts {
  readonly selected: number;
  readonly mask: number;
  readonly flips: number;
  readonly sign: number;
  readonly pairs: number;
  readonly moved: number;
  readonly seated: number;
  readonly targets: number;
  readonly settings: readonly SharedRelationSettingFacts[];
  readonly positions: readonly NativePoint[];
  readonly expected: readonly NativePoint[];
  /** Observations retained by the acquisition witness consumed by this branch. */
  readonly learnedEvidence: readonly string[];
  readonly context?: SharedRelationClarityContext;
}

/** Explain the selected combination and its next control, without rerunning
 * the search or using the selected command's later return. */
export function sharedRelationChoiceRationale(facts: SharedRelationChoiceFacts, evidence: readonly string[]) {
  const selected = facts.settings[facts.selected];
  const colors = selected && /^(\d+),(\d+)$/.exec(selected.relation);
  if (!selected || !colors || selected.sign !== facts.sign) return;
  const left = Number(colors[1]), right = Number(colors[2]);
  const control = noun('control', { location: site(selected.point[0] + 1, selected.point[1] + 1, 'pixel') });
  const samples = pair(noun('sample', { ink: left }), noun('sample', { ink: right }));
  const pieces = pair(noun('piece', { ink: left, plural: true }), noun('piece', { ink: right, plural: true }));
  const { frameChange, unaccepted, reopened, frames } = facts.context ?? {};
  const at = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');
  const same = (a: NativePoint | undefined, b: NativePoint) => a?.[0] === b[0] && a[1] === b[1];
  const open = frames?.filter(({ room, point }) => !same(facts.positions[room], point)) ?? [];
  const restores = reopened && unaccepted && !frameChange && facts.flips === 1 && facts.mask === 1 << facts.selected
    && evidence[0] === reopened.currentRef && open.length > 0 && facts.seated === facts.targets
    && facts.targets === unaccepted.targets && frames?.length === facts.targets && reopened.filled.length === frames.length
    && frames.every(({ room, point }, i) => room === reopened.filled[i]?.room && same(reopened.filled[i]?.point, point)
      && facts.positions[room] && same(facts.expected[room], point));
  const clauses: Clause[] = [];
  if (!restores && facts.learnedEvidence.length) clauses.push(action('confirm', {
    subject: noun('return', { modifier: 'earlier' }),
    object: noun('position', { modifier: 'predicted', plural: true, of: noun('piece', { plural: true }) }),
    tense: 'past',
  }));
  if (restores) clauses.push(
    relate('but', action('be', { subject: count('frame', facts.targets, facts.targets, 'known'), state: 'occupied', tense: 'past' }),
      action('advance', { subject: noun('game'), tense: 'past', negative: true }), 'comma'),
    action('be', { subject: termList(...open.map(({ point }) => noun('frame', { location: at(point) }))), state: 'empty',
      destination: { preposition: 'after', term: noun('action', { modifier: 'last', evidenceActionRef: reopened.currentRef }) } }),
  );
  else if (unaccepted) clauses.push(
    action('be', { subject: count('frame', unaccepted.targets, unaccepted.targets, 'known'), state: 'occupied', tense: 'past',
      destination: { preposition: 'in', term: noun('return', { modifier: 'earlier' }) } }),
    action('advance', { subject: noun('counter', { of: noun('level') }), tense: 'past', negative: true,
      destination: { preposition: 'after', term: noun('return', { article: 'this' }) } }),
  );
  if (frameChange) clauses.push(
    action('include', { subject: noun('plan', { modifier: 'earlier' }), object: count('frame', frameChange.before.length, undefined, 'known'), tense: 'past' }),
    ...frameChange.added.map(({ point }) => action('reveal', { subject: noun('observation', { modifier: 'current' }),
      object: noun('frame', { modifier: 'additional', location: site(point[0] + 1, point[1] + 1, 'pixel') }) })),
  );
  clauses.push(
    action('show', { subject: noun('panel', { modifier: 'small' }), object: control,
      destination: { preposition: 'between', term: samples } }),
    action(facts.sign < 0 ? 'reduce' : 'increase', { subject: restores ? noun('control', { article: 'this' }) : input(6, selected.point), object: noun('separation'),
      destination: { preposition: 'between', term: pieces }, tense: 'may' }),
    action('share', { subject: count('pair', facts.pairs, undefined, 'neighboring'), object: noun('control', { article: 'this' }) }),
  );
  if (restores) {
    for (const { room, point } of open) clauses.push(action('return', {
      subject: noun('piece', { location: at(facts.positions[room]!) }), tense: 'should',
      destination: { preposition: 'to', term: noun('frame', { location: at(point) }) },
    }));
    clauses.push(action('fill', { subject: noun('plan', { modifier: 'shortest' }),
      object: count('frame', facts.targets, facts.targets, 'known'),
      destination: { preposition: 'in', term: count('change', facts.flips) }, tense: 'can' }));
  } else clauses.push(
    action('find', { subject: noun('search'), object: noun('plan', { article: 'a', of: count('change', facts.flips) }),
      tense: 'past', purpose: action('fill', { object: count('frame', facts.targets, facts.targets, 'known') }) }),
    action('require', { subject: noun('plan', { article: 'this' }), object: noun('change', { modifier: 'fewest', plural: true }),
      destination: { preposition: 'among', term: noun('plan', { modifier: 'compared', plural: true }) } }),
  );
  if (frames && frames.length === facts.targets && facts.flips > 1 && facts.seated < frames.length - open.length) {
    for (const { room, point } of frames) {
      const next = facts.expected[room];
      if (next && same(facts.positions[room], point) && !same(next, point)) clauses.push(
        action('move', { subject: noun('piece'), origin: noun('frame', { location: at(point) }), tense: 'should',
          manner: 'temporarily', destination: { preposition: 'to', term: at(next) } }));
    }
  }
  if (facts.flips > 1) clauses.push(action('rank', { subject: noun('order', { of: noun('panel') }),
    object: control, state: 'first', destination: { preposition: 'among', term: count('control', facts.flips, undefined, 'planned') } }));
  const expected = sentences(
    action('move', { subject: count('piece', facts.moved), tense: 'should',
      destination: { preposition: 'after', term: input(6, selected.point) } }),
    action('be', { subject: count('frame', facts.seated, facts.targets, 'known'), state: 'occupied', tense: 'should' }),
    ...(facts.seated === facts.targets ? [check(action('advance', { subject: noun('counter', { of: noun('level') }) }))] : []),
  );
  return choiceRationale(facts.sign < 0 ? 'relations.addressed_minimum_toggles_toward' : 'relations.addressed_minimum_toggles_apart',
    sentences(...clauses), { ...facts }, [...evidence, ...facts.learnedEvidence,
      ...(reopened ? [reopened.decisionRef] : []), ...(frameChange ? [frameChange.beforeRef, frameChange.afterRef] : []), ...(unaccepted ? [unaccepted.observationRef] : [])], {
      goal: action('fill', { subject: such('SIC'), object: count('frame', facts.targets, facts.targets, 'known') }),
      expected,
    });
}

