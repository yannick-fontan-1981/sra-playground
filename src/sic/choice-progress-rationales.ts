import { choiceRationale } from './choice-rationale.ts';
import { action, check, compareTerms, count, input, noun, pair, relate, sentences, site, type Clause } from './reasoning-english.ts';

type Point = readonly [number, number];
const cell = ([x, y]: Point) => site(x + 1, y + 1);
const pixel = ([x, y]: Point) => site(x + 1, y + 1, 'pixel');
const command = (ref: string) => input(Number(ref.replace(/^ACTION/, '')));
const same = (a: Point, b: Point) => a[0] === b[0] && a[1] === b[1];
const all = (...clauses: Clause[]): Clause => clauses.slice(1).reduce((left, right) => relate('and', left, right), clauses[0]!);

export interface CaptureChoiceFacts {
  selection: boolean; planned: boolean; known: boolean; index: number; target: Point; focus: Point; victim: Point | null; arrival?: Point;
  population: number; sourceInk: number | null; exposed: readonly Point[]; pending: readonly Point[];
  route: readonly unknown[] | null; routeMethod: 'capture_depth' | 'command_count'; remaining: number; jumps: unknown;
  goal?: { cell: Point; color: number; confirmed: boolean }; goalMatch: boolean; portalConfirmed: boolean;
}
export function captureChoiceRationale(facts: CaptureChoiceFacts, evidence: readonly string[]) {
  const piece = noun('piece', { location: cell(facts.focus) });
  const landing = noun('landing', { modifier: 'highlighted', location: cell(facts.target) });
  let criterion: string, clause: Clause;
  if (facts.selection) {
    criterion = facts.planned ? 'captures.select_required_source' : 'captures.reveal_first_untried_source';
    clause = facts.planned ? relate('so',
      action('require', { subject: noun('capture', { modifier: 'next' }), object: piece }),
      action('reveal', { subject: noun('selection'), object: noun('landing', { modifier: 'required' }), tense: 'may' }))
      : relate('so', action('rank', { subject: piece, state: 'first', destination: { preposition: 'among', term: count('piece', facts.pending.length, undefined, 'untested') }, instrument: noun('scan', { modifier: 'fixed' }) }),
        check(action('reveal', { subject: noun('selection'), object: noun('landing', { modifier: 'available', plural: true }), tense: 'may' })));
  } else if (facts.arrival) {
    criterion = facts.portalConfirmed ? 'captures.reuse_paired_exit' : 'captures.test_paired_exit';
    clause = relate('so', action('match', { subject: noun('mark', { location: cell(facts.target) }), object: noun('mark', { location: cell(facts.arrival) }) }),
      facts.portalConfirmed ? action('support', { subject: noun('return', { modifier: 'earlier' }), object: noun('transfer', { location: cell(facts.arrival) }), tense: 'past' })
        : check(action('transfer', { subject: landing, object: piece, destination: { preposition: 'to', term: cell(facts.arrival) }, tense: 'may' })));
  } else if (facts.goal && facts.goalMatch) {
    criterion = same(facts.target, facts.goal.cell) ? 'captures.complete_survivor_recoloring' : 'captures.preserve_matching_survivors';
    clause = relate('so', action('project', { subject: noun('model'), object: count('piece', facts.population - 1, undefined, 'remaining'),
      purpose: action('match', { object: noun('color', { modifier: 'required', ink: facts.goal.color }) }) }),
      same(facts.target, facts.goal.cell) ? action('recolor', { subject: noun('landing'), object: piece, tense: facts.goal.confirmed ? 'can' : 'may',
        destination: { preposition: 'with', term: noun('color', { ink: facts.goal.color }) } })
        : action('remove', { subject: noun('capture', { modifier: 'modeled' }), object: noun('piece', { location: cell(facts.victim!) }),
          purpose: action('preserve', { object: noun('color', { ink: facts.goal.color, of: noun('piece', { modifier: 'remaining', plural: true }) }) }) }));
  } else if (facts.goal && same(facts.target, facts.goal.cell)) {
    criterion = facts.goal.confirmed ? 'captures.reuse_recoloring_square' : 'captures.test_recoloring_square';
    clause = relate('so', action('match', { subject: noun('color', { of: landing }), object: noun('swatch', { modifier: 'required', ink: facts.goal.color }) }),
      facts.goal.confirmed ? action('supply', { subject: noun('landing'), object: noun('color', { modifier: 'required' }), tense: 'can' })
        : check(action('recolor', { subject: noun('landing'), object: piece, tense: 'may' })));
  } else if (facts.goal && same(facts.focus, facts.goal.cell)) {
    criterion = 'captures.free_recoloring_square';
    clause = relate('so', action('occupy', { subject: noun('piece', { ink: facts.goal.color }), object: noun('cell', { of: noun('recoloring') }) }),
      action('free', { subject: noun('capture', { modifier: 'modeled' }), object: noun('cell', { of: noun('recoloring') }),
        purpose: action('recolor', { object: noun('piece', { modifier: 'next' }) }) }));
  } else if (!facts.victim) {
    criterion = 'captures.test_offered_landing';
    clause = relate('so', action('reveal', { subject: noun('selection', { modifier: 'earlier' }), object: landing, tense: 'past' }),
      action('test', { subject: noun('jump'), object: noun('capture', { modifier: 'unknown' }),
        purpose: action('identify', { object: noun('piece', { modifier: 'affected' }) }) }));
  } else {
    criterion = 'captures.preserve_complete_reduction';
    clause = relate('and', action('remove', { subject: noun('jump', { modifier: 'modeled' }), object: noun('piece', { location: cell(facts.victim) }) }),
      action('preserve', { subject: noun('landing'), object: noun('route', { modifier: 'complete' }),
        purpose: facts.goal ? action('match', { subject: noun('piece', { modifier: 'remaining', plural: true }), object: noun('color', { ink: facts.goal.color }) })
          : action('leave', { object: count('piece', 1) }) }));
  }
  if (facts.planned && facts.index === 0 && facts.route) clause = sentences(clause,
    action('rank', { subject: noun('route', { modifier: 'selected' }), state: 'first', instrument: noun('count', { of: noun(facts.routeMethod === 'command_count' ? 'command' : 'capture', { plural: true }) }),
      destination: { preposition: 'among', term: noun('route', { modifier: 'searched', plural: true }) } }));
  const expected = !evidence.length || !evidence.every(Boolean) ? undefined
    : facts.selection && same(facts.target, facts.focus) ? check(relate('and',
      action('reveal', { subject: piece, object: noun('landing', { modifier: 'highlighted', plural: true }) }),
      action('stay', { subject: noun('piece', { article: 'each' }), manner: 'in place' })))
    : !facts.selection && facts.arrival && facts.victim ? check(relate('and',
      action('reach', { subject: piece, object: cell(facts.arrival) }),
      action('disappear', { subject: noun('piece', { location: cell(facts.victim) }) }))) : undefined;
  return choiceRationale(criterion, clause, { ...facts }, evidence, { expected });
}

export interface DescentChoiceFacts {
  input: string; origin: Point; target: Point; endpoint: Point; endpointTile: string; drop: boolean;
  removalKnown: boolean; movementKnown: boolean; index: number; score: number; commands: number;
  scoreBasis: { kind: 'marker' | 'opening' | 'block'; depth: number; marker: boolean };
  weights: { marker: number; lowerMarker: number; opening: number; block: number };
  candidates: readonly { score: number; commands: number; rejected: boolean }[]; tiles: Record<string, string>; rejected: readonly string[];
}
export function descentChoiceRationale(facts: DescentChoiceFacts, evidence: readonly string[]) {
  const edit = facts.input === 'ACTION6', column = facts.target[1] < facts.origin[1];
  let clause: Clause, criterion: string;
  if (edit) {
    criterion = column ? 'descent.remove_support_to_open_column' : 'descent.remove_corridor_obstacle';
    clause = relate('so', action('block', { subject: noun('tile', { location: pixel(facts.target) }), object: noun(column ? 'column' : 'corridor', { modifier: 'required' }) }),
      action('open', { subject: noun('removal'), object: noun(column ? 'descent' : 'landing'), tense: facts.removalKnown ? 'can' : 'may',
        purpose: action(column ? 'reveal' : 'enable', { object: noun(column ? 'terrain' : 'movement', { modifier: 'next' }) }) }));
  } else {
    criterion = facts.endpointTile === 'target' ? 'descent.approach_visible_marker' : facts.endpointTile === 'block' ? 'descent.approach_removal_test' : 'descent.approach_open_column';
    clause = relate('so', action('connect', { subject: noun('corridor', { modifier: 'visible' }), object: noun('actor'), destination: { preposition: 'to', term: pixel(facts.endpoint) } }),
      facts.endpointTile === 'target' ? action('approach', { subject: command(facts.input), object: noun('mark', { modifier: 'visible' }), tense: facts.movementKnown ? 'can' : 'may' })
        : facts.endpointTile === 'block' ? action('prepare', { subject: command(facts.input), object: noun('test', { of: noun('removal') }) })
          : action('approach', { subject: command(facts.input), object: noun('opening'), purpose: action('reveal', { object: noun('terrain', { modifier: 'new' }) }) }));
  }
  if (facts.index === 0) {
    const alternative = facts.candidates.find(candidate => !candidate.rejected && (candidate.score !== facts.score || candidate.commands !== facts.commands));
    clause = sentences(clause,
      facts.scoreBasis.kind === 'marker' ? action('give', { subject: noun('mark', { modifier: 'visible' }), object: count('score', facts.weights.marker), destination: { preposition: 'to', term: noun('route') } })
        : facts.scoreBasis.kind === 'opening' ? all(action('supply', { subject: count('cell', facts.scoreBasis.depth, undefined, 'projected'), object: count('score', facts.scoreBasis.depth * facts.weights.opening) }),
          facts.scoreBasis.marker ? action('supply', { subject: noun('mark', { modifier: 'lower' }), object: count('score', facts.weights.lowerMarker, undefined, 'additional') })
            : action('exclude', { subject: noun('search'), object: noun('landing', { modifier: 'trapped' }) }))
          : action('supply', { subject: noun('block', { modifier: 'reachable' }), object: count('score', facts.weights.block) }),
      ...(alternative ? [facts.score === alternative.score
        ? compareTerms(count('command', facts.commands), 'is less than', count('command', alternative.commands))
        : compareTerms(count('score', facts.score), 'exceeds', count('score', alternative.score))] : []));
  }
  return choiceRationale(criterion, clause, { ...facts }, evidence);
}

export interface ChartChoiceFacts {
  prerequisite: boolean; provisional: boolean; input: string; positions: readonly Point[]; target: Point; targetInk: number;
  held: readonly number[]; blocked: readonly string[]; open: readonly string[]; visited: readonly string[]; routes: readonly (readonly unknown[])[];
  distance: number; landingOptions: number; offers: readonly { prerequisite: boolean; target: Point; ink: number | null; distance: number }[];
  excluded: readonly unknown[]; unlocated: boolean; chart: unknown;
}
export function chartChoiceRationale(facts: ChartChoiceFacts, evidence: readonly string[]) {
  const marker = noun('mark', { ink: facts.targetInk, location: pixel(facts.target) });
  let clause: Clause = facts.prerequisite ? relate('so',
    all(action('match', { subject: noun('color', { of: marker }), object: noun('connection', { modifier: 'unverified' }) }),
      action('contain', { subject: noun('slot', { modifier: 'visible', plural: true }), object: noun('color', { ink: facts.targetInk }), negative: true })),
    action('test', { subject: noun('arrival'), object: noun('access', { of: noun('connection') }), tense: 'can' }))
    : relate('so', action('agree', { subject: count('room', facts.positions.length, undefined, facts.unlocated || facts.positions.length > 1 ? 'possible' : 'inferred'),
      destination: { preposition: 'on', term: command(facts.input) } }),
      action('begin', { subject: command(facts.input), object: noun('route', { modifier: 'shortest', of: marker }) }));
  const alternative = facts.offers.find(offer => offer.prerequisite === facts.prerequisite && !same(offer.target, facts.target));
  if (alternative) clause = sentences(clause, facts.distance === alternative.distance
    ? action('use', { subject: noun('tie'), object: noun('order', { of: noun('scan') }) })
    : relate('so', compareTerms(count('move', facts.distance, undefined, 'worst-case'), 'is less than', count('move', alternative.distance, undefined, 'worst-case')),
      action('rank', { subject: marker, state: 'first', destination: { preposition: 'among', term: noun('candidate', { modifier: 'eligible', plural: true }) } })));
  if (facts.provisional) clause = sentences(clause,
    check(action('connect', { subject: noun('room', { modifier: 'adjacent', plural: true }), object: noun('passage', { modifier: 'unconfirmed' }), tense: 'may' })));
  return choiceRationale(facts.prerequisite ? 'chart.test_missing_link_color' : facts.provisional ? 'chart.test_suggested_connection' : 'chart.shared_shortest_direction', clause, { ...facts }, evidence);
}

export { supportChoiceRationale, type SupportChoiceFacts } from './choice-ordered-support-rationale.ts';

export interface ReplenishmentChoiceFacts {
  engage: boolean; known: boolean; final: boolean; selectedInk: number | null; selectedType: number | null; quota: number | null;
  own: readonly number[]; enemy: readonly number[]; forecast: unknown; cost: number; survivors: number; offers: number;
  candidates: readonly { cost: number; survivors: number; type: number | null; kind: string }[]; buttons: number;
  trace: readonly { outcome: string; left_head_ref: string; right_head_ref: string; duel_cursor: number }[];
  followingTypes: readonly number[]; hypotheses: unknown; remaining: number;
}
export function replenishmentChoiceRationale(facts: ReplenishmentChoiceFacts, evidence: readonly string[]) {
  const model = noun('model', { modifier: 'conditional' });
  let clause: Clause, criterion: string;
  if (facts.engage) {
    criterion = facts.final ? 'encounters.test_terminal_survival' : 'encounters.preserve_following_queue';
    clause = all(action('compare', { subject: model, object: pair(count('piece', facts.own.length, undefined, 'controlled'), count('piece', facts.enemy.length, undefined, 'opposing')) }),
      action('project', { subject: model, object: count('piece', facts.survivors, undefined, 'remaining'), destination: { preposition: 'after', term: noun('encounter', { modifier: 'final' }) } }),
      facts.known ? action('support', { subject: noun('return', { modifier: 'earlier' }), object: noun('interaction', { of: noun('encounter') }), tense: 'past' })
        : check(action('preserve', { subject: noun('encounter'), object: noun('order', { modifier: 'projected' }), tense: 'may' })));
  } else {
    criterion = 'encounters.choose_best_agreed_reinforcement';
    const alternative = facts.candidates.find(plan => plan.kind === 'assign' && plan.type !== facts.selectedType);
    clause = relate('so', action('permit', { subject: noun('quota', { modifier: 'visible' }), object: noun('reinforcement', { ink: facts.selectedInk ?? undefined }) }),
      action('preserve', { subject: noun('reinforcement', { ink: facts.selectedInk ?? undefined }), object: noun('route', { modifier: 'modeled', of: noun('encounter', { modifier: 'visible', plural: true }) }) }));
    clause = sentences(clause, alternative
      ? facts.cost !== alternative.cost ? compareTerms(count('command', facts.cost), 'is less than', count('command', alternative.cost))
        : all(compareTerms(count('command', facts.cost), 'equals', count('command', alternative.cost)),
          compareTerms(count('piece', facts.survivors, undefined, 'remaining'), 'exceeds', count('piece', alternative.survivors, undefined, 'remaining')))
      : facts.buttons > 1 ? action('find', { subject: noun('search'), object: count('reinforcement', 1, undefined, 'viable'),
        destination: { preposition: 'within', term: count('command', facts.remaining, undefined, 'available') } })
        : action('project', { subject: model, object: count('piece', facts.survivors, undefined, 'remaining') }));
  }
  if (facts.offers > 1) clause = sentences(clause, action('agree', { subject: count('plan', facts.offers, undefined, 'equal'), destination: { preposition: 'on', term: noun('command', { modifier: 'first' }) } }));
  if (facts.followingTypes.length > 1) clause = sentences(clause, action('differ', { subject: noun('route', { modifier: 'equal', plural: true }),
    destination: { preposition: 'on', term: noun('reinforcement', { modifier: 'following' }) } }));
  return choiceRationale(criterion, clause, { ...facts }, evidence);
}

export interface SurvivalChoiceFacts {
  kind: 'corridor' | 'exposure'; input: string; turns: number; index: number; actor: Point; rivals: readonly Point[]; open: readonly string[];
  to: Point; rivalNext?: Point; prior?: unknown; projectedGap?: number;
  ranked: readonly { input: string; to: Point; immediate: number; cost: number }[];
  horizon: number; discount: number; deadEndCost: number;
}
export function survivalChoiceRationale(facts: SurvivalChoiceFacts, evidence: readonly string[]) {
  let criterion: string, clause: Clause;
  if (facts.kind === 'corridor') {
    criterion = 'survival.reuse_separated_corridor_motion';
    clause = relate('so', action('show', { subject: noun('return', { modifier: 'earlier' }), object: noun('movement', { of: noun('piece', { modifier: 'both', plural: true }) }), tense: 'past' }),
      all(action('remain', { subject: noun('landing', { modifier: 'both', plural: true }), state: 'open' }),
        compareTerms(count('cell', 1), 'is less than', count('cell', facts.projectedGap!)),
        action('preserve', { subject: noun('motion', { modifier: 'projected' }), object: noun('gap', { modifier: 'open' }) })));
  } else {
    const selected = facts.ranked[0]!, alternative = facts.ranked[1];
    const counter = action('show', { subject: noun('counter', { modifier: 'visible' }), object: count('round', facts.turns, undefined, 'remaining') });
    if (!alternative) {
      criterion = 'survival.only_open_adjacent_cell';
      clause = relate('and', counter, action('find', { subject: noun('measurement'), object: count('cell', 1, undefined, 'open'), location: noun('cell', { modifier: 'adjacent' }) }));
    } else if (selected.cost === alternative.cost) {
      criterion = 'survival.break_exposure_tie_by_move_order';
      clause = sentences(counter, relate('so', action('have', { subject: pair(command(selected.input), command(alternative.input)), object: noun('cost', { modifier: 'equal' }) }),
        action('use', { subject: noun('tie'), object: noun('order', { modifier: 'fixed', of: noun('move', { plural: true }) }) })));
    } else {
      criterion = selected.immediate < alternative.immediate ? 'survival.lower_immediate_exposure' : 'survival.lower_continuation_exposure';
      clause = sentences(counter, selected.immediate < alternative.immediate
        ? action('reduce', { subject: command(facts.input), object: noun('exposure', { modifier: 'immediate' }), destination: { preposition: 'against', term: command(alternative.input) } })
        : action('have', { subject: noun('landing', { modifier: 'selected' }), object: noun('exposure', { modifier: selected.immediate === alternative.immediate ? 'equal' : 'higher' }) }),
      action('compare', { subject: noun('model'), object: count('move', facts.horizon), instrument: noun('position', { modifier: 'current', of: noun('rival', { plural: true }) }) }),
      ...(selected.immediate >= alternative.immediate ? [action('have', {
        subject: noun(facts.horizon === 1 ? 'landing' : 'continuation', { of: command(selected.input) }), object: noun('exposure', { modifier: 'lower' }),
        destination: { preposition: 'against' as const, term: command(alternative.input) } })] : []),
      ...[selected, alternative].flatMap(option => {
        const nearest = [...facts.rivals].sort((a, b) => Math.abs(a[0] - option.to[0]) + Math.abs(a[1] - option.to[1])
          - Math.abs(b[0] - option.to[0]) - Math.abs(b[1] - option.to[1]))[0];
        return nearest ? [action('leave', { subject: command(option.input), object: noun('gap', { article: 'a',
          of: count('cell', Math.abs(nearest[0] - option.to[0]) + Math.abs(nearest[1] - option.to[1])) }),
          destination: { preposition: 'from' as const, term: noun('rival', { modifier: 'nearest', location: cell(nearest) }) }, tense: 'may' as const })] : [];
      }));
    }
  }
  const arrival = check(action('reach', { subject: noun('piece', { modifier: 'controlled', location: cell(facts.actor) }),
    object: noun('square', { modifier: 'selected', location: cell(facts.to) }) }));
  const expected = facts.kind === 'corridor' && facts.rivalNext ? sentences(arrival,
    check(action('reach', { subject: noun('rival'), object: noun('square', { modifier: 'projected', location: cell(facts.rivalNext) }) })),
    check(action('preserve', { subject: noun('position', { modifier: 'returned', plural: true }),
      object: noun('gap', { of: count('cell', facts.projectedGap!) }) })))
    : sentences(arrival, facts.turns === 1
      ? check(action('be', { subject: noun('mark', { modifier: 'last', of: noun('round') }), state: 'complete' }))
      : check(action('show', { subject: noun('counter', { modifier: 'visible' }), object: count('round', facts.turns - 1, undefined, 'remaining') })));
  return choiceRationale(criterion, clause, { ...facts }, evidence, { expected });
}

export interface JumpChoiceFacts {
  prepared: boolean; known: boolean; terminal: boolean; origin: Point; target: Point; exit: Point; face: Point; nextFace?: Point;
  candidates: readonly { point: Point; jumps: number | null; distance: number }[]; route: readonly Point[] | null;
  highlight: number | null; tried: readonly string[]; pitch: number;
}
export function jumpChoiceRationale(facts: JumpChoiceFacts, evidence: readonly string[]) {
  let criterion: string, clause: Clause;
  if (facts.terminal) {
    criterion = facts.prepared ? 'jumps.exit_after_guarded_landing' : 'jumps.test_aligned_exit';
    clause = relate('so', action('point', { subject: noun('arrow', { modifier: facts.prepared ? 'projected' : 'current', location: pixel(facts.origin) }),
      destination: { preposition: 'toward', term: noun('exit', { modifier: 'visible', location: pixel(facts.exit) }) } }),
      check(action('complete', { subject: noun('arrival'), object: noun('level'), tense: 'may' })));
  } else {
    criterion = facts.route ? 'jumps.follow_arrow_route' : 'jumps.test_directional_highlight';
    clause = relate('so', action('point', { subject: noun('arrow', { modifier: 'current' }), destination: { preposition: 'toward', term: noun('landing', { modifier: 'highlighted', location: pixel(facts.target) }) } }),
      facts.route ? action('suggest', { subject: noun('arrow', { modifier: 'visible', plural: true }), object: noun('route', { of: count('jump', facts.route.length) }),
        destination: { preposition: 'to', term: noun('exit') } })
        : action('test', { subject: noun('arrival'), object: noun('direction', { of: noun('arrow', { modifier: 'next' }) }) }));
    const chosen = facts.candidates[0], alternative = facts.candidates[1];
    if (chosen && alternative) clause = sentences(clause,
      alternative.jumps === null && chosen.jumps !== null ? action('lack', { subject: noun('landing', { modifier: 'other' }), object: noun('route', { modifier: 'projected', of: noun('exit') }) })
        : chosen.jumps !== alternative.jumps ? compareTerms(count('jump', chosen.jumps!), 'is less than', count('jump', alternative.jumps!))
          : chosen.distance < alternative.distance ? compareTerms(count('pixel', chosen.distance), 'is less than', count('pixel', alternative.distance))
            : action('use', { subject: noun('tie'), object: noun('order', { of: noun('search') }) }));
  }
  return choiceRationale(criterion, clause, { ...facts }, evidence);
}

export interface MetricChoiceFacts {
  selection: boolean; known: boolean; index: number; origin: number; destination: number | null; before: readonly string[]; after: readonly string[];
  effectAfter: readonly string[]; plannedTransfer: unknown;
  sourceColor: string; requiredColor: string | null; exposedRequired: boolean; filledRequired: boolean;
  futureDestination: number | null; futureRequired: string | null; scale: readonly number[]; cost: number;
  uncoveredSupplier: { color: string; destination: number } | null; model: unknown;
  candidates: readonly { cost: number; anchor: unknown }[]; target: unknown; transition: unknown; route: readonly unknown[]; obligations: unknown;
  nextPrimitive: unknown; empty: string; cells: readonly { left: number; top: number; right: number; bottom: number }[];
}
// Metric cells are indexed by the model, not necessarily in screen order.
// Derive row and column from the very same measured edges as the board.
function metricCheck(f: MetricChoiceFacts): Clause | undefined {
  if (!f.cells.length || f.cells.some(c => ![c.left,c.top].every(v => Number.isSafeInteger(v) && v >= 0))
    || new Set(f.cells.map(c => c.left + ',' + c.top)).size !== f.cells.length
    || !f.cells[f.origin] || f.before[f.origin] !== f.sourceColor || !/^\d+$/.test(f.sourceColor)) return;
  const at = (index: number) => {
    const p = f.cells[index]!;
    const column = new Set(f.cells.filter(c => c.left < p.left).map(c => c.left)).size;
    const row = new Set(f.cells.filter(c => c.top < p.top).map(c => c.top)).size;
    return cell([column,row]);
  };
  const source = at(f.origin);
  const piece = noun('piece', { ink: Number(f.sourceColor), location: source });
  if (f.selection) {
    if (f.after.length !== f.before.length || !f.before.every((ink,i) => f.after[i] === ink)) return;
    return check(relate('while', action('appear', { subject: noun('outline', { modifier: 'selection' }),
      destination: { preposition: 'around', term: piece } }),
      action('stay', { subject: noun('piece', { modifier: 'all', plural: true }), manner: 'in place' })));
  }
  if (f.destination === null || f.destination === f.origin || !f.cells[f.destination]
    || f.after[f.destination] !== f.sourceColor || f.after[f.origin] !== f.effectAfter[f.origin]) return;
  const exposed = f.after[f.origin];
  if (exposed === undefined || exposed !== f.empty && !/^\d+$/.test(exposed)) return;
  return sentences(check(action('reach', { subject: piece, object: at(f.destination) })),
    check(exposed === f.empty ? action('be', { subject: noun('cell', { location: source }), state: 'empty' })
      : action('appear', { subject: noun('piece', { article: 'a', ink: Number(exposed) }), location: source })));
}

export function metricChoiceRationale(facts: MetricChoiceFacts, evidence: readonly string[]) {
  const source = facts.cells[facts.origin], sourceCell = source ? pixel([source.left, source.top]) : noun('cell', { modifier: 'unverified' });
  const destination = facts.destination === null ? undefined : facts.cells[facts.destination];
  const destinationCell = destination ? pixel([destination.left, destination.top]) : noun('cell', { modifier: 'next' });
  let clause: Clause, criterion: string;
  if (facts.selection) {
    if (facts.futureDestination === null && !facts.exposedRequired && !facts.uncoveredSupplier) return undefined;
    criterion = 'metric.select_required_top_supplier';
    clause = relate('so', action('occupy', { subject: noun('piece', { ink: Number(facts.sourceColor) }), object: noun('layer', { modifier: 'top', of: noun('stack'), location: sourceCell }) }),
      action('enable', { subject: noun('selection'), object: noun('transfer', { modifier: 'next' }), destination: { preposition: 'to', term: destinationCell } }));
  } else if (!facts.known) {
    criterion = 'metric.test_unmeasured_transfer_geometry';
    clause = relate('so', action('fit', { subject: noun('piece', { modifier: 'selected' }), object: noun('support', { modifier: 'modeled', location: destinationCell }) }),
      check(action('transfer', { subject: noun('command', { modifier: 'unmeasured' }), object: noun('piece', { modifier: 'top' }), destination: { preposition: 'to', term: destinationCell }, tense: 'may' })));
  } else if (facts.filledRequired) {
    criterion = 'metric.fill_required_reference_color';
    clause = relate('so', action('match', { subject: noun('color', { modifier: 'current', location: destinationCell }), object: noun('reference'), negative: true }),
      action('supply', { subject: noun('piece', { ink: Number(facts.requiredColor) }), object: noun('color', { modifier: 'required' }), location: destinationCell, tense: 'can' }));
  } else if (facts.exposedRequired) {
    criterion = 'metric.expose_required_underlayer';
    clause = facts.effectAfter[facts.origin] === facts.empty
      ? relate('so', action('require', { subject: noun('reference'), object: noun('cell', { modifier: 'empty', location: sourceCell }) }),
        action('clear', { subject: noun('transfer', { modifier: 'modeled' }), object: noun('cell', { location: sourceCell }) }))
      : relate('so', action('cover', { subject: noun('piece', { modifier: 'top' }), object: noun('layer', { modifier: 'required', location: sourceCell }) }),
        action('expose', { subject: noun('transfer', { modifier: 'modeled' }), object: noun('color', { modifier: 'required', location: sourceCell }) }));
  } else if (facts.uncoveredSupplier) {
    criterion = 'metric.expose_following_supplier';
    const required = facts.cells[facts.uncoveredSupplier.destination]!;
    clause = relate('so', action('cover', { subject: noun('piece', { modifier: 'top' }), object: noun('piece', { ink: Number(facts.uncoveredSupplier.color) }) }),
      action('expose', { subject: noun('transfer', { modifier: 'modeled' }), object: noun('supplier'),
        purpose: action('supply', { object: noun('color', { modifier: 'required', ink: Number(facts.uncoveredSupplier.color) }), location: pixel([required.left, required.top]) }) }));
  } else {
    if (facts.futureDestination === null || facts.futureRequired === null) return undefined;
    criterion = 'metric.prepare_following_color_supply';
    const later = facts.futureDestination === null ? undefined : facts.cells[facts.futureDestination];
    clause = relate('so', action('require', { subject: noun('reference'), object: noun('color', { ink: Number(facts.futureRequired ?? facts.sourceColor) }),
      ...(later ? { location: pixel([later.left, later.top]) } : {}) }),
      action('reposition', { subject: noun('transfer', { modifier: 'modeled' }), object: noun('supplier', { modifier: 'selected' }),
        purpose: action('enable', { object: noun('transfer', { modifier: 'following' }) }) }));
  }
  if (facts.selection && facts.futureDestination !== null && facts.futureRequired !== null) {
    const future = facts.cells[facts.futureDestination]!;
    clause = sentences(clause, action('require', { subject: noun('reference'), object: noun('color', { ink: Number(facts.futureRequired) }), location: pixel([future.left, future.top]) }));
  } else if (facts.selection && facts.exposedRequired) {
    clause = sentences(clause, facts.effectAfter[facts.origin] === facts.empty
      ? action('require', { subject: noun('reference'), object: noun('cell', { modifier: 'empty', location: sourceCell }) })
      : action('cover', { subject: noun('piece', { modifier: 'top' }), object: noun('layer', { modifier: 'required', location: sourceCell }) }));
  } else if (facts.selection && facts.uncoveredSupplier) {
    const required = facts.cells[facts.uncoveredSupplier.destination]!;
    clause = sentences(clause, relate('so',
      action('cover', { subject: noun('piece', { modifier: 'top' }), object: noun('supplier', { ink: Number(facts.uncoveredSupplier.color) }) }),
      action('expose', { subject: noun('transfer', { modifier: 'modeled' }), object: noun('supplier'),
        purpose: action('supply', { object: noun('color', { modifier: 'required' }), location: pixel([required.left, required.top]) }) })));
  }
  if (facts.index === 0) {
    const alternate = facts.candidates[1];
    clause = sentences(clause, action('fit', { subject: noun('reference', { modifier: 'scaled' }), object: noun('grid', { modifier: 'measured' }) }),
      alternate ? facts.cost !== alternate.cost
        ? compareTerms(count('command', facts.cost), 'is less than', count('command', alternate.cost))
        : action('use', { subject: noun('tie', { of: noun('cost') }), object: noun('order', { of: noun('anchor') }) })
        : action('find', { subject: noun('search'), object: count('route', 1, undefined, 'complete'), extent: count('command', facts.cost) }));
  }
  const expected = evidence.length && evidence.every(Boolean) ? metricCheck(facts) : undefined;
  return choiceRationale(criterion, clause, { ...facts }, evidence, { expected });
}
