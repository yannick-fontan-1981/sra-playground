import { matchCoupledPair, type CoupledPair } from '../logos-engine/v6-coupled-pair-observation.ts';
import type { NativePoint } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import { readSubsetExperimentReturn, composeSubsetExperimentReturn } from './subset-experiment-clarity.ts';
import { readPeriodicProfileReturn } from './periodic-profile-explanation.ts';
import { action, count, noun, sentences, site, type Clause } from './reasoning-english.ts';

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const natural = (n: unknown): n is number => Number.isSafeInteger(n) && Number(n) >= 0;
const point = (p: unknown): p is NativePoint => Array.isArray(p) && p.length === 2 && p.every(natural);
const pixel = ([x,y]: NativePoint) => site(x + 1, y + 1, 'pixel');
function pair(value: unknown): value is CoupledPair {
  const p = value as CoupledPair;
  return !!p && natural(p.value) && natural(p.size) && p.size > 1 && Array.isArray(p.boxes)
    && p.boxes.length === 2 && p.boxes.every(b => Array.isArray(b) && b.length === 4 && b.every(natural)
      && b[2] - b[0] + 1 === p.size && b[3] - b[1] + 1 === p.size) && !same(p.boxes[0], p.boxes[1]);
}

/** Bind auxiliary returns to the exact test that acquired them. Never use a later
 * projection or a failed correspondence as evidence of a stationary piece. */
export function observedProbe(choice: CapturedChoiceRationale, facts: Record<string, unknown>, after: string,
  won: boolean, command: number, click?: NativePoint): Clause | undefined {
  const before = choice.capturedAt.observationRef, basis = choice.facts;
  if (!before || !after || before === after || facts.beforeRef !== before || facts.afterRef !== after) return;
  if (choice.criterion.startsWith('scope.')) {
    const result = readSubsetExperimentReturn(facts, before, after);
    const selected = basis.selected as { point?: NativePoint } | undefined;
    if (!result || command !== 6 || !same(click, result.point) || !same(selected?.point, result.point)
      || result.total !== basis.totalSites || !Array.isArray(basis.possible) || basis.possible.length !== result.candidatesBefore
      || result.completedLevel !== (won ? choice.capturedAt.level : null)
      || (result.navigation && (!Array.isArray(basis.focus) || basis.focus.length !== result.navigation.visibleBefore))) return;
    return composeSubsetExperimentReturn(result);
  }
  if (won) return;
  if (facts.schema === 'sic.mixed-fill-return.v1' && choice.criterion.startsWith('field-repair.')) {
    if (command !== 6 || !point(click) || !same(click, facts.commandPoint) || !point(facts.point) || !point(facts.size)
      || !same(facts.point, basis.point) || !facts.size.every(v => v > 0)
      || !click.every((v,i) => v >= (facts.point as NativePoint)[i]! && v < (facts.point as NativePoint)[i]! + (facts.size as NativePoint)[i]!)
      || !natural(facts.expected) || facts.expected !== basis.expected || facts.value !== basis.before
      || !Array.isArray(facts.inks) || !facts.inks.every(natural) || new Set(facts.inks).size < 2
      || !natural(facts.otherChanges) || !natural(facts.outside)) return;
    return sentences(action('show', { subject: noun('cell', { location: pixel(facts.point) }),
      object: count('color', new Set(facts.inks).size), tense: 'past' }),
    action('appear', { subject: noun('fill', { modifier: 'predicted', ink: facts.expected }), negative: true, tense: 'past' }),
    action(facts.otherChanges ? 'change' : 'stay', { subject: noun('rest', { of: noun('pattern') }),
      ...(!facts.otherChanges ? { state: 'unchanged' as const } : {}), tense: 'past' }),
    ...(facts.outside ? [action('change', { subject: noun('board'), destination: { preposition: 'outside', term: noun('pattern') }, tense: 'past' })] : []));
  }
  if (facts.command !== 'ACTION' + command || command < 1 || command > 4) return;
  if (facts.schema === 'sic.pair-probe-return.v1' && choice.criterion === 'coupled_clarity.measure_direction') {
    const initial = facts.previous, detected = facts.detected;
    if (basis.input !== facts.command || basis.kind !== 'probe' || !pair(initial) || !same(initial.boxes, basis.previous)
      || !Array.isArray(detected) || detected.length > 1 || !detected.every(p => pair(p) && p.value === initial.value && p.size === initial.size)) return;
    const match = detected.length === 1 ? matchCoupledPair(initial, detected[0]!) : null;
    const reported = facts.match as typeof match;
    if (!match) {
      if (reported !== null) return;
      const pieces = initial.boxes.map(([t,l]) => noun('piece', { location: pixel([l,t]) }));
      return sentences(action('confirm', { subject: noun('return'), object: noun('correspondence', {
        article: 'a', modifier: 'unique' }), negative: true, tense: 'past' }),
        action('remain', { subject: noun('movement', { of: { kind: 'pair', left: pieces[0]!, right: pieces[1]! } }),
          state: 'unknown' }),
        action('need', { subject: { kind: 'such', value: 'SIC' }, object: noun('test', { article: 'a', modifier: 'new' }), purpose: action('predict', { object: noun('meeting') }) }));
    }
    if (!reported || !same(match.boxes, reported.boxes) || !same(match.deltas, reported.deltas)) return;
    return sentences(...initial.boxes.map(([t,l], i) => {
      const subject = noun('piece', { location: pixel([l,t]) }), [y,x] = match.boxes[i]!;
      return t === y && l === x ? action('stay', { subject, manner: 'in place', tense: 'past' })
        : action('move', { subject, destination: { preposition: 'to', term: pixel([x,y]) }, tense: 'past' });
    }));
  }
  if (facts.schema === 'sic.profile-direction-return.v1' && choice.criterion.startsWith('input.')) {
    const profile = readPeriodicProfileReturn(facts.profile, before, after);
    if (!profile?.returned || !profile.actualShifts || profile.completedLevel !== null
      || profile.returned.selected !== profile.before.selected || profile.layout.gauges.length === 0) return;
    const index = profile.before.selected, delta = profile.actualShifts[index]!;
    if (Math.abs(delta) !== 1 || profile.actualShifts.some((d,i) => i !== index && d !== 0)) return;
    const [l,t,r,b] = profile.layout.selectors[index]!;
    const ambiguous = profile.before.profiles[index]!.length === 2;
    const pattern = noun('pattern', { modifier: 'selected', location: pixel([Math.floor((l+r)/2),Math.floor((t+b)/2)]) });
    return sentences(action('match', { subject: pattern, object: noun('shift', { article: 'a', of: count('column',1),
      ...(!ambiguous ? { modifier: delta > 0 ? 'rightward' as const : 'leftward' as const } : {}) }), tense: 'past' }),
    ...(ambiguous ? [action('produce', { subject: noun('direction', { modifier: 'both' }), object: noun('pattern', { modifier: 'same' }) })] : []),
    action('stay', { subject: noun('selection'), state: 'unchanged', tense: 'past' }),
    action('stay', { subject: noun('pattern', { modifier: 'other', plural: true }), state: 'unchanged', tense: 'past' }),
    ...profile.layout.gauges.map((g,i) => {
      const subject = noun('gauge', { location: pixel([g.x,g.base]) });
      const first = profile.before.totals[i]!, last = profile.returned!.totals[i]!;
      return first === last ? action('stay', { subject, location: count('pixel',last,g.height), tense: 'past' })
        : action('change', { subject, origin: count('pixel',first,g.height),
          destination: { preposition: 'to', term: count('pixel',last,g.height) }, tense: 'past' });
    }));
  }
}
