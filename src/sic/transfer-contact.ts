import type { NativeBox, NativeRows } from '../logos-engine/v6-native-types.ts';
import { symbolicDigest } from '../logos-engine/v6-hash.ts';
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import { poseFamilyKey } from './pose-families.ts';
import { contactCellBox, type FrontierContact } from './contact-frontier.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import type { RelayStep } from './relay-transport-plan.ts';
import type { TerminalTrial } from './terminal-contact.ts';
import { commandTerm } from './choice-input-rationale.ts';
import { action, check, count, noun, relate, sentences, site, such, type Clause } from './reasoning-english.ts';

const controlled = noun('piece', { modifier: 'controlled' });
const natural = (n: unknown): n is number => typeof n === 'number' && Number.isSafeInteger(n) && n >= 0;

// A step toward the matching mark preceded an advance. No returned image
// of the contact itself is required by this memory.
export function terminalTest(t: TerminalTrial, evidence: readonly string[]) {
  const command = commandTerm(t.op), witness = t.witness;
  if (!command || 'basis' in witness || t.distance !== 1 || !t.currentMotionWitness
    || !t.to.every((v, i) => v === t.goal[i]) || !evidence.includes(t.before)
    || !evidence.includes(witness.before) || !evidence.includes(witness.after)) return;
  const mark = noun('mark', { modifier: 'matching', location: site(t.site[0] / 2 + 1, t.site[1] / 2 + 1, 'pixel') });
  const cell = noun('cell', { modifier: 'planned', location: site(t.to[0] / 2 + 1, t.to[1] / 2 + 1, 'pixel') });
  const advance = action('advance', { subject: noun('level') });
  return { why: sentences(
    relate('when', action('advance', { subject: noun('level', { article: 'a', modifier: 'earlier' }), tense: 'past' }),
      action('move', { subject: such('SIC'), tense: 'past', destination: { preposition: 'toward', term: noun('mark', { article: 'a', modifier: 'similar' }) } })),
    action('use', { object: command, purpose: action('test', { object: noun('contact'), destination: { preposition: 'with', term: mark } }) })),
    expected: check(relate('and', action('reach', { subject: controlled, object: cell }), advance)), goal: check(advance) };
}

// Earlier trials recorded the same one-step contact, but kept the test of
// advancement in the goal. Rebuild that exact form only for a verified
// current trial. The caller must still match the signed field and its proof.
export function priorTerminalForm(choice: CapturedChoiceRationale): CapturedChoiceRationale | undefined {
  if (choice.criterion !== 'prepared.test_terminal_contact' || choice.invalid || choice.continuation
    || choice.capturedAt.stepIndex !== 0 || choice.facts.offset !== 0) return;
  const trial = choice.facts.terminal as TerminalTrial | undefined;
  if (!trial?.witness || typeof trial.witness !== 'object' || typeof trial.op !== 'string'
    || trial.op !== choice.facts.a || trial.op !== choice.facts.b || trial.before !== choice.capturedAt.observationRef
    || ![trial.to, trial.goal, trial.site].every(p => Array.isArray(p) && p.length === 2 && p.every(natural))) return;
  const test = terminalTest(trial, choice.evidence);
  if (!test || JSON.stringify([test.why, test.goal, test.expected])
    !== JSON.stringify([choice.clause, choice.goal, choice.expected])) return;
  const { expected, ...captured } = choice;
  const clause = sentences(
    relate('when', action('complete', { subject: such('SIC'), object: noun('level', { modifier: 'earlier', article: 'a' }), tense: 'past' }),
      action('reach', { subject: noun('actor'), object: noun('mark', { modifier: 'matching' }), tense: 'past' })),
    action('have', { subject: noun('route', { modifier: 'measured' }), object: count('move', trial.distance) }));
  return { ...captured, clause, goal: check(action('complete', { subject: noun('contact'), object: noun('level') })) };
}

// The transfer, the approach and the next interaction have separate outcomes.
export function transferContact(c: FrontierContact, index: number) {
  const { project, width, transform, priorContact, actor } = c;
  const step = project.steps[index] as RelayStep | undefined;
  if (!priorContact || !actor || !step || step.role || step.passenger || step.select || step.boundary
    || !natural(width) || !width || !natural(step.from) || !natural(step.to) || step.from === step.to
    || !c.pitch?.every(x => natural(x) && x > 0) || !c.origin?.every(natural)) return;
  const command = commandTerm(step.op), premise = c.decisionPremises?.[index];
  if (!command || (c.relay ? !natural(step.peerFrom) || step.peerFrom !== step.peerTo
    || [step.from, step.to].includes(step.peerFrom) || !c.relay.witness
    : !premise?.refusalExcluded || premise.actor !== step.from || premise.object !== null || premise.objectDestination !== null)) return;
  const at = (n: number) => site(n % width + 1, Math.floor(n / width) + 1);
  const from = at(step.from), to = at(step.to);
  const proof = { actor, origin: c.origin, pitch: c.pitch };
  const move = action('move', { subject: command, object: controlled, origin: from, destination: { preposition: 'to', term: to } });
  if (step.op !== transform) {
    if (!c.acquired || c.relay || project.purpose !== 'test_support' || step.to !== project.site || project.steps.length !== 1
      || !/^ACTION[1-4]$/.test(step.op) || Math.abs(step.from % width - step.to % width)
      + Math.abs(Math.floor(step.from / width) - Math.floor(step.to / width)) !== 1) return;
    return { proof, why: sentences(
      action('change', { subject: noun('displacement', { modifier: 'earlier' }), object: noun('surface', { location: to }), tense: 'past' }),
      action('use', { object: command, purpose: check(action('support', { subject: noun('tile', { article: 'this' }), object: controlled })) })),
      expected: check(move) };
  }
  const rest = project.steps.slice(index + 1);
  if (rest.some((s, i) => s.from !== (i ? rest[i - 1]!.to : step.to))) return;
  const next = rest.find(s => s.role || s.op === transform || (s as RelayStep).select);
  let reason: Clause | undefined;
  if (next && !next.passenger && !(next as RelayStep).select && natural(next.from)) {
    const task = next.role ? noun('push', { modifier: 'next' }) : noun('transfer', { modifier: 'next' });
    if (next.from === step.to) reason = action('require', { subject: task, object: controlled, location: to });
    else reason = action('lead', { subject: noun('route', { modifier: 'planned' }), origin: to,
      destination: { preposition: 'to', term: noun('position', { location: at(next.from) }) },
      purpose: action('prepare', { object: task }) });
  } else if (!next && project.purpose === 'reach_goal' && rest.at(-1)?.to === project.site) {
    reason = action('lead', { subject: noun('route', { modifier: 'planned' }), origin: to,
      destination: { preposition: 'to', term: noun('mark', { location: at(project.site) }) } });
  }
  if (!reason) return;
  const expected = natural(step.peerFrom) ? check(relate('while', move,
    action('stay', { subject: noun('piece', { modifier: 'other' }), location: at(step.peerFrom) }))) : check(move);
  return { proof, expected, why: sentences(
    action('predict', { subject: noun('alignment', { modifier: 'current' }), object: noun('landing', { article: 'a', location: to }),
      destination: { preposition: 'after', term: command } }), reason) };
}

type Proof = NonNullable<ReturnType<typeof transferContact>>['proof'];
export function observedTransferContact(choice: CapturedChoiceRationale, r: DirectionalReturn, before: NativeRows, after: NativeRows) {
  const { step, transfer, width, priorContact, transform } = choice.facts as
    { step: RelayStep; transfer: Proof; width: number; priorContact: string; transform: string | null };
  const isTransfer = choice.criterion === 'prepared.test_aligned_transfer';
  if (!transfer?.actor || !priorContact || !choice.evidence.includes(priorContact)
    || !natural(width) || !width || !step || !natural(step.from) || !natural(step.to) || step.from === step.to
    || step.op !== 'ACTION' + r.command || (step.op === transform) !== isTransfer || step.role || step.select || step.passenger
    || r.nativeCheck?.reason !== 'measure_prepared_return' || r.nativeCheck.matched === false
    || r.nativeCheck.experimentVerdict === 'refuted') return;
  const { actor, pitch, origin } = transfer;
  if (!pitch?.every(x => natural(x) && x > 0) || !origin?.every(natural)) return;
  const box = (n: number) => contactCellBox({ actor, pitch, origin, width, role: '' }, n);
  const source = box(step.from), target = box(step.to);
  const good = (b: NativeBox) => b.every(natural) && b[2] < before[0]!.length && b[3] < before.length;
  if (!good(source) || !good(target)) return;
  const matches = (rows: NativeRows) => geometricComponents(rows).filter(p => p.area > 1
    && symbolicDigest(poseFamilyKey({ ...p, palette_value: p.color })).slice(0, 24) === actor);
  const inBox = (parts: ReturnType<typeof matches>, b: NativeBox) => parts.filter(({ bbox: a }) =>
    a[0] >= b[0] && a[1] >= b[1] && a[2] <= b[2] && a[3] <= b[3]);
  const first = matches(before), last = matches(after);
  if (inBox(first, source).length !== 1 || inBox(last, target).length !== 1
    || inBox(first, target).length || inBox(last, source).length) return;
  const at = (n: number) => site(n % width + 1, Math.floor(n / width) + 1);
  const moved = action('move', { subject: controlled, origin: at(step.from), tense: 'past',
    destination: { preposition: 'to', term: at(step.to) } });
  if (step.peerFrom !== undefined || step.peerTo !== undefined) {
    if (!natural(step.peerFrom) || step.peerFrom !== step.peerTo || [step.from, step.to].includes(step.peerFrom)) return;
    const fixed = box(step.peerFrom);
    if (!good(fixed) || inBox(first, fixed).length !== 1) return;
    for (let y = fixed[1]; y <= fixed[3]; y++) for (let x = fixed[0]; x <= fixed[2]; x++) if (before[y]![x] !== after[y]![x]) return;
    return relate('while', moved, action('stay', { subject: noun('piece', { modifier: 'other' }), location: at(step.peerFrom), tense: 'past' }));
  }
  if (first.length !== 1 || last.length !== 1) return;
  return sentences(moved, isTransfer
    ? action('match', { subject: noun('landing'), object: noun('prediction'), tense: 'past' })
    : action('support', { subject: noun('tile', { modifier: 'prepared' }), object: controlled, tense: 'past' }));
}
