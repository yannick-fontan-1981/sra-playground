import { choiceRationale } from './choice-rationale.ts';
import { action, check, compareTerms, count, input, noun, pair, reference, relate, sentences, site, type Clause } from './reasoning-english.ts';
import type { NativePoint } from '../logos-engine/v6-native-types.ts';

const all = (clauses: readonly Clause[]): Clause => clauses.slice(1).reduce((a, b) => relate('and', a, b), clauses[0]!);
const command = (ref: string) => input(Number(ref.replace(/^ACTION/, '')));
const cell = ([x, y]: readonly number[]) => site(x! + 1, y! + 1);
const pixel = ([x, y]: readonly number[]) => site(x! + 1, y! + 1, 'pixel');

export interface CargoChoiceFacts {
  intent: 'move' | 'attach' | 'turn' | 'drop'; known: boolean; input: string;
  at: { actor: NativePoint; cargo: NativePoint[][]; held: number; delivered: number };
  next: { actor: NativePoint; cargo: NativePoint[][]; held: number; delivered: number };
  subject: number; nextInteraction?: { intent: 'move' | 'attach' | 'turn' | 'drop'; subject: number; actor: NativePoint; cargo: NativePoint[][] };
  approach: number | null; placement?: NativePoint[]; fitsAfterTurn: boolean; turningCell: boolean;
  plan?: { length: number; method: 'shorter_sequences_first' | 'compare_placements' }; index: number; totalSteps: number;
  floor: string[]; destinations: string[][]; pivot: string[];
}
export function cargoChoiceRationale(facts: CargoChoiceFacts, evidence: readonly string[]) {
  const tiles = count('tile', facts.subject >= 0 ? facts.next.cargo[facts.subject]!.length : facts.at.held >= 0 ? facts.at.cargo[facts.at.held]!.length : 0);
  let clause: Clause;
  if (facts.intent === 'attach') clause = relate('so',
    action('have', { subject: noun('actor'), object: count('group', 1, undefined, 'unaddressed'), location: noun('cell', { modifier: 'adjacent' }) }),
    action('test', { subject: command(facts.input), object: noun('transfer', { of: tiles }), tense: facts.known ? 'can' : 'may' }));
  else if (facts.intent === 'turn') clause = all([
    action('occupy', { subject: noun('actor'), object: noun('cell', { modifier: 'marked' }) }),
    action('fit', { subject: noun('rotation', { modifier: 'modeled' }), object: noun('cell', { modifier: 'free', plural: true }) }),
    facts.fitsAfterTurn ? relate('and', action('match', { subject: noun('orientation', { modifier: 'current' }), object: noun('receiver'), negative: true }),
      action('match', { subject: noun('orientation', { modifier: 'projected' }), object: noun('receiver') }))
      : action('preserve', { subject: noun('rotation', { modifier: 'modeled' }), object: noun('route', { modifier: 'compatible' }) }),
  ]);
  else if (facts.intent === 'drop') clause = relate('so',
    action('match', { subject: tiles, object: noun('receiver', { modifier: 'compatible', plural: true }) }),
    action('leave', { subject: noun('release'), object: tiles, location: noun('receiver', { modifier: 'compatible', plural: true }), tense: facts.known ? 'can' : 'may' }));
  else {
    const next = facts.nextInteraction;
    clause = relate('so', action('preserve', { subject: noun('route', { modifier: 'modeled' }), object: noun('cell', { modifier: 'free', plural: true }) }),
      next?.intent === 'attach' ? action('approach', { subject: noun('actor'), object: noun('group', { modifier: 'next' }), tense: facts.known ? 'can' : 'may',
        purpose: action('test', { object: noun('transfer', { of: noun('tile', { plural: true }) }) }) })
        : next?.intent === 'turn' ? action('reach', { subject: noun('actor'), object: noun('cell', { modifier: 'marked' }), tense: facts.known ? 'can' : 'may',
          purpose: action('change', { object: noun('orientation', { of: noun('tile', { plural: true }) }) }) })
          : next?.intent === 'drop' ? action('align', { subject: noun('route', { modifier: 'modeled' }), object: noun('tile', { plural: true }), tense: 'can',
            destination: { preposition: 'with', term: noun('receiver', { plural: true }) } })
            : action('preserve', { subject: noun('move', { modifier: 'modeled' }), object: noun('arrangement', { modifier: 'compatible' }) }));
  }
  if (facts.index === 0 && facts.plan?.length === facts.totalSteps) clause = relate('and', clause,
    facts.plan.method === 'shorter_sequences_first'
      ? action('rank', { subject: noun('route', { modifier: 'complete' }), state: 'first', destination: { preposition: 'among', term: noun('sequence', { modifier: 'compared', plural: true }) },
        instrument: noun('order', { of: noun('length') }), extent: count('command', facts.plan.length) })
      : action('minimize', { subject: noun('route', { modifier: 'selected' }), object: noun('count', { of: noun('command', { plural: true }) }),
        destination: { preposition: 'among', term: noun('route', { modifier: 'compared', plural: true }) } }));
  return choiceRationale(`cargo.${facts.intent}_${facts.known ? 'measured' : 'modeled'}`, clause, { ...facts }, evidence);
}

export interface PortChoiceFacts {
  strategy: string; input: string; part: number | null; active: number | null;
  poses: readonly (readonly number[])[]; expected?: readonly (readonly number[])[]; goal?: readonly (readonly number[])[] | null;
  unknown: readonly string[]; knownBodies: readonly boolean[]; connectionCounts: readonly number[];
  measuredTurn?: number; motion: Record<string, NativePoint>; allowsOverlap: boolean; overlapping: boolean; movesLeft: number; control?: unknown;
}
export function portChoiceRationale(facts: PortChoiceFacts, evidence: readonly string[]) {
  let clause: Clause, criterion: string;
  if (facts.strategy === 'learn_piece_motion') {
    criterion = facts.active === null ? 'ports.identify_responsive_piece' : 'ports.measure_unused_control';
    clause = relate('so', action('rank', { subject: command(facts.input), state: 'first', destination: { preposition: 'among', term: count('command', facts.unknown.length, undefined, 'unmeasured') } }),
      facts.active === null ? check(action('move', { subject: noun('piece', { modifier: 'visible' }), instrument: command(facts.input), tense: 'may' }))
        : action('measure', { subject: command(facts.input), object: noun('displacement', { of: noun('piece', { modifier: 'selected' }) }), tense: 'can',
          purpose: action('align', { object: noun('connection', { plural: true }) }) }));
  } else if (facts.strategy === 'test_piece_geometry') {
    criterion = 'ports.test_local_shape_control';
    clause = relate('so', action('border', { subject: noun('control', { modifier: 'separate' }), object: noun('piece', { modifier: 'selected' }) }),
      check(action('change', { subject: noun('control', { modifier: 'separate' }), object: noun('shape', { of: noun('connection', { plural: true }) }), tense: 'may' })));
  } else if (facts.strategy === 'reveal_piece_connectors') {
    criterion = facts.goal ? 'ports.select_displaced_piece' : 'ports.reveal_unmeasured_connections';
    clause = facts.goal ? relate('so',
      action('match', { subject: noun('piece', { modifier: 'unselected' }), object: noun('placement', { modifier: 'required' }), negative: true }),
      action('require', { subject: noun('movement', { of: noun('piece', { modifier: 'unselected' }) }), object: noun('selection') }))
      : relate('so', action('rank', { subject: noun('piece', { modifier: 'selected' }), state: 'first',
        destination: { preposition: 'among', term: count('piece', facts.knownBodies.filter(known => !known).length, undefined, 'unmeasured') } }),
        action('reveal', { subject: noun('selection'), object: noun('connection', { plural: true }), tense: 'may',
          purpose: action('compare', { object: noun('pair', { modifier: 'compatible', plural: true }) }) }));
  } else if (facts.strategy === 'orient_piece_for_matching') {
    criterion = facts.measuredTurn === undefined ? 'ports.test_required_rotation' : 'ports.reuse_measured_rotation';
    clause = relate('so', action('match', { subject: noun('orientation', { modifier: 'current' }), object: noun('orientation', { modifier: 'required' }), negative: true }),
      action(facts.measuredTurn === undefined ? 'test' : 'supply', { subject: command(facts.input), object: noun('rotation', { modifier: facts.measuredTurn === undefined ? 'unmeasured' : 'observed' }), tense: 'can' }));
  } else {
    criterion = facts.overlapping ? 'ports.test_temporary_overlap' : facts.allowsOverlap ? 'ports.approach_temporary_overlap' : 'ports.shortest_separated_route';
    clause = facts.allowsOverlap ? relate('so',
      action('find', { subject: noun('search'), object: noun('route', { of: noun('piece', { modifier: 'separate', plural: true }) }), negative: true, tense: 'past' }),
      action(facts.overlapping ? 'test' : 'approach', { subject: noun('step', { modifier: 'selected' }), object: noun('overlap', { modifier: 'temporary' }) }))
      : all([action('match', { subject: noun('connection', { plural: true, modifier: 'projected' }), object: noun('pair', { plural: true }) }),
        action('prevent', { subject: noun('route', { modifier: 'shortest' }), object: noun('overlap', { of: noun('piece', { plural: true }) }) }),
        action('require', { subject: noun('route'), object: count('move', facts.movesLeft, undefined, 'remaining') })]);
  }
  return choiceRationale(criterion, clause, { ...facts }, evidence);
}

export interface LatticeChoiceFacts {
  phase: 'legacy' | 'field' | 'rendezvous'; at: NativePoint; target: NativePoint; landing: NativePoint | null;
  targetKind?: 'calibration' | 'marker' | 'mode' | 'fixed' | 'mobile' | 'observe'; prepared: boolean;
  candidates?: readonly { point: NativePoint; distance: number }[]; distanceBefore?: number; distanceAfter?: number;
  markerChoice?: { moves: number; retained: boolean; tie: boolean }; movesCompleted?: number;
  followsMobile?: boolean; sample?: { point: NativePoint; moves: number }; cycle?: { positions: NativePoint[]; phase: number } | null;
  timing?: { turns: number; fixedTurns?: number }; window?: boolean; history?: NativePoint[];
  filled?: number; slots?: number; tried?: readonly string[];
}
export function latticeChoiceRationale(facts: LatticeChoiceFacts, evidence: readonly string[]) {
  let clause: Clause, criterion: string;
  if (facts.prepared) {
    criterion = 'lattice.complete_prepared_contact';
    clause = relate('so', all([action('change', { subject: noun('indicator', { of: noun('preparation') }), tense: 'past' }),
      action('remain', { subject: noun('contact'), state: 'active' })]),
      check(action('fill', { subject: noun('press', { modifier: 'next' }), object: noun('slot', { modifier: 'empty' }), tense: 'may' })));
  } else if (facts.phase === 'legacy') {
    criterion = facts.landing ? 'lattice.nearest_untested_marker' : 'lattice.test_reached_marker';
    clause = facts.landing ? all([
      action('minimize', { subject: noun('mark', { modifier: 'selected' }), object: noun('distance'), destination: { preposition: 'among', term: count('mark', facts.candidates?.length ?? 0, undefined, 'untested') } }),
      compareTerms(count('cell', facts.distanceAfter!), 'is less than', count('cell', facts.distanceBefore!)),
      action('enable', { subject: noun('approach'), object: noun('test', { of: noun('effect', { modifier: 'unknown' }) }) }),
    ]) : relate('so', action('occupy', { subject: noun('actor'), object: noun('mark', { modifier: 'untested' }) }),
      check(action('change', { subject: noun('press'), object: noun('mark'), tense: 'may' })));
  } else if (facts.targetKind === 'observe' || facts.sample || facts.followsMobile && !facts.timing) {
    criterion = facts.sample ? 'lattice.observe_cycle_from_safe_position' : 'lattice.measure_unresolved_cycle';
    clause = relate('so', action('establish', { subject: noun('observation', { plural: true }), object: noun('cycle'), negative: true }),
      action('supply', { subject: facts.sample ? noun('route', { modifier: 'nearest' }) : noun('pause'), object: noun('observation', { modifier: 'next' }),
        purpose: check(action('repeat', { subject: noun('track'), tense: 'may' })) }));
  } else if (facts.targetKind === 'mobile' || facts.followsMobile && facts.timing) {
    criterion = facts.timing?.turns === 0 ? 'lattice.use_predicted_contact_window' : 'lattice.arrive_in_predicted_contact_window';
    clause = all([action('predict', { subject: noun('cycle', { modifier: 'observed' }), object: noun('pause', { of: noun('mark') }), location: pixel(facts.target) }),
      action('preserve', { subject: noun('pause', { modifier: 'predicted' }), object: noun('contact'), extent: count('turn', 2) }),
      action('reach', { subject: noun('route', { modifier: 'selected' }), object: noun('contact'), extent: count('turn', facts.timing?.turns ?? 0), tense: 'can' })]);
    if (facts.timing?.fixedTurns !== undefined) clause = relate('and', clause,
      compareTerms(count('turn', facts.timing.turns), 'is at most', count('turn', facts.timing.fixedTurns)));
  } else if (facts.targetKind === 'calibration') {
    criterion = 'lattice.test_separate_control';
    clause = relate('so', action('remain', { subject: noun('counter'), state: 'empty' }),
      check(action('change', { subject: noun('control', { modifier: 'separate' }), object: noun('control', { plural: true }), tense: 'may' })));
  } else if (facts.targetKind === 'mode') {
    criterion = 'lattice.switch_exhausted_group';
    clause = relate('so', all([action('have', { subject: noun('mark', { modifier: 'untested', plural: true }), object: noun('route'), negative: true }),
      action('have', { subject: noun('counter'), object: noun('slot', { modifier: 'empty', plural: true }) })]),
      check(action('reveal', { subject: noun('control', { modifier: 'separate' }), object: noun('group', { modifier: 'new' }), tense: 'may' })));
  } else {
    criterion = facts.markerChoice?.retained ? 'lattice.retain_reachable_marker_test' : 'lattice.shortest_marker_test';
    clause = facts.markerChoice?.retained ? all([
      action('have', { subject: noun('mark', { modifier: 'selected' }), object: noun('route', { modifier: 'available' }) }),
      action('remain', { subject: noun('effect', { of: noun('mark') }), state: 'unclear' }),
      check(action('fill', { subject: noun('contact'), object: noun('slot', { modifier: 'empty' }), tense: 'may' })),
    ]) : relate('so', action('minimize', { subject: noun('mark', { modifier: 'selected' }), object: noun('length', { of: noun('route') }),
      destination: { preposition: 'among', term: noun('test', { modifier: 'reachable', plural: true }) } }),
      check(action('fill', { subject: noun('contact'), object: noun('slot', { modifier: 'empty' }), tense: 'may' })));
    if (facts.markerChoice?.tie) clause = relate('and', clause, action('rank', { subject: noun('mark', { modifier: 'selected' }), state: 'first',
      destination: { preposition: 'among', term: noun('route', { modifier: 'equal', plural: true }) }, instrument: noun('order', { of: pair(noun('row'), noun('column')) }) }));
  }
  return choiceRationale(criterion, clause, { ...facts }, evidence);
}

export interface ReflectionChoiceFacts {
  strategy: string; input: string; orthogonal: boolean; focus: unknown; desired: unknown;
  before: unknown; expected: unknown; solution: unknown; controls: unknown; eligibleControls?: readonly unknown[];
  coveredBefore: number; coveredAfter: number | null; total: number; unknown: readonly string[]; confirmed: boolean;
}
export function reflectionChoiceRationale(facts: ReflectionChoiceFacts, evidence: readonly string[]) {
  let clause: Clause, criterion: string;
  if (facts.strategy === 'select_reflected_contributor') {
    criterion = 'reflection.select_required_contributor';
    clause = relate('so', action('require', { subject: noun('cover', { modifier: 'modeled' }), object: noun('movement', { of: noun('contributor', { modifier: 'unselected' }) }) }),
      check(action('transfer', { subject: command(facts.input), object: noun('selection'), destination: { preposition: 'to', term: noun('contributor', { modifier: 'unselected' }) }, tense: 'may' })));
  } else if (facts.coveredAfter === null) {
    criterion = 'reflection.measure_unresolved_direction';
    clause = relate('so', action('rank', { subject: command(facts.input), state: 'first', destination: { preposition: 'among', term: count('command', facts.unknown.length, undefined, 'unmeasured') } }),
      action('measure', { subject: command(facts.input), object: noun('displacement', { of: pair(noun('piece'), noun('reflection')) }), tense: 'can',
        purpose: action('predict', { object: noun('coverage') }) }));
  } else {
    criterion = !facts.confirmed ? 'reflection.verify_transferred_displacement' : facts.coveredAfter < facts.coveredBefore
      ? 'reflection.reposition_before_covering' : facts.coveredAfter === facts.coveredBefore ? 'reflection.preserve_coverage_during_approach' : 'reflection.increase_projected_coverage';
    const effect = !facts.confirmed ? check(action('preserve', { subject: noun('control', { modifier: 'transferred' }), object: noun('displacement', { modifier: 'observed' }), tense: 'may' }))
      : action('support', { subject: noun('displacement', { modifier: 'measured' }), object: noun('alignment', { modifier: 'required' }) });
    clause = all([effect, action('require', { subject: noun('cover', { modifier: 'complete' }), object: noun('placement', { modifier: 'modeled' }) }),
      facts.coveredAfter === facts.coveredBefore
        ? action('keep', { subject: noun('step', { modifier: 'modeled' }), object: noun('coverage'), state: 'unchanged' })
        : action('change', { subject: noun('step', { modifier: 'modeled' }), object: noun('coverage'), origin: count('cell', facts.coveredBefore, facts.total),
          destination: { preposition: 'to', term: count('cell', facts.coveredAfter, facts.total) } })]);
    if ((facts.eligibleControls?.length ?? 0) > 1) clause = relate('and', clause,
      action('rank', { subject: command(facts.input), state: 'first', destination: { preposition: 'among', term: count('control', facts.eligibleControls!.length, undefined, 'compatible') },
        instrument: facts.orthogonal ? noun('order', { modifier: 'observed' }) : noun('priority', { of: noun('role', { modifier: 'matching' }) }) }));
  }
  return choiceRationale(criterion, clause, { ...facts }, evidence);
}

export interface CoupledChoiceFacts {
  kind: 'probe' | 'pair' | 'auxiliary' | 'pressure'; input: string; untested?: readonly string[];
  samples?: unknown; previous: unknown; projected?: unknown; route: unknown; remaining: number; retained?: boolean;
  gapBefore?: number; gapAfter?: number; held?: number; approachAfter?: number;
  select?: 'obstacle' | 'pair'; selectedObstacle?: boolean; knownSelection?: boolean; parking?: number; stoppedMember?: number;
  crossing?: number; changed?: number; intendedOpen?: boolean; holder?: number; knownGate?: boolean;
  field?: unknown; alternatives?: unknown;
  passageDependency?: {
    kind: 'crossing'; plate: NativePoint; gate: NativePoint; member: number; commands: number;
  } | {
    kind: 'release'; plate: NativePoint; member: number; meeting: NativePoint;
    unusedUntil: 'reopening' | 'meeting'; commands: number;
  };
}
export function coupledChoiceRationale(facts: CoupledChoiceFacts, evidence: readonly string[]) {
  let clause: Clause, criterion: string;
  if (facts.kind === 'probe') {
    criterion = 'coupled.measure_untested_direction';
    clause = relate('so', action('rank', { subject: command(facts.input), state: 'first', destination: { preposition: 'among', term: count('command', facts.untested?.length ?? 0, undefined, 'unmeasured') } }),
      action('measure', { subject: command(facts.input), object: noun('displacement', { of: count('piece', 2) }), tense: 'can',
        purpose: action('predict', { object: noun('meeting') }) }));
  } else if (facts.select) {
    criterion = facts.select === 'obstacle' ? 'coupled.select_obstacle_for_clearance' : 'coupled.restore_shared_controls';
    clause = facts.select === 'obstacle' ? relate('so', action('require', { subject: noun('route', { modifier: 'modeled' }), object: noun('movement', { of: noun('obstacle') }) }),
      action(facts.knownSelection ? 'supply' : 'test', { subject: noun('selection'), object: noun('control', { of: noun('obstacle') }), tense: 'can' }))
      : relate('so', action('occupy', { subject: noun('obstacle'), object: noun('position', { modifier: 'planned' }) }),
        action('restore', { subject: noun('selection'), object: noun('control', { modifier: 'shared', plural: true }), tense: facts.knownSelection ? 'can' : 'may' }));
  } else if (facts.selectedObstacle) {
    criterion = 'coupled.prepare_obstacle_position';
    clause = relate('so', action('require', { subject: noun('route', { modifier: 'modeled' }), object: noun('clearance', { of: noun('passage') }) }),
      action('move', { subject: noun('obstacle', { modifier: 'selected' }), destination: { preposition: 'to', term: noun('position', { modifier: 'planned' }) },
        purpose: action('preserve', { object: noun('access', { of: noun('pair') }) }), tense: 'may' }));
  } else if (facts.stoppedMember !== undefined || facts.held !== undefined && facts.held >= 0 || facts.holder !== undefined) {
    criterion = facts.holder !== undefined ? 'coupled.hold_plate_during_approach' : 'coupled.hold_member_during_approach';
    clause = relate('while', action('hold', { subject: noun(facts.holder !== undefined ? 'plate' : facts.stoppedMember !== undefined ? 'obstacle' : 'model'), object: noun('piece'), tense: 'may',
      ...(facts.holder !== undefined ? { purpose: action('keep', { object: noun('passage'), state: 'open' }) } : {}) }),
      action('change', { subject: noun('piece', { modifier: 'other' }), object: noun('spacing'), tense: 'can' }));
  } else if (facts.crossing !== undefined) {
    criterion = 'coupled.cross_predicted_opening';
    clause = relate('so', action('open', { subject: noun('plate', { modifier: 'occupied' }), object: noun('passage'), tense: facts.knownGate ? 'can' : 'may' }),
      action('supply', { subject: noun('passage'), object: noun('route', { modifier: 'available' }), purpose: action('reach', { object: noun('piece', { modifier: 'other' }) }) }));
  } else if (facts.changed !== undefined) {
    criterion = facts.intendedOpen ? 'coupled.open_required_passage' : 'coupled.release_plate_after_crossing';
    const dependency = facts.passageDependency;
    if (!dependency || facts.intendedOpen !== (dependency.kind === 'crossing')) return undefined;
    clause = dependency.kind === 'crossing' ? relate('so',
      action('require', { subject: noun('crossing', { modifier: 'projected', of: noun('piece', { modifier: 'other' }) }),
        object: noun('passage', { location: cell(dependency.gate) }), destination: { preposition: 'after', term: count('command', dependency.commands) } }),
      action('open', { subject: noun('occupancy', { of: noun('plate', { location: cell(dependency.plate) }) }),
        object: noun('passage', { location: cell(dependency.gate) }), tense: facts.knownGate ? 'can' : 'may' }))
      : all([
        action('require', { subject: noun('meeting', { modifier: 'projected', location: cell(dependency.meeting) }),
          object: noun('departure', { of: noun('piece', { modifier: 'held' }), location: cell(dependency.plate) }) }),
        action('use', { subject: noun('suffix', { modifier: 'retained' }), object: noun('passage'), negative: true,
          destination: { preposition: 'before', term: noun(dependency.unusedUntil === 'meeting' ? 'meeting' : 'opening', { modifier: 'next' }) } }),
        action('release', { subject: noun('piece', { modifier: 'held' }), object: noun('plate', { location: cell(dependency.plate) }), tense: 'may',
          purpose: action('reach', { object: noun('meeting', { modifier: 'projected', location: cell(dependency.meeting) }) }) }),
      ]);
  } else {
    criterion = facts.gapAfter === 0 ? 'coupled.reach_common_position' : facts.gapAfter !== undefined && facts.gapBefore !== undefined && facts.gapAfter < facts.gapBefore
      ? 'coupled.reduce_measured_spacing' : 'coupled.reposition_for_later_approach';
    clause = facts.gapAfter === 0 ? action('predict', { subject: noun('control', { modifier: 'measured', plural: true }), object: noun('position', { modifier: 'shared' }) })
      : facts.gapAfter !== undefined && facts.gapBefore !== undefined ? relate('and',
        compareTerms(count('cell', facts.gapAfter), facts.gapAfter < facts.gapBefore ? 'is less than' : facts.gapAfter > facts.gapBefore ? 'exceeds' : 'equals', count('cell', facts.gapBefore)),
        facts.approachAfter !== undefined && facts.gapAfter >= facts.gapBefore
          ? action('reduce', { subject: noun('route', { modifier: 'projected' }), object: noun('spacing'), tense: 'can',
            destination: { preposition: 'after', term: count('command', facts.approachAfter) } })
          : action('enable', { subject: noun('repositioning', { modifier: 'modeled' }), object: noun('approach', { modifier: 'later' }) }))
        : action('support', { subject: noun('control', { modifier: 'measured', plural: true }), object: noun('meeting', { modifier: 'modeled' }) });
  }
  if (facts.kind !== 'probe') clause = relate('and', clause, action('project', { subject: noun('route', { modifier: facts.retained ? 'retained' : 'selected' }),
    object: noun('meeting'), extent: count('command', facts.remaining, undefined, 'remaining') }));
  return choiceRationale(criterion, clause, { ...facts }, evidence);
}

export interface GaugeChoiceFacts {
  kind: 'measure' | 'reverse' | 'route' | 'clearance' | 'turning'; ineffective?: number | null; pending?: unknown;
  before: unknown; expected: unknown; measured?: unknown; controls?: unknown; lengths?: readonly number[];
  move?: unknown; route: unknown; remaining: number; retained?: boolean; blocked: readonly string[];
  operation?: string; directionKnown?: boolean; hypothesis?: number; opposite?: unknown; receivers?: readonly number[];
  reopensTarget?: boolean; restoresTarget?: boolean; target?: unknown; targets?: unknown; alternatives?: unknown;
  projectionModel?: unknown; projectionState?: unknown;
  markerDependency?: {
    before: NativePoint; after: NativePoint; target: NativePoint; without: NativePoint;
    requiredShift: NativePoint; suppliedShift: NativePoint;
    omission: 'misaligned' | 'divider' | 'field' | 'length' | 'overlap' | 'obstacle' | 'marker_support'; blockedAfter?: number;
    conditional?: boolean; operation?: 'extend' | 'retract' | 'turn';
  };
}
export function gaugeChoiceRationale(facts: GaugeChoiceFacts, evidence: readonly string[]) {
  let clause: Clause | undefined, criterion: string;
  if (facts.kind === 'measure') {
    criterion = facts.ineffective === null ? 'gauges.first_color_matched_control' : 'gauges.other_control_after_no_effect';
    clause = facts.ineffective === null ? relate('so', action('match', { subject: count('control', 2), object: noun('color', { of: noun('bar') }) }),
      action('rank', { subject: noun('control', { modifier: 'selected' }), state: 'first', instrument: noun('order', { of: noun('observation') }),
        purpose: action('measure', { object: noun('motion', { of: noun('bar', { plural: true }) }) }) }))
      : relate('so', action('change', { subject: noun('press', { modifier: 'earlier' }), object: pair(noun('bar', { plural: true }), noun('mark')), tense: 'past', negative: true }),
        action('test', { subject: noun('control', { modifier: 'other' }), object: noun('effect', { modifier: 'unmeasured' }), tense: 'can' }));
  } else if (facts.kind === 'reverse') {
    criterion = 'gauges.verify_reverse_effect';
    clause = relate('so', action('extend', { subject: noun('press', { modifier: 'earlier' }), object: noun('bar'), tense: 'past' }),
      check(action('reverse', { subject: noun('control', { modifier: 'paired' }), object: noun('movement', { modifier: 'observed' }), tense: 'may' })));
  } else if (facts.kind === 'turning' && !facts.directionKnown && facts.operation === 'turn') {
    criterion = 'gauges.distinguish_required_turn';
    clause = relate('so', action('require', { subject: noun('route', { modifier: 'modeled' }), object: noun('rotation') }),
      action('distinguish', { subject: noun('press'), object: pair(noun('rotation', { modifier: 'clockwise' }), noun('rotation', { modifier: 'counterclockwise' })), tense: 'can' }));
  } else {
    criterion = facts.reopensTarget ? 'gauges.release_alignment_for_clearance' : facts.restoresTarget ? 'gauges.restore_released_alignment'
      : facts.receivers?.length ? 'gauges.preserve_shared_clearance' : facts.target ? 'gauges.advance_marker_on_clear_route' : 'gauges.clear_obstructing_bars';
    clause = facts.reopensTarget ? relate('so', action('require', { subject: noun('assembly', { modifier: 'other' }), object: noun('clearance') }),
      action('release', { subject: noun('move', { modifier: 'modeled' }), object: noun('alignment', { modifier: 'earlier' }), purpose: action('allow', { object: noun('passage', { of: noun('bar', { plural: true }) }) }) }))
      : facts.restoresTarget ? relate('so', action('clear', { subject: noun('assembly', { modifier: 'other' }), object: noun('route'), tense: 'past' }),
        action('restore', { subject: noun('move', { modifier: 'modeled' }), object: noun('alignment', { modifier: 'earlier' }) }))
        : facts.receivers?.length ? relate('and', action('affect', { subject: noun('control', { modifier: 'shared' }), object: count('bar', facts.receivers.length) }),
          action('preserve', { subject: noun('press', { modifier: 'modeled' }), object: noun('clearance', { of: noun('bar', { plural: true }) }) }))
          : facts.target ? (() => {
            const dependency = facts.markerDependency;
            if (!dependency) return undefined;
            const requirement = action('require', { subject: noun('alignment', { location: cell(dependency.target) }),
              object: pair(count('pixel', dependency.requiredShift[0], undefined, 'horizontal'), count('pixel', dependency.requiredShift[1], undefined, 'vertical')) });
            const contribution = action('supply', { subject: noun('effect', { modifier: dependency.conditional ? 'projected' : 'measured', of: noun('press') }),
              object: pair(count('pixel', dependency.suppliedShift[0], undefined, 'horizontal'), count('pixel', dependency.suppliedShift[1], undefined, 'vertical')), tense: dependency.conditional ? 'may' : 'can' });
            const consequence = dependency.omission === 'misaligned'
              ? action('leave', { subject: noun('suffix', { modifier: 'retained' }), object: noun('mark'),
                location: cell(dependency.without),
                destination: { preposition: 'without', term: noun('press', { modifier: 'current' }) }, tense: 'may' })
              : action('predict', { subject: noun('model'), object: noun('obstruction', { of: noun(dependency.omission === 'length' ? 'length' : dependency.omission === 'field' ? 'field'
                : dependency.omission === 'overlap' ? 'overlap' : dependency.omission === 'obstacle' ? 'obstacle' : dependency.omission === 'marker_support' ? 'support' : 'separator') }),
                extent: count('press', dependency.blockedAfter ?? 0),
                destination: { preposition: 'without', term: noun('press', { modifier: 'current' }) } });
            return all([requirement, ...(dependency.operation === 'turn' ? [
              action('change', { subject: noun('rotation', { modifier: dependency.conditional ? 'projected' : 'measured' }),
                object: noun('direction', { of: noun('extension', { modifier: 'later' }) }), tense: dependency.conditional ? 'may' : 'can' }),
            ] : dependency.suppliedShift.some(Boolean) ? [contribution] : []), consequence]);
          })()
            : relate('so', action('block', { subject: noun('bar', { modifier: 'selected' }), object: noun('route', { of: noun('bar', { modifier: 'marked' }) }) }),
              action('supply', { subject: noun('movement'), object: noun('clearance', { modifier: 'required' }) }));
    if (!clause) return undefined;
    clause = relate('and', clause, action('require', { subject: noun('route', { modifier: facts.retained ? 'retained' : 'selected' }), object: count('press', facts.remaining, undefined, 'remaining') }));
  }
  return choiceRationale(criterion, clause, { ...facts }, evidence);
}

export interface GravityChoiceFacts {
  edit?: string; frontier: boolean; unknownEdit: boolean; direction: number; at: number; landing: number; exit: number | null;
  protective?: number | null; danger?: number | null; solidVerified?: boolean; scene: unknown; memory?: unknown; denied?: readonly string[];
  routeBasis?: { kind: string; moves?: number; rows?: number }; spreading?: boolean;
}
export function gravityChoiceRationale(facts: GravityChoiceFacts, evidence: readonly string[]) {
  let clause: Clause, criterion: string;
  if (facts.edit === 'invert') {
    criterion = facts.unknownEdit ? 'gravity.measure_required_reversal' : 'gravity.reuse_observed_reversal';
    clause = relate('so', action('require', { subject: noun('route', { modifier: 'modeled' }), object: noun('fall', { modifier: facts.direction < 0 ? 'upward' : 'downward' }) }),
      facts.unknownEdit ? check(action('reverse', { subject: noun('block', { modifier: 'distinct' }), object: noun('direction', { of: noun('fall') }), tense: 'may' }))
        : action('support', { subject: noun('return', { modifier: 'earlier' }), object: noun('inversion', { of: noun('direction') }) }));
  } else if (facts.edit === 'solidify' || facts.edit === 'on') {
    criterion = 'gravity.prepare_protected_stop';
    clause = relate('so', action('require', { subject: noun('route', { modifier: 'modeled' }), object: noun('stop', { modifier: 'protected' }) }),
      action('prevent', { subject: noun('ceiling', { modifier: 'solid' }), object: noun('contact', { of: noun(facts.danger === null || facts.danger === undefined ? 'terrain' : 'hazard') }), tense: facts.solidVerified ? 'can' : 'may' }));
  } else if (facts.edit === 'spread') {
    criterion = 'gravity.reuse_propagation_for_supports';
    clause = relate('so', action('confirm', { subject: noun('return', { modifier: 'earlier' }), object: noun('extension', { of: noun('tile') }), tense: 'past' }),
      action('supply', { subject: noun('edit'), object: noun('support', { modifier: 'adjacent', plural: true }), purpose: action('preserve', { object: noun('stop', { modifier: 'next' }) }) }));
  } else if (facts.edit) {
    criterion = 'gravity.remove_route_obstruction';
    clause = relate('so', action('block', { subject: noun('tile', { modifier: 'selected' }), object: noun('fall', { modifier: facts.direction < 0 ? 'upward' : 'downward' }) }),
      action('preserve', { subject: noun('route', { modifier: 'modeled' }), object: noun('landing', { modifier: 'safe' }), destination: { preposition: 'after', term: noun('removal') } }));
  } else {
    criterion = facts.frontier ? 'gravity.reveal_clear_frontier' : facts.landing === facts.exit ? 'gravity.enter_exit_column' : 'gravity.reach_protected_landing';
    clause = facts.frontier ? relate('so', action('have', { subject: noun('terrain', { modifier: 'observed' }), object: noun('passage', { modifier: 'clear' }) }),
      action('reveal', { subject: noun('fall'), object: noun('terrain', { modifier: 'unknown' }), tense: 'can' }))
      : facts.landing === facts.exit ? action('align', { subject: noun('landing', { modifier: 'modeled' }), object: noun('exit', { modifier: 'visible' }) })
        : relate('so', action('have', { subject: noun('column', { modifier: 'selected' }), object: noun('support', { modifier: 'modeled' }) }),
          action('supply', { subject: noun('support'), object: noun('landing', { modifier: 'safe' }), tense: 'may' }));
  }
  const basis = facts.routeBasis;
  if (basis?.moves !== undefined) clause = relate('and', clause,
    action('reach', { subject: noun('route', { modifier: 'modeled' }), object: noun(basis.kind === 'exit' ? 'exit' : basis.kind === 'frontier' ? 'border' : 'stop', { modifier: basis.kind === 'protected' ? 'safe' : 'next' }), extent: count('command', basis.moves) }));
  if (basis?.rows !== undefined && basis.rows > 0) clause = relate('and', clause, action('reduce', { subject: noun('route', { modifier: 'modeled' }), object: noun('distance', { of: noun('exit') }), extent: count('row', basis.rows) }));
  return choiceRationale(criterion, clause, { ...facts }, evidence);
}

export interface SurfaceChoiceFacts {
  kind: 'initial' | 'move' | 'linked' | 'probe'; targetVisible?: boolean; contact?: boolean; gate?: boolean; nearRememberedTarget?: boolean; floor?: boolean;
  from: unknown; target: unknown; expected: unknown; route: unknown; remaining: number; model: unknown;
  goal?: boolean; probe?: unknown; preferred?: boolean; preferredContext?: boolean;
  probeChoice?: { crossings: number; tied: number; preferred: number; reversals: number }; preferenceEvidence?: unknown;
}
export function surfaceChoiceRationale(facts: SurfaceChoiceFacts, evidence: readonly string[]) {
  let clause: Clause, criterion: string;
  if (facts.kind === 'initial') {
    criterion = facts.contact ? 'surfaces.test_adjacent_destination' : facts.gate ? facts.targetVisible ? 'surfaces.nearest_adjacent_opening' : facts.nearRememberedTarget ? 'surfaces.test_return_to_last_destination' : 'surfaces.test_reachable_opening'
      : facts.floor ? 'surfaces.follow_visible_approach' : 'surfaces.test_unmapped_neighbor';
    clause = facts.contact ? relate('so', action('occupy', { subject: noun('destination'), object: noun('cell', { modifier: 'adjacent' }) }),
      check(action('complete', { subject: noun('contact'), object: noun('level'), tense: 'may' })))
      : facts.gate ? facts.targetVisible ? action('minimize', { subject: noun('opening', { modifier: 'selected' }), object: noun('distance', { of: noun('destination', { modifier: 'visible' }) }),
        destination: { preposition: 'among', term: noun('opening', { modifier: 'adjacent', plural: true }) } })
        : relate('so', facts.nearRememberedTarget ? action('border', { subject: noun('opening'), object: noun('position', { modifier: 'remembered', of: noun('destination') }) })
          : action('have', { subject: noun('opening'), object: noun('route', { modifier: 'available' }) }),
          check(action('reveal', { subject: noun('crossing'), object: noun('destination'), tense: 'may' })))
        : facts.floor ? action('supply', { subject: noun('cell', { modifier: 'visible', plural: true }), object: noun('access', { of: noun('opening', { modifier: 'next' }) }) })
          : check(action('supply', { subject: noun('cell', { modifier: 'adjacent' }), object: noun('access'), tense: 'may' }));
  } else {
    criterion = facts.kind === 'linked' ? 'surfaces.reuse_observed_crossing' : facts.goal && facts.probe ? 'surfaces.test_paired_opening_on_goal_route'
      : facts.goal ? 'surfaces.shortest_mapped_goal_route' : facts.preferred ? 'surfaces.prefer_successful_approach_context'
        : facts.probeChoice?.reversals ? 'surfaces.lowest_cost_crossing_with_reversal_penalty' : 'surfaces.shortest_untested_crossing';
    clause = facts.kind === 'linked' ? action('confirm', { subject: noun('crossing', { modifier: 'earlier' }), object: noun('arrival', { of: noun('passage', { modifier: 'selected' }) }), tense: 'past' })
      : facts.goal && facts.probe ? relate('so', action('have', { subject: noun('opening'), object: noun('opening', { modifier: 'opposite' }), location: noun('surface', { modifier: 'mapped' }) }),
        check(action('connect', { subject: noun('crossing'), object: noun('route', { of: noun('destination') }), tense: 'may' })))
        : facts.goal ? action('minimize', { subject: noun('route', { modifier: 'selected' }), object: noun('count', { of: noun('move', { plural: true }) }),
          destination: { preposition: 'among', term: noun('route', { modifier: 'mapped', plural: true }) } })
          : facts.preferred ? relate('so', action('reveal', { subject: noun('crossing', { modifier: 'earlier', plural: true }), object: noun('exit', { modifier: 'new' }), tense: 'past',
            location: noun('opening', { of: noun('floor', { modifier: facts.preferredContext ? 'following' : 'missing' }) }) }),
            action('preserve', { subject: noun('approach', { modifier: 'selected' }), object: noun('context', { modifier: 'same' }) }))
            : action('minimize', { subject: noun('route', { modifier: 'selected' }), object: noun(facts.probeChoice?.reversals ? 'cost' : 'length'),
              destination: { preposition: 'among', term: count('crossing', facts.probeChoice?.crossings ?? 1, undefined, 'untested') } });
    if (facts.probeChoice?.reversals && !facts.preferred) clause = relate('and', clause, action('count', { subject: noun('crossing', { modifier: 'return' }), object: count('move', 4, undefined, 'additional') }));
    if ((facts.probeChoice?.tied ?? 0) > 1) clause = relate('and', clause, action('rank', { subject: noun('crossing', { modifier: 'selected' }), state: 'first',
      destination: { preposition: 'among', term: count('route', facts.probeChoice!.tied, undefined, 'equal') }, instrument: noun('order', { of: noun('search') }) }));
  }
  // The route and map below are the very objects consumed by this family's
  // selector. Describing its prefix must not rerun a search or inspect its return.
  const object = (value: unknown): Record<string, any> | undefined => value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, any> : undefined;
  const point = (value: unknown): value is NativePoint => Array.isArray(value) && value.length === 2 && value.every(Number.isSafeInteger);
  const address = (value: unknown): { floor: string; cell: NativePoint } | undefined => {
    const row = object(value); return typeof row?.floor === 'string' && point(row.cell) ? { floor: row.floor, cell: row.cell } : undefined;
  };
  const model = object(facts.model);
  if (facts.kind === 'initial' && point(facts.from) && point(facts.expected) && point(facts.target)
    && Array.isArray(facts.route)) {
    const index = facts.route.length - facts.remaining, step = object(facts.route[index]);
    const direction = Array.isArray(step?.direction) && typeof step.direction[0] === 'string' ? command(step.direction[0]) : undefined;
    if (direction) {
      const piece = noun('piece', { location: pixel(facts.from), ...(typeof model?.actor?.color === 'number' ? { ink: model.actor.color } : {}) });
      const destination = noun('destination', { modifier: facts.targetVisible ? 'visible' : 'remembered', location: pixel(facts.target) });
      const opening = noun('opening', { location: pixel(facts.expected) });
      const selected: Clause[] = [];
      if (facts.contact) selected.push(action('occupy', { subject: destination, object: noun('cell', { modifier: 'adjacent' }) }),
        action('test', { subject: direction, object: noun('contact', { with: destination }), purpose: check(action('complete', { subject: noun('contact'), object: noun('level') })) }));
      else if (facts.gate) {
        selected.push(facts.targetVisible
          ? sentences(action('compare', { subject: noun('selection'), object: noun('opening', { modifier: 'adjacent', plural: true }) }),
            action('minimize', { subject: opening, object: noun('distance'), destination: { preposition: 'to', term: destination } }))
          : facts.nearRememberedTarget
            ? action('border', { subject: opening, object: destination })
            : action('have', { subject: opening, object: noun('approach', { modifier: 'reachable' }) }),
          action('test', { subject: direction, object: opening, purpose: action('identify', { object: noun('surface', { modifier: 'next' }) }) }),
          action('reach', { subject: noun('route'), object: destination, tense: 'must' }));
      } else if (facts.floor) {
        const next = facts.route.slice(index).map(object).find(leg => point(leg?.at)
          && Array.isArray(model?.gates) && model.gates.some((gate: unknown) => point(gate) && gate.every((v, i) => v === leg!.at[i])));
        selected.push(action('follow', { subject: direction, object: noun('cell', { modifier: 'visible', plural: true }),
          purpose: action('approach', { object: next ? noun('opening', { location: pixel(next.at) }) : noun('opening', { modifier: 'next' }) }) }),
          action('stay', { subject: piece, tense: 'should', destination: { preposition: 'on', term: noun('surface', { modifier: 'current' }) } }));
      } else selected.push(check(action('enter', { subject: direction, object: noun('cell', { modifier: 'unmapped', location: pixel(facts.expected) }) })));
      const expected = sentences(check(action('reach', { subject: piece, object: pixel(facts.expected) })),
        ...(facts.gate ? [action('compare', { object: pair(noun('surface'), noun('position', { of: noun('piece') })), destination: { preposition: 'after', term: noun('crossing') } })] : []),
        ...(facts.contact ? [check(action('be', { subject: noun('level'), state: 'complete' }))] : []));
      return choiceRationale(criterion, sentences(...selected), { ...facts }, evidence, { expected,
        goal: check(action('reach', { subject: piece, object: destination })) });
    }
  }
  const from = address(facts.from), expectedAddress = address(facts.expected), route = object(facts.route);
  if (from && route && Array.isArray(route.steps) && Number.isSafeInteger(route.length)) {
    const index = route.length - facts.remaining, current = object(route.steps[index]), focus = address(current?.focus);
    if (Number.isSafeInteger(index) && index >= 0 && current && focus && [0, 1, 2, 3].includes(current.direction)) {
      const direction = input(current.direction + 1), piece = noun('piece', { modifier: 'controlled', location: cell(from.cell) });
      const futureIndex = route.steps.findIndex((leg: any, i: number) => i >= index && leg.kind !== 'move');
      const openingStep = object(futureIndex >= 0 ? route.steps[futureIndex] : facts.probe), openingAddress = address(openingStep?.focus);
      const opening = openingAddress ? noun('opening', { modifier: openingStep?.kind === 'linked' ? 'known' : 'untested', location: cell(openingAddress.cell) }) : undefined;
      const selected: Clause[] = [];
      const mapGoal = expectedAddress && point(model?.floors?.[expectedAddress.floor]?.goal) ? model!.floors[expectedAddress.floor].goal as NativePoint : undefined;
      const destination = mapGoal ? noun('destination', { location: cell(mapGoal) }) : noun('destination');
      if (facts.kind === 'linked' && expectedAddress) {
        selected.push(action('confirm', { subject: noun('crossing', { modifier: 'earlier' }), object: noun('arrival', { location: cell(expectedAddress.cell) }), tense: 'past' }),
          action('use', { subject: direction, object: noun('opening', { location: cell(focus.cell) }), purpose: action('follow', { object: noun('route', { modifier: 'mapped', of: facts.goal && !facts.probe ? destination : noun('crossing', { modifier: 'next' }) }) }) }));
      } else if (opening) {
        if (facts.kind === 'probe') selected.push(action('have', { subject: opening, object: noun('arrival', { article: 'a', modifier: 'unmeasured' }) }),
          action('test', { subject: direction, object: noun('crossing', { location: cell(openingAddress!.cell) }), purpose: action('identify', { object: noun('surface', { modifier: 'next' }) }) }));
        else {
          selected.push(action('prepare', { subject: direction, object: noun('crossing', { location: cell(openingAddress!.cell) }) }));
          if (futureIndex >= index) selected.push(action('require', { subject: noun('route'), object: count('move', futureIndex - index, undefined, 'preparatory'), destination: { preposition: 'before', term: noun('crossing') } }));
          selected.push(action('stay', { subject: piece, tense: 'should', destination: { preposition: 'on', term: noun('surface', { modifier: 'current' }) } }));
        }
      } else if (facts.goal) selected.push(action('reach', { subject: noun('route', { modifier: 'shortest' }), object: destination, extent: count('move', facts.remaining, undefined, 'remaining') }),
        action('stay', { subject: piece, tense: 'should', destination: { preposition: 'on', term: noun('surface', { modifier: 'current' }) } }));
      else selected.push(clause);

      const contextOpening = address(object(facts.probe)?.focus);
      if (facts.preferred && contextOpening) {
        const where = noun('opening', { location: cell(contextOpening.cell) });
        selected.push(action(facts.preferredContext ? 'continue' : 'end', { subject: noun('floor', { modifier: 'mapped' }), destination: { preposition: facts.preferredContext ? 'beyond' : 'at', term: where } }),
          relate('or', action('reveal', { subject: noun('crossing', { modifier: 'earlier', plural: true, with: noun('context', { modifier: 'same' }) }), object: noun('exit', { article: 'a', modifier: 'new' }), tense: 'past' }),
            action('reveal', { object: noun('destination'), tense: 'past' })),
          action('have', { subject: noun('comparison', { of: count('crossing', facts.probeChoice?.crossings ?? 1, undefined, 'reachable') }), object: count('crossing', facts.probeChoice?.preferred ?? 1, undefined, 'matching') }));
      } else if (facts.goal && facts.probe) selected.push(action('have', { subject: noun('opening', { location: cell(address(object(facts.probe)?.focus)?.cell ?? focus.cell) }),
        object: noun('opening', { modifier: 'opposite' }), location: noun('surface', { modifier: 'mapped' }) }),
        check(action('connect', { subject: noun('crossing'), object: noun('route', { of: destination }) })));
      if (!facts.goal && facts.probeChoice) {
        const compared = facts.preferred ? facts.probeChoice.preferred : facts.probeChoice.crossings;
        if (compared > 1) selected.push(action('minimize', { subject: noun('approach', { modifier: 'selected' }), object: noun(facts.probeChoice.reversals && !facts.preferred ? 'cost' : 'length'),
          destination: { preposition: 'among', term: count('crossing', compared, undefined, facts.preferred ? 'matching' : 'untested') } }));
        else if (!facts.preferred) selected.push(action('have', { subject: noun('map'), object: count('crossing', compared, undefined, 'untested') }));
        if (facts.probeChoice.reversals && !facts.preferred) selected.push(action('count', { subject: noun('crossing', { modifier: 'return' }), object: count('move', 4, undefined, 'additional') }));
        if (facts.probeChoice.tied > 1) selected.push(action('rank', { subject: noun('order', { of: noun('search') }), object: noun('crossing', { modifier: 'selected' }), state: 'first',
          destination: { preposition: 'among', term: count('route', facts.probeChoice.tied, undefined, 'equal') } }));
      }
      const expected: Clause = expectedAddress
        ? check(action('reach', { subject: piece, object: cell(expectedAddress.cell), destination: { preposition: 'on', term: noun('surface', { modifier: expectedAddress.floor === from.floor ? 'current' : 'other' }) } }))
        : sentences(check(action('appear', { subject: piece, destination: { preposition: 'on', term: noun('surface', { article: 'a', modifier: 'different' }) } })),
          action('compare', { object: pair(noun('position', { of: noun('piece') }), noun('cell', { modifier: 'reachable', plural: true })), destination: { preposition: 'after', term: noun('crossing') } }));
      const terminal = facts.goal && !facts.probe && facts.remaining === 1 && expectedAddress && mapGoal && mapGoal.every((v, i) => v === expectedAddress.cell[i]);
      if (terminal) selected.push(action('test', { subject: direction, object: noun('contact', { with: destination }), purpose: check(action('complete', { subject: noun('contact'), object: noun('level') })) }));
      return choiceRationale(criterion, sentences(...selected), { ...facts }, evidence, { expected: terminal ? sentences(expected, check(action('be', { subject: noun('level'), state: 'complete' }))) : expected,
        goal: check(action('reach', { subject: piece, object: facts.goal ? destination : opening ?? noun('crossing', { modifier: 'next' }) })) });
    }
  }
  return choiceRationale(criterion, clause, { ...facts }, evidence);
}

export interface ContactChoiceFacts {
  kind: 'pair' | 'contact_route' | 'periodic'; selecting: boolean; contact: boolean; known: boolean;
  automatic?: number; payload?: boolean; carrier?: boolean; timed?: boolean; pendingRhythms?: number; stationary?: boolean;
  milestone?: 'selection' | 'contact' | 'automatic' | 'goal'; movesToMilestone?: number;
  before: unknown; expected: unknown; plan: unknown; controls: unknown; targets: unknown; remaining: number; model: unknown;
  dependency?: {
    kind: 'contact'; subject: number; stance: NativePoint; contributor: number; contactFrom: NativePoint;
    landing: NativePoint; commands: number;
  } | {
    kind: 'clearance'; subject: number; stance: NativePoint; contributor: number;
    vacated: NativePoint; needed: NativePoint; commands: number;
  } | {
    kind: 'fit'; subject: number; from: NativePoint; to: NativePoint; target: NativePoint;
    distanceBefore: number; distanceAfter: number; fittedOthers: number;
  };
  extensionWindow?: {
    source: number; at: NativePoint; period: number; phase: number; extensionAfter: number;
    arrivalAfter: number; stance: NativePoint; landing: NativePoint; reach: number;
  };
}
export function contactChoiceRationale(facts: ContactChoiceFacts, evidence: readonly string[]) {
  let clause: Clause, criterion: string;
  if (facts.kind === 'periodic' && !facts.timed) {
    criterion = facts.stationary ? 'contacts.observe_rhythm_without_motion' : 'contacts.sample_unmeasured_rhythm';
    clause = relate('so', action('lack', { subject: count('front', facts.pendingRhythms ?? 0), object: noun('measurement', { of: pair(noun('cycle'), noun('reach')) }) }),
      action('supply', { subject: facts.stationary ? noun('pause') : noun('move', { modifier: 'safe' }), object: noun('observation', { modifier: 'next' }),
        purpose: action('measure', { object: noun('extension', { modifier: 'periodic' }) }) }));
  } else if (facts.selecting) {
    criterion = 'contacts.select_next_contributor';
    clause = relate('so', action('require', { subject: noun('leg', { modifier: 'next' }), object: noun('movement', { of: noun('piece', { modifier: 'unselected' }) }) }),
      action('transfer', { subject: noun('selection'), object: noun('control', { modifier: 'directional', plural: true }), destination: { preposition: 'to', term: noun('piece', { modifier: 'unselected' }) }, tense: 'may' }));
  } else if (facts.automatic) {
    criterion = 'contacts.use_measured_extension_window';
    clause = relate('so', action('predict', { subject: noun('cycle', { modifier: 'measured' }), object: noun('extension'), destination: { preposition: 'on', term: noun('command', { modifier: 'current' }) } }),
      action('carry', { subject: noun('front', { modifier: 'moving' }), object: noun('piece', { modifier: 'controlled' }), destination: { preposition: 'toward', term: noun('opening') }, tense: 'may' }));
  } else if (facts.contact) {
    criterion = facts.carrier ? 'contacts.transfer_selectable_piece' : facts.payload ? 'contacts.fit_shaped_payload'
      : facts.known ? 'contacts.reuse_measured_transfer' : 'contacts.test_transfer_across_separator';
    clause = relate('so', facts.known ? action('confirm', { subject: noun('contact', { modifier: 'earlier' }), object: noun('transfer', { of: noun('piece', { modifier: 'other' }) }), tense: 'past' })
      : action('block', { subject: noun('separator'), object: noun('route', { modifier: 'direct', of: noun('piece', { modifier: 'other' }) }) }),
      action(facts.known ? 'move' : 'test', { subject: noun('contact', { modifier: 'selected' }), object: facts.known ? noun('piece', { modifier: 'other' }) : noun('transfer'),
        ...(facts.known ? { tense: 'can' as const } : {}),
        purpose: action(facts.payload ? 'fill' : facts.carrier ? 'reach' : 'clear', { object: noun(facts.payload ? 'opening' : facts.carrier ? 'position' : 'passage', { modifier: facts.payload ? 'matching' : 'required' }) }) }));
  } else {
    criterion = facts.milestone === 'contact' ? 'contacts.prepare_reachable_transfer' : facts.milestone === 'selection' ? 'contacts.park_before_selection'
      : facts.milestone === 'automatic' ? 'contacts.approach_extension_window' : 'contacts.follow_complete_fitting_route';
    if (facts.milestone === 'automatic') {
      const window = facts.extensionWindow;
      if (!window) return undefined;
      clause = all([
        action('repeat', { subject: noun('extension', { of: noun('front', { location: pixel(window.at) }) }),
          destination: { preposition: 'every', term: count('command', window.period) } }),
        action('follow', { subject: noun('observation', { modifier: 'current' }), object: count('command', window.phase),
          destination: { preposition: 'within', term: noun('cycle', { modifier: 'measured' }) } }),
        action('predict', { subject: noun('cycle', { modifier: 'measured' }), object: noun('extension'),
          destination: { preposition: 'after', term: count('command', window.extensionAfter) } }),
        action('reach', { subject: noun('approach', { modifier: 'projected' }), object: noun('position', { location: pixel(window.stance) }),
          destination: { preposition: 'after', term: count('command', window.arrivalAfter) }, tense: 'can' }),
        action('carry', { subject: noun('extension', { of: count('cell', window.reach) }), object: noun('piece', { modifier: 'controlled' }),
          destination: { preposition: 'to', term: pixel(window.landing) }, tense: 'may' }),
      ]);
    } else if (facts.milestone !== 'contact') {
      const dependency = facts.dependency;
      if (!dependency) return undefined;
      clause = dependency.kind === 'contact' ? relate('so',
        action('require', { subject: noun('contact', { modifier: 'projected', location: pixel(dependency.contactFrom) }),
          object: noun('piece', { modifier: 'receiving', location: pixel(dependency.stance) }),
          purpose: action('transfer', { object: noun('piece'), destination: { preposition: 'to', term: pixel(dependency.landing) }, tense: 'may' }) }),
        action('prepare', { subject: noun('placement'), object: noun('recipient', { location: pixel(dependency.stance) }),
          destination: { preposition: 'before', term: noun('selection', { modifier: 'next' }) }, tense: 'can' }))
        : dependency.kind === 'clearance' ? relate('so', relate('and',
          action('occupy', { subject: noun('piece', { modifier: 'selected' }), object: noun('cell', { location: pixel(dependency.vacated) }) }),
          action('block', { subject: noun('footprint', { modifier: 'current' }), object: noun('placement', { modifier: 'required', of: noun('piece', { modifier: 'other' }), location: pixel(dependency.needed) }) })),
          relate('and', action('clear', { subject: noun('placement', { location: pixel(dependency.stance) }), object: noun('passage'), tense: 'can' }),
            action('move', { subject: noun('piece', { modifier: 'other' }), destination: { preposition: 'to', term: pixel(dependency.needed) }, tense: 'can' })))
          : all([
            action('lack', { subject: noun('opening', { modifier: 'matching', location: pixel(dependency.target) }), object: noun('piece', { modifier: 'selected' }) }),
            action('reduce', { subject: noun('movement', { modifier: 'projected' }), object: noun('distance', { of: noun('alignment') }),
              origin: count('pixel', dependency.distanceBefore), destination: { preposition: 'to', term: count('pixel', dependency.distanceAfter) }, tense: facts.known ? 'can' : 'may' }),
            ...(dependency.fittedOthers > 0 ? [action('preserve', { subject: noun('movement', { modifier: 'projected' }), object: count('placement', dependency.fittedOthers, undefined, 'matching') })] : []),
          ]);
    } else clause = relate('so', action('block', { subject: noun('separator'), object: noun('route', { of: noun('piece', { modifier: 'other' }) }) }),
      action('supply', { subject: noun('approach'), object: noun('access', { of: noun('contact', { modifier: facts.known ? 'observed' : 'untested' }) }) }))
      ;
  }
  return choiceRationale(criterion, clause, { ...facts }, evidence);
}

export interface FramedChoiceFacts {
  kind: 'initial' | 'managed' | 'cycle' | 'fog'; purpose: string; input: string; contact: boolean;
  inset?: boolean; trials?: readonly string[]; known: { shape: boolean; color: boolean; rotation: boolean };
  current: unknown; target: unknown; step: unknown; model: unknown; route?: unknown; reserve?: number; distance?: number;
  budget?: { nextSteps: number; refills: readonly { steps: number; before: number; after: number }[]; end: string }; index: number;
  tracking?: { role: string; visits: number; candidates: number; lastSeen?: NativePoint }; revealEstimate?: number; band?: boolean;
  rotationContacts?: number; color?: number; targetColor?: number;
}
export function framedChoiceRationale(facts: FramedChoiceFacts, evidence: readonly string[]) {
  let clause: Clause, criterion: string;
  const purpose = facts.purpose.replace(/^test_/, '');
  if (facts.tracking) {
    criterion = `frames.track_${facts.tracking.role}_station`;
    clause = all([action('require', { subject: noun('fit'), object: noun('change', { of: noun(facts.tracking.role === 'color' ? 'color' : facts.tracking.role === 'rotation' ? 'orientation' : 'shape') }) }),
      action('rank', { subject: noun('landing', { modifier: 'selected' }), state: 'first', destination: { preposition: 'among', term: count('landing', facts.tracking.candidates, undefined, 'candidate') },
        instrument: pair(noun('count', { of: noun('visit', { modifier: 'earlier', plural: true }) }), noun('distance', { of: noun('station', { modifier: 'last' }) })) }),
      action('have', { subject: noun('landing', { modifier: 'selected' }), object: count('visit', facts.tracking.visits) })]);
  } else if (facts.band || purpose === 'transport') {
    criterion = 'frames.measure_unknown_transfer_landing';
    clause = relate('so', action('remain', { subject: noun('arrival', { of: noun('transfer') }), state: 'unclear' }),
      action('reveal', { subject: noun('crossing'), object: noun('connection', { of: noun('region', { modifier: 'other' }) }), tense: 'may' }));
  } else if (purpose === 'discover_exit' || purpose === 'discover_station') {
    criterion = `frames.${purpose}`;
    clause = relate('so', action('contain', { subject: noun('map'), object: noun(purpose === 'discover_exit' ? 'exit' : 'station', { modifier: 'required' }), negative: true }),
      action('reveal', { subject: noun('landing', { modifier: 'selected' }), object: count('tile', facts.revealEstimate ?? 0, undefined, 'unmapped'), tense: 'may' }));
  } else if (purpose === 'recharge') {
    criterion = 'frames.refill_before_required_contacts';
    clause = relate('so', action('require', { subject: noun('route', { modifier: 'remaining' }), object: noun('reserve', { modifier: 'additional' }) }),
      action('restore', { subject: noun('refill', { modifier: 'reachable' }), object: noun('reserve'), tense: 'may', purpose: action('complete', { object: noun('contact', { modifier: 'remaining', plural: true }) }) }));
  } else if (['shape', 'color', 'rotation'].includes(purpose)) {
    const property = purpose === 'rotation' ? 'orientation' : purpose === 'shape' ? 'shape' : 'color';
    const known = facts.known[purpose as 'shape' | 'color' | 'rotation'];
    criterion = `frames.${known ? 'reuse' : 'test'}_${purpose}_change`;
    clause = relate('so', action('match', { subject: noun(property, { modifier: 'current', ...(purpose === 'color' && facts.color !== undefined ? { ink: facts.color } : {}) }),
      object: noun(property, { of: noun('exit'), ...(purpose === 'color' && facts.targetColor !== undefined ? { ink: facts.targetColor } : {}) }), negative: true }),
      known ? action('support', { subject: noun('return', { modifier: 'earlier' }), object: noun('change', { of: noun(property) }),
        purpose: action('preserve', { object: noun(property === 'shape' ? 'color' : 'shape') }) })
        : check(action('change', { subject: noun('contact', { modifier: 'selected' }), object: noun(property), tense: 'may', purpose: action('preserve', { object: noun(property === 'shape' ? 'color' : 'shape') }) })));
    if (facts.rotationContacts !== undefined) clause = relate('and', clause, action('require', { subject: noun('alignment', { modifier: 'modeled' }), object: count('contact', facts.rotationContacts) }));
  } else if (purpose === 'exit') {
    criterion = 'frames.preserve_matching_motif_until_arrival';
    clause = relate('so', action('match', { subject: noun('motif', { modifier: 'displayed' }), object: noun('exit') }),
      action('preserve', { subject: noun('route', { modifier: 'selected' }), object: noun('motif'), destination: { preposition: 'until', term: noun('arrival') } }));
  } else if (purpose === 'control') {
    criterion = 'frames.identify_unmeasured_rigid_control';
    clause = relate('so', action('remain', { subject: noun('control', { of: noun('piece') }), state: 'unclear' }),
      action('rank', { subject: command(facts.input), state: 'first', destination: { preposition: 'among', term: noun('command', { modifier: 'untested', plural: true }) },
        purpose: action('measure', { object: noun('translation') }) }));
  } else {
    criterion = facts.inset ? 'frames.test_inset_fit' : facts.contact ? 'frames.test_matching_contact' : 'frames.test_contrasting_surface';
    clause = facts.inset || facts.contact ? relate('so', action('match', { subject: noun('motif', { modifier: 'visible' }), object: noun(facts.inset ? 'dimension' : 'shape', { ...(facts.inset ? { plural: true as const } : {}), of: noun('piece', { modifier: 'controlled' }) }) }),
      check(action('supply', { subject: noun('contact'), object: noun('access'), tense: 'may' })))
      : relate('so', action('differ', { subject: noun('surface', { modifier: 'selected' }), destination: { preposition: 'from', term: noun('floor', { modifier: 'observed' }) } }),
        check(action('change', { subject: noun('contact'), object: noun('motif'), tense: 'may' })));
  }
  if (facts.reserve !== undefined && facts.distance !== undefined) {
    const needed = Math.max(0, (facts.budget?.nextSteps ?? facts.distance) - facts.index), available = Math.max(0, facts.reserve - facts.index);
    clause = relate('and', clause, needed <= available
      ? compareTerms(count('move', needed, undefined, 'required'), 'is at most', count('move', available, undefined, 'available'))
      : relate('so', compareTerms(count('move', needed, undefined, 'required'), 'exceeds', count('move', available, undefined, 'available')),
        action('require', { subject: noun('route', { modifier: 'complete' }), object: noun('refill') })));
  }
  return choiceRationale(criterion, clause, { ...facts }, evidence);
}

export interface ReplayChoiceFacts {
  kind: 'recorded' | 'legacy'; intention: 'commit' | 'move' | 'probe' | 'replay'; input: string;
  pendingPulse?: { tick: number; ref: string } | null; changed: number; pulseProbe?: boolean; shiftBlock?: NativePoint;
  crossing?: unknown; crossingTick?: number; pulse?: { tick: number; ref: string }; entering?: boolean;
  support?: { index: number; tick: number; atStep: number; timedShift: boolean; ref?: string };
  contactChoice?: { reachable: number; moves: number; alternative?: number; considered?: number };
  remaining: number; current: unknown; expected: unknown; destination: unknown; route: unknown; history: unknown;
  restored?: boolean; reversible?: boolean; replaying?: boolean; completed?: boolean; untested?: readonly string[];
  projection?: unknown; node?: unknown; controls?: unknown; candidates?: unknown; retained?: boolean;
}
export function replayChoiceRationale(facts: ReplayChoiceFacts, evidence: readonly string[]) {
  let clause: Clause, criterion: string;
  if (facts.intention === 'commit') {
    criterion = facts.pendingPulse ? 'replay.record_timed_signal' : 'replay.record_sustained_contact';
    clause = relate('so', facts.pendingPulse ? action('produce', { subject: noun('contact'), object: noun('signal'), tense: 'past', destination: { preposition: 'at', term: reference('step', facts.pendingPulse.tick) } })
      : action('change', { subject: noun('contact'), object: count('pixel', facts.changed, undefined, 'remote'), tense: 'past' }),
      action('preserve', { subject: noun('recording'), object: noun(facts.pendingPulse ? 'timing' : 'contact'), purpose: action('supply', { object: noun('access', { of: noun('piece', { modifier: 'next' }) }) }) }));
  } else if (facts.intention === 'replay') {
    criterion = 'replay.test_remaining_control_after_reversible_effect';
    clause = all([action('open', { subject: noun('contact'), object: noun('passage'), tense: 'past' }),
      action('restore', { subject: noun('departure'), object: noun('obstruction'), tense: 'past' }),
      action('repeat', { subject: noun('return'), object: noun('opening'), tense: 'past' }),
      check(action('repeat', { subject: command(facts.input), object: noun('route', { modifier: 'earlier' }), tense: 'may' }))]);
  } else if (facts.intention === 'probe') {
    criterion = 'replay.measure_first_untried_control';
    clause = relate('so', action('require', { subject: noun('approach'), object: noun('displacement', { modifier: 'unmeasured' }) }),
      action('rank', { subject: command(facts.input), state: 'first', destination: { preposition: 'among', term: count('command', facts.untested?.length ?? 0, undefined, 'untested') },
        purpose: action('measure', { object: noun('movement') }) }));
  } else if (facts.crossing && !facts.pulseProbe && !facts.shiftBlock) {
    criterion = facts.entering ? 'replay.enter_during_signal' : 'replay.prepare_timed_crossing';
    clause = relate('so', action('predict', { subject: noun('route', { modifier: 'recorded' }), object: noun('signal'), destination: { preposition: 'at', term: reference('step', facts.crossingTick ?? 0) } }),
      action('synchronize', { subject: noun('approach'), object: noun('entry'), destination: { preposition: 'with', term: noun('signal') }, purpose: check(action('transfer', { subject: noun('frame'), object: noun('piece'), tense: 'may' })) }));
  } else if (facts.pulseProbe || facts.shiftBlock) {
    criterion = facts.pulseProbe ? 'replay.test_visible_signal_connection' : 'replay.test_linked_obstruction_shift';
    clause = relate('so', action('connect', { subject: noun('shape', { modifier: 'visible' }), object: pair(noun('contact'), noun(facts.pulseProbe ? 'frame' : 'obstruction')) }),
      check(action(facts.pulseProbe ? 'activate' : 'move', { subject: noun('contact'), object: noun(facts.pulseProbe ? 'signal' : 'obstruction'), tense: 'may' })));
  } else if (facts.support) {
    criterion = facts.support.timedShift ? 'replay.use_timed_prepared_floor' : 'replay.use_recorded_held_support';
    clause = relate('so', action('reveal', { subject: noun(facts.support.timedShift ? 'shift' : 'contact', { modifier: 'recorded' }), object: noun('floor'),
      destination: { preposition: 'at', term: reference('step', facts.support.atStep) }, tense: 'may' }),
      action('require', { subject: noun('landing', { modifier: 'planned' }), object: noun('floor'), destination: { preposition: 'at', term: reference('step', facts.support.tick) } }));
  } else if (facts.kind === 'legacy' && facts.changed && !facts.replaying) {
    criterion = facts.restored ? 'replay.retest_contact_after_restoration' : 'replay.leave_contact_to_test_persistence';
    clause = facts.restored ? relate('so', action('restore', { subject: noun('departure'), object: noun('obstruction'), tense: 'past' }),
      check(action('repeat', { subject: noun('contact'), object: noun('opening'), tense: 'may' })))
      : relate('so', action('change', { subject: noun('contact'), object: count('pixel', facts.changed, undefined, 'remote'), tense: 'past' }),
        action('distinguish', { subject: noun('departure'), object: pair(noun('effect', { modifier: 'temporary' }), noun('effect', { modifier: 'permanent' })), tense: 'can' }));
  } else {
    const choice = facts.contactChoice;
    criterion = choice?.reachable === 1 ? 'replay.only_reachable_contact' : choice?.alternative === choice?.moves && !!choice ? 'replay.first_equally_short_contact'
      : choice?.alternative !== undefined ? 'replay.shorter_contact_route' : facts.completed ? 'replay.continue_after_held_contact' : 'replay.approach_linked_contact';
    clause = choice?.reachable === 1 ? action('have', { subject: count('contact', 1, choice.considered ?? choice.reachable), object: noun('route', { modifier: 'available' }) })
      : choice?.alternative !== undefined ? relate('and', compareTerms(count('move', choice.moves), choice.alternative === choice.moves ? 'equals' : 'is less than', count('move', choice.alternative)),
        action('rank', { subject: noun('contact', { modifier: 'selected' }), state: 'first', instrument: noun('order', { of: noun('search') }) }))
        : facts.completed ? relate('so', action('hold', { subject: noun('piece', { modifier: 'recorded' }), object: noun('contact'), tense: 'may' }),
          action('supply', { subject: noun('floor', { modifier: 'visible' }), object: noun('access', { of: noun('receiver') }) }))
          : relate('so', action('connect', { subject: noun('line', { modifier: 'visible' }), object: pair(noun('contact'), noun('obstruction', { modifier: 'remote' })) }),
            check(action('change', { subject: noun('contact'), object: noun('obstruction', { modifier: 'remote' }), tense: 'may' })));
  }
  return choiceRationale(criterion, clause, { ...facts }, evidence);
}

export interface RemoteChoiceFacts {
  kind: 'initial' | 'carried' | 'phased'; operation: 'trial' | 'control' | 'walk' | 'portal' | 'grip' | 'button' | 'switch';
  probe: boolean; current: unknown; step: unknown; model: unknown; route: unknown; remaining: number;
  effect?: unknown; changedPixels?: number; unmeasured?: number; matchingRegion?: boolean; acquisition?: unknown;
  knownTransfer?: boolean; held?: boolean; approachesGrip?: boolean; expectedTool?: NativePoint; carried?: boolean;
  discovery?: number; sampled?: number; phase?: number; changes?: readonly { wasSupported: boolean; isSupported: boolean }[];
  refused?: { from: NativePoint; landing: NativePoint; observationRef: string }; clue?: unknown; laterLanding?: unknown;
}
export function remoteChoiceRationale(facts: RemoteChoiceFacts, evidence: readonly string[]) {
  let clause: Clause, criterion: string;
  if (facts.operation === 'trial') {
    criterion = 'remote.distinguish_actor_on_supported_landings';
    clause = relate('so', action('support', { subject: noun('floor', { modifier: 'visible' }), object: count('landing', 2, undefined, 'candidate') }),
      action('distinguish', { subject: noun('direction', { modifier: 'selected' }), object: noun('piece', { modifier: 'controlled' }), tense: 'can' }));
  } else if (facts.operation === 'grip') {
    criterion = 'remote.test_aligned_grip';
    clause = relate('so', action('align', { subject: noun('opening', { of: noun('tool') }), object: noun('handle') }),
      check(action('carry', { subject: noun('tool'), object: noun('support'), tense: 'may' })));
  } else if (facts.operation === 'button') {
    criterion = facts.held && facts.expectedTool ? 'remote.reposition_attached_support' : facts.approachesGrip ? 'remote.closest_measured_grip_approach'
      : facts.expectedTool ? 'remote.reuse_tool_move_for_untried_control' : 'remote.measure_tool_control';
    clause = facts.held && facts.expectedTool ? relate('so', action('confirm', { subject: noun('return', { modifier: 'earlier' }), object: noun('transfer', { of: noun('support') }), tense: 'past' }),
      action('supply', { subject: noun('position', { modifier: 'projected' }), object: noun('support', { of: noun('route', { modifier: 'next' }) }) }))
      : facts.approachesGrip ? action('minimize', { subject: noun('movement', { modifier: 'selected' }), object: noun('distance', { of: pair(noun('opening', { of: noun('tool') }), noun('handle')) }),
        destination: { preposition: 'among', term: noun('movement', { modifier: 'measured', plural: true }) } })
        : facts.expectedTool ? relate('so', action('confirm', { subject: noun('return', { modifier: 'earlier' }), object: noun('displacement'), tense: 'past' }),
          action('supply', { subject: noun('position', { modifier: 'projected' }), object: noun('test', { of: noun('control', { modifier: 'untried' }) }) }))
          : relate('so', action('preserve', { subject: noun('position', { modifier: 'current' }), object: noun('support', { of: noun('actor') }) }),
            check(action('move', { subject: noun('control', { modifier: 'unmeasured' }), object: noun('tool'), tense: 'may' })));
  } else if (facts.operation === 'portal') {
    criterion = facts.knownTransfer ? 'remote.reuse_verified_pad_transfer' : 'remote.test_matching_pad_control';
    clause = facts.knownTransfer
      ? relate('and', action('confirm', { subject: noun('return', { modifier: 'earlier' }), object: noun('transfer', { of: noun('actor') }),
        location: noun('pad', { modifier: 'paired', plural: true }), tense: 'past' }),
        action('occupy', { subject: noun('actor'), object: noun('pad', { modifier: 'paired' }) }))
      : relate('so', action('occupy', { subject: noun('actor'), object: noun('pad', { modifier: 'paired' }) }),
        check(action('transfer', { subject: noun('control', { modifier: 'matching' }), object: noun('actor'), tense: 'may' })));
  } else if (facts.operation === 'control' || facts.operation === 'switch') {
    criterion = facts.probe ? facts.sampled !== undefined ? 'remote.measure_next_support_phase' : 'remote.test_first_unmeasured_support_control'
      : 'remote.prepare_measured_support';
    clause = facts.probe ? facts.sampled !== undefined ? relate('so', action('have', { subject: noun('cycle'), object: count('layout', facts.sampled, undefined, 'measured') }),
      action('distinguish', { subject: noun('press', { modifier: 'next' }), object: pair(noun('layout', { modifier: 'new' }), noun('layout', { modifier: 'initial' })), tense: 'can',
        purpose: action('verify', { object: noun('cycle') }) }))
      : relate('so', action('rank', { subject: noun('control', { modifier: 'selected' }), state: 'first', destination: { preposition: 'among', term: count('control', facts.unmeasured ?? 1, undefined, 'unmeasured') } }),
        check(action('change', { subject: noun('control', { modifier: facts.matchingRegion ? 'matching' : 'new' }), object: noun('passage', { modifier: 'remote' }), tense: 'may' })))
      : all([action('confirm', { subject: noun('return', { modifier: 'earlier' }), object: noun('change', { of: noun('terrain') }), tense: 'past' }),
        action('preserve', { subject: noun('change', { modifier: 'modeled' }), object: noun('support', { of: noun('actor') }) }),
        action('prepare', { subject: noun('change', { modifier: 'modeled' }), object: noun('support', { of: noun('landing', { modifier: 'later' }) }) })]);
    if (facts.changes && !facts.probe) clause = relate('and', clause, action('supply', { subject: noun('layout', { modifier: 'projected' }),
      object: count('cell', facts.changes.filter(change => !change.wasSupported && change.isSupported).length, undefined, 'supported') }));
  } else {
    criterion = facts.acquisition || facts.discovery !== undefined ? 'remote.reach_missing_control_marker'
      : facts.carried ? 'remote.cross_on_placed_support' : facts.laterLanding ? 'remote.prepare_safe_waiting_foothold' : 'remote.follow_supported_footprints';
    clause = facts.acquisition || facts.discovery !== undefined ? relate('so', action('find', { subject: noun('search'), object: noun('route', { of: noun('destination') }), tense: 'past', negative: true }),
      check(action('reveal', { subject: noun('mark', { modifier: 'reachable' }), object: noun('control', { modifier: 'missing' }), tense: 'may' })))
      : facts.carried ? relate('so', action('cover', { subject: noun('support', { modifier: 'placed' }), object: noun('footprint', { modifier: 'complete' }) }),
        action('cross', { subject: noun('actor'), object: noun('gap'), tense: 'can' }))
        : facts.laterLanding ? action('preserve', { subject: noun('foothold', { modifier: 'planned' }), object: noun('support', { of: noun('actor') }),
          destination: { preposition: 'during', term: noun('change', { of: noun('terrain') }) } })
          : action('cover', { subject: noun('terrain', { modifier: 'observed' }), object: noun('footprint', { modifier: 'complete', of: noun('actor') }), location: noun('landing', { modifier: 'next' }) });
  }
  if (facts.refused) {
    criterion += '_after_refused_walk';
    clause = relate('so', action('contradict', { subject: noun('return', { modifier: 'earlier' }), object: noun('landing', { modifier: 'predicted' }), tense: 'past' }),
      relate('and', action('exclude', { subject: noun('route', { modifier: 'new' }), object: noun('move', { modifier: 'refused' }) }), clause));
  }
  return choiceRationale(criterion, clause, { ...facts }, evidence);
}
