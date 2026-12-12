import type { NativePoint as Point } from '../logos-engine/v6-native-types.ts';
import type { ContactChoiceFacts, ReceptionChoiceFacts } from './choice-delivery-rationales.ts';
import { orderedContactChoice, type OrderedContactDisplay } from './choice-ordered-contact-rationale.ts';
import { receptionClarityChoice, type ReceptionDisplayFacts } from './choice-reception-clarity.ts';
import { captureChoiceRationale, type CapturedChoiceRationale as Choice } from './choice-rationale.ts';
import { action, check, color, count, hasBoundWording, input, isReasoningClause, noun, pair, reference,
  relate, renderSentence, sentences, site, such, termList, type Clause } from './reasoning-english.ts';

type Field = 'reason' | 'expectation';
const same = (x: unknown, y: unknown) => JSON.stringify(x) === JSON.stringify(y);
const natural = (n: number) => Number.isSafeInteger(n) && n >= 0;
const point = (p: Point) => Array.isArray(p) && p.length === 2 && p.every(natural);
const distinct = (points: readonly Point[]) =>
  points.every(point) && new Set(points.map(p => p.join(','))).size === points.length;
const pixel = ([x, y]: Point) => site(x + 1, y + 1, 'pixel');
const cell = ([x, y]: Point) => site(x + 1, y + 1);
const direction = (cmd: string) => input(Number(cmd.slice(6)));

// Rebuild the public references before comparing the captured choice. A
// revision number need not be the action number printed in the panel.
function bound(c: Choice, source: unknown) {
  const copy = captureChoiceRationale(source, c.capturedAt, c.continuation);
  return copy && copy.criterion === c.criterion && same(copy.clause, c.clause)
    && same(copy.goal, c.goal) && same(copy.expected, c.expected) && same(copy.facts, c.facts);
}

function supportProjection(c: Choice, field: Field) {
  const f = c.facts as unknown as ContactChoiceFacts & { display: OrderedContactDisplay };
  const { display: d, crossed: x, omission } = f, prior = c.continuation;
  if (!x?.knownSelection || x.select || !f.predicted || !f.measured.includes(f.command)
    || !/^ACTION[1-4]$/.test(f.command) || f.counterexample.length || f.receivers || f.guides
    || !d?.crossesLink || d.selectionPoint || d.coupled || d.activeBefore !== x.axis || d.activeAfter !== x.axis
    || d.before.length !== 2 || d.after?.length !== 2 || !d.landings.length
    || !distinct(d.landings.map(p => p.point)) || d.landings.some(p => p.ink === null || !natural(p.ink))
    || !same(x.progressBefore, x.progressAfter) || x.progressAfter.length !== d.after.length
    || !prior?.matched || prior.action !== c.capturedAt.sequence || prior.observationRef !== c.capturedAt.observationRef
    || !bound(c, orderedContactChoice(f, d, c.evidence))) return;
  const i = x.axis, j = i === 0 ? 1 : 0, start = d.before[i]!, end = d.after[i]!;
  const active = x.progressAfter[i]!, other = x.progressAfter[j]!;
  if (start.axis !== i || end.axis !== i || !same(d.before[j], d.after[j]) || d.after[j]!.axis !== j
    || !same(start.reference, end.reference) || !same(start.referenceColors, end.referenceColors)
    || !point(start.root) || !point(start.tip) || start.root[j] === end.root[j]
    || start.root[i] !== end.root[i] || start.tip[i] !== end.tip[i] || start.tip[j] !== start.root[j]
    || d.after.some((rail, index) => {
      const progress = x.progressAfter[index]!;
      return !rail.reference || !point(rail.reference) || !point(rail.root) || !point(rail.tip)
        || rail.root[1 - rail.axis] !== rail.tip[1 - rail.axis] || same(rail.root, rail.tip)
        || !natural(progress.matched) || progress.matched > progress.total
        || !progress.total || rail.referenceColors.length !== progress.total;
    })) return;
  const support = noun('support', { modifier: i ? 'vertical' : 'horizontal' });
  const order = (index: number) => noun('order', {
    modifier: 'reference', location: pixel(d.after![index]!.reference!) });
  if (field === 'expectation') {
    // Landings can include extra pieces, even on the axis of the support.
    // Never infer order membership from alignment or position in the list.
    if (active.matched !== active.total || d.landings.length <= active.total) return;
    return sentences(check(action('connect', { subject: support, object: pair(pixel(end.root), pixel(end.tip)) })),
      action('verify', { object: termList(...d.landings.map(p => noun('piece', {
        article: 'a', ink: p.ink!, location: pixel(p.point) }))) }),
      check(action('preserve', { subject: support, object: noun('order', {
        modifier: 'reference', of: count('piece', active.total), location: pixel(end.reference!) }) })),
      action('match', { subject: count('piece', other.matched, other.total), object: order(j), tense: 'should',
        destination: { preposition: 'on', term: noun('support', { modifier: j ? 'vertical' : 'horizontal' }) } }));
  }
  const next = x.nextContact, later = d.later;
  if (active.matched >= active.total || active.matched !== d.landings.length
    || !next || !later?.motion || next.axis !== i || later.support.axis !== i
    || !natural(next.after) || !next.after || later.after !== next.after || !natural(next.moved) || !next.moved
    || !point(later.landing) || !/^ACTION[1-4]$/.test(later.motion.command)
    || !same(later.motion.before.root, end.root) || later.motion.before.axis !== i
    || !same(later.motion.before.reference, end.reference) || (next.after === 1 && !same(later.motion.before, end))
    || omission?.result !== 'incomplete' || !natural(omission.remaining)
    || d.remaining !== omission.remaining + 1 || next.after > omission.remaining) return;
  const move = noun('move', { article: 'this' });
  return sentences(action('shift', { subject: direction(f.command), object: support, tense: 'should',
      origin: pixel(start.root), destination: { preposition: 'to', term: pixel(end.root) } }),
    action('support', { subject: noun('return', { of: reference('action', prior.action) }),
      tense: 'past', object: noun('prediction', { modifier: 'earlier' }) }),
    action('require', { subject: move, object: noun('connection', { article: 'a', modifier: 'visible' }) }),
    action('match', { subject: count('piece', active.matched, active.total), object: order(i), tense: 'should' }),
    action('move', { subject: count('piece', next.moved), tense: 'should',
      destination: { preposition: 'after', term: count('command', next.after, undefined, 'additional') } }),
    action('bring', { subject: direction(later.motion.command), object: noun('piece', { article: 'a' }),
      tense: 'should', destination: { preposition: 'to', term: pixel(later.landing) },
      location: noun('contact', { modifier: 'next' }) }),
    relate('if', action('predict', { subject: noun('model'), object: noun('mismatch', { article: 'a' }) }),
      action('issue', { subject: such('SIC'), object: count('command', omission.remaining, undefined, 'remaining'),
        destination: { preposition: 'without', term: move } })));
}

function receiverProjection(c: Choice) {
  const f = c.facts as unknown as ReceptionChoiceFacts & { display: ReceptionDisplayFacts };
  const e = f.exposure, changes = f.display?.changes, click = f.display?.controlPoint;
  if (f.kind !== 'exposure' || !f.measured || !changes?.length || f.display.startComparison || c.continuation
    || !e?.restoresAll || e.continuedFrom !== c.capturedAt.observationRef || !c.evidence.includes(e.continuedFrom)
    || !c.capturedAt.sequence || !e.next?.matches.length || !e.newMatches.length
    || !distinct([...e.newMatches, ...e.lostMatches]) || !distinct(e.next.matches)
    || !distinct(changes.map(p => p.after.pos)) || !distinct(changes.map(p => p.before.pos))
    || ![e.filledBefore, e.filledAfter, e.total, e.next.after].every(natural) || !e.next.after
    || e.filledBefore > e.total || e.filledAfter >= e.total || e.filledBefore < e.lostMatches.length
    || e.filledAfter !== e.filledBefore + e.newMatches.length - e.lostMatches.length
    || e.omission?.result !== 'incomplete' || !natural(e.omission.remaining) || e.omission.remaining < e.next.after
    || !same(f.actor, e.beforeActor) || !point(e.beforeActor) || !point(e.afterActor)
    || !(f.command === 'ACTION6' ? click && point(click) : !click && /^ACTION[1-4]$/.test(f.command))
    || !bound(c, receptionClarityChoice(f, c.evidence, f.display))) return;
  // A replacement of one matching piece by another in the same square
  // preserves that receiver. Only a newly matched site counts as a gain.
  const matched = changes.filter(p => p.requiredColor === p.after.color
    && !changes.some(q => same(q.before.pos, p.after.pos) && q.before.color === p.requiredColor))
    .map(p => p.after.pos);
  if (changes.some(t => !natural(t.before.color) || !natural(t.after.color))
    || matched.length !== e.newMatches.length || !matched.every(p => e.newMatches.some(q => same(q, p)))
    || e.lostMatches.some(p => !changes.some(t => same(t.before.pos, p) && same(t.after.pos, p)
      && t.before.color === t.requiredColor && t.after.color !== t.requiredColor))) return;
  const command = input(Number(f.command.slice(6)), click);
  const match = (p: Point) => noun('match', { article: 'a', location: cell(p) });
  const lines: Clause[] = [relate('so', action('confirm', { subject: reference('action', c.capturedAt.sequence),
    object: noun('arrangement', { modifier: 'projected' }), tense: 'past' }),
    action('keep', { subject: such('SIC'), object: noun('route', { modifier: 'selected' }) }))];
  for (const p of e.lostMatches) {
    const change = changes.find(t => same(t.before.pos, p))!;
    lines.push(action('change', { subject: command, object: noun('piece', { location: cell(p) }),
      origin: color(change.before.color), destination: { preposition: 'to', term: color(change.after.color) },
      tense: 'should' }));
    lines.push(action('remove', { subject: noun('change', { article: 'this' }),
      object: noun('match'), tense: 'would', manner: 'temporarily' }));
  }
  lines.push(action('produce', { subject: command, tense: 'should', object: termList(...e.newMatches.map(match)) }),
    action('contain', { subject: count('receiver', e.filledAfter, e.total), tense: 'should',
      object: noun('piece', { modifier: 'matching', plural: true }) }),
    action('produce', { subject: noun('route', { modifier: 'selected' }), tense: 'should',
      object: termList(...e.next.matches.map(match)),
      destination: { preposition: 'after', term: count('command', e.next.after, undefined, 'additional') } }),
    action('fill', { subject: noun('route', { modifier: 'selected' }),
      object: count('receiver', e.total, e.total), tense: 'should' }),
    action('fill', { subject: noun('route', { modifier: 'remaining' }), object: count('receiver', e.total, e.total),
      tense: 'would', negative: true, destination: { preposition: 'without', term: command } }));
  return sentences(...lines);
}

// The exact signature in planReading remains mandatory for display.
export function conciseProjection(c: Choice, palette: readonly string[], field: Field): string | undefined {
  try {
    const clause = c.criterion === 'ordered_contact.prepare_next_piece_contact'
      ? supportProjection(c, field) : field === 'reason' && c.criterion.startsWith('reception_detail.reception.')
      ? receiverProjection(c) : undefined;
    if (clause && isReasoningClause(clause) && hasBoundWording(clause, palette)) return renderSentence(clause, palette);
  } catch {
    // Incomplete archived choices retain the original reading.
    return;
  }
}
