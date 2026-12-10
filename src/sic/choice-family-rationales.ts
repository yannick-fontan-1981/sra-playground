import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, input, noun, pair, relate, site, such, type Clause, type Term } from './reasoning-english.ts';
import { lineCompletionScore, type DropChoice } from './column-alignment-plan.ts';
import type { NativePoint } from '../logos-engine/v6-native-types.ts';

const all = (clauses: readonly Clause[]): Clause => clauses.slice(1).reduce((a, b) => relate('and', a, b), clauses[0]!);
const pixel = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');
const cell = ([row, column]: NativePoint) => site(column + 1, row + 1);
const commandId = (command: string) => Number(command.replace(/^ACTION/, ''));

/** Inputs are the values used by chooseLineDrop, before a drop or an opponent reply. */
export function columnChoiceRationale(choice: DropChoice, lineLength: number, evidence: readonly string[]) {
  const at = cell(choice.cell), drop = noun('drop', { location: at });
  const goal = action('occupy', { object: noun('cell', { modifier: 'supported', location: at }) });
  let clause: Clause;
  if (choice.reason === 'complete') {
    clause = action('need', { subject: noun('line', { of: count('piece', lineLength) }), object: count('piece', 1), location: at });
  } else if (choice.reason === 'block') {
    clause = relate('so', action('complete', { subject: noun('opponent'), object: noun('line', { of: count('piece', lineLength) }), tense: 'can', location: at }),
      action('prevent', { subject: drop, object: noun('completion', { of: noun('opponent') }), tense: 'can' }));
  } else if (!choice.preparation) {
    clause = relate('so', action('reach', { subject: noun('search'), object: noun('limit'), tense: 'past' }),
      action('rank', { subject: drop, state: 'first', destination: { preposition: 'among', term: noun('drop', { modifier: 'supported', plural: true }) } }));
  } else {
    const { score, depth, alternatives } = choice.preparation;
    const comparison = all([
      action('compare', { subject: noun('search'), object: noun('reply', { modifier: 'modeled', plural: true }), tense: 'past', extent: count('placement', depth) }),
      action('rank', { subject: drop, state: 'first', destination: { preposition: 'among', term: count('drop', alternatives.length + 1) },
        instrument: noun('score', { of: count('point', score) }) }),
    ]);
    const projected = score >= lineCompletionScore
      ? action('support', { subject: noun('reply', { modifier: 'modeled', plural: true }), object: noun('completion', { of: noun('line') }) })
      : score <= -lineCompletionScore
        ? action('complete', { subject: noun('opponent'), object: noun('line'), tense: 'may' })
        : action('use', { subject: noun('score'), object: pair(noun('line', { modifier: 'open', plural: true }), noun('cell', { modifier: 'supported', plural: true })),
          destination: { preposition: 'for', term: noun('color', { modifier: 'both' }) } });
    clause = relate('and', comparison, projected);
  }
  if (choice.reason !== 'prepare' && choice.otherTacticalCells.length) {
    clause = relate('and', clause, action('rank', { subject: drop, state: 'first', destination: { preposition: 'among',
      term: count('drop', choice.otherTacticalCells.length + 1) }, instrument: noun('order', { modifier: 'central' }) }));
  }
  return choiceRationale(`column.${choice.reason}`, clause, { ...choice, lineLength }, evidence, { goal });
}

export interface ControlComparisonFacts {
  command: string; available: readonly string[];
  prior?: { command: string; color: number; from: readonly number[]; to: readonly number[]; displacement: readonly number[] };
}
export function controlComparisonRationale(facts: ControlComparisonFacts, evidence: readonly string[]) {
  const command = input(commandId(facts.command));
  const goal = action('compare', { object: noun('effect', { of: command }) });
  const prior = facts.prior;
  const clause = prior ? relate('so', action('move', { subject: input(commandId(prior.command)),
    object: noun('outline', { ink: prior.color, modifier: 'matching' }), tense: 'past',
    origin: pixel([prior.from[0]!, prior.from[1]!]), destination: { preposition: 'to', term: pixel([prior.to[0]!, prior.to[1]!]) } }),
  action('distinguish', { subject: command, object: noun('effect', { of: noun('control', { modifier: 'other' }) }), tense: 'can' }))
    : relate('and', action('rank', { subject: command, state: 'first', destination: { preposition: 'among', term: count('control', facts.available.length, undefined, 'unmeasured') } }),
      action('require', { subject: noun('comparison', { of: noun('effect', { plural: true }) }), object: noun('return', { of: command }) }));
  return choiceRationale(prior ? 'controls.compare_observed_motion' : 'controls.first_unmeasured', clause, { ...facts }, evidence, { goal });
}

export interface FeedbackChoiceFacts {
  command: string; value: number | null; slots: number; prefix: readonly number[]; candidates: number | null;
  active: boolean; knownSubmission: boolean; worstResidual?: number; evaluatedTrials?: number; continuedPlan?: boolean;
  trial?: readonly number[] | null; revealed?: readonly (number | null)[]; feedbackRows?: unknown;
}
export function feedbackChoiceRationale(facts: FeedbackChoiceFacts, evidence: readonly string[]) {
  // A solver entry must retain its actual candidate count. A missing count is
  // a coverage gap, never evidence for an empty candidate set.
  if (facts.active && facts.value !== null && facts.candidates === null) return undefined;
  const command = input(commandId(facts.command));
  const filled = action('occupy', { subject: count('tile', facts.prefix.length), object: count('slot', facts.slots) });
  let clause: Clause, criterion: string;
  if (facts.value === null) {
    criterion = facts.knownSubmission ? 'feedback.reuse_submission' : 'feedback.test_only_submission_control';
    clause = relate('and', filled, facts.knownSubmission
      ? action('produce', { subject: command, object: noun('feedback', { modifier: 'positional' }), tense: 'past', destination: { preposition: 'for', term: noun('trial', { modifier: 'earlier' }) } })
      : relate('so', action('rank', { subject: command, state: 'first', destination: { preposition: 'among', term: count('command', 1, undefined, 'unaddressed') } }),
        action('test', { subject: command, object: noun('submission'), tense: 'can' })));
  } else if (!facts.active) {
    criterion = 'feedback.distinctive_outline';
    clause = relate('so', action('differ', { subject: noun('outline', { of: noun('tile', { ink: facts.value }) }),
      destination: { preposition: 'from', term: noun('outline', { modifier: 'other', plural: true }) } }),
      action('reveal', { subject: command, object: noun('slot', { modifier: 'active' }), tense: 'can' }));
  } else {
    criterion = facts.candidates === 1 ? 'feedback.unique_answer' : facts.continuedPlan ? 'feedback.preserve_trial' : 'feedback.minimax_trial';
    const compatible = action('fit', { subject: count('answer', facts.candidates!), object: noun('feedback', { modifier: 'observed' }) });
    const preserving = action('match', { subject: noun('prefix', { of: count('tile', facts.prefix.length) }), object: noun('trial', { modifier: 'selected' }) });
    const minimax = facts.worstResidual === undefined ? undefined : action('minimize', { subject: noun('trial', { modifier: 'selected' }),
      object: noun('count', { modifier: 'worst-case', of: count('answer', facts.worstResidual) }),
      ...(facts.evaluatedTrials === undefined ? {} : { destination: { preposition: 'among' as const, term: count('trial', facts.evaluatedTrials, undefined, 'tested') } }) });
    clause = all([compatible, ...(facts.continuedPlan || facts.prefix.length ? [preserving] : []), ...(minimax ? [minimax] : [])]);
  }
  return choiceRationale(criterion, clause, { ...facts }, evidence, { goal: facts.value === null
    ? action('test', { object: noun('submission'), instrument: command })
    : action('fill', { object: noun('slot', { modifier: 'next' }), instrument: command }) });
}

export interface LabeledChoiceFacts {
  models: number; examples: number; label: number; reused: boolean; agreeingLabels?: readonly string[];
  domainComplete?: boolean; robustAgreement?: boolean;
}
export function labeledChoiceRationale(facts: LabeledChoiceFacts, evidence: readonly string[]) {
  const rules = count('rule', facts.models, undefined, 'compatible');
  let clause = relate('and', action('fit', { subject: rules, object: count('example', facts.examples, facts.examples) }),
    action('agree', { subject: rules, destination: { preposition: 'on', term: noun('label', { ink: facts.label }) } }));
  if (facts.reused) clause = relate('and', action('stay', { subject: noun('example', { plural: true }), state: 'unchanged' }), clause);
  return choiceRationale('labels.model_consensus', clause, { ...facts }, evidence,
    { goal: check(action('classify', { subject: noun('label', { ink: facts.label }), object: noun('sequence'), tense: 'can' })) });
}

export interface PatternLaw {
  model?: string; period?: number; quarter_turn_step?: number; support_ranks?: readonly number[];
}
export interface PatternChoiceFacts {
  options: number; missing: number; relation?: string; orbit?: { ink: number; period: number; difference: number };
  laws?: { color_laws?: PatternLaw[]; geometry_laws?: PatternLaw[]; layers?: { palette_value: number; laws: PatternLaw[] }[] };
}
function patternLawClause(law: PatternLaw | undefined, subject: Term): Clause | undefined {
  if (!law) return;
  if (law.model === 'mask_cycle' && law.period) return law.period === 1
    ? action('stay', { subject, state: 'unchanged', destination: { preposition: 'among', term: noun('card', { modifier: 'visible', plural: true }) } })
    : action('repeat', { subject, destination: { preposition: 'every', term: count('card', law.period) } });
  if (law.model === 'rigid_card_rotation' && law.quarter_turn_step !== undefined) {
    const turn = ((law.quarter_turn_step % 4) + 4) % 4;
    return action('rotate', { subject, object: count('turn', turn, undefined, 'quarter'), destination: { preposition: 'between', term: noun('card', { modifier: 'adjacent', plural: true }) } });
  }
  if (law.model === 'center_preserving_solid_rectangle') return action('preserve', { subject, object: noun('center') });
  if (law.model === 'identical_unit_count_on_measured_lattice') return action('match', { subject, object: pair(noun('count', { modifier: 'measured' }), noun('spacing', { modifier: 'measured' })) });
  if (law.model === 'shape_and_enclosed_fill') return action('match', { subject, object: pair(noun('outline', { modifier: 'observed' }), noun('fill', { modifier: 'observed' })) });
}
export function patternChoiceRationale(facts: PatternChoiceFacts, evidence: readonly string[]) {
  const clauses: Clause[] = [];
  for (const layer of facts.laws?.layers ?? []) {
    const clause = patternLawClause(layer.laws[0], noun('shape', { ink: layer.palette_value }));
    if (clause) clauses.push(clause);
  }
  for (const [law, subject] of [[facts.laws?.color_laws?.[0], noun('color')], [facts.laws?.geometry_laws?.[0], noun('shape')]] as const) {
    const clause = patternLawClause(law, subject);
    if (clause) clauses.push(clause);
  }
  if (facts.orbit) clauses.push(action('change', { subject: noun('step', { of: noun('mark', { ink: facts.orbit.ink }) }),
    destination: { preposition: 'by', term: count('position', facts.orbit.difference) }, extent: count('position', facts.orbit.period) }));
  else if (facts.relation === 'local_component_rotations') clauses.push(action('rotate', { subject: noun('shape', { modifier: 'visible', plural: true }),
    destination: { preposition: 'around', term: noun('center', { modifier: 'individual', plural: true }) } }));
  else if (facts.relation === 'interleaved_patterns') clauses.push(action('match', { subject: noun('card', { modifier: 'alternating', plural: true }), object: noun('pattern', { modifier: 'earlier' }) }));
  const unique = action('fit', { subject: count('card', 1, facts.options), object: noun('pattern', { modifier: 'measured' }) });
  clauses.push(unique);
  return choiceRationale('patterns.unique_compatible_option', all(clauses), { ...facts }, evidence,
    { goal: check(action('fill', { subject: noun('card', { modifier: 'selected' }), object: noun('position', { modifier: 'missing' }), tense: 'can' })) });
}

export interface SymbolChoiceFacts {
  instruction: 'select_indicated_symbol' | 'load_indicated_operand' | 'apply_indicated_transformation' | 'deliver_matching_symbol';
  transferred: boolean; value?: number; recipeInput?: boolean; intermediate?: boolean; measuredDiagram?: unknown; target: NativePoint;
}
export function symbolChoiceRationale(facts: SymbolChoiceFacts, evidence: readonly string[]) {
  const symbol = noun('symbol', { ...(facts.value === undefined ? {} : { ink: facts.value }) });
  const point = pixel(facts.target), selected = noun('symbol', { modifier: 'selected', ...(facts.value === undefined ? {} : { ink: facts.value }) });
  let clause: Clause, goal: Clause;
  switch (facts.instruction) {
    case 'select_indicated_symbol':
      goal = action('select', { object: symbol, location: point });
      clause = facts.transferred ? action('need', { subject: noun(facts.recipeInput ? 'recipe' : 'request'), object: symbol,
        destination: { preposition: 'from', term: noun('stock') } })
        : relate('so', action('mark', { subject: noun('guide'), object: symbol, location: point }),
          action('require', { subject: noun('operation'), object: noun('selection'), destination: { preposition: 'before', term: noun('test') } }));
      break;
    case 'load_indicated_operand':
      goal = action('fill', { object: noun('operand', { location: point }), instrument: selected });
      clause = relate('and', action('match', { subject: selected, object: noun('inputValue', { modifier: 'next', of: noun('recipe') }) }),
        action('stay', { subject: noun('slot', { of: noun('operand'), location: point }), state: 'empty' }));
      break;
    case 'apply_indicated_transformation':
      goal = check(action('produce', { subject: noun('recipe'), object: symbol, tense: 'can' }));
      clause = action('match', { subject: noun('inputValue', { modifier: 'loaded', plural: true }), object: noun('recipe', { modifier: 'visible' }) });
      if (facts.intermediate) clause = relate('and', clause, action('need', { subject: noun('recipe', { modifier: 'later' }), object: noun('symbol', { modifier: 'intermediate' }) }));
      break;
    case 'deliver_matching_symbol':
      goal = action('fill', { object: noun('request', { location: point }), instrument: selected });
      clause = relate('so', action('match', { subject: selected, object: noun('request', { modifier: 'open', location: point }) }),
        action('satisfy', { subject: selected, object: noun('request'), tense: 'can', destination: { preposition: 'without', term: noun('operation', { modifier: 'other' }) } }));
  }
  return choiceRationale(`symbols.${facts.instruction}`, clause, { ...facts }, evidence, { goal });
}

export interface SlotChoiceFacts {
  phase: 'measure' | 'distinguish' | 'route'; control: NativePoint; alternatives: number;
  target?: NativePoint; targetInk?: number; distinguishing?: { position: NativePoint; colors: readonly number[] };
  routeLength?: number; targetCount?: number; matchesBefore?: number; matchesAfter?: number;
  movement?: { from: NativePoint; to: NativePoint; ink: number; target: NativePoint; clicks: number };
  necessary?: { target: NativePoint; wanted: number; without: number };
  selection?: { novelAlignment: boolean; axis: number | null; unmeasured: number; order: 'left_then_top';
    covered: readonly (number | null)[]; alternatives: readonly { point: NativePoint; newAlignment: boolean }[] };
  compared?: readonly { key: NativePoint; matching: number; clicks: number | null }[];
  permutations?: unknown; projected?: boolean;
}
export function slotChoiceRationale(facts: SlotChoiceFacts, evidence: readonly string[]) {
  const click = input(6, facts.control);
  let clause: Clause;
  if (facts.phase === 'distinguish' && facts.distinguishing) {
    clause = relate('and', action('fit', { subject: count('arrangement', facts.alternatives), object: noun('return', { modifier: 'earlier' }) }),
      action('predict', { subject: count('arrangement', facts.alternatives), object: count('color', facts.distinguishing.colors.length, undefined, 'different'), location: pixel(facts.distinguishing.position) }));
  } else if (facts.phase === 'measure') {
    const needed = relate('and', action('need', { subject: noun('mark', { location: facts.target && pixel(facts.target) }), object: noun('color', { ink: facts.targetInk }) }),
      action('require', { subject: noun('route', { modifier: 'projected' }), object: noun('effect', { modifier: 'measured', of: click }) }));
    const selection = facts.selection;
    const ranked = selection?.novelAlignment ? action('align', { subject: click, destination: { preposition: 'with',
      term: noun(selection.axis === 0 ? 'column' : 'row', { modifier: 'untested', of: noun('slot', { plural: true }) }) } })
      : selection ? action('rank', { subject: click, state: 'first', destination: { preposition: 'among', term: count('control', selection.unmeasured, undefined, 'untested') },
        instrument: pair(noun('order', { modifier: 'leftmost' }), noun('order', { modifier: 'uppermost' })) }) : undefined;
    clause = ranked ? relate('and', needed, ranked) : needed;
  } else {
    clause = action('match', { subject: noun('route', { modifier: 'shortest' }), object: count('mark', facts.targetCount ?? 0), tense: 'can',
      destination: { preposition: 'within', term: count('click', facts.routeLength ?? 0) } });
    if (facts.compared?.length) {
      const tied = facts.compared.filter(alternative => alternative.clicks === facts.routeLength).length;
      clause = relate('and', clause, tied ? action('rank', { subject: click, state: 'first', destination: { preposition: 'among', term: count('opening', tied + 1, undefined, 'shortest') } })
        : action('find', { subject: noun('search'), object: noun('route'), negative: true, tense: 'past',
          destination: { preposition: 'within', term: count('click', facts.routeLength ?? 0) }, instrument: count('opening', facts.compared.length, undefined, 'other') }));
    }
    if (facts.movement) clause = relate('and', clause, action('move', { subject: click, object: noun('color', { ink: facts.movement.ink }), tense: 'may',
      origin: pixel(facts.movement.from), destination: { preposition: 'to', term: pixel(facts.movement.to) },
      purpose: action('reach', { object: noun('mark', { location: pixel(facts.movement.target) }) }) }));
    if (facts.necessary) clause = relate('because', clause, action('leave', { subject: noun('sequence', { modifier: 'remaining' }),
      object: noun('color', { ink: facts.necessary.without }), tense: 'may', location: pixel(facts.necessary.target),
      destination: { preposition: 'without', term: click } }));
    if (facts.matchesBefore !== undefined && facts.matchesAfter !== undefined && facts.matchesAfter < facts.matchesBefore) clause = relate('and', clause,
      action('reduce', { subject: noun('step', { modifier: 'projected' }), object: noun('match', { plural: true }),
        origin: count('mark', facts.matchesBefore), destination: { preposition: 'to', term: count('mark', facts.matchesAfter) } }));
  }
  return choiceRationale(`slots.${facts.phase}`, clause, { ...facts }, evidence, { goal: facts.phase === 'route'
    ? action('match', { object: noun('slot', { modifier: 'marked', plural: true }), instrument: click })
    : action('test', { object: noun('arrangement', { of: click }), instrument: click }) });
}

const portModifiers = ['upward', 'rightward', 'downward', 'leftward'] as const;
function portsTerm(ports: readonly number[]): Term {
  const terms = ports.map(port => noun('opening', { modifier: portModifiers[port] }));
  return terms.slice(1).reduce((a, b) => pair(a, b), terms[0] ?? count('opening', 0));
}
export interface RadialChoiceFacts {
  point: NativePoint; before: readonly number[]; target: readonly number[]; turn: number | null;
  predicted?: readonly number[]; completesLayout: boolean; projected?: boolean; tileCount: number;
}
export function radialChoiceRationale(facts: RadialChoiceFacts, evidence: readonly string[]) {
  const tile = noun('tile', { location: pixel(facts.point), ...(facts.projected ? { modifier: 'projected' as const } : {}) });
  const mismatch = relate('and', action('have', { subject: tile, object: portsTerm(facts.before) }),
    action('require', { subject: noun('layout', { modifier: 'connected' }), object: portsTerm(facts.target), location: pixel(facts.point) }));
  const effect = facts.turn === null ? action('test', { subject: input(6, facts.point), object: noun('rotation', { modifier: 'unmeasured' }), tense: 'can' })
    : action('supply', { subject: noun('turn', { modifier: facts.turn === 1 ? 'clockwise' : 'counterclockwise' }),
      object: portsTerm(facts.predicted ?? []), tense: 'can' });
  const clause = all([mismatch, effect, ...(facts.completesLayout ? [action('connect', { subject: noun('arrangement', { modifier: 'projected' }), object: count('tile', facts.tileCount, facts.tileCount) })] : [])]);
  return choiceRationale(facts.turn === null ? 'ports.measure_rotation' : 'ports.reuse_rotation', clause, { ...facts }, evidence,
    { goal: action('test', { object: noun('orientation', { of: tile }), instrument: input(6, facts.point) }) });
}
