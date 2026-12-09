import { choiceRationale } from './choice-rationale.ts';
import { action, check, compareTerms, count, noun, pair, relate, sentences, site, such, type Clause } from './reasoning-english.ts';
import type { CascadeChoice } from './logic-cascade.ts';

// These constructors consume the values at the selecting branch. They do not
// read a returned frame or reverse-engineer a legacy explanation.
const and = (...clauses: Clause[]): Clause => clauses.reduce((left, right) => relate('and', left, right));
const all = (head: Parameters<typeof count>[0], n: number) => count(head, n, n);
const atCell = (cell: readonly number[]) => site(cell[1]! + 1, cell[0]! + 1);
const field = (head: Parameters<typeof noun>[0], modifier?: NonNullable<Parameters<typeof noun>[1]>['modifier']) => noun(head, modifier ? { modifier } : {});
const num = (head: Parameters<typeof count>[0], n: number, modifier?: Parameters<typeof count>[3]) => count(head, n, undefined, modifier);
const required = (requirement: Clause, enabled: Clause) => relate('so', requirement, enabled);

export function windowCoverageChoice(facts: {
  units: number; captures: number; paints: number; cost: number; eligibleCosts: readonly number[];
  edit: null | { field: string; current: number | null; desired: number | null; expected: number | null; reused: boolean };
  linked: boolean;
}, evidence: readonly string[]) {
  const coverage = action('predict', { subject: field('model'), object: pair(num('capture', facts.captures), num('change', facts.paints)),
    destination: { preposition: 'for', term: all('piece', facts.units) } });
  const ranking = action('minimize', { subject: field('arrangement', 'selected'), object: field('cost'),
    extent: num('command', facts.cost), destination: { preposition: 'among', term: num('arrangement', facts.eligibleCosts.length, 'compatible') } });
  const edit = facts.edit;
  const requirement = !edit ? action('match', { subject: field('setting', 'observed'), object: field('arrangement', 'modeled') })
    : edit.field === 'capacity' && edit.desired !== null
      ? action('require', { subject: field('arrangement', 'modeled'), object: num('slot', edit.desired),
          location: field('receiver', 'selected') })
      : action('require', { subject: field('arrangement', 'modeled'), object: noun(edit.field === 'filter' ? 'filter' : 'setting',
          { ...(edit.desired === null ? {} : { ink: edit.desired }), of: field('receiver', 'selected') }) });
  const enable = edit ? action('prepare', { subject: field('command'), object: field('arrangement', 'modeled'), tense: 'can' })
    : check(action('cover', { subject: field('arrangement', 'selected'), object: all('piece', facts.units) }));
  return choiceRationale('window-coverage.covering-configuration.v1',
    and(coverage, ranking, required(requirement, enable), ...(edit?.reused ? [action('support', {
      subject: field('return', 'earlier'), object: noun('effect', { of: field('control', 'selected') }), tense: 'past' })] : [])), facts, evidence);
}

export function legendRecolorChoice(facts: {
  relation: 'shell' | 'surround' | 'pocket'; pockets: number | null; partialTopology: boolean;
  target: number; active: number | null; selecting: boolean; shellPriority: boolean; unfinished: number; pending: number;
}, evidence: readonly string[]) {
  const correspondence = facts.relation === 'surround'
    ? action('match', { subject: noun('layout', { of: field('region', 'selected') }),
        object: noun('layout', { of: field('example') }) })
    : facts.relation === 'pocket'
      ? action('contain', { subject: field('pocket', 'enclosed'), object: noun('color', { ink: facts.target }),
          destination: { preposition: 'within', term: field('example') } })
      : facts.pockets === null ? action('match', { subject: field('outline', 'observed'), object: noun('outline', { of: field('example') }) })
        : action('have', { subject: pair(field('region', 'selected'), field('example', 'matching')), object: num('pocket', facts.pockets) });
  const selection = facts.selecting
    ? required(action('differ', { subject: field('pigment', 'active'), destination: { preposition: 'from', term: noun('pigment', { ink: facts.target }) } }),
        action('prepare', { subject: noun('swatch', { ink: facts.target }), object: field('mark', 'matching'), tense: 'can' }))
    : required(action('match', { subject: field('pigment', 'active'), object: noun('color', { ink: facts.target, of: field('example') }) }),
        action('paint', { subject: field('command'), object: field('region', 'unfilled'), tense: 'can' }));
  return choiceRationale('legend-recolor.example-correspondence.v1',
    and(correspondence, ...(facts.partialTopology ? [action('reach', { subject: field('outline'), object: field('border') })] : []),
      ...(facts.shellPriority ? [action('rank', { subject: field('region', 'enclosed'), state: 'first',
        destination: { preposition: 'among', term: num('region', facts.unfinished, 'unfilled') } })] : []), selection), facts, evidence);
}

export function contrastControlsChoice(facts: {
  initial: boolean; index: number; separation: number; options: readonly { index: number; separation: number }[];
  changedControls: number; changedIndicators: number; distanceOrder: 'nearest' | 'farthest' | 'tied' | 'only'; continuing: boolean;
}, evidence: readonly string[]) {
  const first = facts.initial ? required(and(
    action('have', { subject: field('control', 'visible'), object: field('appearance', 'identical') }),
    action('align', { subject: field('indicator', 'remote'), destination: { preposition: 'with', term: field('control', 'visible') } })),
  action('rank', { subject: field('order', 'leftmost'), object: field('control', 'selected'), state: 'first' }))
    : and(action('change', { subject: field('return', 'earlier'), object: pair(num('control', facts.changedControls), num('indicator', facts.changedIndicators)), tense: 'past' }),
      facts.distanceOrder === 'only' ? action('have', { subject: field('row'), object: num('control', 1, 'untested') })
        : facts.distanceOrder === 'tied' ? action('rank', { subject: field('order', 'observed'), object: field('control', 'selected'), state: 'first',
          destination: { preposition: 'among', term: num('control', facts.options.length, 'untested') } })
        : action('rank', { subject: noun('distance', { modifier: facts.distanceOrder, of: field('control', 'changed') }),
        object: field('control', 'selected'), state: 'first', extent: num('pixel', facts.separation),
        destination: { preposition: 'among', term: num('control', facts.options.length, 'untested') } }));
  return choiceRationale('contrast-controls.observed-coupling-distance.v1', first, facts, evidence);
}

export function displayCouplingChoice(facts: {
  spacing: null | { period: number; offset: number; fromRight: boolean; wanted: boolean };
  repeated: boolean; distance: number; options: readonly { index: number; repeated: boolean; distance: number }[];
  coupled: boolean;
}, evidence: readonly string[]) {
  const clause = facts.spacing ? and(
    action('support', { subject: field('return', 'successful'), object: noun('spacing', { of: field('control', 'active') }),
      tense: 'past', extent: num('position', facts.spacing.period) }),
    action('require', { subject: field('rule', 'measured'), object: noun('setting', { modifier: facts.spacing.wanted ? 'active' : 'empty' }),
      location: field('control', 'selected') }),
    action('differ', { subject: field('setting', 'observed'), destination: { preposition: 'from', term: field('setting', 'required') } }),
    action('rank', { subject: field('order', facts.spacing.fromRight ? 'leftward' : 'rightward'), object: field('mismatch', 'selected'), state: 'first' }))
    : and(action('rank', { subject: field('search'), object: field('setting', 'new'),
      destination: { preposition: 'before', term: field('setting', 'repeated') } }),
    action('minimize', { subject: field('control', 'selected'), object: noun('distance', { of: field('indicator', 'unmatched') }), extent: num('pixel', facts.distance),
      destination: { preposition: 'among', term: num('setting', facts.options.filter(option => option.repeated === facts.repeated).length, facts.repeated ? 'repeated' : 'new') } }),
    ...(facts.coupled ? [action('change', { subject: field('return', 'earlier'), object: pair(field('control'), field('indicator', 'remote')), tense: 'past' })] : []));
  return choiceRationale('display-coupling.new-setting-or-measured-spacing.v1', clause, facts, evidence);
}

export function cascadeChoice(facts: {
  distance: number; predictedActivation: number; settingsCompared: number; seen: boolean; hypotheses: number;
  setting: unknown; terminals: number; ranking: CascadeChoice['ranking'];
}, evidence: readonly string[]) {
  const score = action('give', { subject: num('hypothesis', facts.hypotheses, 'compatible'),
    object: noun('score', { modifier: 'projected', of: count('point', Math.round(facts.predictedActivation * 100), 100) }),
    destination: { preposition: 'for', term: all('terminal', facts.terminals) } });
  const { runner, preparationCost, skippedInaccessible, nextClicks } = facts.ranking;
  const ranking = sentences(action('compare', { subject: field('search'), object: num('setting', facts.settingsCompared, 'untested'), tense: 'past' }),
    action('reduce', { subject: noun('cost', { of: field('preparation') }), object: field('score', 'projected'),
      destination: { preposition: 'by', term: num('point', Math.round(preparationCost * 100)) } }),
    runner ? action('rank', { subject: field('setting', 'selected'), state: 'first',
      destination: { preposition: 'before', term: field('setting', 'next') }, instrument: facts.ranking.score > runner.score
        ? noun('score', { modifier: 'higher', of: field('comparison') })
        : facts.distance < runner.distance ? noun('cost', { modifier: 'lower', of: field('preparation') }) : noun('order', { of: field('setting') }) })
      : action('have', { subject: field('comparison'), object: num('setting', 1, 'remaining') }),
    ...(skippedInaccessible ? [action('have', { subject: num('setting', skippedInaccessible, 'higher'), object: field('click', 'available'), negative: true })] : []));
  const nextRank = nextClicks.length > 1 ? nextClicks[0]!.seen !== nextClicks[1]!.seen
    ? action('rank', { subject: field('setting', 'new'), state: 'first', destination: { preposition: 'before', term: field('setting', 'known') } })
    : action('rank', { subject: field('click', 'selected'), state: 'first', instrument: noun('order', { of: field('control') }) }) : undefined;
  return choiceRationale('display-coupling.activation-minus-preparation-cost.v1',
    sentences(score, ranking, required(action('require', { subject: field('setting', 'selected'), object: num('click', facts.distance) }),
      action('reach', { subject: field('click', 'selected'), object: field('setting', facts.distance > 1 ? facts.seen ? 'known' : 'intermediate' : 'selected'), tense: 'can' })),
      ...(nextRank ? [nextRank] : [])), facts, evidence);
}

export function surfaceCopyChoice(facts: {
  phase: 'swatch' | 'stamp' | 'control'; color: number; active: number; pose: number; desired: number; models: number;
  agreed: boolean; gain: number | null; variants: number | null;
  alternative: null | { gain: number; variants: number }; beforeMismatch: number; afterMismatch: number | null;
  attachment: boolean; commandsCompared: number; remainingStrokes: number;
}, evidence: readonly string[]) {
  let clause: Clause;
  if (facts.phase === 'swatch') clause = required(and(
    action('need', { subject: field('mark', 'next'), object: noun('pigment', { ink: facts.color }) }),
    action('differ', { subject: noun('pigment', { ink: facts.active, modifier: 'active' }),
      destination: { preposition: 'from', term: noun('pigment', { ink: facts.color }) } })),
    action('prepare', { subject: field('selection'), object: field('mark', 'matching'), tense: 'can' }));
  else if (facts.phase === 'stamp') clause = and(
    action('match', { subject: field('orientation', 'observed'), object: field('orientation', 'required') }),
    action('predict', { subject: field('model', facts.agreed ? 'measured' : 'compatible'), object: num('mismatch', facts.afterMismatch ?? facts.beforeMismatch),
      destination: { preposition: 'after', term: field('mark') } }),
    ...(facts.afterMismatch !== null ? [compareTerms(num('mismatch', facts.afterMismatch, 'projected'),
      facts.afterMismatch < facts.beforeMismatch ? 'is less than' : facts.afterMismatch === facts.beforeMismatch ? 'equals' : 'exceeds', num('mismatch', facts.beforeMismatch, 'observed'))] : []),
    action('require', { subject: field('plan', 'modeled'), object: num('mark', facts.remainingStrokes), purpose: action('match', { object: field('reference') }) }));
  else {
    const best = action('rank', { subject: field('search'), object: field('control', 'selected'), state: 'first',
      destination: { preposition: 'among', term: num('control', facts.commandsCompared, 'available') },
      instrument: pair(field('fit', 'projected'), field('distance', 'remaining')) });
    const comparison = facts.alternative && facts.gain !== null
      ? facts.gain !== facts.alternative.gain
        ? compareTerms(num('score', facts.gain, 'selected'), 'exceeds', num('score', facts.alternative.gain, 'other'))
        : facts.variants !== facts.alternative.variants
          ? compareTerms(num('prediction', facts.variants ?? 0, 'distinct'), 'exceeds', num('prediction', facts.alternative.variants, 'other'))
          : action('rank', { subject: field('order', 'observed'), object: field('control', 'selected'), state: 'first',
              destination: { preposition: 'among', term: field('score', 'same') } })
      : action('need', { subject: field('mark', 'next'), object: field('orientation', 'required') });
    clause = and(best, comparison, ...(facts.agreed ? [action('agree', { subject: all('model', facts.models), destination: { preposition: 'on', term: field('effect', 'projected') } })]
      : [action('distinguish', { subject: field('test'), object: num('prediction', facts.variants ?? 0, 'different'), tense: 'can' })]));
  }
  return choiceRationale('surface-copy.stroke-fit-and-control-information.v1', clause, facts, evidence);
}

export function sharedArrivalChoice(facts: {
  timed: boolean; edited: boolean; ready: boolean; lengths: readonly number[]; eligibleEdits: number;
  projectedLength: number | null; matchingOrders: number | null; orders: number | null; edits: number;
  baselineMatching: number | null; launchTie: boolean; ticks: readonly number[]; observed: readonly (number | null)[];
}, evidence: readonly string[]) {
  let clause: Clause;
  if (facts.matchingOrders !== null && facts.orders !== null) clause = and(
    action('predict', { subject: count('order', facts.matchingOrders, facts.orders, 'compatible'), object: field('arrival', 'shared'),
      destination: { preposition: 'after', term: num('change', facts.edits) } }),
    ...(facts.baselineMatching !== null ? [compareTerms(num('order', facts.matchingOrders, 'selected'), facts.matchingOrders > facts.baselineMatching ? 'exceeds' : 'equals', num('order', facts.baselineMatching, 'initial'))] : []),
    action('rank', { subject: field('search'), object: field('support', 'highest'), destination: { preposition: 'before', term: field('cost', 'least') } }),
    ...(facts.launchTie ? [action('avoid', { subject: field('launch'), object: field('change', 'preparatory'),
      purpose: action('preserve', { object: field('support', 'same') }) })] : []));
  else if (facts.edited) clause = and(
    facts.observed.length >= 2 && facts.observed.every(tick => tick !== null) && new Set(facts.observed).size > 1
      ? action('differ', { subject: field('timing', 'observed'), destination: { preposition: 'between', term: field('actor', 'both') } })
      : action('differ', { subject: noun('length', { of: field('route', 'both') }) }),
    action('produce', { subject: count('edit', 1, facts.eligibleEdits), object: noun('distance', { modifier: 'same', of: field('route', 'both') }), tense: 'may',
      extent: num('step', facts.projectedLength ?? 0) }));
  else if (facts.ready) clause = required(action('have', { subject: field('route', 'both'), object: num('step', facts.lengths[0] ?? 0) }),
    check(action('synchronize', { subject: field('route', 'both'), object: field('arrival') })));
  else clause = required(action('share', { subject: field('actor', 'both'), object: field('receiver') }),
    action('reveal', { subject: field('launch'), object: noun('timing', { of: field('actor', 'both') }), tense: 'can' }));
  return choiceRationale('shared-arrival.timing-support-and-edit-cost.v1', clause, facts, evidence);
}

export function occurrenceRecallChoice(facts: {
  mode: 'framed' | 'transferred_start' | 'supported' | 'rotation_test' | 'scale_test'; minimum: number;
  relation: 'previous' | 'chosen' | 'unchosen' | 'seen'; withColor: boolean; candidates: number; rules: number;
  supports: number; rotationVerified: boolean; scaleVerified: boolean; color: number;
}, evidence: readonly string[]) {
  const feature = facts.withColor ? pair(field('shape'), noun('color', { ink: facts.color })) : field('shape');
  const prior = facts.relation === 'chosen' ? field('piece', 'selected') : facts.relation === 'unchosen' ? field('piece', 'other')
    : facts.relation === 'seen' ? field('piece', 'observed') : field('piece', 'earlier');
  const relation = action('match', { subject: feature, object: noun('appearance', { of: prior }) });
  const clause = facts.mode === 'framed' ? required(action('have', { subject: count('piece', 1, facts.candidates), object: field('frame', 'visible') }),
      action('identify', { subject: field('mark'), object: field('candidate', 'selected') }))
    : facts.mode === 'transferred_start' ? required(action('support', { subject: field('return', 'successful'), object: field('opening', 'same'), tense: 'past' }),
      action('test', { subject: field('choice'), object: field('opening', 'transferred') }))
    : facts.mode === 'rotation_test' || facts.mode === 'scale_test' ? and(relation,
      action('support', { subject: num('return', facts.supports, 'earlier'), object: field('rule', 'initial'), tense: 'past' }),
      check(action('preserve', { subject: field(facts.mode === 'rotation_test' ? 'rotation' : 'size'), object: field('rule') })))
      : and(relation, action('agree', { subject: num('rule', facts.rules, 'supported'), destination: { preposition: 'on', term: field('candidate', 'selected') } }),
        action('have', { subject: field('rule', 'selected'), object: count('candidate', 1, facts.candidates) }),
        ...(facts.rotationVerified ? [action('support', { subject: field('return', 'earlier'), object: field('rotation'), tense: 'past' })] : []),
        ...(facts.scaleVerified ? [action('support', { subject: field('return', 'earlier'), object: field('size', 'different'), tense: 'past' })] : []));
  return choiceRationale('occurrence-recall.supported-appearance-relation.v1', clause, facts, evidence);
}

export function queuedPlacementChoice(facts: {
  phase: 'probe' | 'prepare' | 'receive'; control: string | null; ambiguity: number; eligibleProbes: number;
  measured: boolean; rules: number; clearingRules: number; rank: readonly number[]; alternativeRank: readonly number[] | null;
  horizon: null | { projected: number; groups: number }; currentColumn: number; nextColumn: number | null; placementColumn: number;
  beforeValues: readonly number[]; afterValues: readonly number[] | null;
}, evidence: readonly string[]) {
  let criterion: Clause;
  if (facts.phase === 'probe') criterion = facts.ambiguity > 1
    ? required(action('fit', { subject: num('order', facts.ambiguity, 'different'), object: field('return', 'earlier') }),
        action('distinguish', { subject: field('test'), object: field('order', 'compatible'), tense: 'can' }))
    : required(action('need', { subject: field('placement'), object: field('control', 'measured') }),
        action('rank', { subject: field('order', 'observed'), object: field('control', 'unmeasured'), state: 'first',
          destination: { preposition: 'among', term: num('control', facts.eligibleProbes, 'untested') } }));
  else {
    const forecast = facts.horizon ? action('predict', { subject: field('model', 'worst-case'), object: num('clear', facts.horizon.projected),
      destination: { preposition: 'among', term: num('group', facts.horizon.groups, 'visible') } })
      : facts.measured ? action('predict', { subject: field('model', 'worst-case'), object: num('clear', facts.rank[0] ?? 0) })
        : action('predict', { subject: count('rule', facts.clearingRules, facts.rules, 'compatible'), object: field('clear') });
    const different = facts.alternativeRank?.findIndex((value, index) => value !== facts.rank[index]) ?? -1;
    const unit = different === 2 ? 'command' : different === 0 && !facts.measured ? 'rule' : 'cell';
    const ranking = different >= 0 ? compareTerms(num(unit, Math.abs(facts.rank[different]!), 'selected'),
      different === 2 ? 'is less than' : 'exceeds', num(unit, Math.abs(facts.alternativeRank![different]!), 'other'))
      : action('rank', { subject: field('order', 'search'), object: field('placement', 'selected'), state: 'first' });
    criterion = and(forecast, ranking,
      facts.phase === 'prepare' ? action('prepare', { subject: field('command'), object: field('placement', 'selected'), tense: 'can' })
        : action('match', { subject: field('group', 'observed'), object: field('placement', 'selected') }));
  }
  return choiceRationale('queued-placement.robust-clears-and-probe-order.v1', criterion, facts, evidence);
}

export function populationPlacementChoice(facts: {
  phase: 'select' | 'probe' | 'move'; cell: readonly number[]; slot: readonly number[] | null;
  expected: readonly number[] | null; ordered: boolean; order: string | null; retainsSlot: boolean; support: boolean;
  inquiry: boolean; changedNeighbors: number; controls: number; available: number; emptySlots: number;
  distances: readonly number[]; selectedDistance: number | null; constrained: boolean; active: boolean;
}, evidence: readonly string[]) {
  let clause: Clause;
  if (facts.inquiry) clause = required(action('need', { subject: field('reference', 'observed'), object: field('color', 'matching') }),
    action('reveal', { subject: field('test'), object: noun('effect', { of: field('neighbor', 'stationary') }), tense: 'can' }));
  else if (facts.phase === 'select' && !facts.ordered) clause = and(
    action('occupy', { subject: noun('piece', { location: atCell(facts.cell) }), object: field('slot', 'reference'), negative: true }),
    action('minimize', { subject: field('piece', 'selected'), object: noun('distance', { of: field('slot', 'empty') }), extent: num('cell', facts.selectedDistance ?? 0),
      destination: { preposition: 'among', term: num('piece', facts.distances.length, 'unplaced') } }));
  else if (facts.phase === 'probe' && !facts.expected) clause = required(
    action('need', { subject: field('route'), object: field('displacement', 'measured') }),
    action('rank', { subject: field('order', 'observed'), object: field('control', 'unmeasured'), state: 'first',
      destination: { preposition: 'among', term: num('control', facts.available - facts.controls, 'unmeasured') } }));
  else if (facts.phase === 'probe' && !facts.active) clause = required(
    action('need', { subject: field('movement'), object: field('selection', 'verified') }),
    check(action('follow', { subject: field('piece', 'selected'), object: field('control', 'measured') })));
  else {
    const access = facts.ordered ? facts.order === 'move_vacancy'
      ? action('open', { subject: field('movement', 'selected'), object: field('slot'), purpose: action('move', { object: field('piece', 'remaining') }) })
      : action('preserve', { subject: field('order', 'selected'), object: field('access'),
          destination: { preposition: 'to', term: num('slot', facts.emptySlots, 'remaining') } })
      : action('preserve', { subject: field('assignment', 'selected'), object: field('destination', 'distinct'),
          destination: { preposition: 'for', term: field('piece', 'other') } });
    const purpose = facts.support ? action('match', { subject: field('neighbor', 'projected'), object: field('reference'), tense: 'may' })
      : action('reach', { subject: field('control', 'measured'), object: facts.slot ? noun('slot', { modifier: 'empty', location: atCell(facts.slot) }) : field('slot', 'empty'), tense: 'can' });
    clause = and(access, purpose, ...(facts.retainsSlot ? [action('preserve', { subject: field('route', 'selected'), object: field('assignment', 'earlier') })] : []),
      ...(facts.changedNeighbors ? [action('change', { subject: field('return', 'earlier'), object: num('neighbor', facts.changedNeighbors), tense: 'past' })] : []));
  }
  return choiceRationale('population-placement.reachable-reference-assignment.v1', clause, facts, evidence);
}

export function previewPlacementChoice(facts: {
  phase: 'select_piece_for_partition' | 'test_preview_control' | 'move_preview_into_partition' | 'switch_to_complementary_piece';
  cells: number; remainingPieces: number; selectedFits: boolean; predictedFits: boolean; stepsLeft: number;
  controls: number; eligibleProbes: number; assignedCells: readonly (readonly number[])[]; selectedCells: readonly (readonly number[])[];
  packing: null | { partitions: number; costs: readonly number[]; selectedCost: number | null; unique: boolean };
}, evidence: readonly string[]) {
  const fitted = action('fit', { subject: field('piece', 'selected'), object: field('partition', 'assigned') });
  const partition = facts.packing?.unique ? action('have', { subject: field('layout', 'observed'), object: num('partition', 1, 'compatible') })
    : facts.packing?.selectedCost !== null && facts.packing?.selectedCost !== undefined ? action('minimize', { subject: field('partition', 'selected'), object: field('cost'),
      extent: num('command', facts.packing.selectedCost), destination: { preposition: 'among', term: num('partition', facts.packing.costs.length, 'compatible') } })
      : action('fit', { subject: field('piece', 'selected'), object: field('partition', 'assigned'), tense: 'may' });
  const clause = facts.phase === 'switch_to_complementary_piece' ? required(fitted,
    action('require', { subject: field('region', 'remaining'), object: field('piece', 'next') }))
    : facts.phase === 'select_piece_for_partition' ? required(and(partition,
      action('fit', { subject: num('cell', facts.cells, 'assigned'), object: field('region', 'remaining'),
        destination: { preposition: 'without', term: field('overlap') } }),
      ), action('prepare', { subject: field('selection'), object: field('fit'), tense: 'can' }))
      : facts.phase === 'test_preview_control' ? required(action('need', { subject: field('partition'), object: field('movement', 'measured') }),
        action('rank', { subject: field('order', 'observed'), object: field('control', 'unmeasured'), state: 'first',
          destination: { preposition: 'among', term: num('control', facts.eligibleProbes, 'untested') } }))
        : and(partition, action('use', { subject: field('route', 'shortest'), object: field('control', 'measured') }),
          facts.predictedFits ? action('fit', { subject: field('control', 'measured'), object: field('piece', 'selected'),
            tense: 'may', destination: { preposition: 'onto', term: field('partition', 'assigned') } })
            : action('require', { subject: field('route', 'modeled'), object: num('command', facts.stepsLeft, 'remaining') }));
  return choiceRationale('preview-placement.disjoint-partition-and-measured-route.v1', clause, facts, evidence);
}

export function profileTransferChoice(facts: {
  phase: string; held: boolean; focus: number; target: number; profile: readonly number[]; receiver: readonly number[];
  nextProfile: readonly number[] | null; projectedProfile: readonly number[] | null; receiverFilled: boolean;
  compatibleProfiles: number;
  movesToFit: number | null; probe: boolean; compareHeights: boolean; measured: boolean; preparation: boolean;
}, evidence: readonly string[]) {
  const matches = facts.profile.length === facts.receiver.length && facts.profile.every((n, i) => n === facts.receiver[i]);
  const fit = action('match', { subject: noun('height', { plural: true, of: field('profile', facts.held ? 'held' : 'selected') }),
    object: noun('height', { plural: true, of: field('receiver', 'open') }) });
  let clause: Clause;
  if (facts.phase === 'fit_carried_profile') clause = and(fit,
    action('hold', { subject: such('SIC'), object: field('profile') }),
    action('have', { subject: field('receiver', 'open'), object: num('slot', facts.receiver.length) }));
  else if (facts.phase === 'release_profile_after_fit') clause = required(
    facts.receiverFilled ? action('have', { subject: field('receiver'), object: num('opening', 0) })
      : action('require', { subject: field('plan'), object: field('profile', 'different') }),
    action('prepare', { subject: field('release'), object: field('selection', 'next'), tense: 'can' }));
  else if (facts.phase === 'test_framed_profile_tool' || facts.probe) clause = and(
    action('differ', { subject: field('profile', 'selected'), destination: { preposition: 'from', term: field('receiver', 'open') } }),
    facts.measured && !facts.probe ? action('prepare', { subject: field('tool', 'measured'), object: field('fit'), tense: 'can' })
      : action('distinguish', { subject: field('test'), object: pair(field(facts.compareHeights ? 'height' : 'order'), field('order', 'initial')), tense: 'can' }));
  else if (facts.phase === 'test_profile_carry') clause = and(
    matches ? fit : action('differ', { subject: field('profile', 'selected'), destination: { preposition: 'from', term: field('receiver', 'open') } }),
    required(action('require', { subject: field(matches ? 'fit' : 'preparation', 'modeled'), object: field('profile', 'held') }),
      check(action('hold', { subject: such('SIC'), object: field('profile', 'selected') }))));
  else if (matches) clause = required(fit,
    action('need', { subject: field('fit'), object: field('profile'), location: noun('row', { of: field('receiver', 'open') }) }));
  else if (facts.nextProfile?.length === facts.receiver.length && facts.nextProfile.every((n, i) => n === facts.receiver[i])) clause =
    action('match', { subject: noun('height', { plural: true, of: field('profile', 'next') }), object: noun('height', { plural: true, of: field('receiver', 'open') }) });
  else if (facts.compatibleProfiles > 0) clause = required(action('match', { subject: num('profile', facts.compatibleProfiles, 'visible'), object: field('receiver', 'open') }),
    action('approach', { subject: field('selection'), object: field('profile', 'matching'), tense: 'can' }));
  else clause = required(facts.movesToFit !== null ? action('find', { subject: field('search'), object: field('route'), tense: 'past', extent: num('command', facts.movesToFit) })
    : action('need', { subject: field('receiver', 'open'), object: field('profile', 'prepared') }),
    action('prepare', { subject: field('command'), object: field('fit', 'projected'), tense: 'can' }));
  return choiceRationale('profile-transfer.ordered-heights-and-preparation.v1', clause, facts, evidence);
}

export function panelMatchingChoice(facts: {
  mode: 'workshop' | 'chain' | 'transfer' | 'local'; editing: boolean; pause: boolean; job: string | null;
  material: number | null; output: number | null; stock: number | null; capacity: number | null;
  uniqueReceiver: boolean; ready: boolean; jobs: number; turns: number | null; favoredRemainingWork: boolean;
  search: unknown; requirements: unknown;
}, evidence: readonly string[]) {
  let clause: Clause;
  if (facts.mode === 'workshop') {
    const stock = facts.stock !== null ? action('have', { subject: field('stock', 'observed'), object: num('piece', facts.stock) })
      : action('reserve', { subject: field('schedule', 'selected'), object: num('activity', facts.jobs), tense: 'past' });
    const choice = facts.pause ? action('preserve', { subject: field('pause'), object: field('stock', 'reserved'),
        destination: { preposition: 'for', term: field('worker', 'other') } })
      : facts.job === 'move' ? action('have', { subject: field('destination'), object: num('slot', facts.capacity ?? 0, 'free') })
        : facts.job === 'burn' ? action('match', { subject: field('material', 'reserved'), object: field('receiver', facts.ready ? 'available' : 'selected') })
          : facts.job === 'rewrite' ? action('prepare', { subject: field('activity', 'selected'), object: field('material', 'required'), tense: 'can' })
            : action('complete', { subject: field('schedule', 'projected'), object: field('stock', 'remaining'), tense: 'may', extent: num('turn', facts.turns ?? 0) });
    clause = and(stock, choice, ...(facts.turns !== null ? [action('rank', { subject: field('search'), object: field('schedule', 'selected'),
      instrument: field(facts.favoredRemainingWork ? 'work' : 'turn', facts.favoredRemainingWork ? 'remaining' : 'least'), state: 'first' })] : []));
  } else if (facts.mode === 'chain') clause = required(
    action('need', { subject: field('activity', 'next'), object: noun('material', { ...(facts.output === null ? {} : { ink: facts.output }) }) }),
    action(facts.job === 'move' ? 'deliver' : facts.job === 'rewrite' ? 'produce' : 'match', { subject: field('activity', 'selected'),
      object: field('material', 'required'), tense: 'can' }));
  else if (facts.mode === 'transfer') clause = and(
    action('match', { subject: field('receiver', 'remote'), object: noun('material', { ...(facts.material === null ? {} : { ink: facts.material }) }) }),
    action('have', { subject: field('material', 'all'), object: field('destination', 'distinct') }));
  else if (facts.ready && !facts.editing) clause = required(
    action('match', { subject: num('activity', facts.jobs, 'selected'), object: noun('requirement', { modifier: 'displayed', of: field('material') }) }),
    check(action('produce', { subject: field('application', 'shared'), object: field('return', 'projected') })));
  else if (facts.job === 'rewrite') clause = and(
    action('match', { subject: field('receiver', 'available'), object: noun('material', { ...(facts.material === null ? {} : { ink: facts.material }) }), negative: true }),
    action('produce', { subject: field('activity', 'selected'), object: noun('material', { ...(facts.output === null ? {} : { ink: facts.output }) }), tense: 'may',
      destination: { preposition: 'for', term: field('receiver', 'matching') } }));
  else clause = action('match', { subject: field('material', 'selected'), object: facts.uniqueReceiver ? count('receiver', 1) : field('receiver', 'prepared'),
    destination: { preposition: 'among', term: field('activity', 'available') } });
  return choiceRationale('panel-matching.material-preconditions-and-reservations.v1', clause, facts, evidence);
}
