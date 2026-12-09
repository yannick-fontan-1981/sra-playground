import { choiceRationale } from './choice-rationale.ts';
import { action, check, compareTerms, count, input, noun, pair, relate, site, type Clause } from './reasoning-english.ts';
import type { NativePoint } from '../logos-engine/v6-native-types.ts';

const all = (clauses: readonly Clause[]): Clause => clauses.slice(1).reduce((a, b) => relate('and', a, b), clauses[0]!);
const cell = ([column, row]: NativePoint) => site(column + 1, row + 1);
const pixel = ([column, row]: NativePoint) => site(column + 1, row + 1, 'pixel');
const direction = ([x, y]: NativePoint) => x > 0 ? 'rightward' as const : x < 0 ? 'leftward' as const : y > 0 ? 'downward' as const : 'upward' as const;
const command = (ref: string) => input(Number(ref.replace(/^ACTION/, '')));

export interface PrefixQuotaFacts {
  before: readonly number[]; desired: readonly number[]; chain: number; rowMarks: readonly number[]; columnMarks: readonly number[];
  additionObserved: boolean; cutObserved: boolean; expected: readonly number[];
}
export function prefixQuotaRationale(facts: PrefixQuotaFacts, evidence: readonly string[]) {
  const before = facts.before[facts.chain]!, desired = facts.desired[facts.chain]!;
  const extending = desired > before;
  const clause = all([
    action('satisfy', { subject: count('arrangement', 1, undefined, 'compatible'),
      object: pair(noun('count', { of: noun('row', { plural: true }) }), noun('count', { of: noun('column', { plural: true }) })) }),
    action('have', { subject: noun('tube', { modifier: 'first', of: noun('mismatch') }), object: count('cell', before, undefined, 'filled') }),
    action('require', { subject: noun('arrangement', { modifier: 'compatible' }), object: count('cell', desired, undefined, 'filled'),
      destination: { preposition: 'for', term: noun('tube', { modifier: 'selected' }) } }),
    action(extending ? 'extend' : 'shorten', { subject: noun('edit', { modifier: extending && facts.additionObserved || !extending && facts.cutObserved ? 'observed' : 'modeled' }),
      object: noun('tube', { modifier: 'selected' }), destination: { preposition: 'to', term: count('cell', desired) }, tense: 'can' }),
  ]);
  return choiceRationale(extending ? 'quotas.extend_unique_prefix' : 'quotas.shorten_unique_prefix', clause, { ...facts }, evidence,
    { goal: action('satisfy', { object: noun('count', { modifier: 'required', plural: true }) }) });
}

export interface SlotTransferFacts {
  stage: 'select_matching_token' | 'place_selected_token' | 'submit_completed_sequence';
  contents: readonly (number | string | null)[]; targets: readonly (number | string)[]; active: number | null;
  slot?: number; matchingSources?: readonly number[]; source?: number; repeated?: boolean; submit: string;
}
export function slotTransferRationale(facts: SlotTransferFacts, evidence: readonly string[]) {
  let clause: Clause;
  if (facts.stage === 'submit_completed_sequence') {
    clause = relate('and', action('match', { subject: count('slot', facts.contents.length, facts.targets.length), object: noun('reference') }),
      facts.repeated ? action('support', { subject: noun('return', { modifier: 'earlier' }), object: noun('submission', { of: command(facts.submit) }) })
        : relate('so', action('rank', { subject: command(facts.submit), state: 'first', destination: { preposition: 'among', term: count('command', 1, undefined, 'unaddressed') } }),
          action('test', { subject: command(facts.submit), object: noun('submission'), tense: 'can' })));
  } else {
    const value = facts.targets[facts.slot!], linked = typeof value === 'string';
    const token = noun(linked ? 'sequence' : 'tile', { modifier: facts.active === null ? 'available' : 'selected',
      ...(typeof value === 'number' ? { ink: value } : {}) });
    clause = all([
      action('match', { subject: token, object: noun('reference', { of: noun('slot', { modifier: 'empty' }) }) }),
      action('rank', { subject: noun('slot', { modifier: 'selected' }), state: 'first', destination: { preposition: 'among', term: noun('slot', { modifier: facts.active === null ? 'empty' : 'compatible', plural: true }) } }),
      facts.stage === 'select_matching_token'
        ? action('require', { subject: noun('transfer', { of: token }), object: noun('selection') })
        : action('support', { subject: noun('selection', { modifier: 'observed' }), object: noun('transfer', { of: token }) }),
    ]);
    if (facts.stage === 'select_matching_token' && (facts.matchingSources?.length ?? 0) > 1) clause = relate('and', clause,
      action('rank', { subject: token, state: 'first', destination: { preposition: 'among', term: count('tile', facts.matchingSources!.length, undefined, 'matching') },
        instrument: noun('order', { of: noun('stock') }) }));
  }
  return choiceRationale(`slots.${facts.stage}`, clause, { ...facts }, evidence, { goal: facts.stage === 'submit_completed_sequence'
    ? check(action('complete', { subject: command(facts.submit), object: noun('level'), tense: 'can' }))
    : action('fill', { object: noun('slot', { modifier: 'empty' }) }) });
}

export interface FacetGrowthFacts {
  strategy: string; compound: boolean; empty: boolean; side: boolean; knownSide: boolean; covered: boolean;
  rise: number | null; remainingUnits: number; prefix: number; destination?: readonly number[]; placements?: unknown;
  reference?: unknown; example?: unknown; support?: unknown;
}
export function facetGrowthRationale(facts: FacetGrowthFacts, evidence: readonly string[]) {
  let clause: Clause, criterion: string;
  if (facts.covered) {
    criterion = 'facets.front_layer';
    clause = relate('so', action('require', { subject: noun('reference'), object: noun('layer', { modifier: 'new' }),
      destination: { preposition: 'before', term: noun('layer', { modifier: 'earlier' }) } }),
      action('supply', { subject: noun('face', { modifier: 'exposed' }), object: noun('access', { of: noun('placement', { modifier: 'next' }) }) }));
  } else if (facts.empty) {
    criterion = 'facets.matching_seed_space';
    clause = relate('and', action('fit', { subject: noun('shape', { of: noun('example') }), object: noun('region', { modifier: 'empty' }) }),
      action('preserve', { subject: noun('placement', { modifier: 'initial' }), object: noun('region', { modifier: 'free' }),
        destination: { preposition: 'for', term: facts.compound ? noun('piece', { modifier: 'remaining', plural: true })
          : noun('face', { modifier: 'lateral', plural: true }) }, tense: 'can' }));
  } else if (facts.side && !facts.knownSide) {
    criterion = 'facets.test_exposed_branch';
    clause = relate('so', action('require', { subject: noun('reference'), object: noun('branch', { modifier: 'lateral' }) }),
      action('test', { subject: noun('face', { modifier: 'exposed' }), object: noun('extension', { modifier: 'lateral' }), tense: 'can' }));
  } else if (facts.strategy === 'measure_visible_extension') {
    criterion = 'facets.measure_unconfirmed_extension';
    clause = all([action('appear', { subject: noun('face', { modifier: 'matching' }), tense: 'past' }),
      compareTerms(noun('height', { modifier: 'observed' }), 'is less than', noun('height', { of: noun('reference') })),
      check(action('extend', { subject: noun('click', { modifier: 'next' }), object: noun('face', { modifier: 'lateral', plural: true }), tense: 'can' }))]);
  } else {
    criterion = facts.knownSide ? 'facets.reuse_side_effect' : 'facets.reuse_extension';
    const effect = facts.rise !== null && !facts.compound
      ? action('extend', { subject: noun('click', { modifier: 'earlier' }), object: noun('face', { modifier: 'lateral', plural: true }), tense: 'past', extent: count('pixel', facts.rise) })
      : action('confirm', { subject: noun('return', { modifier: 'earlier' }), object: noun('effect', { of: noun('face', { modifier: 'matching' }) }), tense: 'past' });
    clause = relate('and', effect, facts.compound
      ? action('need', { subject: noun('arrangement'), object: count('piece', facts.remainingUnits, undefined, 'remaining') })
      : compareTerms(noun('height', { modifier: 'observed' }), 'is less than', noun('height', { of: noun('reference') })));
  }
  return choiceRationale(criterion, clause, { ...facts }, evidence, { goal: action('match', { object: noun('shape', { of: noun('reference') }) }) });
}

export interface SharedRelationFacts {
  selected: number; mask: number; flips: number; sign: number; pairs: number; moved: number; seated: number; targets: number;
  settings: unknown; positions: readonly NativePoint[]; expected: readonly NativePoint[];
}
export function sharedRelationRationale(facts: SharedRelationFacts, evidence: readonly string[]) {
  const toward = facts.sign < 0;
  const clause = all([
    action('fill', { subject: noun('plan', { modifier: 'modeled' }), object: count('frame', facts.targets, facts.targets), tense: 'can',
      instrument: count('change', facts.flips, undefined, 'planned') }),
    action('minimize', { subject: noun('plan', { modifier: 'selected' }), object: noun('count', { of: noun('change', { plural: true }) }),
      destination: { preposition: 'among', term: noun('plan', { modifier: 'compared', plural: true }) } }),
    action('move', { subject: count('pair', facts.pairs, undefined, 'adjacent'), tense: 'may',
      destination: { preposition: toward ? 'toward' : 'from', term: noun('piece', { modifier: 'paired', plural: true }) },
      instrument: noun('control', { modifier: 'selected' }) }),
    ...(facts.flips > 1 ? [action('rank', { subject: noun('control', { modifier: 'selected' }), state: 'first',
      destination: { preposition: 'among', term: count('control', facts.flips, undefined, 'planned') }, instrument: noun('order', { of: noun('panel') }) })] : []),
  ]);
  return choiceRationale(toward ? 'relations.minimum_toggles_toward' : 'relations.minimum_toggles_apart', clause, { ...facts }, evidence,
    { goal: action('fill', { object: noun('frame', { modifier: 'remaining', plural: true }) }) });
}

export interface LineCandidateFacts { point: NativePoint; value: number; attempts: number; windows: number; }
export interface LinePlacementFacts {
  selected: LineCandidateFacts; candidates: readonly LineCandidateFacts[]; immediate: boolean; ownLineLength: number;
  blocks: boolean; vacant: number; lineLength: number; needsConfirmation: boolean;
  strongestReply?: NativePoint; replyForecast?: string; restoredRef?: string; grid: unknown; markRoles: unknown;
}
export function linePlacementRationale(facts: LinePlacementFacts, evidence: readonly string[]) {
  const { selected } = facts, tied = facts.candidates.filter(item => item.value === selected.value);
  const equallyTried = tied.filter(item => item.attempts === selected.attempts);
  const sameWindows = equallyTried.filter(item => item.windows === selected.windows);
  let criterion = 'lines.best_modeled_reply', clauses: Clause[] = [];
  if (facts.needsConfirmation) {
    criterion = 'lines.verify_transferred_roles';
    clauses.push(action('differ', { subject: noun('layout', { modifier: 'visible' }), destination: { preposition: 'from', term: noun('layout', { modifier: 'earlier' }) } }),
      check(action('preserve', { subject: noun('mark', { plural: true }), object: noun('role', { modifier: 'observed', plural: true }), tense: 'can' })));
  }
  if (facts.immediate || facts.ownLineLength > 1) {
    if (!facts.needsConfirmation) criterion = 'lines.complete_visible_line';
    clauses.push(action('need', { subject: noun('line', { of: count('mark', facts.lineLength) }), object: count('mark', 1), location: cell(selected.point) }));
  } else if (facts.vacant === 1) {
    if (!facts.needsConfirmation) criterion = 'lines.last_vacant_cell';
    clauses.push(action('contain', { subject: noun('board'), object: count('cell', 1, undefined, 'empty') }));
  } else {
    clauses.push(action('rank', { subject: noun('placement', { location: cell(selected.point) }), state: 'first',
      destination: { preposition: 'among', term: count('placement', facts.candidates.length, undefined, 'compared') },
      instrument: noun('score', { of: noun('reply', { modifier: 'modeled', plural: true }) }) }));
    if (facts.blocks) clauses.push(action('complete', { subject: noun('opponent'), object: noun('line'), location: cell(selected.point), tense: 'can' }));
    if (tied.length > 1) {
      if (tied.length > equallyTried.length) {
        if (!facts.needsConfirmation) criterion = 'lines.fewer_observed_trials';
        clauses.push(action('minimize', { subject: noun('placement', { modifier: 'selected' }), object: noun('count', { of: noun('trial', { modifier: 'earlier', plural: true }) }),
          destination: { preposition: 'among', term: count('placement', tied.length, undefined, 'matching') } }));
      }
      if (equallyTried.length > 1) {
        if (equallyTried.some(item => item.windows < selected.windows)) {
          if (!facts.needsConfirmation) criterion = 'lines.more_geometric_lines';
          clauses.push(action('have', { subject: noun('cell', { modifier: 'selected' }), object: count('line', selected.windows),
            destination: { preposition: 'among', term: noun('cell', { modifier: 'compared', plural: true }) } }));
        }
        if (sameWindows.length > 1) {
          if (!facts.needsConfirmation) criterion = 'lines.fixed_board_order';
          clauses.push(action('rank', { subject: noun('cell', { modifier: 'selected' }), state: 'first',
            destination: { preposition: 'among', term: count('cell', sameWindows.length, undefined, 'matching') }, instrument: noun('boardOrder') }));
        }
      }
    }
  }
  if (facts.restoredRef) clauses = [action('restore', { subject: noun('return', { modifier: 'earlier' }), object: noun('arrangement', { modifier: 'initial' }), tense: 'past' }), ...clauses];
  return choiceRationale(criterion, all(clauses), { ...facts }, evidence, { goal: action('prepare', { object: noun('completion', { of: noun('line') }) }) });
}

export interface ActuatorChoiceFacts {
  kind: 'select' | 'learn' | 'place'; piece?: NativePoint; selected?: NativePoint; goal?: NativePoint; expected?: NativePoint;
  marker?: NativePoint; nextMarker?: NativePoint; axis?: 0 | 1; pad?: string; gains?: readonly (number | null)[];
  routeClicks?: number; arrangementClicks?: number; arrangementTie?: boolean; measuredRoute?: boolean;
  unknownPieces: number; controls: unknown; destination?: unknown;
}
export function actuatorChoiceRationale(facts: ActuatorChoiceFacts, evidence: readonly string[]) {
  let clauses: Clause[] = [], criterion: string;
  if (facts.kind === 'learn') {
    criterion = facts.goal ? 'actuators.measure_needed_axis' : 'actuators.measure_unresolved_axis';
    const axis = noun('displacement', { modifier: facts.axis === 0 ? 'horizontal' : 'vertical' });
    clauses.push(action('stay', { subject: noun('effect', { of: axis }), state: 'unclear' }),
      action('change', { subject: noun('test', { modifier: 'selected' }), object: noun('position', { of: noun('mark', { of: noun('control') }) }),
        destination: { preposition: 'on', term: noun('line', { modifier: facts.axis === 0 ? 'horizontal' : 'vertical' }) }, tense: 'may' }));
    if (facts.goal) clauses.push(action('need', { subject: noun('route'), object: axis, destination: { preposition: 'to', term: cell(facts.goal) } }));
  } else if (facts.kind === 'select' && !facts.measuredRoute) {
    criterion = facts.goal ? 'actuators.select_displaced_piece' : 'actuators.expose_unmeasured_controls';
    clauses.push(facts.goal
      ? action('need', { subject: noun('arrangement', { modifier: 'selected' }), object: noun('piece', { location: cell(facts.piece!) }), destination: { preposition: 'at', term: cell(facts.goal) } })
      : action('require', { subject: count('piece', facts.unknownPieces, undefined, 'unmeasured'), object: noun('measurement', { of: noun('control') }) }),
      action('reveal', { subject: noun('selection'), object: noun('mark', { of: noun('control', { plural: true }), plural: true }), tense: 'can' }));
  } else {
    criterion = facts.kind === 'select' ? 'actuators.select_measured_route' : 'actuators.compose_measured_route';
    clauses.push(action('reach', { subject: noun('route', { of: count('click', facts.routeClicks ?? 0) }),
      object: noun('destination', { ...(facts.goal ? { location: cell(facts.goal) } : {}) }), tense: 'can',
      instrument: noun('effect', { modifier: 'measured', plural: true }) }));
    if (facts.arrangementClicks !== undefined) clauses.push(action('minimize', { subject: noun('arrangement', { modifier: 'selected' }),
      object: noun('count', { of: count('click', facts.arrangementClicks) }), destination: { preposition: 'among', term: noun('arrangement', { modifier: 'compared', plural: true }) } }));
    if (facts.arrangementTie) clauses.push(action('rank', { subject: noun('arrangement', { modifier: 'selected' }), state: 'first',
      instrument: noun('order', { of: pair(noun('row'), noun('column')) }) }));
    if (facts.kind === 'select') clauses.push(action('require', { subject: noun('route', { modifier: 'measured' }), object: noun('selection', { of: noun('piece') }) }));
    else if (facts.expected) clauses.push(action('move', { subject: noun('effect', { modifier: 'measured' }), object: noun('piece', { modifier: 'selected' }), tense: 'can',
      destination: { preposition: 'to', term: cell(facts.expected) } }));
  }
  return choiceRationale(criterion, all(clauses), { ...facts }, evidence, { goal: action('match', { object: noun('arrangement', { of: noun('reference') }) }) });
}

export interface RelayChoiceFacts {
  strategy: string; command: string; slot: number | null; linked: boolean; bound: boolean; legs: number; phase: string | null;
  direction: number | null; targetDirection?: number; chosenTurns?: number; otherTurns?: number;
  bindings: unknown; directions: unknown; route: unknown;
}
export function relayChoiceRationale(facts: RelayChoiceFacts, evidence: readonly string[]) {
  let clause: Clause, criterion: string;
  if (facts.strategy === 'launch_configured_relay_route') {
    criterion = facts.legs ? 'relays.launch_aligned_chain' : 'relays.launch_direct_contact';
    clause = facts.legs ? relate('so', action('match', { subject: count('orientation', facts.legs, facts.legs, 'observed'), object: noun('route', { modifier: 'shortest' }) }),
      action('test', { subject: noun('launch'), object: noun('route', { modifier: 'planned' }), tense: 'can' }))
      : relate('so', action('align', { subject: noun('orientation', { modifier: 'measured' }), destination: { preposition: 'with', term: noun('receiver') } }),
        action('test', { subject: noun('launch'), object: noun('contact'), tense: 'can' }));
  } else if (facts.strategy === 'identify_relay_control') {
    criterion = facts.linked ? 'relays.verify_visible_binding' : facts.bound ? 'relays.reuse_measured_binding' : 'relays.first_unmapped_control';
    const binding = facts.linked ? action('connect', { subject: noun('line', { modifier: 'visible' }), object: noun('control', { modifier: 'selected' }),
      destination: { preposition: 'to', term: noun('piece', { modifier: 'required' }) } })
      : facts.bound ? action('identify', { subject: noun('selection', { modifier: 'earlier' }), object: noun('connection', { of: noun('control') }), tense: 'past' })
        : action('rank', { subject: noun('control', { modifier: 'selected' }), state: 'first', destination: { preposition: 'among', term: noun('control', { modifier: 'unmeasured', plural: true }) } });
    clause = relate('so', binding, action('verify', { subject: noun('selection'), object: noun('connection', { of: noun('piece', { modifier: 'next' }) }), tense: 'can' }));
  } else if (facts.strategy === 'find_observed_relay_phase') {
    criterion = 'relays.recover_unrecognized_heading';
    clause = relate('so', action('match', { subject: noun('appearance', { modifier: 'visible' }), object: noun('orientation', { modifier: 'measured' }), negative: true }),
      action('reveal', { subject: noun('turn', { modifier: 'measured' }), object: noun('orientation', { modifier: 'known' }), tense: 'may' }));
  } else {
    criterion = facts.chosenTurns === facts.otherTurns ? 'relays.forward_rotation_tie' : 'relays.fewer_turns_to_receiver';
    clause = all([
      action('align', { subject: noun('rotation', { modifier: 'selected' }), destination: { preposition: 'with', term: noun('receiver') },
        extent: count('turn', facts.chosenTurns!), tense: 'can' }),
      compareTerms(count('turn', facts.chosenTurns!), facts.chosenTurns === facts.otherTurns ? 'equals' : 'is less than', count('turn', facts.otherTurns!)),
      ...(facts.chosenTurns === facts.otherTurns ? [action('rank', { subject: noun('rotation', { modifier: 'forward' }), state: 'first',
        destination: { preposition: 'among', term: count('rotation', 2, undefined, 'matching') } })] : []),
    ]);
  }
  return choiceRationale(criterion, clause, { ...facts }, evidence, { goal: check(action('reach', { subject: noun('signal'), object: noun('receiver'), tense: 'can' })) });
}

export interface StagedMarkFacts {
  kind: 'deposit' | 'align_missing' | 'align_reference' | 'combine' | 'narrow' | 'advance';
  contributors: number; donors: number; missing: number; coveredMissing: number; previewWidth: number; referenceWidth: number;
  preview: readonly number[]; target?: readonly number[]; source?: readonly number[]; layers: unknown;
}
export function stagedMarkRationale(facts: StagedMarkFacts, evidence: readonly string[]) {
  let clause: Clause;
  if (facts.kind === 'deposit' || facts.kind === 'align_missing') {
    clause = relate('and', action('need', { subject: noun('layer', { modifier: 'placed', plural: true }), object: count('contribution', facts.missing, undefined, 'missing') }),
      facts.kind === 'deposit'
        ? relate('so', action('cover', { subject: noun('outline'), object: noun('mark', { modifier: 'selected' }) }),
          action('test', { subject: noun('placement'), object: noun('transfer', { of: noun('mark', { modifier: 'missing' }) }), tense: 'can' }))
        : relate('so', action('cover', { subject: noun('outline'), object: noun('mark', { modifier: 'selected' }), negative: true }),
          action('prepare', { subject: noun('alignment'), object: noun('test', { of: noun('transfer', { of: noun('mark') }) }) })));
    if (facts.missing > 1) clause = relate('and', clause, facts.kind === 'deposit' && facts.coveredMissing < facts.missing
      ? action('avoid', { subject: noun('choice'), object: noun('alignment', { modifier: 'preparatory' }) })
      : action('rank', { subject: noun('mark', { modifier: 'selected' }), state: 'first',
        destination: { preposition: 'among', term: count('mark', facts.coveredMissing || facts.missing, undefined, 'compatible') }, instrument: noun('order', { of: noun('observation') }) }));
  } else if (facts.kind === 'align_reference') {
    clause = relate('so', action('appear', { subject: count('contribution', facts.contributors, facts.donors), tense: 'past' }),
      action('require', { subject: noun('test', { of: noun('arrangement', { modifier: 'combined' }) }), object: noun('alignment', { of: pair(noun('outline'), noun('reference')) }) }));
  } else if (facts.kind === 'combine') {
    clause = all([action('appear', { subject: count('contribution', facts.contributors), destination: { preposition: 'on', term: noun('layer', { modifier: 'different', plural: true }) }, tense: 'past' }),
      action('cover', { subject: noun('outline'), object: noun('reference') }),
      check(action('combine', { subject: noun('placement', { modifier: 'next' }), object: noun('contribution', { modifier: 'all', plural: true }), tense: 'can' }))]);
  } else if (facts.kind === 'narrow') {
    clause = relate('and', action('contain', { subject: count('layer', 1), object: count('contribution', facts.contributors, facts.donors) }),
      relate('so', compareTerms(count('pixel', facts.previewWidth), 'exceeds', count('pixel', facts.referenceWidth)),
        check(action('preserve', { subject: noun('resize'), object: noun('mark', { modifier: 'combined', plural: true }), tense: 'can' }))));
  } else {
    clause = relate('so', relate('and', action('contain', { subject: count('layer', 1), object: count('contribution', facts.contributors, facts.donors) }),
      action('cover', { subject: noun('outline'), object: noun('reference') })),
      check(action('complete', { subject: noun('placement', { modifier: 'next' }), object: noun('arrangement', { modifier: 'combined' }), tense: 'may' })));
  }
  return choiceRationale(`staged.${facts.kind}`, clause, { ...facts }, evidence,
    { goal: check(action('reach', { subject: noun('mark', { modifier: 'combined', plural: true }), object: noun('reference'), tense: 'can' })) });
}

export interface SpanChoiceFacts {
  kind: 'resize' | 'align' | 'place'; width: number; targetWidth: number; x: number; targetX: number; refused: boolean;
  click: boolean; sharesLoad: boolean; bearings?: unknown; load?: unknown; target: unknown; plan: unknown; alignmentRef?: string;
}
export function spanChoiceRationale(facts: SpanChoiceFacts, evidence: readonly string[]) {
  let clause: Clause;
  if (facts.kind === 'resize') clause = relate('so', compareTerms(count('cell', facts.width), facts.width > facts.targetWidth ? 'exceeds' : 'is less than', count('cell', facts.targetWidth)),
    action('require', { subject: noun('support', { modifier: 'planned' }), object: noun('width', { of: count('cell', facts.targetWidth) }) }));
  else if (facts.kind === 'align') {
    clause = all([action('match', { subject: noun('width', { of: noun('outline') }), object: noun('width', { of: noun('support', { modifier: 'planned' }) }) }),
      action('need', { subject: noun('contact', { modifier: 'planned' }), object: noun('displacement', { modifier: 'horizontal', of: count('cell', Math.abs(facts.x - facts.targetX)) }) }),
      facts.refused ? action('confirm', { subject: noun('return', { modifier: 'earlier' }), object: noun('alignment', { modifier: 'expected' }), tense: 'past', negative: true })
        : facts.click ? action('avoid', { subject: noun('click'), object: noun('step', { modifier: 'repeated', plural: true }), tense: 'can' })
          : action('need', { subject: noun('alignment'), object: count('step', 1) })]);
  } else clause = relate('and', action('match', { subject: pair(noun('width'), noun('position')), object: noun('support', { modifier: 'planned' }) }),
    facts.sharesLoad ? action('share', { subject: noun('span', { modifier: 'modeled' }), object: noun('load'), destination: { preposition: 'between', term: count('bearing', 2, undefined, 'lateral') }, tense: 'can' })
      : action('support', { subject: noun('contact', { modifier: 'modeled', plural: true }), object: noun('span', { modifier: 'next' }), tense: 'can' }));
  return choiceRationale(`spans.${facts.kind}${facts.refused ? '_after_refusal' : facts.sharesLoad ? '_shared_load' : ''}`, clause, { ...facts }, evidence,
    { goal: action('connect', { object: noun('foundation', { modifier: 'both', plural: true }) }) });
}

export interface PatternLayoutFacts {
  intent: 'align' | 'park' | 'uncover' | 'clear'; color: number; selected: boolean; from: NativePoint; goal: NativePoint;
  next: NativePoint; routeLength: number; covered?: { color: number; cell: NativePoint }; stack: boolean;
  alternative?: { color: number; selected: boolean; routeLength: number }; knownBuried: boolean; controlRef?: string;
  goals: unknown; piles?: unknown;
}
export function patternLayoutRationale(facts: PatternLayoutFacts, evidence: readonly string[]) {
  const piece = noun('piece', { ink: facts.color, location: cell(facts.from) });
  let clause = facts.intent === 'align' ? action('need', { subject: noun('example'), object: noun('piece', { ink: facts.color }), location: cell(facts.goal) })
    : facts.intent === 'park' ? relate('so', action('have', { subject: noun('board'), object: noun('piece', { modifier: 'surplus', ink: facts.color }) }),
      action('cover', { subject: noun('piece', { modifier: 'required' }), object: piece, tense: 'can', location: cell(facts.goal) }))
      : facts.intent === 'clear' ? relate('so', action('occupy', { subject: piece, object: noun('cell', { modifier: 'required' }) }),
        action('release', { subject: noun('move'), object: noun('cell', { modifier: 'required' }) }))
        : relate('so', action('need', { subject: noun('example'), object: noun('color', { modifier: 'missing' }) }),
          facts.knownBuried ? action('contain', { subject: noun('layer', { modifier: 'lower' }), object: noun('color', { modifier: 'required' }) })
            : action('reveal', { subject: noun('move'), object: noun('piece', { modifier: 'lower' }), tense: 'may' }));
  const alternative = facts.alternative;
  if (alternative) clause = relate('and', clause, facts.selected && !alternative.selected
    ? action('avoid', { subject: noun('route', { modifier: 'selected' }), object: noun('selection', { modifier: 'new' }) })
    : facts.routeLength < alternative.routeLength
      ? compareTerms(count('step', facts.routeLength), 'is less than', count('step', alternative.routeLength))
      : action('rank', { subject: noun('route', { modifier: 'selected' }), state: 'first', destination: { preposition: 'among', term: noun('route', { modifier: 'matching', plural: true }) },
        instrument: noun('order', { of: noun('search') }) }));
  clause = relate('and', clause, !facts.selected
    ? action('require', { subject: noun('route', { modifier: 'planned' }), object: noun('selection', { of: piece }) })
    : action('move', { subject: noun('control', { modifier: 'measured' }), object: piece, tense: 'can', destination: { preposition: 'to', term: cell(facts.next) } }));
  return choiceRationale(`layout.${facts.intent}${facts.selected ? '_move' : '_select'}`, clause, { ...facts }, evidence,
    { goal: action('match', { object: noun('layout', { of: noun('example') }) }) });
}

export interface PolePairFacts {
  stage: 0 | 1 | 2; driver: NativePoint; partner: NativePoint; goal: NativePoint; expected: readonly NativePoint[];
  turn: number; priorRef?: string; pieces: unknown;
}
export function polePairRationale(facts: PolePairFacts, evidence: readonly string[]) {
  const clause = facts.stage === 0 ? relate('so', action('reach', { subject: count('route', 1, 2, 'projected'), object: noun('cell', { modifier: 'marked' }), tense: 'can' }),
    action('require', { subject: noun('rotation', { of: noun('piece', { location: cell(facts.driver) }) }), object: noun('selection') }))
    : facts.stage === 1 ? relate('so', action('share', { subject: count('piece', 2), object: noun('line', { of: noun('pole', { plural: true }) }) }),
      action('prepare', { subject: noun('turn', { modifier: 'measured' }), object: noun('face', { modifier: 'opposite', plural: true }), tense: 'can' }))
      : relate('and', action('stay', { subject: count('piece', 2), state: 'unchanged', destination: { preposition: 'at', term: noun('position', { modifier: 'earlier', plural: true }) }, tense: 'past' }),
        action('move', { subject: noun('pole', { modifier: 'matching', plural: true }), object: noun('piece', { modifier: 'paired', plural: true }), tense: 'may',
          destination: { preposition: 'toward', term: noun('position', { modifier: 'projected', plural: true }) } }));
  return choiceRationale(`poles.pair_stage_${facts.stage}`, clause, { ...facts }, evidence, { goal: check(action('occupy', { subject: noun('piece'), object: noun('cell', { modifier: 'marked' }), tense: 'can' })) });
}

export interface CoupledNetworkFacts {
  basis: 'continuation' | 'direct' | 'measurement' | 'approach'; selecting: boolean; probe: boolean; focus: NativePoint;
  length?: number; alternatives: number; remaining: number; pieces: unknown; expected: unknown; turns: unknown; projections?: unknown;
}
export function coupledNetworkRationale(facts: CoupledNetworkFacts, evidence: readonly string[]) {
  let clause = facts.basis === 'continuation'
    ? action('match', { subject: noun('arrangement', { modifier: 'observed' }), object: noun('prediction', { modifier: 'earlier' }) })
    : facts.basis === 'direct'
      ? relate('and', action('find', { subject: noun('search'), object: noun('route', { of: count('command', facts.length!) }), tense: 'past' }),
        action('reach', { subject: noun('route', { modifier: 'first' }), object: noun('cell', { modifier: 'marked' }), tense: 'can' }))
      : facts.basis === 'measurement'
        ? relate('so', action('find', { subject: noun('search'), object: noun('route', { modifier: 'measured' }), tense: 'past', negative: true }),
          action('distinguish', { subject: noun('test'), object: noun('rotation', { modifier: 'unmeasured', plural: true }), tense: 'can' }))
        : action('rank', { subject: noun('search'), object: noun('approach', { plural: true }), instrument: pair(noun('distance'), noun('rotation', { modifier: 'required' })) });
  clause = relate('and', clause, facts.selecting
    ? action('require', { subject: noun('rotation', { of: noun('piece', { location: cell(facts.focus) }) }), object: noun('selection') })
    : facts.probe ? action('compare', { subject: noun('return', { modifier: 'next' }), object: noun('position', { modifier: 'projected', plural: true }), tense: 'can' })
      : action('change', { subject: noun('rotation'), object: noun('connection', { of: noun('piece', { plural: true }) }), tense: 'can' }));
  return choiceRationale(`poles.network_${facts.basis}${facts.selecting ? '_select' : '_turn'}`, clause, { ...facts }, evidence,
    { goal: check(action('occupy', { subject: noun('piece'), object: noun('cell', { modifier: 'marked' }), tense: 'can' })) });
}

export interface CarrierChoiceFacts {
  stage: 'probe' | 'move' | 'select' | 'jump'; command: string; source: NativePoint | null; landing: NativePoint | null;
  intermediate?: NativePoint; dock: boolean; peerTrial: boolean; reframes: boolean; purpose: 'solve' | 'reduce' | 'reveal' | 'survey_ingress';
  beforePieces: number; afterPieces?: number; knownVector?: NativePoint; wantedVector?: NativePoint; pendingJump?: { source: NativePoint; landing: NativePoint; railMoves: number };
  comparison?: { commandCost: number; firstOperationCount: number; ordering: 'command_cost' | 'pair_alignment' };
  fullSearchStatus?: string; retained: boolean; revision?: { newPieces: number; learnedPlot: boolean; learnedVacancy: boolean; entering: number; leaving: number };
  current: unknown; expected: unknown; path: unknown;
}
export function carrierChoiceRationale(facts: CarrierChoiceFacts, evidence: readonly string[]) {
  let clause: Clause, criterion: string;
  if (facts.stage === 'probe') {
    criterion = 'carriers.measure_required_motion';
    clause = relate('so', action('require', { subject: noun('route', { modifier: 'planned' }), object: noun('displacement', { modifier: facts.wantedVector ? direction(facts.wantedVector) : 'unmeasured' }) }),
      action('identify', { subject: command(facts.command), object: noun('motion', { of: noun('outline') }), tense: 'may' }));
  } else if (facts.reframes) {
    criterion = 'carriers.reveal_jump_endpoints';
    clause = relate('so', action('contain', { subject: noun('region', { modifier: 'visible' }), object: noun('landing', { modifier: 'planned' }), negative: true }),
      action('reveal', { subject: noun('movement'), object: pair(noun('source'), noun('landing')), tense: 'can' }));
  } else if (facts.stage === 'move') {
    criterion = `carriers.move_${facts.purpose}`;
    const known = action('confirm', { subject: noun('return', { modifier: 'earlier' }), object: noun('displacement', { ...(facts.knownVector ? { modifier: direction(facts.knownVector) } : {}), of: command(facts.command) }), tense: 'past' });
    clause = relate('and', known, facts.purpose === 'survey_ingress'
      ? action('reveal', { subject: noun('movement', { of: noun('support', { modifier: 'loaded' }) }), object: noun('arrival', { modifier: 'new', plural: true }), tense: 'may' })
      : facts.purpose === 'reveal'
        ? action('reveal', { subject: noun('route', { modifier: 'selected' }), object: noun('board', { modifier: 'unmeasured' }), tense: 'may' })
        : facts.pendingJump ? action('prepare', { subject: count('move', facts.pendingJump.railMoves), object: noun('jump', {
          location: cell(facts.pendingJump.source) }), destination: { preposition: 'to', term: noun('landing', { location: cell(facts.pendingJump.landing) }) }, tense: 'can' })
          : action('support', { subject: noun('motion', { modifier: 'measured' }), object: noun('route', { modifier: 'planned' }) }));
  } else if (facts.stage === 'select') {
    criterion = 'carriers.select_reachable_jump';
    clause = relate('so', action('reach', { subject: noun('jump', { location: cell(facts.source!) }), object: noun('landing', { location: cell(facts.landing!) }), tense: 'can' }),
      action('require', { subject: noun('jump'), object: noun('selection', { of: noun('piece', { location: cell(facts.source!) }) }) }));
  } else if (facts.peerTrial) {
    criterion = 'carriers.test_preserved_pair';
    clause = relate('so', action('align', { subject: count('piece', 2, undefined, 'matching'), destination: { preposition: 'with', term: noun('landing', { modifier: 'free' }) } }),
      check(action('preserve', { subject: noun('jump'), object: noun('piece', { modifier: 'both', plural: true }), tense: 'can' })));
  } else if (facts.dock) {
    criterion = 'carriers.aligned_dock_transfer';
    clause = relate('so', action('align', { subject: noun('support', { modifier: 'movable' }), destination: { preposition: 'with', term: noun('landing', { modifier: 'stationary' }) } }),
      action('reach', { subject: noun('transfer'), object: noun('landing'), tense: 'can' }));
  } else if (facts.afterPieces !== undefined && facts.afterPieces < facts.beforePieces) {
    criterion = 'carriers.remove_crossed_piece';
    clause = relate('so', action('cross', { subject: noun('jump'), object: noun('piece', { modifier: 'intermediate' }) }),
      action('reduce', { subject: noun('jump', { modifier: 'modeled' }), object: count('piece', facts.beforePieces),
        destination: { preposition: 'to', term: count('piece', facts.afterPieces) }, tense: 'can' }));
  } else {
    criterion = 'carriers.reuse_preserved_support';
    clause = relate('and', action('support', { subject: noun('piece', { modifier: 'intermediate' }), object: noun('jump', { location: cell(facts.source!) }) }),
      action('preserve', { subject: noun('jump', { modifier: 'modeled' }), object: noun('support', { modifier: 'intermediate' }), tense: 'can' }));
  }
  if (facts.comparison) clause = relate('and', clause, facts.comparison.ordering === 'command_cost'
    ? action('minimize', { subject: noun('route', { modifier: 'selected' }), object: noun('cost', { of: count('command', facts.comparison.commandCost) }),
      destination: { preposition: 'among', term: noun('route', { modifier: 'compared', plural: true }) } })
    : action('rank', { subject: noun('search'), object: noun('alignment', { of: noun('pair') }), state: 'first' }));
  if (facts.retained) clause = relate('and', action('support', { subject: noun('arrangement', { modifier: 'observed' }), object: noun('step', { modifier: 'next' }) }), clause);
  if (facts.revision) {
    const revision = facts.revision;
    const observed = revision.newPieces ? action('reveal', { subject: noun('return', { modifier: 'earlier' }), object: count('piece', revision.newPieces, undefined, 'new'), tense: 'past' })
      : revision.learnedPlot ? action('reveal', { subject: noun('return', { modifier: 'earlier' }), object: noun('support', { modifier: 'new' }), tense: 'past' })
        : revision.learnedVacancy ? action('confirm', { subject: noun('return', { modifier: 'earlier' }), object: noun('motion', { of: noun('support', { modifier: 'following' }) }), tense: 'past' })
          : action('change', { subject: noun('return', { modifier: 'earlier' }), object: noun('group', { of: noun('support', { modifier: 'visible', plural: true }) }), tense: 'past' });
    clause = relate('and', observed, clause);
  }
  return choiceRationale(criterion, clause, { ...facts }, evidence, { goal: check(action('reduce', { object: noun('group', { of: noun('piece', { plural: true }) }), tense: 'can' })) });
}

export interface MarkerChoiceFacts {
  mode: 'acquire' | 'calibrate' | 'cycle' | 'move'; command: string; active: number | null; cursor: NativePoint;
  knownSelector: boolean; complete: boolean; acquisitionProjection?: NativePoint; oppositeUnmeasured: boolean;
  contact?: { expected: boolean; color: number; box: readonly number[] }; source?: readonly number[];
  placement?: { pose: NativePoint; markers: number; ink: number }; from?: NativePoint; next?: NativePoint;
  acquiredControls: unknown; unmeasured: readonly string[]; reducingCommands?: readonly string[];
  routeCommands?: number; routeStarts?: readonly string[]; assignment?: unknown;
  acquisitionCandidates?: readonly { input: string; rank: number; risk: number; independent: boolean; backgroundMatching: boolean }[];
}
export function markerChoiceRationale(facts: MarkerChoiceFacts, evidence: readonly string[]) {
  let clause: Clause, criterion: string;
  if (facts.mode === 'cycle') {
    criterion = facts.knownSelector ? 'markers.reuse_selector' : 'markers.test_selector';
    clause = relate('so', facts.knownSelector
      ? action('confirm', { subject: noun('return', { modifier: 'earlier' }), object: noun('selection', { of: command(facts.command) }), tense: 'past' })
      : action('match', { subject: command(facts.command), object: noun('control', { modifier: 'measured', plural: true }), negative: true }),
      action('reveal', { subject: command(facts.command), object: noun('piece', { modifier: 'next' }), tense: facts.knownSelector ? 'can' : 'may' }));
  } else if (facts.contact) {
    criterion = 'markers.test_color_contact';
    clause = relate('so', action('need', { subject: noun('mark', { modifier: 'assigned', plural: true }), object: noun('piece', { ink: facts.placement?.ink ?? facts.contact.color }) }),
      action('change', { subject: noun('contact', { modifier: 'projected' }), object: noun('color', { of: noun('piece', { modifier: 'selected' }) }),
        destination: { preposition: 'to', term: noun('color', { ink: facts.contact.color }) }, tense: 'may' }));
  } else if (facts.mode === 'move' && facts.placement && facts.from && facts.next) {
    criterion = facts.source ? 'markers.approach_color_source' : 'markers.reduce_distance_to_fit';
    const gap = (point: NativePoint) => Math.abs(point[0] - facts.placement!.pose[0]) + Math.abs(point[1] - facts.placement!.pose[1]);
    clause = facts.source ? action('require', { subject: noun('fit', { of: count('mark', facts.placement.markers) }), object: noun('color', { ink: facts.placement.ink }),
      destination: { preposition: 'from', term: noun('source', { modifier: 'candidate' }) } })
      : relate('and', action('cover', { subject: noun('placement', { modifier: 'assigned' }), object: count('mark', facts.placement.markers), tense: 'can' }),
        gap(facts.next) < gap(facts.from)
          ? compareTerms(count('pixel', gap(facts.next)), 'is less than', count('pixel', gap(facts.from)))
          : action('follow', { subject: noun('move'), object: noun('route', { modifier: 'projected' }) }));
    if ((facts.reducingCommands?.length ?? 0) > 1) clause = relate('and', clause, action('rank', { subject: command(facts.command), state: 'first',
      destination: { preposition: 'among', term: count('command', facts.reducingCommands!.length, undefined, 'compatible') }, instrument: noun('order', { of: noun('measurement') }) }));
    if (facts.routeCommands !== undefined) clause = relate('and', clause, action('reach', { subject: noun('route', { modifier: 'shortest' }), object: noun('fit', { modifier: 'assigned' }),
      extent: count('command', facts.routeCommands), tense: 'can' }));
  } else if (facts.acquisitionProjection) {
    criterion = 'markers.distinguish_following_pixels';
    const best = facts.acquisitionCandidates?.[0];
    clause = relate('so', action('move', { subject: noun('control', { modifier: 'measured' }), object: noun('highlight'), tense: 'can', destination: { preposition: 'to', term: pixel(facts.acquisitionProjection) } }),
      action('distinguish', { subject: noun('test'), object: noun('pixel', { modifier: 'following', plural: true }), tense: 'can' }));
    if (best) clause = relate('and', clause, action('minimize', { subject: noun('test', { modifier: 'selected' }), object: noun('score', { of: pair(noun('risk', { of: noun('contact') }), noun('overlap')) }),
      destination: { preposition: 'among', term: count('command', facts.acquisitionCandidates!.length, undefined, 'compared') } }));
  } else if (facts.oppositeUnmeasured) {
    criterion = 'markers.measure_missing_opposite';
    clause = relate('so', action('have', { subject: noun('displacement', { modifier: 'measured' }), object: noun('displacement', { modifier: 'opposite' }), negative: true }),
      action('test', { subject: command(facts.command), object: noun('movement', { location: pixel(facts.cursor) }), tense: 'can' }));
  } else {
    criterion = facts.active === null ? 'markers.identify_highlight_support' : 'markers.measure_remaining_control';
    clause = relate('and', facts.active === null
      ? action('mark', { subject: noun('pixel', { modifier: 'highlighted' }), object: noun('piece', { modifier: 'controlled' }), tense: 'may' })
      : action('require', { subject: noun('piece', { modifier: 'selected' }), object: noun('measurement', { of: noun('control', { modifier: 'remaining', plural: true }) }) }),
      action('rank', { subject: command(facts.command), state: 'first', destination: { preposition: 'among', term: count('command', facts.unmeasured.length, undefined, 'unmeasured') } }));
  }
  return choiceRationale(criterion, clause, { ...facts }, evidence, { goal: check(action('cover', { subject: noun('piece', { modifier: 'controlled' }), object: noun('mark', { modifier: 'compatible', plural: true }), tense: 'can' })) });
}

export interface StopMarkerFacts {
  selecting: boolean; beforeCovered: boolean; beforeMarkers: number; incomingCovered: boolean; effect: 'material' | 'shape' | null;
  knownEffect: boolean; color: number; nextColor: number; finalColor: number; markers: number; remainingMoves: number;
  contactIn?: number; nextContact?: 'material' | 'shape'; requiredColorContactIn?: number; finalCovered: boolean; retained: boolean;
  routeStarts: readonly string[]; assignment?: { cost: number; alternatives: readonly { cost: number; colors: readonly number[] }[] };
  before: unknown; expected: unknown; final: unknown;
}
export function stopMarkerRationale(facts: StopMarkerFacts, evidence: readonly string[]) {
  let clause: Clause, criterion: string;
  if (facts.selecting) {
    criterion = facts.incomingCovered ? 'markers.cycle_past_completed_piece' : 'markers.select_unfinished_fit';
    clause = relate('so', facts.beforeMarkers
      ? action('cover', { subject: noun('piece', { modifier: 'selected' }), object: count('mark', facts.beforeMarkers, facts.beforeMarkers) })
      : action('have', { subject: noun('piece', { modifier: 'selected' }), object: noun('mark', { modifier: 'assigned', plural: true }), negative: true }),
      facts.incomingCovered ? action('continue', { subject: noun('control', { modifier: 'measured' }), object: noun('sequence', { of: noun('selection') }), tense: 'can' })
        : action('prepare', { subject: noun('control', { modifier: 'measured' }), object: noun('selection', { of: noun('piece', { modifier: 'unfinished' }) }), tense: 'can' }));
  } else if (facts.effect) {
    criterion = facts.effect === 'material' ? 'markers.contact_required_color' : 'markers.contact_required_shape';
    const intermediateColor = facts.effect === 'material' && facts.nextColor !== facts.finalColor;
    clause = relate(intermediateColor ? 'and' : 'so', action('require', { subject: noun('fit', { of: count('mark', facts.markers) }), object: facts.effect === 'material'
      ? noun('color', { ink: facts.finalColor }) : noun('shape', { modifier: 'projected' }) }),
      action('change', { subject: noun('contact', { modifier: facts.knownEffect ? 'measured' : 'untested' }),
        object: facts.effect === 'material' ? noun('color', { ink: facts.color }) : noun('shape'),
        ...(facts.effect === 'material' ? { destination: { preposition: 'to' as const, term: noun('color', { ink: facts.nextColor }) } } : {}),
        tense: facts.knownEffect ? 'can' : 'may' }));
    if (intermediateColor && facts.requiredColorContactIn !== undefined) clause = relate('and', clause,
      action('reach', { subject: noun('route', { modifier: 'projected' }), object: noun('contact', { of: noun('color', { ink: facts.finalColor }) }),
        extent: count('move', facts.requiredColorContactIn), tense: 'can' }));
  } else if (facts.contactIn !== undefined) {
    criterion = facts.nextContact === 'material' ? 'markers.prepare_color_contact' : 'markers.prepare_shape_contact';
    clause = relate('so', action('require', { subject: noun('placement', { modifier: 'assigned' }), object: facts.nextContact === 'material'
      ? noun('color', { ink: facts.finalColor }) : noun('shape', { modifier: 'different' }) }),
      action('reach', { subject: noun('approach', { modifier: 'planned' }), object: noun('contact', { modifier: 'required' }),
        extent: count('move', facts.contactIn), tense: 'can' }));
  } else {
    criterion = 'markers.follow_route_to_assigned_fit';
    clause = relate('and', action('cover', { subject: noun('shape', { modifier: 'projected', ink: facts.finalColor }), object: count('mark', facts.markers), tense: 'can' }),
      action('require', { subject: noun('route', { modifier: 'planned' }), object: count('move', facts.remainingMoves) }));
  }
  if (facts.assignment) clause = relate('and', clause, action('minimize', { subject: noun('assignment', { modifier: 'selected' }),
    object: noun('cost', { of: count('move', facts.assignment.cost) }), destination: { preposition: 'among', term: count('assignment', facts.assignment.alternatives.length + 1, undefined, 'compared') } }));
  if (facts.routeStarts.length) clause = relate('and', clause, action('rank', { subject: noun('route', { modifier: 'selected' }), state: 'first',
    instrument: noun('length'), destination: { preposition: 'among', term: count('route', facts.routeStarts.length, undefined, 'compared') } }));
  if (facts.retained) clause = relate('and', action('match', { subject: noun('arrangement', { modifier: 'visible' }), object: noun('prediction', { modifier: 'earlier' }) }), clause);
  return choiceRationale(criterion, clause, { ...facts }, evidence, { goal: action('cover', { object: noun('mark', { modifier: 'assigned', plural: true }) }) });
}
