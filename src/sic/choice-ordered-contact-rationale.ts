import type { NativeBox, NativePoint } from '../logos-engine/v6-native-types.ts';
import type { ContactChoiceFacts } from './choice-delivery-rationales.ts';
import { choiceRationale } from './choice-rationale.ts';
import type { CrossedPiercingLayout, CrossedPiercingPose } from './crossed-piercing.ts';
import { action, check, color, count, input, noun, pair, relate, sentences, site, termList, type Clause, type Term } from './reasoning-english.ts';

export interface ContactSupportDisplay {
  readonly axis: 0 | 1;
  readonly root: NativePoint;
  readonly tip: NativePoint;
  readonly reference: NativePoint | null;
  readonly referenceColors: readonly number[];
}
export interface OrderedContactDisplay {
  readonly before: readonly ContactSupportDisplay[];
  readonly after: readonly ContactSupportDisplay[] | null;
  readonly activeBefore: number | null;
  readonly activeAfter: number | null;
  readonly landings: readonly { point: NativePoint; ink: number | null }[];
  readonly possibleActive: readonly number[];
  readonly eligibleProbeCommands: readonly string[];
  readonly selectionPoint: NativePoint | null;
  readonly remaining: number | null;
}
interface RootedProjection {
  root: NativeBox; tip: number; pieces: readonly [string, NativeBox][];
}
const center = ([l, t, r, b]: NativeBox): NativePoint => [Math.floor((l + r) / 2), Math.floor((t + b) / 2)];
const pixel = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');
const same = (a: NativePoint, b: NativePoint) => a[0] === b[0] && a[1] === b[1];
const support = (value?: ContactSupportDisplay): Term => noun('support', {
  ...(value ? { modifier: value.axis === 0 ? 'horizontal' as const : 'vertical' as const, location: pixel(value.root) } : {}),
});
const endpoint = (value: ContactSupportDisplay) => noun('endpoint', { of: support(value), location: pixel(value.tip) });

export function rootedContactDisplay(before: RootedProjection, after: RootedProjection | null,
  reference: NativeBox | null, remaining: number | null, eligibleProbeCommands: readonly string[]): OrderedContactDisplay {
  const describe = (projection: RootedProjection): ContactSupportDisplay => ({ axis: 0, root: center(projection.root),
    tip: [projection.tip, Math.floor((projection.root[1] + projection.root[3]) / 2)],
    reference: reference ? center(reference) : null, referenceColors: [] });
  // Same material/position comparison as movedPieces; interchangeable copies
  // must not acquire false individual identities from their current array rank.
  const key = ([id, box]: readonly [string, NativeBox]) => id.split(':', 2).join(':') + ':' + box.join(',');
  const occupied = new Set(before.pieces.map(key));
  return { before: [describe(before)], after: after ? [describe(after)] : null, activeBefore: 0, activeAfter: after ? 0 : null,
    landings: after ? after.pieces.filter(piece => !occupied.has(key(piece))).map(([, box]) => ({ point: center(box), ink: null })) : [],
    possibleActive: [0], eligibleProbeCommands, selectionPoint: null, remaining };
}

export function crossedContactDisplay(layout: CrossedPiercingLayout, before: CrossedPiercingPose,
  after: CrossedPiercingPose | null, activeBefore: number | null, activeAfter: number | null,
  selectionPoint: NativePoint | null, remaining: number | null, possibleActive: readonly number[],
  eligibleProbeCommands: readonly string[]): OrderedContactDisplay {
  const cell = (column: number, row: number): NativePoint => [layout.origin[0] + column * layout.stride + Math.floor((layout.stride - 1) / 2),
    layout.origin[1] + row * layout.stride + Math.floor((layout.stride - 1) / 2)];
  const describe = (pose: CrossedPiercingPose) => layout.shafts.map((shaft, index): ContactSupportDisplay => {
    const { line, reach } = pose.heads[index]!;
    return { axis: shaft.axis, root: shaft.axis === 0 ? cell(0, line) : cell(line, 0),
      tip: shaft.axis === 0 ? cell(reach, line) : cell(line, reach), reference: shaft.select,
      referenceColors: shaft.targets.map(type => layout.materials[type]!) };
  });
  const occupied = new Set(before.cubes.map(({ at, type }) => at + ':' + type));
  return { before: describe(before), after: after ? describe(after) : null, activeBefore, activeAfter,
    landings: after ? after.cubes.filter(({ at, type }) => !occupied.has(at + ':' + type)).map(({ at, type }) => ({
      point: cell(at % layout.width, Math.floor(at / layout.width)), ink: layout.materials[type]!,
    })) : [], possibleActive, eligibleProbeCommands, selectionPoint, remaining };
}

function progress(f: ContactChoiceFacts, d: OrderedContactDisplay, expected: boolean): Clause[] {
  if (!f.crossed) {
    const origin = d.before[0]?.reference;
    const reference = noun('order', { modifier: 'reference', ...(origin ? { location: pixel(origin) } : {}) });
    const clause = action('match', { subject: count('piece', f.prefixAfter, f.order.length), object: noun('prefix', { of: reference }),
      ...(expected ? {} : { tense: 'should' as const }) });
    return [expected ? check(clause) : clause];
  }
  return f.crossed.progressAfter.map((item, index) => {
    const value = d.after?.[index] ?? d.before[index]!;
    const reference = noun('order', { modifier: 'reference', ...(value.reference ? { location: pixel(value.reference) } : {}) });
    const clause = action('match', { subject: count('piece', item.matched, item.total), object: reference,
      destination: { preposition: 'on', term: support(value) }, ...(expected ? {} : { tense: 'should' as const }) });
    return expected ? check(clause) : clause;
  });
}

/** An explanation of the chosen contact route. This does not choose or shorten
 * a route and never treats the omitted-step simulation as a public return. */
export function orderedContactChoice(f: ContactChoiceFacts, d: OrderedContactDisplay, evidence: readonly string[]) {
  const button = input(Number(f.command.slice(6)), d.selectionPoint ?? undefined);
  const current = d.activeBefore === null ? undefined : d.before[d.activeBefore];
  const next = d.activeAfter === null ? undefined : d.after?.[d.activeAfter];
  const why: Clause[] = [], expected: Clause[] = [];
  let criterion: string;
  if (f.crossed?.active === null) {
    criterion = 'identify_active_support';
    why.push(action('have', { subject: button, object: count('landing', d.possibleActive.length, undefined, 'feasible') }),
      action('identify', { subject: noun('movement', { modifier: 'observed' }), object: noun('support', { modifier: 'active' }), tense: 'can' }));
    if (d.eligibleProbeCommands.length) why.push(action('rank', { subject: button, state: 'first',
      destination: { preposition: 'among', term: count('command', d.eligibleProbeCommands.length, undefined, 'eligible') }, instrument: noun('order', { of: noun('command', { plural: true }) }) }));
    expected.push(action('compare', { object: termList(...d.before.map(endpoint)), destination: { preposition: 'after', term: button } }),
      action('identify', { object: noun('support', { modifier: 'moving' }) }),
      action('compare', { object: noun('position', { of: noun('piece', { plural: true }), plural: true }) }));
  } else if (f.crossed?.select) {
    criterion = 'select_required_support';
    why.push(action('require', { subject: noun('route', { modifier: 'selected' }), object: noun('control', { of: support(next) }) }),
      f.crossed.knownSelection ? action('confirm', { subject: noun('return', { modifier: 'earlier' }), object: noun('change', { of: noun('selection'), with: button }), tense: 'past' })
        : check(action('select', { subject: button, object: support(next) })));
    expected.push(check(relate('and', action('change', { subject: noun('mark', { modifier: 'both', plural: true, of: noun('support', { plural: true }) }) }),
      action('stay', { subject: pair(noun('support', { plural: true }), noun('piece', { plural: true })), manner: 'in place' }))),
    action('identify', { object: noun('support', { modifier: 'active' }) }));
  } else if (!f.predicted || !next || !current) {
    criterion = 'measure_support_displacement';
    why.push(action('lack', { subject: button, object: noun('effect', { modifier: 'measured', of: support(current) }) }),
      action('distinguish', { subject: noun('test'), object: pair(noun('movement', { of: noun('support') }), noun('change', { of: noun('length') })), tense: 'can' }));
    if (d.eligibleProbeCommands.length) why.push(action('rank', { subject: button, state: 'first',
      destination: { preposition: 'among', term: count('command', d.eligibleProbeCommands.length, undefined, 'unmeasured') } }));
    expected.push(action('compare', { object: current ? pair(support(current), endpoint(current)) : noun('support'), destination: { preposition: 'after', term: button } }),
      action('compare', { object: noun('position', { of: noun('piece', { modifier: 'nearby', plural: true }), plural: true }) }));
  } else {
    const beforeCount = f.crossed ? f.crossed.progressBefore.reduce((sum, value) => sum + value.matched, 0) : f.prefixBefore;
    const afterCount = f.crossed ? f.crossed.progressAfter.reduce((sum, value) => sum + value.matched, 0) : f.prefixAfter;
    const lostMatches = f.crossed ? f.crossed.progressBefore.reduce((sum, value, index) =>
      sum + Math.max(0, value.matched - (f.crossed!.progressAfter[index]?.matched ?? 0)), 0) : Math.max(0, beforeCount - afterCount);
    const gainedMatches = f.crossed ? f.crossed.progressAfter.reduce((sum, value, index) =>
      sum + Math.max(0, value.matched - (f.crossed!.progressBefore[index]?.matched ?? 0)), 0) : Math.max(0, afterCount - beforeCount);
    criterion = lostMatches ? 'prepare_reference_reconstruction' : gainedMatches ? 'extend_reference_order' : 'prepare_next_piece_contact';
    if (f.phase === 'revise_contact_chain' && f.counterexample.length) why.push(action('contradict', {
      subject: noun('return', { modifier: 'earlier' }), object: noun('displacement', { modifier: 'projected' }), tense: 'past' }),
    action('include', { subject: noun('route', { modifier: 'new' }), object: noun('displacement', { of: noun('piece', { plural: true }) }) }));
    const change = !same(current.root, next.root) ? action('move', { subject: button, object: support(current),
      destination: { preposition: 'to', term: pixel(next.root) }, tense: 'should' })
      : !same(current.tip, next.tip) ? action(next.tip[current.axis] > current.tip[current.axis] ? 'extend' : 'shorten', {
        subject: button, object: support(current), destination: { preposition: 'to', term: pixel(next.tip) }, tense: 'should' })
        : action('keep', { subject: button, object: support(current), manner: 'in place', tense: 'should' });
    why.push(change);
    if (lostMatches) why.push(action('remove', { subject: noun('move', { modifier: 'projected' }),
      object: count('match', lostMatches, undefined, 'current'), manner: 'temporarily' }),
    action('restore', { subject: noun('route', { modifier: 'selected' }), object: noun('order', { modifier: 'reference' }), tense: 'can' }));
    const later = f.crossed?.nextContact ?? f.nextContact;
    if (!lostMatches && !gainedMatches && later) why.push(action('prepare', { subject: noun('move', { modifier: 'projected' }),
      object: noun('contact', { of: count('piece', later.moved) }), destination: { preposition: 'after', term: count('command', later.after, undefined, 'later') } }));
    else if (!lostMatches && !gainedMatches) why.push(action('prepare', { subject: noun('move', { modifier: 'projected' }), object: noun('order', { modifier: 'reference' }) }));
    why.push(...progress(f, d, false));
    if (f.guides) why.push(action('allow', { subject: count('guide', f.guides, undefined, 'fixed'),
      object: noun('release', { of: noun('piece', { plural: true }) }) }));
    if (d.remaining !== null) why.push(action('require', { subject: noun('route', { modifier: 'remaining' }), object: count('command', d.remaining) }),
      action('begin', { subject: noun('route', { modifier: 'remaining' }), destination: { preposition: 'with', term: button } }));
    if (f.omission) why.push(relate('if', action('predict', { subject: noun('model'), object: f.omission.result === 'blocked'
      ? noun('move', { modifier: 'blocked' }) : noun(f.omission.result === 'complete' ? 'match' : 'mismatch', { article: 'a', of: noun('order', { modifier: 'reference' }) }) }),
    action('continue', { subject: noun('route', { modifier: 'selected' }), destination: { preposition: 'without', term: noun('command', { modifier: 'current' }) },
      extent: count('command', f.omission.remaining, undefined, 'later') })));
    if (f.transferred.length && f.phase === 'revalidate_contact_composition') why.push(check(action('preserve', {
      subject: noun('arrangement', { modifier: 'new' }), object: noun('effect', { modifier: 'measured', of: noun('contact') }) })));
    expected.push(check(action('be', { subject: noun('origin', { of: support(current) }), location: pixel(next.root) })),
      check(action('be', { subject: noun('endpoint', { of: support(current) }), location: pixel(next.tip) })));
    if (d.landings.length) expected.push(...d.landings.map(({ point, ink }) => check(action('occupy', {
      subject: noun('piece', { article: 'a', ...(ink === null ? {} : { ink }) }), object: pixel(point),
    }))));
    else expected.push(check(f.moved ? action('move', { subject: count('piece', f.moved) })
      : action('stay', { subject: noun('piece', { plural: true }), manner: 'in place' })));
    expected.push(...progress(f, d, true));
    if (f.crossed) expected.push(...(d.after ?? []).map(value => action('compare', {
      object: noun('order', { of: noun('piece', { plural: true }) }), origin: pixel(value.root), destination: { preposition: 'toward', term: pixel(value.tip) },
    })));
  }
  const reference = d.before.find(value => value.reference)?.reference;
  return choiceRationale('ordered_contact.' + criterion, sentences(...why), { ...f, display: d }, evidence,
    { goal: action('match', { subject: noun('piece', { plural: true }), object: noun('order', { modifier: 'reference',
      ...(reference ? { location: pixel(reference) } : {}) }) }), expected: sentences(...expected) });
}
