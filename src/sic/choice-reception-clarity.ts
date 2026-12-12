import { withReceptionBearing } from './reception-obligations.ts';
import type { NativePoint } from '../logos-engine/v6-native-types.ts';
import type { ExposureBoard, ExposureState } from './coupled-exposure.ts';
import { exposurePoint, exposureBearings } from './coupled-exposure.ts';
import { receptionChoiceRationale, type ReceptionChoiceFacts } from './choice-delivery-rationales.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, color, count, input, noun, sentences, site, type Clause, type Term } from './reasoning-english.ts';

type ColoredSite = { readonly pos: NativePoint; readonly color: number };
export interface ReceptionDisplayFacts {
  readonly controlPoint?: NativePoint;
  readonly expectedActor?: NativePoint;
  readonly expectedPiece?: ColoredSite;
  readonly changes?: readonly { readonly before: ColoredSite; readonly after: ColoredSite; readonly requiredColor?: number }[];
  readonly startComparison?: { readonly misses: number; readonly tested: number; readonly commands: number; readonly targets: readonly NativePoint[] };
}
const at = ([x, y]: NativePoint) => site(x + 1, y + 1);
const same = (a: NativePoint, b: NativePoint) => a[0] === b[0] && a[1] === b[1];
const piece = (p: ColoredSite) => noun('piece', { ink: p.color, location: at(p.pos) });
const beamHeading = (actor: NativePoint, vector: NativePoint) => {
  if (vector[0] === 0 || vector[1] === 0) return action('have', { subject: noun('beam'), object: noun('orientation', {
    modifier: vector[0] > 0 ? 'rightward' : vector[0] < 0 ? 'leftward' : vector[1] < 0 ? 'upward' : 'downward',
  }) });
  return action('point', { subject: noun('beam'), destination: { preposition: 'toward',
    term: at([actor[0] + Math.sign(vector[0]), actor[1] + Math.sign(vector[1])]) } });
};
const move = (p: ColoredSite, after: ColoredSite) => same(p.pos, after.pos)
  ? action('stay', { subject: piece(p), manner: 'in place' })
  : action('reach', { subject: piece(p), object: at(after.pos) });

/** Description of the selected native projection, without a second search. */
export function exposureReceptionDisplay(board: ExposureBoard, before: ExposureState, after: ExposureState,
  controlPoint?: NativePoint): ReceptionDisplayFacts {
  return { ...(controlPoint ? { controlPoint } : {}), changes: before.pieces.flatMap((p, index) => {
    const q = after.pieces[index];
    if (!q || p.cell === q.cell && p.color === q.color) return [];
    const receiver = board.goals.find(goal => goal.cell === q.cell);
    return [{ before: { pos: exposurePoint(p.cell, board.width), color: p.color },
      after: { pos: exposurePoint(q.cell, board.width), color: q.color },
      ...(receiver ? { requiredColor: receiver.color } : {}) }];
  }) };
}

export function receptionClarityChoice(f: ReceptionChoiceFacts, evidence: readonly string[], display: ReceptionDisplayFacts = {}) {
  // The broad omission sentence treats the number of required receivers as a
  // count of mismatches. Keep that fact in the certificate, but compose its
  // actual Boolean result here: the suffix would not complete all receivers.
  const base = receptionChoiceRationale({ ...f, ...(f.exposure ? { exposure: { ...f.exposure, omission: undefined } } : {}) }, evidence);
  const why: Clause[] = [], expected: Clause[] = [];
  const command = input(Number(f.command.replace('ACTION', '')), display.controlPoint ?? f.dial?.point);
  if (f.exposure) {
    const e = f.exposure;
    why.push(action('contain', { subject: count('receiver', e.filledBefore, e.total),
      object: noun('piece', { modifier: 'matching', ...(e.filledBefore !== 1 ? { plural: true as const } : {}) }) }));
    if (e.continuedFrom) why.push({ kind: 'link', relation: 'so',
      lead: action('confirm', { subject: noun('return', { modifier: 'earlier', evidenceActionRef: e.continuedFrom }),
        object: noun('arrangement', { modifier: 'projected' }), tense: 'past' }),
      follow: action('keep', { subject: { kind: 'such', value: 'SIC' }, object: noun('route', { modifier: 'selected' }) }) });
    for (const pos of e.lostMatches) why.push(action('remove', { subject: noun('step', { modifier: 'projected' }),
      object: noun('match', { location: at(pos) }), tense: 'would', ...(e.restoresAll ? { manner: 'temporarily' as const } : {}) }));
    if (e.lostMatches.length && e.restoresAll) why.push(action('fill', { subject: noun('route', { modifier: 'retained' }),
      object: count('receiver', e.total, e.total), tense: 'should' }));
    for (const pos of e.newMatches) why.push(action('contain', { subject: noun('receiver', { location: at(pos) }),
      object: noun('piece', { modifier: 'matching' }), tense: 'should' }));
    if (e.next) why.push(action('produce', { subject: noun('route', { modifier: 'retained' }),
      object: { kind: 'list', items: e.next.matches.map(pos => noun('match', { article: 'a', location: at(pos) })) },
      destination: { preposition: 'after', term: count('command', e.next.after, undefined, 'additional') }, tense: 'should' }));
    if (display.startComparison) {
      const c = display.startComparison;
      const targets: Term = { kind: 'list', items: c.targets.map(pos => noun('receiver', { location: at(pos) })) };
      why.push(action('fill', { subject: noun('route', { modifier: 'selected' }), object: targets,
        destination: { preposition: 'after', term: count('command', c.commands) }, tense: 'should' }),
      { kind: 'link', relation: 'while', lead: action('leave', { subject: count('command', c.misses, undefined, 'other'),
        object: noun('receiver', { article: 'a', modifier: 'targeted' }), tense: 'would', state: 'unmatched' }),
        follow: action('stay', { subject: noun('command', { modifier: 'later', plural: true }), state: 'unchanged' }) });
    }
    const cursor = noun('cursor', { location: at(e.beforeActor) });
    if (!same(e.beforeActor, e.afterActor)) why.push(action('reach', { subject: cursor, object: at(e.afterActor), tense: 'should' }));
    else if (e.beforeFacing !== e.afterFacing) why.push({ ...beamHeading(e.afterActor, exposureBearings[e.afterFacing]!), tense: 'should' });
    expected.push(check(same(e.beforeActor, e.afterActor) ? action('stay', { subject: cursor, manner: 'in place' })
      : action('reach', { subject: cursor, object: at(e.afterActor) })));
    const vector = exposureBearings[e.afterFacing];
    if (vector) expected.push(check(beamHeading(e.afterActor, vector)));
    for (const change of display.changes ?? []) {
      if (change.requiredColor !== undefined) why.push(action('require', { subject: noun('receiver', {
        location: at(change.after.pos) }), object: noun('piece', { ink: change.requiredColor }) }));
      if (!same(change.before.pos, change.after.pos)) why.push({ ...move(change.before, change.after), tense: 'should' });
      if (change.before.color !== change.after.color) {
        why.push(action('change', { subject: noun('exposure', { modifier: 'projected' }),
          object: noun('color', { of: piece(change.before) }), origin: color(change.before.color),
          destination: { preposition: 'to', term: color(change.after.color) }, tense: 'should' }));
        expected.push(check(action('become', { subject: piece(change.before), object: color(change.after.color) })));
      }
      expected.push(check(move(change.before, change.after)));
    }
    const omission = e.omission;
    if (omission?.result === 'incomplete') why.push(action('fill', {
      subject: noun('route', { modifier: 'remaining' }), object: count('receiver', e.total, e.total),
      tense: 'would', negative: true, destination: { preposition: 'without', term: command },
    }));
    else if (omission?.result === 'complete') why.push(action('fill', { subject: noun('route', { modifier: 'remaining' }),
      object: count('receiver', e.total, e.total), tense: 'can', destination: { preposition: 'without', term: command } }));
    else if (omission?.result === 'blocked') why.push(action('project', { subject: noun('model'),
      object: noun('route', { modifier: 'remaining' }), tense: 'can', negative: true,
      destination: { preposition: 'without', term: command } }));
    expected.push(check(action('contain', { subject: count('receiver', e.filledAfter, e.total),
      object: noun('piece', { modifier: 'matching', ...(e.filledAfter !== 1 ? { plural: true as const } : {}) }) })));
    if (e.filledAfter === e.total) expected.push(check(action('complete', { subject: noun('game'), object: noun('level', { article: 'this' }) })));
  } else {
    why.push(base.clause);
    if (f.target && f.receiver) {
      why.push(action('require', { subject: noun('receiver', { ink: f.receiver.color, location: at(f.receiver.pos) }),
        object: noun('piece', { ink: f.receiver.color }) }));
      if (f.target.color !== f.receiver.color) why.push(action('have', { subject: piece(f.target), object: noun('color', { modifier: 'different' }) }));
    }
    if (f.kind === 'dial' && f.target && f.receiver) {
      expected.push(check(action('become', { subject: piece(f.target), object: color(f.receiver.color) })),
        check(action('stay', { subject: piece(f.target), manner: 'in place' })));
    } else if (display.expectedPiece && f.target) {
      expected.push(check(move(f.target, display.expectedPiece)));
      if (f.target.color !== display.expectedPiece.color) expected.push(check(action('become', {
        subject: piece(f.target), object: color(display.expectedPiece.color) })));
    }
    const heading = f.dial?.vector ?? (f.kind === 'continue' ? f.direction : undefined);
    if (heading) expected.push(check(beamHeading(f.actor, heading)));
    if (f.kind === 'dial') expected.push(check(action('stay', { subject: noun('cursor', { location: at(f.actor) }), manner: 'in place' })));
    const landing = display.expectedActor ?? (f.direction && ['route', 'trial'].includes(f.kind)
      ? [f.actor[0] + f.direction[0], f.actor[1] + f.direction[1]] as NativePoint : undefined);
    if (landing) {
      if (!same(f.actor, landing)) why.push(action('require', { subject: noun('route', { of: noun('receiver', { plural: true }) }),
        object: noun('position', { modifier: 'next', location: at(landing) }) }));
      expected.push(check(same(f.actor, landing) ? action('stay', { subject: noun('cursor'), manner: 'in place' })
        : action('reach', { subject: noun('cursor'), object: at(landing) })));
    }
    if (f.kind === 'trial' || f.kind === 'route') expected.push(action('compare', {
      object: noun('position', { modifier: 'returned', of: noun('piece', { modifier: 'neighboring', plural: true }) }),
      destination: { preposition: 'with', term: noun('position', { modifier: 'earlier', plural: true }) } }));
  }
  return withReceptionBearing(choiceRationale('reception_detail.' + base.criterion, sentences(...why), { ...f, display }, evidence,
    { expected: sentences(...expected) }));
}
