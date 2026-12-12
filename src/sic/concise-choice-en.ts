import { shortPlanReason } from './concise-plan-reasons.ts';
import type { NativePoint } from '../logos-engine/v6-native-types.ts';
import { displayCascadeDetailRationale, type DisplayCascadeChoiceFacts } from './choice-display-coupling-rationale.ts';
import type { ContactChoiceFacts } from './choice-delivery-rationales.ts';
import { orderedContactChoice, type OrderedContactDisplay } from './choice-ordered-contact-rationale.ts';
import { captureChoiceRationale, type CapturedChoiceRationale, type ChoiceRationale } from './choice-rationale.ts';
import { action, check, color, count, hasBoundWording, input, isReasoningClause, noun, pair,
  reference, relate, renderSentence, sentences, site, such, termList, type Clause, type Term } from './reasoning-english.ts';

type Field = 'reason' | 'expectation';
const at = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const positive = (value: number) => Number.isSafeInteger(value) && value > 0;
const natural = (value: number) => Number.isSafeInteger(value) && value >= 0;
const point = (p: NativePoint) => Array.isArray(p) && p.length === 2 && p.every(natural);

// The alternative is available only if the original producer still binds
// these facts to the very same choice, goal and pre-command tests.
function reproduces(c: CapturedChoiceRationale, source: ChoiceRationale | undefined) {
  return source && !source.invalid && c.criterion === source.criterion && same(c.facts, source.facts)
    && same(c.clause, source.clause) && same(c.expected, source.expected) && same(c.goal, source.goal);
}

function rankedButton(c: CapturedChoiceRationale, field: Field): Clause | undefined {
  const f = c.facts as unknown as DisplayCascadeChoiceFacts;
  const { ranking: rank, previousChoice: prior, current, distance, samples, controls, indicators } = f;
  const { runner, nextClicks } = rank;
  const box = controls[f.index], ink = current.controlInks[f.index];
  const rows = samples.map(s => s.setting);
  if (!box || ink === undefined || !Number.isFinite(rank.score) || !Number.isFinite(f.predictedActivation) || c.continuation || !runner || !positive(distance) || !positive(f.hypotheses)
    || !positive(f.settingsCompared) || !samples.length || !rows.includes(current.setting) || rows.includes(rank.goalSetting)
    || f.seen || rank.skippedInaccessible || rank.score <= runner.score || !Number.isFinite(runner.score)
    || !positive(runner.distance) || rank.score < 0 || runner.score < 0 || !natural(rank.goalSetting) || !natural(current.setting)
    || indicators.length < 1 || f.parallel !== (indicators.length > 1)
    || c.evidence[0] !== c.capturedAt.observationRef || (prior && !c.facts.previousChoiceLinked)
    || nextClicks.length !== distance || nextClicks.some(({ index, setting, seen }, i) =>
      !controls[index] || setting !== (current.setting ^ (1 << index)) || seen !== rows.includes(setting)
      || !((rank.goalSetting ^ current.setting) & (1 << index))
      || (i > 0 && Number(seen) < Number(nextClicks[i - 1]!.seen)))
    || !reproduces(c, displayCascadeDetailRationale(f, c.evidence))) return;
  const center = ([l, t, r, b]: readonly [number, number, number, number]) =>
    at([Math.floor((l + r) / 2), Math.floor((t + b) / 2)]);
  const immediate = distance === 1;
  const extraClicks = runner.distance - distance;
  if (Math.abs(runner.predictedActivation - runner.score - 0.12 * (runner.distance - 1)) > 1e-9
    || !Number.isFinite(runner.predictedActivation) || runner.predictedActivation < 0 || runner.predictedActivation > 1
    || !natural(runner.setting) || runner.setting === rank.goalSetting
    || new Set(nextClicks.map(click => click.index)).size !== distance) return;
  const next = (f.setting & (1 << f.index)) ? f.activeColor : f.initial;
  if (next === undefined || next === ink || (next === null && ink !== f.initial)) return;
  const button = noun('button', { location: center(box) });
  const lamps = noun('indicator', { modifier: 'final', plural: f.parallel || undefined });
  const target = noun('indicator', { modifier: 'final', plural: f.parallel || undefined,
    location: termList(...indicators.map(i => center(i.box))) });
  if (field === 'expectation') {
    const expected = next === null
      ? action('become', { subject: noun('button', { ink, location: center(box) }), tense: 'should', state: 'active' })
      : check(action('change', { subject: button, origin: color(ink), destination: { preposition: 'to', term: color(next) } }));
    return sentences(expected,
      action('stay', { subject: noun('button', { modifier: 'other', plural: true }), tense: 'should', state: 'unchanged' }),
      action('compare', { object: noun('signal', { modifier: 'intermediate', plural: true }),
        destination: { preposition: 'with', term: noun('value', { article: 'their', modifier: 'earlier', plural: true }) } }),
      immediate ? check(action('be', { subject: target, state: 'active' }))
        : action('compare', { object: target, destination: { preposition: 'with',
          term: noun('color', { article: f.parallel ? 'their' : 'its', modifier: 'earlier', plural: f.parallel || undefined }) } }));
  }

  const changed = c.facts.changedPreparedGoal === true;
  const continuing = prior && prior.distance > 1 && !changed;
  const goal = continuing ? noun('setting', { modifier: 'planned' })
    : noun('setting', { article: 'a', modifier: changed ? 'different' : 'new' });
  const plan = noun('setting', { article: 'this' });
  const why: Clause[] = [action('select', { subject: such('SIC'), object: button,
    purpose: action(immediate ? 'test' : 'prepare', { object: goal, ...(immediate ? { instrument: count('click', distance) } : {}) }) })];
  if (!immediate) {
    // Tie-break by left-to-right order only among *new* next states.
    const fresh = nextClicks.filter(step => !step.seen);
    if (!fresh.length || fresh.some(step => step.index !== f.index && controls[step.index]![0] <= box[0])) return;
    why.push(action('require', { subject: plan, object: count('click', distance) }));
    if (fresh.length < nextClicks.length) why.push(action('rank', { subject: such('SIC'),
      object: noun('setting', { article: 'a', modifier: 'new' }),
      destination: { preposition: 'before', term: noun('setting', { article: 'a', modifier: 'known' }) } }));
    if (fresh.length > 1) why.push(action('begin', { subject: such('SIC'),
      destination: { preposition: 'with', term: noun('button', { modifier: 'leftmost',
        of: count('button', fresh.length, undefined, 'eligible') }) } }));
  }
  if (prior && c.facts.reachedWithoutActivation) {
    const idle = indicators.filter(i => i.ink === f.initial);
    why.push(action('be', { subject: f.parallel ? count('indicator', idle.length, undefined, 'final') : lamps,
      object: color(f.initial), destination: { preposition: 'after', term: noun('click', { modifier: 'last' }) }, tense: 'past' }));
  }
  if (prior && prior.sampleCount + 1 === samples.length && prior.hypotheses > f.hypotheses) {
    why.push(action('eliminate', { subject: noun('observation', { modifier: 'last' }), tense: 'past',
      object: count('hypothesis', prior.hypotheses - f.hypotheses, prior.hypotheses) }));
  } else why.push(action('fit', { subject: count('hypothesis', f.hypotheses),
    object: count('observation', samples.length, undefined, 'recorded') }));

  const points = (v: number) => count('point', Math.round(v * 100));
  why.push(action('rank', { subject: plan, state: 'first',
    destination: { preposition: 'among', term: count('setting', f.settingsCompared, undefined, 'untested') },
    ...(immediate && Math.round(rank.score * 100) > Math.round(runner.score * 100) ? { instrument: points(rank.score) } : {}) }));
  const score = noun('score', { modifier: 'projected' });
  if (!immediate) why.push(action('reduce', { subject: noun('cost', { of: count('click', distance - 1, undefined, 'additional') }),
    object: score, origin: points(f.predictedActivation), destination: { preposition: 'to', term: points(rank.score) } }));
  else {
    const competing = noun('setting', { modifier: 'competing' });
    const a = Math.round(rank.score * 100), b = Math.round(runner.score * 100);
    if (extraClicks > 0) {
      why.push(action('require', { subject: competing, object: count('click', extraClicks, undefined, 'additional') }));
      if (a > b)
        why.push(action('reduce', { subject: noun('cost', { modifier: 'additional' }),
          object: noun('score', { article: 'its' }), origin: points(runner.predictedActivation),
          destination: { preposition: 'to', term: points(runner.score) } }));
    } else if (a > b) {
      why.push(action('have', { subject: competing, object: points(runner.score) }));
    } else {
      why.push(action('have', { subject: plan, object: noun('score', { modifier: 'higher' }),
        destination: { preposition: 'for', term: noun('activation', { of: lamps }) } }));
    }
  }
  why.push(action('remain', { subject: noun('activation', { of: lamps }), state: 'unconfirmed' }));
  return sentences(...why);
}

function orderedShift(c: CapturedChoiceRationale, field: Field): Clause | undefined {
  const f = c.facts as unknown as ContactChoiceFacts & { display: OrderedContactDisplay };
  const { display: d, crossed: cross, omission } = f;
  const next = cross?.nextContact, later = d?.later, prior = c.continuation;
  if (!cross?.knownSelection || cross.select || !/^ACTION[1-4]$/.test(f.command) || !f.predicted || !f.measured.includes(f.command)
    || !next || !later?.motion || next.after !== later.after || !positive(next.after) || !positive(next.moved)
    || !omission  || d.remaining !== omission.remaining + 1
    || d.activeBefore === null || d.activeAfter !== d.activeBefore || d.activeBefore !== cross.axis
    || !d.after || d.after.length !== 2 || d.before.length !== 2 || d.selectionPoint || d.coupled
    || f.counterexample.length || f.receivers || f.guides
    || !same(cross.progressBefore, cross.progressAfter) || !positive(d.landings.length)
    || (prior && (!prior.matched || prior.observationRef !== c.capturedAt.observationRef
      || prior.action !== c.capturedAt.sequence))) return;
  const index = d.activeBefore, other = 1 - index;
  const before = d.before[index]!, after = d.after[index]!, fixed = d.after[other]!;
  const own = cross.progressAfter[index]!, rest = cross.progressAfter[other]!;
  const along = after.axis, across = along === 0 ? 1 : 0;
  if (!/^ACTION[1-4]$/.test(later.motion.command) || later.support.axis !== next.axis
    || !(omission.result === 'blocked' || omission.result === 'incomplete') || !positive(omission.remaining)
    || !after.reference || !fixed.reference || !point(after.reference) || !point(fixed.reference)
    || !point(before.root) || !point(after.root) || !point(after.tip) || !point(later.landing)
    || fixed.axis === along || before.axis !== along || !same(fixed, d.before[other])
    || !same(before.referenceColors, after.referenceColors) || !same(before.reference, after.reference)
    || before.root[across] === after.root[across] || before.root[along] !== after.root[along]
    || before.tip[along] !== after.tip[along] || after.root[across] !== after.tip[across]
    || own.matched !== own.total || !positive(own.total) || own.total !== after.referenceColors.length
    || !positive(rest.total) || !natural(rest.matched) || rest.matched > rest.total
    || !reproduces(c, orderedContactChoice(f, d, c.evidence))) return;
  // Some shifts also move pieces outside the reference order. The
  // projected landing count is not the number ordered by this support.
  // Leave their detailed Check to the native per-piece projection.
  if (own.total < d.landings.length) {
    if (field !== 'reason' || !d.crossesLink || !same(later.motion.before, after)
      || next.axis !== along || next.after !== 1 || !d.landings.every(p => point(p.point) && p.ink !== null && natural(p.ink))
      || new Set(d.landings.map(p => p.point.join(','))).size !== d.landings.length) return;
    const lines: Clause[] = [action('shift', { subject: input(Number(f.command.slice(6))), tense: 'should',
      object: noun('support', { modifier: along ? 'vertical' : 'horizontal' }),
      origin: at(before.root), destination: { preposition: 'to', term: at(after.root) } })];
    if (prior) lines.push(action('support', { subject: noun('return', { of: reference('action', prior.action) }),
      tense: 'past', object: noun('prediction', { modifier: 'earlier' }) }));
    const move = noun('move', { article: 'this' });
    lines.push(action('require', { subject: move, object: noun('connection', { article: 'a', modifier: 'visible' }) }),
      action('move', { subject: count('piece', d.landings.length), tense: 'should' }),
      action('preserve', { subject: noun('support', { article: 'this' }), tense: 'should',
        object: noun('order', { modifier: 'reference', of: count('piece', own.total), location: at(after.reference) }) }),
      action('bring', { subject: input(Number(later.motion.command.slice(6))), tense: 'should',
        object: noun('piece', { article: 'a' }), destination: { preposition: 'to', term: at(later.landing) },
        location: noun('contact', { modifier: 'next' }) }),
      relate('if', action('predict', { subject: noun('model'), object: omission.result === 'blocked'
        ? noun('move', { article: 'a', modifier: 'blocked' }) : noun('mismatch', { article: 'a' }) }),
        action('issue', { subject: such('SIC'), object: count('command', omission.remaining, undefined, 'remaining'),
          destination: { preposition: 'without', term: move } })));
    return sentences(...lines);
  }
  if (own.total !== d.landings.length) return;
  const direction = Math.sign(after.tip[along] - after.root[along]);
  const pieces = [...d.landings].sort((a, b) => direction * (a.point[along] - b.point[along]));
  if (!direction || pieces.some(({ point: p, ink }, i) => !point(p) || p[across] !== after.root[across]
    || ink === null || ink !== after.referenceColors[i]
    || (p[along] - (pieces[i - 1]?.point ?? after.root)[along]) * direction <= 0
    || (after.tip[along] - p[along]) * direction < 0)) return;
  const uniform = pieces.every(p => p.ink === pieces[0]!.ink);
  const group: Term = { ...count('piece', own.total), ink: uniform ? pieces[0]!.ink! : undefined };
  const modifier = along ? 'vertical' : 'horizontal';
  const support = noun('support', { modifier });
  if (field === 'expectation') {
    const positions = uniform
      ? action('occupy', { subject: group, tense: 'should', object: termList(...pieces.map(p => at(p.point))) })
      : action('verify', { object: termList(...pieces.map(p => noun('piece', { article: 'a', ink: p.ink!, location: at(p.point) }))) });
    return sentences(check(action('connect', { subject: support, object: pair(at(after.root), at(after.tip)) })), positions,
      action('compare', { object: noun('order', { of: noun('piece', { plural: true }) }),
        destination: { preposition: 'with', term: noun('order', { modifier: 'reference', location: at(after.reference) }) } }),
      action('match', { subject: count('piece', rest.matched, rest.total), tense: 'should',
        object: noun('order', { modifier: 'reference', location: at(fixed.reference) }),
        destination: { preposition: 'on', term: noun('support', { modifier: fixed.axis ? 'vertical' : 'horizontal', location: at(fixed.root) }) } }));
  }
  const move = noun('move', { article: 'this' });
  const why: Clause[] = [action('shift', { subject: input(Number(f.command.slice(6))), tense: 'should',
    object: noun('support', { modifier, with: group }), origin: at(before.root), destination: { preposition: 'to', term: at(after.root) } })];
  if (prior) why.push(action('support', { subject: noun('return', { of: reference('action', prior.action) }),
    tense: 'past', object: noun('prediction', { modifier: 'earlier' }) }));
  const preserve = action('preserve', { subject: d.crossesLink ? such('it') : move, tense: 'should',
    object: noun('order', { modifier: 'reference' }) });
  why.push(d.crossesLink ? relate('and', action('require', { subject: move,
    object: noun('connection', { article: 'a', modifier: 'visible' }) }), preserve) : preserve);
  const laterInput = input(Number(later.motion.command.slice(6)));
  why.push(action('move', { subject: count('piece', next.moved), tense: 'should',
    destination: { preposition: 'after', term: count('command', next.after, undefined, 'additional') } }),
    action('bring', { subject: laterInput, object: noun('piece', { article: 'a' }), tense: 'should',
      destination: { preposition: 'to', term: at(later.landing) }, location: noun('contact', { modifier: 'next' }) }),
    relate('if', action('predict', { subject: noun('model'), object: omission.result === 'blocked'
      ? noun('move', { article: 'a', modifier: 'blocked' }) : noun('mismatch', { article: 'a' }) }),
      action('issue', { subject: such('SIC'), object: count('command', omission.remaining, undefined, 'remaining'),
        destination: { preposition: 'without', term: move } })));
  return sentences(...why);
}

/** Recompose only a fully bound pre-command alternative. The caller remains
 * responsible for checking its exact admission against the reviewed text. */
export function conciseChoice(choice: CapturedChoiceRationale, palette: readonly string[], field: Field): string | undefined {
  const compose = choice?.criterion === 'display_detail.projected_activation_and_next_control'
    ? rankedButton : choice?.criterion === 'ordered_contact.prepare_next_piece_contact' ? orderedShift
      : field === 'reason' ? shortPlanReason : undefined;
  if (!compose || (field !== 'reason' && field !== 'expectation')) return;
  try {
    if (!captureChoiceRationale(choice, choice.capturedAt, choice.continuation)) return;
    const clause = compose(choice, field);
    if (clause && isReasoningClause(clause) && hasBoundWording(clause, palette)) return renderSentence(clause, palette);
  } catch {
    // Missing fields in older or malformed certificates leave the existing admission untouched.
    return;
  }
}

