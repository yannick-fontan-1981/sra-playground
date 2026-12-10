import type { NativeBox, NativePoint } from '../logos-engine/v6-native-types.ts';
import type { ContactChoiceFacts } from './choice-delivery-rationales.ts';
import { choiceRationale } from './choice-rationale.ts';
import type { CrossedPiercingLayout, CrossedPiercingPose } from './crossed-piercing.ts';
import { action, check, color, count, input, noun, pair, relate, sentences, site, such, termList, type Clause, type Term } from './reasoning-english.ts';
import { contactCenter as center, type CoupledContact, type ReceiverOrder, type RootedContactPose,
  type WithdrawalLimit } from './ordered-contact-evidence.ts';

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
  readonly coupled?: CoupledContact;
  readonly withdrawal?: WithdrawalLimit;
  readonly receivers?: readonly ReceiverOrder[];
  readonly fixedGuides?: readonly NativeBox[];
  readonly stock?: readonly { ink: number; available: number; required: number }[];
  readonly later?: { after: number; support: ContactSupportDisplay; landing: NativePoint;
    motion?: { before: ContactSupportDisplay; command: string } };
  readonly crossesLink?: true;
}
const pixel = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');
const same = (a: NativePoint, b: NativePoint) => a[0] === b[0] && a[1] === b[1];
const support = (value?: ContactSupportDisplay): Term => noun('support', {
  ...(value ? { modifier: value.axis === 0 ? 'horizontal' as const : 'vertical' as const, location: pixel(value.root) } : {}),
});
const endpoint = (value: ContactSupportDisplay) => noun('endpoint', { of: support(value), location: pixel(value.tip) });

export function rootedContactDisplay(before: RootedContactPose, after: RootedContactPose | null,
  reference: NativeBox | null, remaining: number | null, eligibleProbeCommands: readonly string[]): OrderedContactDisplay {
  const describe = (projection: RootedContactPose): ContactSupportDisplay => ({ axis: 0, root: center(projection.root),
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
  if (f.receivers) {
    return (d.receivers ?? []).flatMap(({ box, pieces, complete }): Clause[] => {
      const guide = noun('guide', { modifier: 'receiving' });
      // Expected positions may still be away from their assigned guide.
      if (expected) return pieces.map(({ ink, point }) => check(action('occupy', {
        subject: noun('piece', { ink }), object: pixel(point),
      })));
      const order = noun('order', { of: termList(...pieces.map(({ ink }) => color(ink))) });
      return [action(complete ? 'match' : 'require', { subject: guide, object: order,
        ...(complete ? { tense: 'should' as const } : {}),
        origin: pixel([box[0], box[1]]), destination: { preposition: 'toward', term: pixel([box[0], box[3]]) } })];
    });
  }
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
      ...(expected ? { destination: { preposition: 'on' as const, term: support(value) } } : {
        tense: 'should' as const, origin: pixel(value.root), along: noun('support', { modifier: value.axis ? 'vertical' : 'horizontal' }),
        destination: { preposition: 'toward' as const, term: pixel(value.tip) },
      }) });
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
  const limit = d.withdrawal;
  if (limit && limit.refs.every(ref => evidence.includes(ref))) {
    const earlier = noun('action', { modifier: 'earlier', evidenceActionRef: limit.refs[1] });
    why.push(action('shorten', { subject: earlier, object: noun('support', { modifier: limit.axis ? 'vertical' : 'horizontal' }),
      origin: pixel(limit.before), destination: { preposition: 'to', term: pixel(limit.after) }, tense: 'past' }));
    if (limit.unchangedPieces) why.push(action('stay', { subject: noun('piece', { plural: true }), manner: 'in place', tense: 'past' }));
    why.push(action('keep', { subject: noun('route', { modifier: 'new' }), object: noun('piece', { plural: true }),
      destination: { preposition: 'within', term: noun('track', { plural: true }) } }));
  }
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
    why.push(action('have', { subject: such('SIC'), object: noun('measurement', { article: 'no', of: noun('effect', { of: button }) }),
      destination: { preposition: 'on', term: support(current) } }),
      action('distinguish', { subject: noun('test'), object: pair(noun('movement', { of: noun('support') }), noun('change', { of: noun('length') })), tense: 'can' }));
    if (d.eligibleProbeCommands.length) why.push(action('rank', { subject: button, state: 'first',
      destination: { preposition: 'among', term: count('command', d.eligibleProbeCommands.length, undefined, 'unmeasured') } }));
    expected.push(action('compare', { object: current ? pair(support(current), endpoint(current)) : noun('support'), destination: { preposition: 'after', term: button } }),
      action('compare', { object: noun('position', { of: noun('piece', { modifier: 'nearby', plural: true }), plural: true }) }));
  } else {
    const beforeCount = f.receivers ? 0 : f.prefixBefore;
    const afterCount = f.receivers ? 0 : f.prefixAfter;
    const lostMatches = f.crossed ? f.crossed.progressBefore.reduce((sum, value, index) =>
      sum + Math.max(0, value.matched - (f.crossed!.progressAfter[index]?.matched ?? 0)), 0) : Math.max(0, beforeCount - afterCount);
    const gainedMatches = f.crossed ? f.crossed.progressAfter.reduce((sum, value, index) =>
      sum + Math.max(0, value.matched - (f.crossed!.progressBefore[index]?.matched ?? 0)), 0) : Math.max(0, afterCount - beforeCount);
    criterion = f.receivers ? 'arrange_receiving_guides'
      : lostMatches ? 'prepare_reference_reconstruction' : gainedMatches ? 'extend_reference_order' : 'prepare_next_piece_contact';
    if (f.phase === 'revise_contact_chain' && f.counterexample.length) why.push(action('contradict', {
      subject: noun('return', { modifier: 'earlier' }), object: noun('displacement', { modifier: 'projected' }), tense: 'past' }));
    const coupled = d.coupled;
    if (coupled && coupled.refs.every(ref => f.transferred.includes(ref) && evidence.includes(ref))) {
      why.push(action('move', { subject: input(Number(coupled.command.slice(6))), object: count('piece', coupled.moved),
        state: 'together', tense: 'past', destination: { preposition: 'during',
          term: noun('action', { modifier: 'earlier', evidenceActionRef: coupled.refs[1] }) } }));
      if (f.phase === 'revise_contact_chain') why.push(action('use', { subject: noun('route', { modifier: 'new' }),
        object: noun('effect', { modifier: 'measured', of: noun('contact') }) }));
    }
    if (d.stock?.some(item => item.available > 1)) {
      why.push(action('fill', { subject: noun('piece', { plural: true, of: noun('material', { modifier: 'same' }) }),
        object: noun('position', { plural: true, modifier: 'matching', of: noun('order', { modifier: 'reference' }) }), tense: 'can' }));
      for (const item of d.stock.filter(item => item.required > 1)) {
        why.push(action('require', { subject: noun('order', { modifier: 'reference' }),
          object: { ...count('piece', item.required, item.available), ink: item.ink } }));
      }
    }
    const change = !same(current.root, next.root) ? action('move', { subject: button, object: support(current),
      destination: { preposition: 'to', term: pixel(next.root) }, tense: 'should' })
      : !same(current.tip, next.tip) ? action(next.tip[current.axis] > current.tip[current.axis] ? 'extend' : 'shorten', {
        subject: button, object: support(current), destination: { preposition: 'to', term: pixel(next.tip) }, tense: 'should' })
        : action('keep', { subject: button, object: support(current), manner: 'in place', tense: 'should' });
    why.push(change);
    const moved = f.crossed ? d.landings.length : f.moved;
    if (moved) why.push(action('move', { subject: count('piece', moved), tense: 'should',
      destination: { preposition: 'after', term: button } }));
    if (d.landings.length) why.push(action('occupy', {
      subject: noun('piece', { ...(d.landings.length > 1 ? { plural: true as const } : {}), modifier: 'moving' }),
      object: termList(...d.landings.map(item => pixel(item.point))), tense: 'should',
    }));
    if (d.crossesLink) why.push(action('require', { subject: noun('move', { modifier: 'projected' }),
      object: noun('connection', { article: 'a', modifier: 'visible' }), origin: pixel(current.root),
      destination: { preposition: 'to', term: pixel(next.root) } }));
    if (lostMatches) why.push(action('remove', { subject: noun('move', { modifier: 'projected' }),
      object: count('match', lostMatches, undefined, 'current'), manner: 'temporarily' }),
    action('restore', { subject: noun('route', { modifier: 'selected' }), object: noun('order', { modifier: 'reference' }), tense: 'can' }));
    const later = f.crossed?.nextContact ?? f.nextContact;
    if (!lostMatches && !gainedMatches && later) {
      why.push(action('prepare', { subject: noun('move', { modifier: 'projected' }),
        object: noun('contact', { of: count('piece', later.moved) }), destination: { preposition: 'after', term: count('command', later.after, undefined, 'later') } }));
      if (d.later?.after === later.after) {
        const { support: target, motion } = d.later;
        const from = motion?.before;
        const shift = from && !same(from.root, target.root);
        const contact = noun('contact', { modifier: 'next' });
        if (motion && from && (shift || !same(from.tip, target.tip))) {
          const verb = shift ? 'shift' : target.tip[target.axis] > from.tip[target.axis] ? 'extend' : 'shorten';
          why.push(action(verb, { subject: input(Number(motion.command.slice(6))), tense: 'should',
            object: shift ? noun('support', { modifier: target.axis ? 'vertical' : 'horizontal' }) : support(from),
            origin: pixel(shift ? from.root : from.tip),
            destination: { preposition: 'to', term: pixel(shift ? target.root : target.tip) }, location: contact }));
        }
        if (!from || shift || same(from.tip, target.tip)) why.push(action('reach', {
          subject: noun('endpoint', { of: support(target) }), object: pixel(target.tip), tense: 'should',
          destination: { preposition: 'at', term: contact } }));
        why.push(action('occupy', { subject: noun('piece', { article: 'a' }), object: pixel(d.later.landing), tense: 'should',
          destination: { preposition: 'at', term: noun('contact', { modifier: 'next' }) } }));
      }
    } else if (!lostMatches && !gainedMatches && !f.receivers) why.push(action('prepare', {
      subject: noun('move', { modifier: 'projected' }), object: noun('order', { modifier: 'reference' }) }));
    why.push(...progress(f, d, false));
    if (f.guides && !f.receivers) why.push(action('allow', {
      subject: d.fixedGuides?.length ? noun('guide', { modifier: 'fixed',
        ...(d.fixedGuides.length > 1 ? { plural: true as const } : {}),
        location: termList(...d.fixedGuides.map(box => pixel(center(box)))) }) : count('guide', f.guides, undefined, 'fixed'),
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
    // Receiver checks below cover the full assignment, including unmoved pieces.
    if (f.receivers && d.receivers?.length) {
      if (f.moved === 0 && d.landings.length === 0 && f.order.length > 0
        && d.receivers.reduce((total, guide) => total + guide.pieces.length, 0) === f.order.length) {
        expected.push(check(action('stay', { subject: noun('piece', { plural: true }), manner: 'in place' })));
      }
    } else {
      if (d.landings.length) expected.push(...d.landings.map(({ point, ink }) => check(action('occupy', {
        subject: noun('piece', { article: 'a', ...(ink === null ? {} : { ink }) }), object: pixel(point),
      }))));
      else expected.push(check(f.moved ? action('move', { subject: count('piece', f.moved) })
        : action('stay', { subject: noun('piece', { plural: true }), manner: 'in place' })));
    }
    expected.push(...progress(f, d, true));
    if (f.crossed) expected.push(...(d.after ?? []).map(value => action('compare', {
      object: noun('order', { of: noun('piece', { plural: true }) }), origin: pixel(value.root), destination: { preposition: 'toward', term: pixel(value.tip) },
    })));
  }
  const reference = d.before.find(value => value.reference)?.reference;
  return choiceRationale('ordered_contact.' + criterion, sentences(...why), { ...f, display: d }, evidence,
    { goal: action('match', { subject: noun('piece', { plural: true }), object: noun('order', { modifier: 'reference',
      ...(reference ? { location: pixel(reference) } : {}) }), ...(f.receivers ? {
        destination: { preposition: 'on' as const, term: noun('guide', { modifier: 'receiving', article: 'each' }) },
      } : {}) }), expected: sentences(...expected) });
}

