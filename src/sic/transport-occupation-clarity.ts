import { symbolicDigest } from '../logos-engine/v6-hash.ts';
import type { NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import { choiceRationale, type CapturedChoiceRationale, type ChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { action, check, count, noun, reference, relate, sentences, site, such, type Clause } from './reasoning-english.ts';

type Cells = readonly NativePoint[];
type Occupancy = readonly [NativePoint, Cells];
type Leg = { before: Occupancy; predicted: Occupancy; push: boolean };
const criterion = 'transport-contact.push-stance-and-joint-occupation.v1';
const direct = 'sic_transport_contact';
const learned = 'sic_learn_transport_access';
const schema = 'sic.transport-occupation.return.v1';
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const point = (p: unknown): p is NativePoint => Array.isArray(p) && p.length === 2
  && p.every(n => Number.isSafeInteger(n) && n >= 0 && n < 64);
const cells = (v: unknown): v is Cells => Array.isArray(v) && v.length > 0 && v.every(point)
  && new Set(v.map(p => p.join(','))).size === v.length;
const has = (xs: Cells, p: NativePoint) => xs.some(q => same(p, q));
const state = (v: unknown): v is Occupancy => Array.isArray(v) && v.length === 2
  && point(v[0]) && cells(v[1]) && !has(v[1], v[0]);
const filled = (marks: Cells, boxes: Cells) => marks.filter(p => has(boxes, p)).length;
const at = ([x,y]: NativePoint) => site(x + 1, y + 1);
const actor = noun('piece', { modifier: 'controlled' });
const block = (p: NativePoint) => noun('block', { location: at(p) });
const mark = (p: NativePoint) => noun('mark', { location: at(p) });
const movement = (a: NativePoint, b: NativePoint): NativePoint => [b[0] - a[0], b[1] - a[1]];
const unit = ([x,y]: NativePoint) => Math.abs(x) + Math.abs(y) === 1;

function displacement(before: Occupancy, after: Occupancy, push: boolean) {
  const delta = movement(before[0], after[0]);
  if (!unit(delta)) return;
  const removed = before[1].filter(p => !has(after[1], p));
  const added = after[1].filter(p => !has(before[1], p));
  if (!push) return !removed.length && !added.length ? { delta, moved: null } : undefined;
  if (removed.length !== 1 || added.length !== 1 || !same(removed[0], after[0])
    || !same(movement(removed[0]!, added[0]!), delta)) return;
  return { delta, moved: { from: removed[0]!, to: added[0]! } };
}

/** Use joint occupancy for both sources, keeping their certificates distinct.
 * Induced geometry has no shortest-path proof. Never infer one from a prefix. */
export function explainTransportOccupation(base: ChoiceRationale, leg: Leg, marks: Cells, learnedAccess = false): ChoiceRationale {
  const { before, predicted, push } = leg;
  const { stance, from, to, futureSite, movesToPush, shortest } = base.facts;
  if (base.criterion !== criterion || !state(before) || !state(predicted) || !cells(marks)
    || base.facts.push !== push || !base.facts.nextPush || !point(stance) || !point(from) || !point(to)
    || !has(before[1], from)
    || !unit(movement(stance, from)) || !same(movement(stance, from), movement(from, to))
    || typeof movesToPush !== 'number' || !Number.isSafeInteger(movesToPush) || movesToPush < 0
    || (movesToPush === 0) !== push || base.facts.targets !== marks.length
    || filled(marks, before[1]) !== base.facts.occupied || filled(marks, predicted[1]) !== base.facts.projected) return base;

  const step = displacement(before, predicted, push);
  if (!step || push && (!same(step.moved, { from, to }) || !same(before[0], stance))
    || movesToPush === 1 && !same(predicted[0], stance)) return base;
  const destination = has(marks, to) ? { preposition: 'onto' as const, term: mark(to) }
    : { preposition: 'to' as const, term: at(to) };
  const why: Clause[] = push
    ? [action('push', { subject: noun('piece', { modifier: 'controlled', location: at(stance) }),
      object: block(from), destination, tense: 'should' })]
    : movesToPush > 1
      ? [action('move', { origin: at(before[0]), destination: { preposition: 'to', term: at(predicted[0]) } }),
        action('reach', { object: noun('square', { location: at(stance), relativeTo: {
          anchor: block(from), dx: stance[0] - from[0], dy: stance[1] - from[1], unit: 'square' } }),
          destination: { preposition: 'in', term: count('move', movesToPush) },
          purpose: action('push', { object: noun('block', { article: 'this' }), destination }) })]
      : [action('reach', { subject: actor, object: noun('square', { location: at(stance),
        relativeTo: { anchor: block(from), dx: stance[0] - from[0], dy: stance[1] - from[1], unit: 'square' } }), tense: 'must',
        purpose: action('push', { object: noun('block', { article: 'this' }), destination }) }),
        action('require', { subject: noun('approach', { article: 'this' }), object: count('move', movesToPush) })];
  const routed = point(futureSite) && has(marks, futureSite);
  if (routed && !same(futureSite, to) && !push && movesToPush > 1) why.push(action('bring', {
    subject: noun('route'), object: noun('block', { article: 'this' }), tense: 'should',
    destination: { preposition: 'to', term: mark(futureSite) } }));
  else if (routed && !same(futureSite, to)) why.push(action('be', {
    subject: noun('destination', { modifier: 'planned', of: noun('block', { article: 'this' }) }),
    object: mark(futureSite) }));
  if (push && has(marks, to)) why.push(action('be', {
    subject: marks.length === 1 ? noun('mark') : count('mark', filled(marks, predicted[1]), marks.length),
    tense: 'should', state: 'occupied', destination: { preposition: 'after', term: noun('push', { article: 'this' }) } }));
  const minimum = typeof shortest === 'number' && Number.isSafeInteger(shortest) && shortest > movesToPush;
  if (minimum) why.push(action('predict', { subject: noun('model'),
    content: action('require', { subject: noun('route', { modifier: 'shortest' }), object: count('command', shortest),
      purpose: action('fill', { object: marks.length === 1 ? noun('mark') : noun('mark', { modifier: 'all' }) }) }) }));

  const arrival = action('reach', { subject: actor, object: at(predicted[0]) });
  const fixed = before[1].length - Number(push);
  const still = action('stay', { subject: noun('block', {
    ...(push ? { modifier: 'other' as const } : {}), ...(fixed > 1 ? { plural: true as const } : {}) }), manner: 'in place' });
  // A planned deposit is a question about joint occupation. Completion
  // cannot establish it if the returned image is already the next board.
  const fillsLast = push && has(marks, to) && filled(marks, before[1]) < marks.length
    && filled(marks, predicted[1]) === marks.length;
  const expected = push ? sentences(check(relate('and', arrival,
    action('move', { subject: block(from), destination })), 'that'), ...(fixed ? [check(still, 'that')] : []),
    ...(fillsLast ? [check(action('be', { subject: marks.length === 1 ? mark(to) : count('mark', marks.length, marks.length),
      state: 'occupied', destination: { preposition: 'after', term: noun('push') } }))] : []))
    : check(relate('and', arrival, still), 'that');
  const routeLengthValid = minimum || learnedAccess && shortest === null;
  const reason = routed && routeLengthValid && !base.facts.vacates && !base.facts.onlyStart ? sentences(...why) : base.clause;
  return choiceRationale(criterion, reason, { ...base.facts, before, predicted, marks,
    ...(learnedAccess ? { learnedAccess: true } : {}) }, base.evidence, { expected });
}

/** A measured scene must match both the actor and every block. No next
 * board, future push, completed level or free-standing match flag suffices. */
export function transportOccupationFinding(receipt: DirectionalReturn, choice: CapturedChoiceRationale,
  won = false, frames?: readonly NativeRows[]): Clause | undefined {
  const c = receipt.nativeCheck, f = c?.observationFacts, q = choice.facts;
  const family = q.learnedAccess === true ? learned : direct;
  // A transition can remove every usable image of the previous board.
  // Reconstruct the line of the push from the last known arrangement,
  // but never turn the predicted landing into a measured occupation.
  if (won && c && f?.schema === 'sic.transport-alignment.v1') {
    if (c.family !== family || f.family !== family || choice.criterion !== criterion
      || c.reason !== 'official_boundary' || c.matched != null || f.command !== 'ACTION' + receipt.command
      || f.beforeRef !== choice.capturedAt.observationRef || f.afterRef !== c.observationRef
      || !state(f.before) || !same(f.before,q.before) || !cells(f.marks) || !same(f.marks,q.marks)
      || !point(f.from) || !point(f.to) || !q.push || !same(q.from,f.from) || !same(q.to,f.to)
      || !has(f.before[1],f.from) || has(f.before[1],f.to) || !has(f.marks,f.to)
      || has(f.marks,f.from) || filled(f.marks,f.before[1]) !== f.marks.length - 1) return;
    const delta = movement(f.before[0],f.from);
    if (!same(delta,[[0,-1],[0,1],[-1,0],[1,0]][receipt.command-1])
      || !same(delta,movement(f.from,f.to))) return;
    const detail = [
      action('be', { subject: count('mark', f.marks.length-1, f.marks.length), state:'occupied',
        tense:'past', destination:{ preposition:'before',term:noun('push') } }),
      action('be', { subject:actor, tense:'past',destination:{ preposition:'behind',term:block(f.from) } }),
      action('align', { subject:block(f.from), tense:'past',
        destination:{preposition:'with',term:noun('mark',{modifier:'empty', location:at(f.to)})} }),
    ];
    if (typeof f.precedent === 'string' && f.filledMark === true && choice.evidence.includes(f.precedent))
      detail.push(action('fill',{subject:noun('push',{modifier:'earlier'}),object:noun('mark',{article:'a'}),tense:'past'}));
    return sentences(...detail, action('remain',{subject:noun('occupancy',{of:mark(f.to)}), state:'unconfirmed'}),
      action('complete',{subject:such('SIC'),object:reference('level',receipt.fromLevel),tense:'past'}));
  }
  if (!c || !f || c.family !== family || f.family !== family || choice.criterion !== criterion
    || f.beforeRef !== choice.capturedAt.observationRef
    || f.afterRef !== c.observationRef || !state(f.before) || !state(f.after) || !cells(f.marks)
    || !same(f.before, q.before) || !same(f.after, q.predicted) || !same(f.marks, q.marks)
    || typeof q.push !== 'boolean' || q.targets !== f.marks.length) return;
  if (won) {
    if (f.schema !== 'sic.transport-occupation.completion.v1' || c.reason !== 'official_boundary' || c.matched != null
      || !q.push || typeof f.frameIndex !== 'number' || !Number.isSafeInteger(f.frameIndex) || f.frameIndex < 0
      || !frames?.[f.frameIndex] || f.frameHash !== symbolicDigest(frames[f.frameIndex])) return;
  } else if (f.schema !== schema || c.reason !== 'observed_joint_occupation' || c.matched !== true
    || receipt.fromLevel !== receipt.toLevel) return;
  const { before, after, marks } = f;
  const step = displacement(before, after, q.push);
  if (!step || !same(step.delta, [[0,-1],[0,1],[-1,0],[1,0]][receipt.command - 1])
    || step.moved && (!same(step.moved.from, q.from) || !same(step.moved.to, q.to))) return;
  const n = filled(marks, before[1]), m = filled(marks, after[1]);
  if (n !== q.occupied || m !== q.projected) return;
  if (won) {
    if (!step.moved || n !== marks.length - 1 || m !== marks.length || !has(marks, step.moved.to)) return;
    return sentences(action('show', { subject: reference('frame', Number(f.frameIndex) + 1),
      content: action('be', { subject: marks.length === 1 ? mark(step.moved.to) : count('mark', m, m),
        state: 'occupied', destination: { preposition: 'after', term: noun('push') } }) }),
      action('complete', { subject: such('SIC'), object: reference('level', receipt.fromLevel), tense: 'past' }));
  }
  const arrived = action('reach', { subject: actor, object: at(after[0]), tense: 'past' });
  if (!step.moved) {
    const report = relate('and', arrived, action('stay', { subject: noun('block',
      before[1].length > 1 ? { plural: true } : {}), manner: 'in place', tense: 'past' }));
    // Join the approach to the preceding deposit without inferring
    // occupancy from the planned push or from official completion.
    const retained = marks.filter(p => has(before[1], p) && has(after[1], p));
    const occupancy = retained.length === 1
      ? [action('remain', { subject: mark(retained[0]!), state: 'occupied', tense: 'past' })] : [];
    if (q.movesToPush === 1 && same(q.stance, after[0]) && point(q.from) && has(after[1], q.from)
      && unit(movement(after[0], q.from)) && point(q.to) && same(movement(after[0], q.from), movement(q.from, q.to))) {
      return sentences(report, ...occupancy, action('be', { subject: actor, destination: { preposition: 'behind', term: block(q.from) } }));
    }
    return occupancy.length ? sentences(report, ...occupancy) : report;
  }
  const moved = action('move', { subject: noun('block'), tense: 'past', origin: at(step.moved.from),
    destination: has(marks, step.moved.to) ? { preposition: 'onto', term: mark(step.moved.to) }
      : { preposition: 'to', term: at(step.moved.to) } });
  const report = [moved, arrived];
  if (typeof f.retainedPushRef === 'string' && choice.evidence.includes(f.retainedPushRef)
    && f.retainedPushRef !== f.beforeRef && q.learned === true) {
    report.push(action('confirm', { subject:noun('movement',{modifier:'observed'}),
      object:noun('rule',{of:noun('push',{modifier:'earlier',evidenceActionRef:f.retainedPushRef})}),tense:'past' }));
  }
  if (n !== m) return sentences(...report, relate('and',
    action('be', { subject: count('mark', n, marks.length), state: 'occupied', tense: 'past',
      destination: { preposition: 'before', term: noun('push') } }),
    action('be', { subject: count('mark', m, marks.length), state: 'occupied',
      destination: { preposition: 'after', term: noun('push') } })));
  if (m > 0) report.push(action('remain', { subject: count('mark', m, marks.length), state: 'occupied', tense: 'past' }));
  else if (marks.length === 1) report.push(action('remain', { subject: mark(marks[0]!), state: 'empty', tense: 'past' }));
  else report.push(action('remain', { subject: noun('mark', { modifier: 'all' }), state: 'empty', tense: 'past' }));
  return sentences(...report);
}
