import { framedPatterns } from '../logos-engine/v6-geometric-scene.ts';
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import { pixelsAt, pointKey } from './managed-framed-access.ts';
import { rotated } from './managed-glyph-access.ts';
import type { NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import { action, check, color, count, input, noun, pair, reference, relate, sentences, site, such, termList, type Clause } from './reasoning-english.ts';
import { choiceRationale, type CapturedChoiceRationale } from './choice-rationale.ts';
import { framedChoiceRationale, type FramedChoiceFacts } from './choice-route-rationales.ts';
import { fogEntryFrame, measureFogDiscovery, fogGlyphAlignmentContacts, measuredFogDisplay, type FogGlyphRoute, type FogGlyphStep } from './fog-glyph-route.ts';

const pixel = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');
const same = (a: NativePoint, b: NativePoint) => a[0] === b[0] && a[1] === b[1];
const matches = (a: FogGlyphRoute['glyph'], b: FogGlyphRoute['glyph']) =>
  a.mask === b.mask && a.ink === b.ink && a.turn === b.turn;

function contactProbe(facts: Readonly<Record<string, unknown>>) {
  const { kind, purpose, inset, contact } = facts;
  if (kind !== 'initial' || purpose !== 'contact' || inset || contact) return;
  const body = facts.current as { at: NativePoint; pitch: number } | null;
  const step = facts.step as { from?: NativePoint; landing: NativePoint } | null;
  const route = facts.route as { target: NativePoint } | null;
  const sites = (facts.model as { pair?: { sites?: number[][] } } | null)?.pair?.sites;
  if (!body?.at || !step?.landing || !route?.target || !same(step.landing, route.target) || sites?.length !== 2
    || sites.some(box => !Array.isArray(box) || box.length !== 4 || !box.every(Number.isInteger))
    || sites[0]!.join() === sites[1]!.join()) return;
  return { from: step.from ?? body.at, pitch: body.pitch, landing: step.landing, sites };
}

export function framedContactChoice(facts: FramedChoiceFacts, evidence: readonly string[]) {
  const probe = contactProbe({ ...facts });
  if (!probe) return framedChoiceRationale(facts, evidence);
  const at = pixel(probe.landing);
  const why = sentences(action('differ', { subject: noun('surface', { location: at }),
    destination: { preposition: 'from', term: noun('floor', { modifier: 'observed' }) } }),
    action('change', { subject: noun('contact'), object: noun('motif', { modifier: 'displayed' }), tense: 'may' }));
  const expected = sentences(check(action('reach', { subject: noun('piece'), object: at })),
    action('compare', { object: noun('motif', { modifier: 'both', plural: true }),
      destination: { preposition: 'after', term: noun('contact') } }),
    check(action('change', { subject: noun('access') })));
  return choiceRationale('frames.test_contrasting_surface', why, { ...facts }, evidence, { expected });
}

/** The moving piece and the two framed patterns are independent readings.
 * Accept a unique rotation of one pattern with its peer unchanged. */
export function measuredContactTurn(before: NativeRows, after: NativeRows, sites: number[][]) {
  if (sites.length !== 2) return;
  const read = (rows: NativeRows) => framedPatterns(rows, geometricComponents(rows));
  const first = read(before), second = read(after);
  let change;
  for (const box of sites) {
    const [a, b] = [first, second].map(patterns => patterns.find(p => p.bbox.join() === box.join()));
    if (!a || !b || a.scale !== b.scale || a.color !== b.color) return;
    const prior = a.mask.map(pointKey).sort().join(';'), next = b.mask.map(pointKey).sort().join(';');
    if (prior === next) continue;
    const turns = [1, 2, 3].filter(n => rotated(prior, n) === next);
    if (change || turns.length !== 1) return;
    change = { at: b.center, box: b.bbox, amount: turns[0] === 2 ? 'half' as const : 'quarter' as const };
  }
  return change;
}

function contactFinding(choice: CapturedChoiceRationale, before: NativeRows, after: NativeRows) {
  const probe = contactProbe(choice.facts);
  if (!probe) return;
  const { from, landing, pitch, sites } = probe;
  if (!Number.isInteger(pitch) || pitch < 1 || [before, after].some(rows => [from, landing].some(([x, y]) =>
    x < 0 || y < 0 || x + pitch > (rows[0]?.length ?? 0) || y + pitch > rows.length))) return;
  const prior = pixelsAt(before, from, pitch).join();
  if (prior !== pixelsAt(after, landing, pitch).join() || prior === pixelsAt(after, from, pitch).join()
    || prior === pixelsAt(before, landing, pitch).join()) return;
  const turn = measuredContactTurn(before, after, sites);
  if (!turn) return;
  return sentences(action('move', { subject: noun('piece'), origin: pixel(from),
    destination: { preposition: 'to', term: pixel(landing) }, tense: 'past' }),
    action('keep', { subject: noun('piece'), object: noun('appearance', { article: 'its' }), tense: 'past' }),
    action('rotate', { subject: noun('motif', { location: pixel(turn.at) }), tense: 'past',
      destination: { preposition: 'by', term: noun('turn', { article: 'a', modifier: turn.amount }) } }),
    action('stay', { subject: noun('motif', { modifier: 'other' }), state: 'unchanged', tense: 'past' }));
}

/** A planned crossing needs the same recorded entry, landing and observation.
 * A planned refill must still be available on the step being described. */
function routeStop(local: FogGlyphRoute, step: FogGlyphStep) {
  if (step.band || step.wait || step.distance <= 1 || !step.entry || !step.to || !['rotation', 'exit'].includes(step.need)) return;
  const key = pointKey(step.entry);
  const landing = local.landings?.[key];
  if (step.effect === 'transport' && step.transferEvidence && local.landingEvidence?.[key] === step.transferEvidence
    && landing && same(landing, step.to) && !same(step.entry, step.to)) return 'transfer';
  if (step.effect === 'charge' && !step.transferEvidence && same(step.entry, step.to)
    && local.atlas?.[key] === 'charge' && !local.spent?.includes(key)
    && step.refills?.some(at => same(at, step.to))) return 'refill';
}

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
  if (step.band && !target && need === 'discover_exit') {
    const why = sentences(action('remain', { subject: noun('landing', { of: noun('transfer') }), state: 'unknown' }),
      action('enter', { subject: such('SIC'), object: noun('band', { location: pixel(step.entry) }),
        purpose: action('find', { object: noun('exit') }) }),
      action('show', { subject: noun('gauge'), object: count('move', units, undefined, 'remaining') }));
    const expected = sentences(action('measure', { object: noun('landing') }),
      action('verify', { object: noun('tile', { modifier: 'new', plural: true }) }),
      check(action('change', { subject: noun('motif', { modifier: 'displayed' }) })));
    return choiceRationale('frames.measure_unknown_transfer_landing', why, facts, refs, { expected });
  }
  const stop = routeStop(local, step);
  if (!target?.evidence || !carry.rotation.evidence || step.band || step.wait || step.transferEvidence && !stop
    || !['rotation', 'color', 'exit'].includes(need) || effect !== null && effect !== need && !stop
    || distance > units && !step.refills?.length) return framedChoiceRationale(facts, refs);

  const exit = noun('exit', { location: pixel(target.at) });
  const command = input(Number(step.action.replace(/^ACTION/, '')));
  const contact = !!effect && same(step.to, step.target) && distance === 1;
  const finish = need === 'exit' && distance === 1 && same(step.to, target.at);
  if (effect && !contact && !stop) return framedChoiceRationale(facts, refs);
  const piece = noun('piece');
  const motif = noun('motif', { ink: glyph.ink });
  const why: Clause[] = [];
  if (need === 'rotation' && contacts) {
    why.push(relate('if', action('align', { subject: count('contact', contacts), object: motif, tense: 'would',
      instrument: noun('exit', { ink: target.glyph.ink, location: pixel(target.at) }) }),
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
  const gap = ([x, y]: NativePoint) => Math.abs(x - step.target[0]) + Math.abs(y - step.target[1]);
  // Name the remembered map only if the route's next cells and its matching
  // exit are present in the pre-command atlas with retained observations.
  const mapped = need === 'exit' && distance > 1 && step.entry && same(step.target, target.at)
    && local.refs?.length && local.refs.every(ref => refs.includes(ref))
    && local.atlas?.[pointKey(target.at)] === 'exit'
    && [step.entry, step.to].every(at => local.atlas[pointKey(at)] && local.atlas[pointKey(at)] !== 'wall');
  // Only a direct budget with a consistent projected balance can be
  // compressed. A refill breaks subtraction, even on a familiar route.
  const direct = mapped && !step.refills?.length && Number.isSafeInteger(units)
    && Number.isSafeInteger(distance) && distance <= units && units - distance === step.units;
  if (direct) why[0] = action('match', { subject: motif,
    object: noun('exit', { modifier: 'remembered', location: pixel(target.at) }) });
  if (contact || finish) {
    why.push(action('bring', { subject: command, object: piece, tense: 'should',
      destination: { preposition: 'to', term: destination },
      ...(need === 'color' ? { purpose: action('recolor', { object: motif }) } : {}) }));
  } else if (mapped || stop || gap(step.to) >= gap(local.at)) {
    if (stop === 'transfer') why.push(action('carry', { subject: noun('transfer', { modifier: 'earlier' }), object: piece,
      origin: pixel(step.entry), destination: { preposition: 'to', term: pixel(step.to) }, tense: 'past' }));
    const next = stop === 'transfer' ? noun('entry', { location: pixel(step.entry) })
      : stop === 'refill' ? noun('refill', { location: pixel(step.to) }) : pixel(step.to);
    why.push(action('move', { subject: command, object: piece, ...(!mapped ? { origin: pixel(local.at) } : {}), tense: 'should',
      destination: { preposition: 'to', term: next }, purpose: mapped ? undefined : action('follow', { object: noun('route'),
        destination: { preposition: 'to', term: destination } }) }));
  } else {
    why.push(action('use', { subject: such('SIC'), object: command,
      purpose: action('approach', { object: destination }) }));
  }
  const cost = mapped ? action('show', { subject: noun('map', { modifier: 'remembered' }),
    object: noun('route', { article: 'a', of: count('move', distance) }), destination: { preposition: 'to', term: destination } })
    : action('require', { subject: noun('route'), object: count('move', distance) });
  const available = action('show', { subject: noun('gauge'), object: count('move', units, undefined, 'remaining') });
  why.push(direct ? action('use', { subject: noun('route', { modifier: 'mapped' }),
    object: count('move', distance, units, 'available'), tense: 'should' })
    : relate(distance > units ? 'but' : 'and', cost, available, 'comma'));
  if (step.refills?.length && (stop !== 'refill' || step.refills.length > 1)) {
    const refills = step.refills.map(point => noun('refill', { location: pixel(point) }));
    // The deficit proves a refill is necessary on this route, not that every stop is essential.
    if (distance > units && refills.length === 1) {
      why.push(action('need', { subject: such('SIC'), object: refills[0], purpose: action('complete', { object: noun('route') }) }));
    } else why.push(action('include', { subject: noun('route'), object: refills.length === 1 ? refills[0] : termList(...refills) }));
  }
  if (stop === 'refill') why.push(action('restore', { subject: noun('refill'), object: noun('reserve'), tense: 'should' }));
  why.push(mapped ? action('expect', { object: count('move', step.units, undefined, 'remaining'), location: destination })
    : action('leave', { subject: noun('route'), object: count('move', step.units, undefined, 'available'), tense: 'should' }));
  const expected: Clause[] = [];
  if (stop === 'transfer') expected.push(check(action('reach', { subject: piece,
    object: noun('entry', { location: pixel(step.entry) }), state: 'first' })));
  expected.push(check(action('reach', { subject: piece, object: pixel(step.to) })));
  if (stop === 'refill') expected.push(check(action('increase', { subject: noun('reserve') })),
    check(action('disappear', { subject: noun('refill') })));
  else if (contact && need === 'color') expected.push(check(relate('while',
    action('change', { subject: noun('color'), destination: { preposition: 'to', term: color(target.glyph.ink) } }),
    action('stay', { subject: noun('outline'), state: 'unchanged' }))));
  else if (contact && need === 'rotation') expected.push(check(relate('while',
    action('repeat', { subject: motif, object: noun('turn', { modifier: 'observed' }) }),
    action('stay', { subject: pair(noun('color'), noun('shape')), state: 'unchanged' }))));
  else expected.push(check(action('stay', { subject: motif, state: 'unchanged' })));
  if ((need === 'rotation' || need === 'exit' && !finish) && stop !== 'refill' && Number.isInteger(units) && units > 0) {
    // A route consumes one unit per command, including a recorded transfer.
    // step.units is the projected reserve at the route endpoint, not after this step.
    expected.push(action('verify', { object: noun('map') }),
      check(action('show', { subject: noun('gauge'), object: count('move', units - 1, undefined, 'remaining') })));
  } else if (stop !== 'refill') expected.push(action('verify', { object: pair(noun('map'), noun('reserve', { modifier: 'remaining' })) }));
  if (finish) expected.push(check(action('complete', { subject: such('SIC'), object: noun('level') })));
  const aim = stop === 'transfer' ? 'use_recorded_transfer' : stop === 'refill' ? 'reach_refill'
    : finish ? 'reach_matching_exit' : contact ? 'try_station_contact' : 'approach_' + need;
  return choiceRationale('frames.' + aim, sentences(...why), facts, refs, { expected: sentences(...expected) });
}

/** All three readings must come from one public return. A score change alone
 * says nothing about the final position or the motif. */
export function observedFogGlyphReturn(choice: CapturedChoiceRationale,
  boards: { readonly before: NativeRows; readonly after: NativeRows; readonly frames?: readonly NativeRows[] } | undefined,
  completedLevel?: number): Clause | undefined {
  if (boards && completedLevel === undefined && choice.criterion === 'frames.test_contrasting_surface'
    && choice.evidence.includes(choice.capturedAt.observationRef)) return contactFinding(choice, boards.before, boards.after);
  if (!boards || choice.facts.kind !== 'fog' || !choice.criterion.startsWith('frames.')) return;
  const local = choice.facts.model as FogGlyphRoute, step = choice.facts.step as FogGlyphStep;
  if (step?.band && !local?.target && step.need === 'discover_exit' && completedLevel === undefined
    && choice.evidence.includes(choice.capturedAt.observationRef)) {
    const measured = measureFogDiscovery(boards.before, boards.after, local, step);
    if (!measured) return;
    const entry = fogEntryFrame(boards.frames ?? [], local, step);
    if (!entry) return;
    const { before, after, target, tiles, open } = measured;
    const exit = noun('exit', { modifier: 'candidate', location: pixel(target.at), ink: target.glyph.ink });
    const approach = action('move', { subject: noun('piece'), origin: pixel(before.at),
      destination: { preposition: 'to', term: noun('band', { location: pixel(step.entry) }) }, tense: 'past' });
    return sentences(action('show', { subject: reference('frame', entry), content: approach, tense: 'past' }),
      action('carry', { subject: noun('transfer'), object: noun('piece'),
        destination: { preposition: 'to', term: pixel(after.at) }, tense: 'past' }),
      action('use', { subject: such('SIC'), object: noun('connection', { article: 'this' }), tense: 'can',
        destination: { preposition: 'on', term: noun('route', { article: 'a', modifier: 'later' }) } }),
      action('reveal', { subject: noun('transfer'), object: count('tile', tiles, undefined, 'new'), tense: 'past' }),
      action('show', { subject: noun('map'), object: open ? pair(noun('floor', { modifier: 'open', location: pixel(open) }), exit) : exit, tense: 'past' }),
      action('stay', { subject: noun('motif', { modifier: 'displayed' }), state: 'unchanged', tense: 'past' }),
      action('change', { subject: noun('reserve'), origin: count('move', local.units),
        destination: { preposition: 'to', term: count('move', after.units) }, tense: 'past' }));
  }
  if (!local?.target?.evidence || !local.carry?.rotation?.evidence || !step?.to || !local.at || !local.glyph
    || !local.carry.memory?.reserve || !Array.isArray(local.carry.memory.actor) || !Array.isArray(local.carry.display?.box)
    || !choice.evidence.includes(local.target.evidence) || !choice.evidence.includes(local.carry.rotation.evidence)
    || !choice.evidence.includes(choice.capturedAt.observationRef) || step.band || step.wait
    || !['rotation', 'color', 'exit'].includes(step.need)) return;
  const stop = routeStop(local, step);
  if (step.effect !== null && step.effect !== step.need && !stop) return;
  if (stop === 'transfer' && (!choice.evidence.includes(step.transferEvidence!) || !fogEntryFrame(boards.frames ?? [], local, step))) return;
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
    if (stop === 'transfer') findings.push(action('lead', { subject: noun('transfer', { modifier: 'known' }),
      origin: pixel(step.entry), destination: { preposition: 'to', term: noun('landing', { modifier: 'expected' }) }, tense: 'past' }));
    if (stop === 'refill' && after.units <= before.units) return;
    if (matches(before.glyph, after.glyph)) {
      const unchanged = action('stay', { subject: noun('motif', { ink: after.glyph.ink }), state: 'unchanged', tense: 'past' });
      findings.push(step.effect === 'rotation' && step.need === 'rotation'
        ? relate('but', action('expect', { subject: such('SIC'), object: noun('rotation', { article: 'a' }), tense: 'past' }), unchanged, 'comma')
        : unchanged);
    } else if (before.glyph.ink === after.glyph.ink && (step.need === 'rotation' || step.need === 'exit')
      && fogGlyphAlignmentContacts({ ...local, target: { ...target, glyph: after.glyph } }) === 1) {
      // Only credit a turn matching the witnessed transformation. The actor
      // can reach the predicted site without encountering the moving station.
      findings.push(action('repeat', { subject: noun('motif', { ink: after.glyph.ink }),
        object: noun('turn', { modifier: 'observed' }), tense: 'past' }));
      if (step.need === 'exit' && !matches(after.glyph, target.glyph)) {
        findings.push(action('match', { subject: noun('motif'), object: noun('exit'), negative: true }));
      } else if (!matches(after.glyph, target.glyph)) {
        const remaining = fogGlyphAlignmentContacts({ ...local, glyph: after.glyph });
        if (remaining) findings.push(action('align', { subject: count('turn', remaining, undefined, 'additional'),
          object: noun('motif'), instrument: noun('exit'), tense: 'would' }));
      }
    } else if (before.glyph.mask === after.glyph.mask && before.glyph.turn === after.glyph.turn) {
      findings.push(relate('while', action('change', { subject: noun('color'), origin: color(before.glyph.ink),
        destination: { preposition: 'to', term: color(after.glyph.ink) }, tense: 'past' }),
        action('stay', { subject: noun('outline'), state: 'unchanged', tense: 'past' })));
    } else return;
    if (matches(after.glyph, target.glyph)) findings.push(action('match', { subject: noun('motif'), object: noun('exit'), tense: 'past' }));
    else if (after.glyph.ink === target.glyph.ink && before.glyph.ink !== target.glyph.ink) findings.push(
      action('match', { subject: noun('color', { modifier: 'new' }), object: noun('color', { of: noun('exit') }), tense: 'past' }));
    findings.push(action(stop === 'refill' ? 'increase' : 'change', { subject: noun('reserve'), origin: count('move', before.units),
      destination: { preposition: 'to', term: count('move', after.units) }, tense: 'past' }));
    if (completedLevel !== undefined) findings.push(action('complete', { subject: such('SIC'), object: reference('level', completedLevel), tense: 'past' }));
    return sentences(...findings);
  }
}
