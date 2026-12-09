import { choiceRationale } from './choice-rationale.ts';
import { action, check, compareTerms, count, noun, pair, relate, type Clause } from './reasoning-english.ts';

const and = (...clauses: Clause[]) => clauses.reduce((left, right) => relate('and', left, right));
const n = (head: Parameters<typeof noun>[0], modifier?: NonNullable<Parameters<typeof noun>[1]>['modifier']) => noun(head, modifier ? { modifier } : {});
const c = (head: Parameters<typeof count>[0], value: number, modifier?: Parameters<typeof count>[3]) => count(head, value, undefined, modifier);

export function seatedAccessChoice(facts: {
  seated: boolean; entersFrame: boolean; probe: boolean; roomIntent: string | null;
  knownRooms: number; reserve: number | null; routeLength: number; refusals: readonly string[];
  contactEvidence: string | null; darkProbe: boolean; target: readonly number[];
}, evidence: readonly string[]) {
  let cause: Clause;
  if (facts.seated) cause = relate('so', action('advance', { subject: n('contact', 'earlier'), object: n('level'), tense: 'past', negative: true }),
    check(action(facts.entersFrame ? 'enter' : 'leave', { subject: n('piece'), object: n('frame', 'matching') })));
  else if (facts.darkProbe) cause = relate('because', check(action('enter', { subject: n('piece'), object: n('cell', 'unmeasured') })),
    action('require', { subject: n('route', 'projected'), object: n('floor', 'unmeasured'),
      purpose: action('reach', { object: n(facts.roomIntent === 'refill' ? 'refill' : facts.roomIntent === 'exit' ? 'exit' : 'control', 'selected') }) }));
  else if (facts.roomIntent === 'release') cause = relate('so', action('record', { subject: n('observation', 'earlier'), object: c('region', facts.knownRooms), tense: 'past' }),
    action('free', { subject: n('release'), object: n('capacity'), tense: 'may', purpose: action('reveal', { object: n('region', 'next') }) }));
  else if (facts.roomIntent === 'survey') cause = relate('so', action('need', { subject: n('route'), object: noun('layout', { of: n('region', 'unmeasured') }) }),
    action('reveal', { subject: n('control', 'selected'), object: n('region', 'remote'), tense: 'may' }));
  else if (facts.roomIntent === 'refill') cause = relate('because', action('restore', { subject: n('object', 'selected'), object: n('budget'), tense: 'may' }),
    action('require', { subject: n('route', 'remaining'), object: n('budget'), extent: c('command', facts.routeLength) }));
  else if (facts.roomIntent === 'open') cause = relate('so', action('require', { subject: n('route'), object: n('connection', 'closed') }),
    action('open', { subject: n('control', 'selected'), object: n('passage'), tense: 'may', purpose: action('preserve', { object: n('capacity') }) }));
  else if (facts.probe) cause = relate('so', action('match', { subject: pair(noun('width', { of: n('piece') }), noun('color', { of: n('piece') })),
    object: pair(noun('width', { of: n('frame') }), noun('color', { of: n('frame') })) }),
    check(action('move', { subject: n('control', 'selected'), object: n('piece'), extent: c('cell', 1) })));
  else cause = action('reach', { subject: n('route', 'shortest'), object: n('contact', 'planned'),
    destination: { preposition: 'through', term: n('floor', 'observed') }, extent: c('command', facts.routeLength) });
  return choiceRationale('seated-contact.contact-return-and-access-prerequisites.v1',
    and(cause, ...(facts.refusals.length ? [action('exclude', { subject: n('route', 'selected'), object: c('connection', facts.refusals.length),
      instrument: n('return', 'earlier') })] : []), ...(facts.darkProbe ? [action('rank', { subject: n('search'), object: n('step', 'farthest'),
      state: 'first', destination: { preposition: 'among', term: n('route', 'same') } })] : [])), facts, evidence);
}

export function bandTransferChoice(facts: {
  kind: 'probe' | 'transfer' | 'door'; known: boolean; before: readonly number[]; projected: readonly number[] | null;
  targets: readonly { band: number; amount: number }[]; routeLength: number; measuredLimits: unknown; markerCount: number;
}, evidence: readonly string[]) {
  const mismatch = (values: readonly number[]) => facts.targets.reduce((sum, target) => sum + Math.abs((values[target.band] ?? 0) - target.amount), 0);
  const current = mismatch(facts.before), next = facts.projected ? mismatch(facts.projected) : null;
  const thresholds = facts.targets.map(target => action('require', { subject: n(facts.kind === 'door' ? 'passage' : 'reference'),
    object: c('fill', target.amount), location: n('region', 'selected') }));
  const cause = facts.kind === 'probe' ? relate('so', action('connect', { subject: n('control', 'selected'), object: c('region', 2) }),
    check(action('transfer', { subject: n('control', 'selected'), object: n('material'), destination: { preposition: 'between', term: c('region', 2) } })))
    : facts.kind === 'door' ? and(...thresholds,
      action('match', { subject: n('fill', 'observed'), object: n('threshold', 'required') }),
      facts.known ? action('move', { subject: n('passage', 'measured'), object: c('mark', facts.markerCount), tense: 'can' })
        : check(action('move', { subject: n('passage'), object: c('mark', facts.markerCount) })))
      : and(...thresholds, action('find', { subject: n('search'), object: n('route', 'shortest'), tense: 'past', extent: c('transfer', facts.routeLength) }),
        ...(next === null ? [] : [compareTerms(c('mismatch', next, 'projected'), next < current ? 'is less than' : next === current ? 'equals' : 'exceeds', c('mismatch', current, 'observed'))]));
  return choiceRationale('band-alignment.measured-transfer-and-passage-thresholds.v1', cause, facts, evidence);
}

export function inventoryAccessChoice(facts: {
  kind: string; milestone: string | null; known: boolean; recalled: boolean; reusable: boolean; retentionProven: boolean;
  beforeEnergy: number | null; afterEnergy: number | null; remaining: number | null; freeSlots: number | null;
  crossing: readonly number[] | null; sourceState: unknown;
  interaction?: boolean; knownDisplacement?: boolean;
}, evidence: readonly string[]) {
  let clause: Clause;
  if (facts.kind === 'source' && facts.interaction === false) clause = and(
    action('match', { subject: noun('shape', { of: n('object', 'selected') }), object: noun('mark', { of: n('passage', 'closed') }) }),
    relate('so', action('need', { subject: noun('test', { of: n('transfer') }), object: n('contact') }),
      facts.knownDisplacement
        ? action('approach', { subject: n('control', 'measured'), object: n('object', 'selected'), tense: 'can',
          ...(facts.remaining === null ? {} : { extent: c('command', facts.remaining) }) })
        : check(action('move', { subject: n('control', 'unmeasured'), object: n('piece'), destination: { preposition: 'toward', term: n('object', 'selected') } }))));
  else if (facts.kind === 'pick' || facts.kind === 'source') clause = and(
    facts.crossing ? action('match', { subject: noun('shape', { of: n('object', 'selected') }), object: noun('mark', { of: n('passage', 'closed') }) })
      : action('use', { subject: n('route', 'modeled'), object: n('object', 'selected') }),
    ...(facts.freeSlots === null ? [] : [action('have', { subject: n('inventory'), object: c('slot', facts.freeSlots, 'free') })]),
    facts.known ? action('prepare', { subject: n('transfer', 'measured'), object: n('access', 'required'), tense: 'can' })
      : check(action('hold', { subject: n('slot', 'empty'), object: n('object', 'selected') })));
  else if (facts.kind === 'deposit') clause = relate('so', action('need', { subject: n('passage', 'next'), object: n('object', 'different') }),
    action('free', { subject: n('release'), object: n('slot'), purpose: action('preserve', { object: n('object', 'held'), location: n('floor', 'reachable') }) }));
  else if (facts.kind === 'unlock' || facts.kind === 'passage') clause = and(
    action('match', { subject: n('object', facts.recalled ? 'remembered' : 'held'), object: noun('mark', { of: n('passage', 'closed') }) }),
    facts.reusable ? facts.retentionProven ? action('support', { subject: n('return', 'earlier'), object: n('object', 'retained'), tense: 'past' })
      : check(action('stay', { subject: n('object'), location: n('slot') }))
      : action('open', { subject: n('object', 'held'), object: n('route', 'remaining'), tense: 'may' }));
  else if (facts.kind === 'charge' || facts.kind === 'reserve') clause = and(
    action('need', { subject: n('route', 'remaining'), object: n('budget'), ...(facts.remaining === null ? {} : { extent: c('command', facts.remaining) }) }),
    facts.afterEnergy === null ? check(action('restore', { subject: n('object', 'selected'), object: n('budget') }))
      : action('predict', { subject: n('model'), object: c('command', facts.afterEnergy), destination: { preposition: 'after', term: n('refill') } }));
  else if (facts.kind === 'reuse') clause = relate('so', action('transfer', { subject: n('command', 'selected'), object: n('object'), destination: { preposition: 'onto', term: n('slot') }, tense: 'past' }),
    check(action('transfer', { subject: n('command', 'same'), object: n('object', 'different') })));
  else if (facts.kind === 'finish' || facts.kind === 'goal') clause = and(
    action('open', { subject: n('return', 'earlier'), object: n('passage', 'required'), tense: 'past' }),
    action('reach', { subject: n('control', 'measured'), object: n('exit'), tense: 'can', destination: { preposition: 'within', term: n('budget', 'remaining') } }));
  else clause = relate('because', action('use', { subject: n('route', 'selected'), object: n('floor', 'open') }),
    action('need', { subject: n('plan'), object: n(facts.milestone === 'pick' ? 'object' : facts.milestone === 'charge' ? 'refill'
      : facts.milestone === 'deposit' ? 'slot' : facts.milestone === 'unlock' ? 'passage' : 'exit', 'next') }));
  return choiceRationale('inventory-access.object-match-slot-and-reserve.v1', clause, facts, evidence);
}

export function glyphEditingChoice(facts: {
  mode: 'word' | 'rule'; before: readonly string[]; focus: number; expected: readonly string[] | null; nextFocus: number | null;
  goal: readonly string[] | null; nextEdit: number | null; routeLength: number | null; comparedRoutes: readonly number[];
  openCycle: boolean; observedEdit: boolean; unmeasured: number; probeSide: number | null; shortestProbe: boolean;
  rules: number; stages: number; derivation: unknown;
}, evidence: readonly string[]) {
  const differences = facts.goal ? facts.before.filter((symbol, i) => symbol !== facts.goal![i]).length : null;
  let clause: Clause;
  if (!facts.expected) clause = facts.openCycle
    ? relate('so', action('change', { subject: n('control', 'selected'), object: n('symbol'), tense: 'past' }),
      action('reveal', { subject: n('test'), object: n('step', 'missing'), destination: { preposition: 'within', term: n('cycle', 'measured') }, tense: 'can' }))
    : and(action('need', { subject: n(facts.mode === 'rule' ? 'rule' : 'sequence'), object: n('edit', 'measured') }),
      action('rank', { subject: n('order', 'observed'), object: n('control', 'unmeasured'), state: 'first',
        destination: { preposition: 'among', term: c('control', facts.unmeasured, 'eligible') } }));
  else if (facts.nextFocus !== facts.focus) clause = relate('because',
    action('approach', { subject: n('selection'), object: n('slot', 'required'), tense: 'can' }),
    facts.probeSide !== null ? action('need', { subject: n('test', 'planned'), object: n('selection'), location: n('slot', 'required') })
      : action('need', { subject: n('edit', 'next'), object: n('selection'), location: n('slot', 'unmatched') }));
  else if (facts.goal) {
    const after = facts.expected.filter((symbol, i) => symbol !== facts.goal![i]).length;
    clause = and(facts.mode === 'word' ? action('supply', { subject: c('rule', facts.rules, 'visible'), object: n('sequence', 'required'), extent: c('stage', facts.stages) })
      : action('fit', { subject: n('rule', 'projected'), object: count('example', 2, 2, 'observed') }),
      compareTerms(c('mismatch', after, 'projected'), after < differences! ? 'is less than' : after === differences ? 'equals' : 'exceeds', c('mismatch', differences!, 'observed')));
  } else clause = action('prepare', { subject: n('edit', 'measured'), object: n('test', 'unmeasured'), tense: 'can' });
  const ranking = facts.comparedRoutes.length && facts.routeLength !== null ? [action('minimize', { subject: n('route', 'selected'), object: n('cost'),
    extent: c('command', facts.routeLength), destination: { preposition: 'among', term: c('route', facts.comparedRoutes.length + 1, 'compatible') } })] : [];
  return choiceRationale('glyph-editing.derived-target-and-measured-edit-route.v1', and(clause, ...ranking), facts, evidence);
}

export function materialAssemblyChoice(facts: {
  strategy: string; marked: boolean; replacement: boolean; fringe: unknown; carriers: number;
  recalled: boolean; reorient: boolean; measuredTurn: number | null; totalTurns: number | null; pieceTurns: number | null;
  source: boolean; targetColor: number | null; openRequests: number; marks: unknown;
}, evidence: readonly string[]) {
  let clause: Clause;
  if (facts.strategy === 'activate_material_source') clause = relate('because',
    check(action('supply', { subject: n('mark', 'repeated'), object: n('piece', 'missing') })),
    action('need', { subject: c('frame', facts.openRequests, 'open'), object: n('piece') }));
  else if (facts.strategy === 'test_marked_material') clause = relate('so',
    action('have', { subject: c('piece', facts.carriers, 'visible'), object: n('mark', 'internal') }),
    action('rank', { subject: n('order', 'uppermost'), object: n('piece', 'selected'), state: 'first' }));
  else if (facts.strategy === 'combine_compatible_material') clause = and(
    action('mark', { subject: n('click', 'earlier'), object: n('piece', 'selected'), tense: 'past' }),
    action('match', { subject: noun('count', { of: noun('color', { of: noun('border', { of: n('piece', 'selected') }) }) }),
      object: noun('count', { of: noun('color', { of: noun('border', { of: n('piece', 'other') }) }) }),
      destination: { preposition: 'between', term: c('piece', 2) } }),
    check(action('combine', { subject: c('piece', 2), object: n('mark', 'internal') })));
  else if (facts.strategy === 'open_replacement_material') clause = relate('so',
    action('contain', { subject: n('piece', 'new'), object: noun('mark', { of: n('piece', 'earlier') }) }),
    check(action('release', { subject: n('piece', 'new'), object: n('piece', 'smaller') })));
  else if (facts.strategy === 'orient_produced_core') clause = and(
    action('differ', { subject: n('orientation', 'observed'), destination: { preposition: 'from', term: n('orientation', 'successful') } }),
    facts.measuredTurn !== null ? action('rotate', { subject: n('control', 'measured'), object: n('mark'), extent: c('turn', facts.measuredTurn), tense: 'can' })
      : check(action('rotate', { subject: n('control', 'untested'), object: n('mark') })));
  else clause = and(facts.recalled ? action('connect', { subject: n('delivery', 'earlier'), object: pair(n('mark', 'internal'), n('frame', 'matching')), tense: 'past' })
    : action('match', { subject: noun('color', { ...(facts.targetColor === null ? {} : { ink: facts.targetColor }), of: n('piece') }), object: c('frame', 1, 'open') }),
    ...(facts.totalTurns === null ? [] : [action('minimize', { subject: n('assignment', 'selected'), object: n('rotation'), extent: c('turn', facts.totalTurns),
      destination: { preposition: 'among', term: n('match', 'supported') } })]));
  return choiceRationale('material-assembly.retained-marks-and-compatible-delivery.v1', clause, facts, evidence);
}

export function transportContactChoice(facts: {
  push: boolean; occupied: number; projected: number; targets: number; nextPush: boolean; movesToPush: number;
  shortest: number | null; onlyStart: boolean; learned: boolean; vacates: boolean;
  stance: readonly number[] | null; from: readonly number[] | null; to: readonly number[] | null; futureSite: readonly number[] | null;
}, evidence: readonly string[]) {
  const cause = !facts.push ? facts.nextPush
    ? relate('because', action('approach', { subject: n('piece', 'controlled'), object: n('position', 'required'), tense: 'can' }),
      action('require', { subject: n('push', 'next'), object: n('piece', 'controlled'), destination: { preposition: 'behind', term: n('piece', 'movable') } }))
    : relate('so', action('preserve', { subject: n('movement', 'selected'), object: n('piece', 'other') }),
      check(action('move', { subject: n('piece', 'controlled') })))
    : facts.projected > facts.occupied ? action('predict', { subject: n('model'), object: count('slot', facts.projected, facts.targets, 'occupied'),
      destination: { preposition: 'after', term: n('push') } })
      : facts.vacates ? relate('so', action('require', { subject: n('route', 'modeled'), object: n('slot', 'free') }),
        action('leave', { subject: n('piece', 'selected'), object: n('slot', 'occupied'), tense: 'may' }))
        : action('prepare', { subject: n('push', 'selected'), object: n('placement', 'later'), tense: 'can' });
  return choiceRationale('transport-contact.push-stance-and-joint-occupation.v1', and(cause,
    ...(facts.shortest === null ? [] : [action('reach', { subject: n('route', 'shortest'), object: count('slot', facts.targets, facts.targets, 'occupied'),
      tense: 'may', extent: c('command', facts.shortest) })]),
    ...(facts.onlyStart ? [action('have', { subject: n('search'), object: c('control', 1, 'compatible') })] : [])), facts, evidence);
}
