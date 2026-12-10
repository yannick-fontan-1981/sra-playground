import type { NativeBox, NativeCommand, NativeObservation } from '../logos-engine/v6-native-types.ts';
import { choiceRationale } from './choice-rationale.ts';
import type { PeriodicChoiceFacts } from './choice-view-rationales.ts';
import { action, check, count, input, noun, reference, relate, sentences, site, termList, type Clause, type Term } from './reasoning-english.ts';

export interface PeriodicProfileLayout {
  selectors: NativeBox[]; buttons: [NativeBox, NativeBox]; colors: number[];
  gauges: { x: number; base: number; height: number; box: NativeBox }[]; top: number; bottom: number;
}
export interface PeriodicProfileSample { profiles: number[][]; selected: number; totals: number[] }
export interface PeriodicProfileChoiceFacts extends PeriodicChoiceFacts { readonly layout: PeriodicProfileLayout; readonly control: NativeCommand }
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
/** Layouts pass through canonical serialization between commands. Property
 * insertion order is not a change of the observed board. Retain every measured
 * landmark, target, color and sampling boundary in the compatibility check. */
export function samePeriodicProfileLayout(first: PeriodicProfileLayout, second: PeriodicProfileLayout): boolean {
  const signature = (layout: PeriodicProfileLayout) => [layout.selectors, layout.buttons, layout.colors,
    layout.gauges.map(gauge => [gauge.x, gauge.base, gauge.height, gauge.box]), layout.top, layout.bottom];
  return same(signature(first), signature(second));
}
const center = ([l, t, r, b]: NativeBox) => site(Math.floor((l + r) / 2) + 1, Math.floor((t + b) / 2) + 1, 'pixel');
const pattern = (layout: PeriodicProfileLayout, index: number) => noun('pattern', { ink: layout.colors[index], location: center(layout.selectors[index]!) });
const button = (layout: PeriodicProfileLayout, left: boolean) => noun('button', { modifier: left ? 'leftmost' : 'rightmost', location: center(layout.buttons[left ? 0 : 1]) });
const command = (value: NativeCommand) => input(Number(value.action_ref.slice(6)), value.data.x !== undefined && value.data.y !== undefined ? [value.data.x, value.data.y] : undefined);
function followUpCommand(value: unknown): Term | undefined {
  if (!value || typeof value !== 'object') return;
  const input = value as NativeCommand;
  if (!/^ACTION[1-6]$/.test(input.action_ref) || !input.data || typeof input.data !== 'object') return;
  return command(input);
}
const gauges = (layout: PeriodicProfileLayout, totals: readonly number[], tense: 'past' | 'present' | 'should' = 'present'): Clause[] =>
  layout.gauges.map((gauge, i) => ({ gauge, value: totals[i]! })).sort((a, b) => a.gauge.x - b.gauge.x).map(({ gauge, value }) =>
    action('show', { subject: noun('gauge', { location: site(gauge.x + 1, gauge.base + 1, 'pixel') }),
      object: count('pixel', value, gauge.height), tense }));
function shifts(layout: PeriodicProfileLayout, values: readonly number[], periods: readonly number[], tense: 'past' | 'would'): Clause[] {
  return values.flatMap((delta, i) => !delta ? [] : [action('match', { subject: pattern(layout, i), tense,
    object: noun('shift', { article: 'a', ...(Math.abs(delta) * 2 === periods[i] ? {} : { modifier: delta > 0 ? 'rightward' as const : 'leftward' as const }), of: count('column', Math.abs(delta)) }) }),
  ...(Math.abs(delta) * 2 === periods[i] ? [action('produce', { subject: noun('direction', { modifier: 'both', plural: true }), object: noun('pattern', { modifier: 'same' }) })] : [])]);
}

/** The choice keeps the current measured readings and the later reverse-shift premise separate. */
export function periodicProfileExplanation(f: PeriodicProfileChoiceFacts, evidence: readonly string[]) {
  const why: Clause[] = gauges(f.layout, f.totals), expected: Clause[] = [];
  let criterion: string;
  if (f.shifts === null) {
    criterion = 'profiles.test_shared_shift';
    why.push(action('move', { subject: noun('direction', { modifier: 'measured', plural: true }), object: pattern(f.layout, f.selected), tense: 'past' }),
      action('match', { subject: count('button', 2), object: noun('appearance') }),
      action('test', { subject: command(f.control), object: noun('shift', { modifier: 'shared' }),
        destination: { preposition: 'before', term: button(f.layout, true) } }));
    expected.push(action('compare', { object: noun('position', { of: noun('pattern', { modifier: 'all', plural: true }) }) }),
      check(action('remain', { subject: noun('selection'), state: 'unchanged' })));
  } else {
    const selecting = f.strategy === 'select_profile_for_residual';
    criterion = selecting ? 'profiles.select_required_contributor' : f.left && !f.reverseConfirmed
      ? 'profiles.test_inverse_shared_shift' : 'profiles.reuse_shift_in_shortest_sum_route';
    if (selecting) why.push(action('require', { subject: noun('shift', { modifier: 'following' }), object: noun('selection', { of: pattern(f.layout, f.selected) }) }));
    else if (f.left && !f.reverseConfirmed) why.push(action('support', { subject: noun('return', { modifier: 'earlier' }),
      object: noun('shift', { of: button(f.layout, false) }), tense: 'past' }),
    action('test', { subject: command(f.control), object: noun('shift', { modifier: 'reverse' }) }));
    else why.push(action('support', { subject: noun('return', { modifier: 'earlier', plural: true }), object: noun('shift', { of: command(f.control) }), tense: 'past' }));
    why.push(...shifts(f.layout, f.shifts, f.profiles.map(profile => profile.length), 'would'));
    if (f.afterGap !== null && f.afterGap > f.beforeGap) why.push(action('increase', { subject: noun('step', { modifier: 'current' }),
      object: noun('gap', { modifier: 'total' }), origin: count('pixel', f.beforeGap), destination: { preposition: 'to', term: count('pixel', f.afterGap) }, tense: 'would' }));
    if (f.routeLength) {
      const route = action('find', { subject: noun('search'), object: noun('route', { modifier: 'shortest', of: count('command', f.routeLength) }),
        destination: { preposition: 'to', term: noun('match', { of: noun('target', { modifier: 'all', plural: true }) }) }, tense: 'past' });
      why.push(f.conditionalReverse ? relate('if', route,
        action('reverse', { subject: button(f.layout, true), object: noun('shift', { modifier: 'measured', plural: true }) })) : route);
    }
    if (f.followUp.length) {
      const commands = f.followUp.flatMap(step => { const term = followUpCommand(step.action); return term ? [term] : []; });
      if (commands.length === f.followUp.length) why.push(action('use', { subject: noun('sequence', { modifier: 'remaining' }), object: termList(...commands) }));
    }
    if (f.alternatives.some(option => option.equalLength)) why.push(action('resolve', { subject: noun('order', { of: noun('search') }),
      object: noun('tie', { of: noun('route', { modifier: 'shortest', plural: true }) }) }));
    if (selecting) expected.push(check(action('be', { subject: pattern(f.layout, f.selected), object: noun('pattern', { modifier: 'selected' }) })),
      check(action('remain', { subject: noun('gauge', { plural: true }), state: 'unchanged' })));
    else if (f.predicted) {
      const readings = gauges(f.layout, f.predicted, 'should');
      if (f.left && !f.reverseConfirmed && readings.length) expected.push(relate('if',
        readings.reduce((all, reading) => relate('and', all, reading)),
        action('reverse', { subject: button(f.layout, true), object: noun('shift', { modifier: 'measured', plural: true }) })));
      else expected.push(...readings);
    }
    if (f.left && !f.reverseConfirmed) expected.push(check(action('reverse', { subject: button(f.layout, true), object: noun('shift', { modifier: 'measured', plural: true }) })));
  }
  return choiceRationale(criterion, sentences(...why), { ...f }, evidence, { expected: sentences(...expected) });
}

export interface PeriodicProfileReturn {
  readonly [key: string]: unknown;
  readonly schema: 'sic.periodic-profile-return.v1'; readonly beforeRef: string; readonly afterRef: string;
  readonly layout: PeriodicProfileLayout; readonly before: PeriodicProfileSample; readonly returned: PeriodicProfileSample | null;
  readonly actualShifts: readonly number[] | null; readonly expectedShifts: readonly number[] | null;
  readonly expectedSelected: number; readonly predictionMatched: boolean;
  readonly frameIndex: number | null; readonly completedLevel: number | null;
  readonly reverseWasKnown: boolean; readonly reverseTestedHere: boolean; readonly remainingReverseUnconfirmed: boolean;
}
const natural = (v: unknown): v is number => Number.isSafeInteger(v) && Number(v) >= 0;
const box = (v: unknown): v is NativeBox => Array.isArray(v) && v.length === 4 && v.every(natural) && v[0]! <= v[2]! && v[1]! <= v[3]!;
const sample = (v: unknown): v is PeriodicProfileSample => !!v && typeof v === 'object'
  && natural((v as PeriodicProfileSample).selected) && Array.isArray((v as PeriodicProfileSample).profiles)
  && (v as PeriodicProfileSample).profiles.length > 0 && (v as PeriodicProfileSample).profiles.every(profile => Array.isArray(profile) && profile.length >= 2 && profile.every(natural))
  && Array.isArray((v as PeriodicProfileSample).totals) && (v as PeriodicProfileSample).totals.every(natural)
  && (v as PeriodicProfileSample).selected < (v as PeriodicProfileSample).profiles.length;
const mod = (value: number, period: number) => ((value % period) + period) % period;
function measuredShifts(first: PeriodicProfileSample, second: PeriodicProfileSample): number[] | null {
  if (first.profiles.length !== second.profiles.length) return null;
  const result = first.profiles.map((old, i) => {
    const next = second.profiles[i];
    if (!next || next.length !== old.length) return null;
    const offset = next.findIndex((_, delta) => next.every((n, x) => n === old[mod(x - delta, old.length)]));
    return offset < 0 ? null : offset > old.length / 2 ? offset - old.length : offset;
  });
  return result.every(v => v !== null) ? result as number[] : null;
}
const prediction = (actual: readonly number[] | null, expected: readonly number[] | null, before: PeriodicProfileSample, selected: number, returned: PeriodicProfileSample | null) =>
  !!actual && !!returned && returned.selected === selected && (expected ? same(actual, expected.map((delta, i) => {
    const period = before.profiles[i]!.length, value = mod(delta, period); return value > period / 2 ? value - period : value;
  })) : actual.some(value => value !== 0));

/** The caller supplies only a sample remeasured on a compatible public frame.
 * A missing terminal sample leaves the official advance independent of gauge claims. */
export function capturePeriodicProfileReturn(args: { before: NativeObservation; after: NativeObservation; layout: PeriodicProfileLayout;
  previous: PeriodicProfileSample; returned: PeriodicProfileSample | null; expectedShifts: readonly number[] | null; expectedSelected: number;
  frameIndex: number | null; reverseWasKnown: boolean; reverseTestedHere: boolean; routeNeedsReverse: boolean }): PeriodicProfileReturn {
  const actualShifts = args.returned ? measuredShifts(args.previous, args.returned) : null;
  const predictionMatched = prediction(actualShifts, args.expectedShifts, args.previous, args.expectedSelected, args.returned);
  return { schema: 'sic.periodic-profile-return.v1', beforeRef: args.before.observation_ref, afterRef: args.after.observation_ref,
    layout: args.layout, before: args.previous, returned: args.returned, actualShifts, expectedShifts: args.expectedShifts,
    expectedSelected: args.expectedSelected, predictionMatched, frameIndex: args.returned ? args.frameIndex : null,
    completedLevel: args.after.levels_completed === args.before.levels_completed + 1 ? args.before.level_epoch : null,
    reverseWasKnown: args.reverseWasKnown, reverseTestedHere: args.reverseTestedHere && predictionMatched,
    remainingReverseUnconfirmed: args.routeNeedsReverse && !args.reverseWasKnown && !(args.reverseTestedHere && predictionMatched) };
}

export function readPeriodicProfileReturn(value: unknown, beforeRef: string, afterRef: string): PeriodicProfileReturn | undefined {
  if (!value || typeof value !== 'object') return;
  const f = value as PeriodicProfileReturn, layout = f.layout;
  if (f.schema !== 'sic.periodic-profile-return.v1' || f.beforeRef !== beforeRef || f.afterRef !== afterRef || !sample(f.before) || !layout
    || !Array.isArray(layout.selectors) || layout.selectors.length !== f.before.profiles.length || !layout.selectors.every(box)
    || !Array.isArray(layout.colors) || layout.colors.length !== layout.selectors.length || !layout.colors.every(natural)
    || !Array.isArray(layout.buttons) || layout.buttons.length !== 2 || !layout.buttons.every(box)
    || !Array.isArray(layout.gauges) || layout.gauges.length !== f.before.totals.length || !layout.gauges.every(g => g && natural(g.x) && natural(g.base) && natural(g.height) && box(g.box))
    || !natural(f.expectedSelected) || f.expectedSelected >= f.before.profiles.length
    || (f.expectedShifts !== null && (!Array.isArray(f.expectedShifts) || f.expectedShifts.length !== f.before.profiles.length || !f.expectedShifts.every(Number.isSafeInteger)))
    || ![f.predictionMatched, f.reverseWasKnown, f.reverseTestedHere, f.remainingReverseUnconfirmed].every(v => typeof v === 'boolean')
    || (f.completedLevel !== null && (!natural(f.completedLevel) || f.completedLevel < 1))
    || (f.frameIndex !== null && !natural(f.frameIndex))) return;
  if (f.returned === null) {
    if (f.actualShifts !== null || f.predictionMatched || f.frameIndex !== null || f.reverseTestedHere) return;
  } else {
    if (!sample(f.returned) || f.returned.profiles.length !== f.before.profiles.length || f.returned.totals.length !== layout.gauges.length
      || !same(f.actualShifts, measuredShifts(f.before, f.returned))
      || f.predictionMatched !== prediction(f.actualShifts, f.expectedShifts, f.before, f.expectedSelected, f.returned)) return;
    for (const current of [f.before, f.returned]) if (!layout.gauges.every((gauge, i) => current.totals[i] === current.profiles.reduce((sum, profile) => sum + profile[gauge.x % profile.length]!, 0))) return;
  }
  if ((f.reverseTestedHere && !f.predictionMatched) || ((f.reverseTestedHere || f.reverseWasKnown) && f.remainingReverseUnconfirmed)) return;
  return structuredClone(f);
}

export function composePeriodicProfileReturn(f: PeriodicProfileReturn): Clause {
  const clauses: Clause[] = [];
  if (f.returned && f.actualShifts) {
    if (f.frameIndex !== null) clauses.push(action('show', { subject: reference('frame', f.frameIndex + 1),
      object: noun('return', { modifier: 'following' }) }));
    if (f.before.selected !== f.returned.selected) clauses.push(action('be', { subject: pattern(f.layout, f.returned.selected), object: noun('pattern', { modifier: 'selected' }) }));
    else clauses.push(action('stay', { subject: noun('selection'), state: 'unchanged', tense: 'past' }));
    clauses.push(...shifts(f.layout, f.actualShifts, f.before.profiles.map(profile => profile.length), 'past'), ...gauges(f.layout, f.returned.totals));
    if (same(f.before.totals, f.returned.totals)) clauses.push(action('stay', {
      subject: noun('height', { plural: true, of: noun('gauge', { plural: true }) }), state: 'unchanged', tense: 'past' }));
    if (f.predictionMatched) clauses.push(action('support', { subject: noun('return'), object: f.expectedShifts === null
      ? noun('shift', { modifier: 'shared' }) : noun('prediction', { of: noun('step', { modifier: 'current' }) }) }));
    if (f.reverseTestedHere) clauses.push(action('support', { subject: noun('return'), object: noun('shift', { modifier: 'reverse', of: button(f.layout, true) }) }));
    if (f.remainingReverseUnconfirmed) clauses.push(action('remain', { subject: noun('shift', { modifier: 'reverse', of: button(f.layout, true) }), state: 'unconfirmed' }));
  } else clauses.push(action('confirm', { subject: noun('return'), object: noun('height', { of: noun('gauge', { plural: true }) }), negative: true }));
  if (f.completedLevel !== null) clauses.push(action('record', { subject: noun('game'), object: noun('completion', { of: reference('level', f.completedLevel) }), tense: 'past' }));
  return sentences(...clauses);
}
