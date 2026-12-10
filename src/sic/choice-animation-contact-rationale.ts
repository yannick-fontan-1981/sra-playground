import type { NativeBox, NativeCommand, NativeObservation, NativePoint } from '../logos-engine/v6-native-types.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, input, noun, pair, relate, sentences, site, such, termList, type Clause, type Term } from './reasoning-english.ts';
import type { CurveWitness, RegulatedChoice } from './regulated-transient-contact.ts';

export interface AnimationContactChoiceFacts {
  strategy: 'observe_transient_motion' | 'refine_transient_path' | 'test_transient_contact';
  point: NativePoint;
  source: NativeBox | null;
  peer: NativeBox | null;
  measuredFrameCount: number;
  tried: readonly NativePoint[];
  invitationPair?: readonly [NativeBox, NativeBox];
}

export type RegulatedContactChoiceFacts = RegulatedChoice & {
  measuredFrameCount: number;
  acquisitionEpoch: unknown;
  currentEpoch: number;
  adjustment: CurveWitness['controls'][string] | null;
  priorTrial: CurveWitness['animatedTrial'] | null;
  attempted: readonly string[];
  unconfirmedAim: CurveWitness['unconfirmedAim'] | null;
};

const pixel = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');
const center = ([l, t, r, b]: NativeBox): NativePoint => [Math.round((l + r) / 2), Math.round((t + b) / 2)];
const piece = (box: NativeBox, modifier?: 'moving' | 'stationary' | 'candidate') => noun('piece', { ...(modifier ? { modifier } : {}), location: pixel(center(box)) });
const setting = (value: number) => noun('setting', { of: count('pixel', value) });
const measuredModel = () => noun('model', { of: noun('motion', { modifier: 'measured' }) });
const command = (value: NativeCommand): Term | undefined => {
  const match = /^ACTION([1-7])$/.exec(value.action_ref);
  return match ? input(Number(match[1]), value.data?.x !== undefined && value.data?.y !== undefined
    ? [value.data.x, value.data.y] : undefined) : undefined;
};

function followMotion(source: NativeBox | null, target: NativeBox | null): Clause {
  return sentences(
    action('follow', { object: noun('piece', { modifier: 'moving' }),
      ...(source ? { origin: pixel(center(source)) } : {}),
      destination: { preposition: 'through', term: noun('animation') } }),
    target
      ? action('compare', { object: noun('endpoint', { article: 'its' }),
        destination: { preposition: 'with', term: piece(target, 'stationary') } })
      : action('compare', { object: noun('position', { modifier: 'initial', of: noun('piece', { modifier: 'moving' }) }),
        destination: { preposition: 'with', term: noun('position', { modifier: 'final', of: noun('piece', { modifier: 'moving' }) }) } }),
  );
}

/** Selected aim and measurements are supplied by the native branch before input.
 * No animation from the chosen command, legacy prose or game identifier is read. */
export function animationContactChoiceRationale(facts: AnimationContactChoiceFacts, evidence: readonly string[]) {
  const selected = input(6, facts.point);
  let why: Clause;
  if (facts.strategy === 'observe_transient_motion') {
    if (!facts.invitationPair) return;
    why = sentences(
      action('have', { subject: noun('pair', { modifier: 'unique', of: count('piece', facts.invitationPair.length, undefined, 'similar') }),
        object: noun('gap', { article: 'a' }), destination: { preposition: 'under', term: noun('point', { modifier: 'visible', location: pixel(facts.point) }) } }),
      action('test', { object: selected, purpose: check(action('move', { subject: noun('piece', { article: 'a' }),
        destination: { preposition: 'through', term: noun('gap') } })) }),
    );
  } else {
    if (!facts.source || !facts.peer || facts.measuredFrameCount < 1) return;
    const measured = action('show', { subject: noun('animation', { modifier: 'earlier' }), object: noun('motion'),
      origin: pixel(center(facts.source)), destination: { preposition: 'toward', term: piece(facts.peer, 'stationary') }, tense: 'past' });
    why = facts.strategy === 'test_transient_contact'
      ? sentences(measured, relate('because',
        action('test', { subject: selected, object: noun('contact'), destination: { preposition: 'with', term: piece(facts.peer, 'stationary') } }),
        action('predict', { subject: noun('route', { modifier: 'measured' }),
          content: action('reach', { subject: noun('piece', { modifier: 'moving' }), object: piece(facts.peer, 'stationary'), tense: 'may' }) })))
      : sentences(measured,
        action('test', { subject: selected, object: noun('route', { article: 'a', modifier: 'different' }),
          purpose: action('measure', { object: pair(noun('length', { of: noun('route') }), noun('endpoint', { of: noun('route') })) }) }));
  }
  return choiceRationale('animation_contact.' + facts.strategy, why, { ...facts }, evidence, {
    goal: check(action('reach', { subject: noun('piece', { modifier: 'moving' }),
      object: facts.peer ? piece(facts.peer, 'stationary') : noun('piece', { modifier: 'other' }) })),
    expected: facts.strategy === 'observe_transient_motion'
      ? sentences(check(action('move', { subject: noun('piece', { article: 'a' }),
        destination: { preposition: 'during', term: noun('animation') } })), followMotion(facts.source, facts.peer))
      : facts.strategy === 'refine_transient_path'
      ? sentences(followMotion(facts.source, facts.peer),
        action('compare', { object: noun('length', { of: noun('route', { modifier: 'returned' }) }),
          destination: { preposition: 'with', term: noun('length', { of: noun('route', { modifier: 'earlier' }) }) } }))
      : followMotion(facts.source, facts.peer),
  });
}

function deferredProjection(choice: RegulatedChoice, target: Term): Clause[] {
  const deferred = choice.deferredAim;
  if (!deferred) return [];
  if (deferred.kind === 'no_contact') return [
    action('find', { subject: measuredModel(), object: noun('route', { article: 'a', modifier: 'supported' }),
      destination: { preposition: 'to', term: target }, location: setting(choice.count), negative: true }),
  ];
  if (deferred.kind === 'unstable') return [
    action('predict', { subject: measuredModel(), object: noun('contact', { with: target }), location: setting(choice.count) }),
    action('find', { subject: measuredModel(), object: noun('contact', { with: target }),
      location: setting(deferred.lowerSetting), negative: true }),
    action('require', { subject: noun('test', { of: noun('contact') }),
      object: noun('contact', { modifier: 'predicted', location: noun('setting', { modifier: 'both', plural: true }) }) }),
  ];
  return [
    action('test', { subject: such('SIC'), object: input(6, deferred.point), location: setting(choice.count), tense: 'past' }),
  ];
}

/** Adds Why and Check metadata to the chosen regulated input without changing
 * the selector, its projection, its trial order or its inherited wording. */
export function regulatedContactChoiceRationale(choice: RegulatedChoice, witness: CurveWitness,
  observation: Pick<NativeObservation, 'level_epoch' | 'observation_ref'>, evidence: readonly string[]) {
  return regulatedContactRationaleFromFacts({
    ...choice, measuredFrameCount: witness.model.track.length,
    acquisitionEpoch: witness.model.acquisition_epoch, currentEpoch: observation.level_epoch,
    adjustment: witness.epoch === observation.level_epoch ? witness.controls[choice.action.action_ref] ?? null : null,
    priorTrial: witness.animatedTrial?.epoch === observation.level_epoch ? witness.animatedTrial : null,
    attempted: [...witness.attempted], unconfirmedAim: witness.unconfirmedAim ?? null,
  }, evidence);
}

/** Retained facts are sufficient to reproduce each candidate field exactly. */
export function regulatedContactRationaleFromFacts(choice: RegulatedContactChoiceFacts, evidence: readonly string[]) {
  const selected = command(choice.action);
  if (!selected) return;
  const source = piece(choice.source, choice.sourceCandidate ? 'candidate' : 'moving');
  const target = piece(choice.peer, 'stationary');
  const gauge = noun('gauge', { location: pixel(center(choice.meter)) });
  const fill = noun('fill', { of: gauge });
  const currentFill = action('have', { subject: gauge, object: noun('fill', { article: 'a', of: count('pixel', choice.count) }) });
  const adjustment = choice.adjustment ?? undefined;
  const lastTrial = choice.priorTrial ?? undefined;
  const previousAim = lastTrial?.aim?.count === choice.count ? lastTrial.aim : undefined;
  const previousFailedAim = previousAim && choice.projected
    && (previousAim.point[0] !== choice.projected[0] || previousAim.point[1] !== choice.projected[1]) ? previousAim : undefined;
  const repeatedFailure = previousFailedAim ? [
    action('complete', { subject: input(6, previousFailedAim.point), object: noun('level'), negative: true, tense: 'past',
      location: setting(choice.count) }),
  ] : [];
  const previousMotion = previousAim ? [
    action('show', { subject: noun('animation', { modifier: 'earlier' }), object: noun('motion'), tense: 'past',
      destination: { preposition: 'after', term: input(6, previousAim.point) }, location: setting(choice.count) }),
    action('remain', { subject: noun('contact', { with: target }), state: 'unconfirmed' }),
  ] : [];
  const bothStill = action('stay', { subject: pair(piece(choice.source), piece(choice.peer)), manner: 'in place' });
  const expectedGauge = sentences(
    choice.expectedSign === 1
      ? check(relate('while',
        action('increase', { subject: fill, origin: count('pixel', choice.count) }),
        bothStill))
      : sentences(action('compare', { object: noun('fill', { modifier: 'initial' }),
        destination: { preposition: 'with', term: noun('fill', { modifier: 'returned' }) }, location: gauge }), check(bothStill)),
  );
  const projection = action('predict', { subject: noun('motion', { modifier: 'measured' }),
    content: action('bring', { subject: selected, object: noun('piece', { modifier: 'moving' }), tense: 'can',
      destination: { preposition: 'to', term: target } }) });
  const portals = choice.avoidedPortals?.length ? [
    action('avoid', { subject: noun('route', { modifier: 'projected' }),
      object: termList(...choice.avoidedPortals.map(box => noun('portal', { modifier: 'visible', location: pixel(center(box)) }))) }),
  ] : [];
  const priorIncrease = adjustment && adjustment.delta > 0 ? [
    action('increase', { subject: selected, object: gauge, tense: 'past',
      destination: { preposition: 'by', term: count('pixel', adjustment.delta) } }),
  ] : [];
  const prepareHigher = action('use', { subject: such('SIC'), object: selected,
    purpose: action('prepare', { object: noun('setting', { article: 'a', modifier: 'higher' }),
      destination: { preposition: 'for', term: noun('test', { article: 'a', modifier: 'new',
        of: noun('contact', choice.deferredAim && choice.deferredAim.kind !== 'already_tried' ? {} : { with: target }) }) } }) });
  let why: Clause, expected = choice.projected ? followMotion(choice.source, choice.peer) : expectedGauge;
  switch (choice.strategy) {
    case 'measure_trajectory_adjustment':
      why = sentences(...deferredProjection(choice, target), currentFill,
        action('test', { object: selected, purpose: check(relate('while', action('change', { subject: gauge }), bothStill)) }),
        action('need', { subject: such('SIC'), object: noun('control', { article: 'a', modifier: 'measured', of: noun('setting') }),
          purpose: action('test', { object: noun('route', { article: 'a' }), destination: { preposition: 'to', term: target } }) }));
      break;
    case 'raise_trajectory_clearance':
      if (!adjustment || adjustment.delta <= 0) return;
      why = sentences(...previousMotion, ...deferredProjection(choice, target),
        ...(!choice.deferredAim && !previousAim ? [currentFill] : []), ...priorIncrease, prepareHigher);
      break;
    case 'test_regulated_contact':
      if (!choice.projected) return;
      why = sentences(...repeatedFailure, currentFill, projection, ...portals);
      break;
    case 'verify_relocated_source':
      if (!choice.projected || !choice.sourceCandidate) return;
      why = sentences(
        action('leave', { subject: noun('layout', { modifier: 'current' }), object: noun('source', { of: noun('motion') }), state: 'unconfirmed',
          destination: { preposition: 'among', term: noun('piece', { modifier: 'candidate', plural: true }) } }),
        currentFill, action('test', { subject: selected, object: noun('motion'), origin: pixel(center(choice.source)),
          destination: { preposition: 'toward', term: target }, purpose: action('verify', { object: noun('source', { modifier: 'selected' }) }) }));
      expected = sentences(check(action('begin', { subject: noun('motion'), origin: pixel(center(choice.source)) })), expected);
      break;
    case 'extend_trajectory_measurement':
      if (!choice.projected) return;
      why = sentences(currentFill,
        action('have', { subject: noun('track', { modifier: 'measured' }), object: count('position', choice.measuredFrameCount) }),
        action('reveal', { subject: selected, object: noun('route', { article: 'a', modifier: 'longer' }), tense: 'may' }),
        action('support', { subject: noun('measurement', { modifier: 'new' }), object: noun('prediction', { modifier: 'next', of: noun('contact') }), tense: 'can' }));
      expected = sentences(action('follow', { object: noun('piece', { modifier: 'moving' }),
        destination: { preposition: 'through', term: noun('animation') }, purpose: action('measure', { object: noun('route') }) }),
        action('compare', { object: noun('track', { modifier: 'returned' }),
          destination: { preposition: 'with', term: noun('track', { modifier: 'earlier', of: count('position', choice.measuredFrameCount) }) } }));
      break;
    case 'compare_nearby_trajectory':
      if (!choice.projected || !choice.unconfirmedAim || choice.unconfirmedAim.count !== choice.count) return;
      why = sentences(
        action('complete', { subject: input(6, choice.unconfirmedAim.point), object: noun('level'), negative: true, tense: 'past' }),
        currentFill, relate('while',
          action('test', { subject: selected, object: noun('route', { article: 'a', modifier: 'different' }) }),
          action('stay', { subject: fill, state: 'unchanged' })));
      break;
    case 'prepare_obstacle_clearance': {
      if (!choice.impact || !adjustment || adjustment.delta <= 0) return;
      const obstacle = noun('obstacle', { location: pixel(center(choice.impact.obstacle)) });
      why = sentences(
        action('end', { subject: noun('route', { modifier: 'earlier' }), location: obstacle, tense: 'past' }),
        ...priorIncrease,
        action('predict', { subject: measuredModel(),
          content: action('clear', { subject: noun('route', { of: input(6, choice.impact.point) }), object: obstacle,
            location: setting(choice.count + adjustment.delta), tense: 'can' }) }),
        action('use', { subject: such('SIC'), object: selected,
          purpose: action('prepare', { object: setting(choice.count + adjustment.delta),
            destination: { preposition: 'before', term: noun('test', { modifier: 'next', of: input(6, choice.impact.point) }) } }) }));
      break;
    }
    case 'test_obstacle_clearance': {
      if (!choice.projected || !choice.impact) return;
      const obstacle = noun('obstacle', { location: pixel(center(choice.impact.obstacle)) });
      why = sentences(
        action('end', { subject: noun('route', { modifier: 'earlier' }), location: obstacle, tense: 'past' }),
        currentFill,
        action('predict', { subject: measuredModel(),
          content: relate('and', action('clear', { subject: noun('route', { of: selected }), object: obstacle, tense: 'can' }),
            action('reach', { subject: source, object: target, tense: 'can' })) }),
        action('repeat', { subject: such('SIC'), object: selected, purpose: action('test', { object: noun('contact', { with: target }) }) }));
      break;
    }
    default: return;
  }
  const refs = [...evidence, ...(lastTrial ? [lastTrial.ref] : []),
    ...(adjustment ? [adjustment.evidence] : []), ...(choice.impact ? [choice.impact.evidence] : [])];
  return choiceRationale('animation_contact.' + choice.strategy, why, { ...choice }, refs,
    { goal: check(action('reach', { subject: source, object: target })), expected });
}
