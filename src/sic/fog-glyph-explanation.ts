import type { NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import { action, check, color, count, input, noun, pair, reference, relate, sentences, site, such, termList, type Clause } from './reasoning-english.ts';
import { choiceRationale, type CapturedChoiceRationale } from './choice-rationale.ts';
import { framedChoiceRationale } from './choice-route-rationales.ts';
import { fogGlyphAlignmentContacts, measuredFogDisplay, type FogGlyphRoute, type FogGlyphStep } from './fog-glyph-route.ts';

const pixel = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');
const same = (a: NativePoint, b: NativePoint) => a[0] === b[0] && a[1] === b[1];
const matches = (a: FogGlyphRoute['glyph'], b: FogGlyphRoute['glyph']) =>
  a.mask === b.mask && a.ink === b.ink && a.turn === b.turn;

/** The route endpoint, next landing and current effect are distinct.
 * Cite the underlying exit and rotation measurements directly on the
 * certificate, without changing arbitration or the command's guard. */
export function fogGlyphChoice(local: FogGlyphRoute, step: FogGlyphStep, evidence: readonly string[], effectKnown: boolean) {
  const { glyph, target, units, carry } = local;
  const { need, effect, distance } = step;
  const contacts = need === 'rotation' ? fogGlyphAlignmentContacts(local) : undefined;
  const facts = { kind: 'fog' as const, purpose: need, input: step.action, contact: !!effect,
    known: { shape: effectKnown && effect === 'shape', color: effectKnown && effect === 'color', rotation: effectKnown && effect === 'rotation' },
    current: glyph, target, step, model: local, reserve: units, distance, index: 0,
    revealEstimate: step.revealEstimate, band: !!step.band, rotationContacts: contacts,
    color: glyph.ink, targetColor: target?.glyph.ink };
  const retained = [target?.evidence, carry.rotation.evidence, carry.rotationWitness, step.transferEvidence];
  const refs = [...evidence, ...retained.filter((ref): ref is string => !!ref)];
  if (!target?.evidence || !carry.rotation.evidence || step.band || step.wait || step.transferEvidence
    || !['rotation', 'color', 'exit'].includes(need) || effect !== null && effect !== need
    || distance > units && !step.refills?.length) return framedChoiceRationale(facts, refs);

  const exit = noun('exit', { location: pixel(target.at) });
  const command = input(Number(step.action.replace(/^ACTION/, '')));
  const contact = !!effect && same(step.to, step.target) && distance === 1;
  const finish = need === 'exit' && distance === 1 && same(step.to, target.at);
  if (effect && !contact) return framedChoiceRationale(facts, refs);
  const piece = noun('piece');
  const motif = noun('motif', { ink: glyph.ink });
  const why: Clause[] = [];
  if (need === 'rotation' && contacts) {
    why.push(relate('but', action('match', { subject: noun('color', { of: noun('motif') }), object: noun('color', { of: exit }) }),
      action('need', { subject: noun('motif'), object: noun('rotation', { article: 'a' }) }), 'comma'));
    why.push(relate('if', action('align', { subject: count('contact', contacts), object: motif, tense: 'would' }),
      action('repeat', { subject: noun('station'), object: noun('turn', { modifier: 'observed' }) })));
  } else if (need === 'color' && glyph.ink !== target.glyph.ink) {
    why.push(action('require', { subject: exit, object: noun('motif', { ink: target.glyph.ink }) }));
  } else if (need === 'exit' && matches(glyph, target.glyph)) {
    why.push(action('match', { subject: motif, object: exit }));
  } else return framedChoiceRationale(facts, refs);
  const mobile = need === 'rotation' && local.samples.some(sample => !same(sample.at, local.samples[0]!.at));
  const destination = need === 'exit' ? noun('exit') : mobile
    ? noun('position', { modifier: 'predicted', of: noun('station', { modifier: 'moving' }), location: pixel(step.target) })
    : noun('station', { location: pixel(step.target) });
  if (contact || finish) {
    why.push(action('bring', { subject: command, object: piece, tense: 'should',
      destination: { preposition: 'to', term: destination },
      ...(need === 'color' ? { purpose: action('recolor', { object: motif }) } : {}) }));
  } else {
    why.push(action('use', { subject: such('SIC'), object: command,
      purpose: action('approach', { object: destination }) }));
  }
  const cost = action('require', { subject: noun('route'), object: count('move', distance) });
  const available = action('show', { subject: noun('gauge'), object: count('move', units, undefined, 'remaining') });
  why.push(relate(distance > units ? 'but' : 'and', cost, available, 'comma'));
  if (step.refills?.length) {
    const refills = step.refills.map(point => noun('refill', { location: pixel(point) }));
    why.push(action('include', { subject: noun('route'), object: refills.length === 1 ? refills[0] : termList(...refills) }));
  }
  why.push(action('predict', { subject: noun('plan'), object: count('move', step.units, undefined, 'remaining'),
    destination: { preposition: 'on', term: noun('arrival') } }));
  const expected = [check(action('reach', { subject: piece, object: pixel(step.to) }))];
  if (contact && need === 'color') expected.push(check(relate('while',
    action('change', { subject: noun('color'), destination: { preposition: 'to', term: color(target.glyph.ink) } }),
    action('stay', { subject: noun('outline'), state: 'unchanged' }))));
  else if (contact && need === 'rotation') expected.push(check(action('rotate', { subject: motif })));
  else expected.push(check(action('stay', { subject: motif, state: 'unchanged' })));
  expected.push(action('verify', { object: pair(noun('map'), noun('reserve', { modifier: 'remaining' })) }));
  if (finish) expected.push(check(action('complete', { subject: such('SIC'), object: noun('level') })));
  return choiceRationale('frames.' + (finish ? 'reach_matching_exit' : contact ? 'try_station_contact' : 'approach_' + need),
    sentences(...why), facts, refs, { expected: sentences(...expected) });
}

/** All three readings must come from one public return. A score change alone
 * says nothing about the final position or the motif. */
export function observedFogGlyphReturn(choice: CapturedChoiceRationale,
  boards: { readonly before: NativeRows; readonly after: NativeRows; readonly frames?: readonly NativeRows[] } | undefined,
  completedLevel?: number): Clause | undefined {
  if (!boards || choice.facts.kind !== 'fog' || !choice.criterion.startsWith('frames.')) return;
  const local = choice.facts.model as FogGlyphRoute, step = choice.facts.step as FogGlyphStep;
  if (!local?.target?.evidence || !local.carry?.rotation?.evidence || !step?.to || !local.at || !local.glyph
    || !local.carry.memory?.reserve || !Array.isArray(local.carry.memory.actor) || !Array.isArray(local.carry.display?.box)
    || !choice.evidence.includes(local.target.evidence) || !choice.evidence.includes(local.carry.rotation.evidence)
    || !choice.evidence.includes(choice.capturedAt.observationRef) || step.band || step.wait
    || !['rotation', 'color', 'exit'].includes(step.need) || step.effect !== null && step.effect !== step.need) return;
  const { target, carry, hiddenInk, glyph } = local;
  const before = measuredFogDisplay(boards.before, carry, hiddenInk);
  if (!before || !same(before.at, local.at) || before.units !== local.units || !matches(before.glyph, glyph)) return;
  const win = completedLevel !== undefined;
  const frames = win ? boards.frames ?? [] : [boards.after];
  for (const [index, rows] of frames.entries()) {
    const after = measuredFogDisplay(rows, carry, hiddenInk);
    if (!after || !same(after.at, step.to) || same(before.at, after.at)) continue;
    if (win && (step.need !== 'exit' || !same(after.at, target.at) || !matches(after.glyph, target.glyph))) continue;
    const arrival = action('reach', { subject: noun('piece'), object: pixel(after.at), tense: 'past' });
    const findings: Clause[] = [win ? action('show', { subject: reference('frame', index + 1), content: arrival, tense: 'past' }) : arrival];
    if (matches(before.glyph, after.glyph)) {
      findings.push(action('stay', { subject: noun('motif', { ink: after.glyph.ink }), state: 'unchanged', tense: 'past' }));
    } else if (before.glyph.mask === after.glyph.mask && before.glyph.turn === after.glyph.turn) {
      findings.push(relate('while', action('change', { subject: noun('color'), origin: color(before.glyph.ink),
        destination: { preposition: 'to', term: color(after.glyph.ink) }, tense: 'past' }),
        action('stay', { subject: noun('outline'), state: 'unchanged', tense: 'past' })));
    } else return;
    if (matches(after.glyph, target.glyph)) findings.push(action('match', { subject: noun('motif'), object: noun('exit'), tense: 'past' }));
    else if (after.glyph.ink === target.glyph.ink && before.glyph.ink !== target.glyph.ink) findings.push(
      action('match', { subject: noun('color', { modifier: 'new' }), object: noun('color', { of: noun('exit') }), tense: 'past' }));
    findings.push(action('change', { subject: noun('reserve'), origin: count('move', before.units),
      destination: { preposition: 'to', term: count('move', after.units) }, tense: 'past' }));
    if (completedLevel !== undefined) findings.push(action('complete', { subject: such('SIC'), object: reference('level', completedLevel), tense: 'past' }));
    return sentences(...findings);
  }
}
