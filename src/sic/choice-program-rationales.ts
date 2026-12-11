import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, input, noun, pair, relate, sentences, site, type Clause, type Term } from './reasoning-english.ts';

const pixel = (at: readonly number[]) => site(at[0]! + 1, at[1]! + 1, 'pixel');
const command = (ref: string) => input(Number(ref.replace('ACTION', '')));
const sequence = () => noun('sequence', { modifier: 'selected' });

export interface ProgramEffectFacts {
  motion: readonly number[]; resize?: number; turn?: number; hue?: number; ref: string; word?: string;
}
function effectClauses(effect: ProgramEffectFacts, subject: Term): Clause[] {
  const clauses: Clause[] = [];
  const [dx = 0, dy = 0] = effect.motion;
  for (const [distance, modifier] of [[dx, dx < 0 ? 'leftward' : 'rightward'], [dy, dy < 0 ? 'upward' : 'downward']] as const) {
    if (distance) clauses.push(action('move', { subject, object: count('cell', Math.abs(distance), undefined, modifier), tense: 'can' }));
  }
  if (effect.resize) clauses.push(action('change', { subject, object: noun('size', { of: noun('piece') }),
    destination: { preposition: 'by', term: count('cell', effect.resize) }, tense: 'can' }));
  if (effect.turn) clauses.push(action('rotate', { subject, object: noun('piece'), tense: 'can',
    destination: { preposition: 'by', term: count('turn', effect.turn, undefined, 'quarter') } }));
  if (effect.hue !== undefined) clauses.push(action('change', { subject, object: noun('color', { of: noun('piece') }),
    destination: { preposition: 'to', term: noun('color', { ink: effect.hue }) }, tense: 'can' }));
  if (!clauses.length) clauses.push(action('keep', { subject, object: noun('piece'), manner: 'in place', tense: 'can' }));
  return clauses;
}

export interface CodeProgramFacts {
  phase: 'demonstrator' | 'measure' | 'edit' | 'run'; columns: number; program: readonly string[];
  unknown: readonly string[]; wanted?: readonly string[]; exampleIndex?: number; untriedExamples?: readonly number[];
  mainUntried?: boolean; column?: number; bit?: number; remainingEdits?: number; nextOn?: boolean;
  selected?: readonly number[]; effect?: ProgramEffectFacts; waiting?: boolean; effects?: readonly ProgramEffectFacts[];
  target?: readonly number[]; restart?: readonly number[]; goalPose?: { scale: number; rotation: number; hue: number };
  hazard?: { steps: readonly { instruction: number; cells: readonly (readonly number[])[] }[]; ref: string };
  projected?: boolean; routeSelection?: { kind: 'fewest_edits' | 'fewest_runs_then_edits'; edits: number; remainingRuns?: number };
}
export function codeProgramRationale(facts: CodeProgramFacts, evidence: readonly string[]) {
  const clauses: Clause[] = [];
  let criterion: string;
  if (facts.phase === 'demonstrator') {
    criterion = 'code.first_separate_measurement';
    clauses.push(action('rank', { subject: noun('example', { modifier: 'selected' }), state: 'first',
      destination: { preposition: 'among', term: count('example', facts.untriedExamples!.length, undefined, 'untested') } }));
    clauses.push(facts.unknown.length
      ? action('need', { subject: count('instruction', facts.unknown.length, undefined, 'unmeasured'), object: noun('effect', { modifier: 'observed', article: 'a' }) })
      : action('need', { subject: noun('control', { modifier: 'separate' }), object: noun('effect', { modifier: 'observed', article: 'a' }) }));
    clauses.push(action('preserve', { subject: noun('example', { modifier: 'separate' }),
      object: pair(noun('piece', { modifier: 'stationary' }), noun('setting', { modifier: 'current', plural: true })), tense: 'can' }));
  } else if (facts.phase === 'measure') {
    criterion = 'code.unmeasured_sequence';
    clauses.push(action('form', { subject: count('column', facts.columns, undefined, 'visible'), object: noun('sequence') }));
    clauses.push(facts.unknown.length
      ? action('need', { subject: count('instruction', facts.unknown.length, undefined, 'unmeasured'), object: noun('effect', { modifier: 'observed', article: 'a' }) })
      : action('need', { subject: noun('program', { modifier: 'untested' }), object: noun('return', { modifier: 'observed', article: 'a' }) }));
    clauses.push(action('reveal', { subject: noun('run', { modifier: 'current' }), object: noun('effect', { of: noun('instruction', { modifier: 'highlighted' }) }), tense: 'can' }));
  } else {
    criterion = facts.phase === 'edit' ? 'code.prepare_measured_route' : 'code.run_matching_route';
    const destination = facts.restart ? noun('tile', { modifier: 'marked', location: site(facts.restart[0]! + 1, facts.restart[1]! + 1) })
      : noun('destination', { ...(facts.target ? { location: site(facts.target[0]! + 1, facts.target[1]! + 1) } : {}) });
    if (facts.phase === 'edit') {
      clauses.push(action('differ', { subject: noun('setting', { modifier: facts.projected ? 'projected' : 'visible',
        ...(facts.selected ? { location: pixel(facts.selected) } : {}) }), destination: { preposition: 'from', term: noun('pattern', { modifier: 'required' }) } }));
      if (facts.effect) clauses.push(...effectClauses(facts.effect, noun('instruction', { modifier: 'measured' })));
      else if (facts.waiting) clauses.push(action('keep', { subject: noun('instruction', { modifier: 'measured' }), object: noun('piece'), manner: 'in place', extent: count('stage', 1) }));
      clauses.push(relate('so', action('require', { subject: noun('route', { modifier: 'selected' }), object: count('edit', facts.remainingEdits!) }),
        action('rank', { subject: noun('setting', { modifier: 'selected' }), state: 'first',
          destination: { preposition: 'among', term: noun('setting', { modifier: 'different', plural: true }) },
          instrument: noun('boardOrder') })));
    } else {
      clauses.push(action('match', { subject: noun('setting', { modifier: facts.projected ? 'projected' : 'visible', plural: true }), object: sequence() }));
    }
    clauses.push(action('predict', { subject: noun('effect', { modifier: 'measured', plural: true }),
      object: noun('arrival'), destination: { preposition: 'at', term: destination } }));
    if (facts.routeSelection) clauses.push(action('minimize', { subject: sequence(),
      object: facts.routeSelection.kind === 'fewest_runs_then_edits'
        ? pair(noun('count', { of: noun('run', { modifier: 'remaining', plural: true }) }), noun('count', { of: noun('edit', { plural: true }) }))
        : noun('count', { of: noun('edit', { plural: true }) }),
      destination: { preposition: 'among', term: noun('route', { modifier: 'modeled', plural: true }) } }));
    if (facts.goalPose) clauses.push(action('match', { subject: noun('arrival', { modifier: 'projected' }),
      object: pair(noun('size', { of: destination }), pair(noun('orientation', { of: destination }), noun('color', { ink: facts.goalPose.hue }))) }));
    if (facts.hazard) clauses.push(action('avoid', { subject: noun('route', { modifier: 'projected' }),
      object: noun('cell', { modifier: 'blocked', plural: true }), destination: { preposition: 'at', term: count('stage', facts.hazard.steps.length, undefined, 'measured') } }));
  }
  // Partial measurements justify a comparison, never a fabricated list of landings.
  const bound = evidence.length && evidence.every(Boolean) && facts.columns > 0 && facts.program.length === facts.columns;
  const end = facts.restart ?? facts.target;
  if (bound && facts.phase === 'measure' && facts.unknown.length) {
    const expected = relate('when', action('compare', { object: pair(noun('position'), noun('appearance')),
      destination: { preposition: 'with', term: noun('frame', { modifier: 'earlier' }) } }),
      action('change', { subject: noun('column', { modifier: 'highlighted' }) }));
    return choiceRationale(criterion, sentences(...clauses), { ...facts }, evidence, { expected });
  }
  if (bound && facts.phase === 'run' && end?.length === 2 && end.every(v => Number.isSafeInteger(v) && v >= 0)
    && !facts.unknown.length && facts.wanted?.length === facts.columns && facts.wanted.every((word,i) => word === facts.program[i])) {
    const piece = noun('piece'), location = site(end[0]! + 1, end[1]! + 1);
    const expected = sentences(action('follow', { object: piece, destination: { preposition: 'during', term: noun('animation') } }),
      check(relate('and', action('reach', { subject: piece, object: noun('cell', { location }) }),
        facts.restart ? action('stay', { subject: noun('program'), state: 'unchanged' })
          : action('advance', { subject: noun('game') }))));
    return choiceRationale(criterion, sentences(...clauses), { ...facts }, evidence, { expected });
  }
  return choiceRationale(criterion, sentences(...clauses), { ...facts }, evidence);
}

export interface OriginChoiceFacts {
  strategy: string; origin: readonly number[]; target: readonly number[]; instructions: number; placed: boolean;
  ruleCounts: readonly { symbol: string; count: number }[]; word: readonly string[]; attempted: readonly number[];
  rules?: Readonly<Record<string, readonly (readonly (string | number)[])[]>>;
  measuredPorts?: Readonly<Record<string, readonly (readonly number[])[]>>;
  probe?: { width: number; centralDistance: number; candidates: readonly { node: number; rank: number }[] };
  novel?: { support: number; movement: number; alternatives: readonly { origin: number; support: number; movement: number }[] };
  repeat?: { nodes: readonly number[]; blocked: readonly number[]; support?: number; alternatives?: readonly { origin: number; support: number }[] };
  neighbor?: { repellers: readonly number[]; arrivals: readonly number[]; support?: number; alternatives?: readonly { origin: number; support: number }[] };
  reflectedDirection?: number;
}
export function programOriginRationale(facts: OriginChoiceFacts, evidence: readonly string[]) {
  const clauses: Clause[] = [];
  const origin = noun('node', { modifier: 'selected', location: pixel(facts.origin) });
  const target = noun('destination', { modifier: 'marked', location: pixel(facts.target) });
  if (facts.placed) clauses.push(action('occupy', { subject: noun('piece'), object: origin }));
  const fixed = action('stay', { subject: count('instruction', facts.instructions, undefined, 'visible'), state: 'unchanged' });
  let criterion: string;
  if (facts.strategy.includes('compatible_origin')) {
    criterion = facts.placed ? 'origin.confirmed_compatible_start' : 'origin.unique_compatible_start';
    clauses.push(action('agree', { subject: noun('rule', { modifier: 'compatible', plural: true }),
      destination: { preposition: 'on', term: noun('route', { of: target, location: pixel(facts.origin) }) } }));
    if (!facts.placed) clauses.push(action('satisfy', { subject: count('node', 1, undefined, 'untested'), object: noun('rule', { modifier: 'all', plural: true }) }));
    else clauses.push(fixed);
  } else if (facts.repeat) {
    criterion = facts.placed ? 'origin.run_repeat_hypothesis' : 'origin.prepare_repeat_hypothesis';
    clauses.push(relate('when', action('reach', { subject: noun('program'), object: target, tense: 'may' }),
      action('repeat', { subject: count('node', facts.repeat.nodes.length, undefined, 'marked'), object: noun('move', { modifier: 'incoming' }), tense: 'may' })));
    clauses.push(action('reach', { subject: noun('program', { modifier: 'modeled' }), object: target, negative: true,
      destination: { preposition: 'without', term: noun('effect', { modifier: 'repeated' }) } }));
    if (facts.repeat.support !== undefined) clauses.push(action('rank', { subject: origin, state: 'first',
      destination: { preposition: 'by', term: noun('support', { of: count('variant', facts.repeat.support, undefined, 'modeled') }) } }));
  } else if (facts.neighbor) {
    criterion = facts.placed ? 'origin.run_neighbor_hypothesis' : 'origin.prepare_neighbor_hypothesis';
    clauses.push(relate('when', action('reach', { subject: noun('program'), object: target, tense: 'may' }),
      action('redirect', { subject: count('mark', facts.neighbor.repellers.length, undefined, 'neighboring'), object: noun('piece'), tense: 'may' })));
    clauses.push(action('reach', { subject: noun('program', { modifier: 'modeled' }), object: target, negative: true,
      destination: { preposition: 'without', term: noun('effect', { of: noun('neighbor', { plural: true }) }) } }));
    if (facts.neighbor.support !== undefined) clauses.push(action('rank', { subject: origin, state: 'first',
      destination: { preposition: 'by', term: noun('support', { of: count('variant', facts.neighbor.support, undefined, 'modeled') }) } }));
  } else if (facts.novel) {
    criterion = 'origin.isolate_new_instruction';
    clauses.push(action('need', { subject: count('instruction', 1, undefined, 'unmeasured'), object: noun('effect', { modifier: 'observed' }) }));
    clauses.push(action('minimize', { subject: origin, object: noun('count', { of: count('node', facts.novel.movement, undefined, 'other') }),
      destination: { preposition: 'among', term: count('origin', facts.novel.alternatives.length, undefined, 'tested') } }));
    clauses.push(action('support', { subject: count('hypothesis', facts.novel.support), object: noun('route', { of: target }) }));
  } else if (facts.probe) {
    criterion = 'origin.central_measurement_site';
    clauses.push(action('occupy', { subject: origin, object: noun('band', { modifier: 'widest', of: count('node', facts.probe.width) }) }));
    clauses.push(action('rank', { subject: origin, state: 'first', destination: { preposition: 'among', term: count('node', facts.probe.candidates.length, undefined, 'untested') },
      instrument: noun('distance', { of: noun('center', { of: noun('band', { modifier: 'intermediate' }) }) }) }));
    clauses.push(action('reveal', { subject: noun('placement', { modifier: 'central' }), object: noun('effect', { of: noun('instruction', { plural: true }) }), tense: 'can' }));
  } else {
    criterion = 'origin.confirmed_measurement_start';
    clauses.push(fixed);
    clauses.push(action('need', { subject: noun('instruction', { modifier: 'unmeasured', plural: true }), object: noun('return', { modifier: 'observed' }) }));
  }
  return choiceRationale(criterion, sentences(...clauses), { ...facts }, evidence);
}

export interface ParallelPrefixFacts {
  command: string; glyph: string; previous: readonly number[]; projected: readonly number[];
  lengths: readonly number[]; affected: readonly number[]; resets: number; routeLength: number;
  exploredStates: number; available: readonly string[];
}
export function parallelPrefixRationale(facts: ParallelPrefixFacts, evidence: readonly string[]) {
  const clauses: Clause[] = [action('produce', { subject: command(facts.command), object: noun('symbol', { modifier: 'required' }), tense: 'past' }),
    action('match', { subject: noun('symbol', { modifier: 'measured' }), object: noun('symbol', { modifier: 'next', of: count('row', facts.affected.length) }) })];
  clauses.push(relate(facts.resets ? 'while' : 'and', action('complete', { subject: count('command', facts.routeLength, undefined, 'planned'),
    object: count('row', facts.lengths.length, facts.lengths.length), tense: 'can' }), facts.resets
    ? action('lose', { subject: count('row', facts.resets, undefined, 'conflicting'), object: noun('prefix', { modifier: 'earlier' }), tense: 'may' })
    : action('preserve', { subject: command(facts.command), object: noun('prefix', { modifier: 'other', plural: true }), tense: 'can' })));
  clauses.push(action('minimize', { subject: noun('route', { modifier: 'selected' }),
    object: noun('count', { of: noun('command', { plural: true }) }),
    destination: { preposition: 'among', term: noun('route', { modifier: 'tested', plural: true }) } }));
  return choiceRationale(facts.resets ? 'prefixes.complete_despite_reset' : 'prefixes.preserve_other_progress', sentences(...clauses), { ...facts }, evidence);
}

export interface CollectionEditFacts {
  strategy: 'remove_marked_member' | 'insert_marked_contribution' | 'run_edited_collection';
  layers: readonly number[]; markedMember?: number; markedContribution?: number;
  markedMembers: number; markedControls: number; command: string; runControls: number; confirmedEdit?: string;
}
export function collectionEditRationale(facts: CollectionEditFacts, evidence: readonly string[]) {
  const clauses: Clause[] = [];
  if (facts.strategy === 'remove_marked_member') {
    clauses.push(action('carry', { subject: noun('layer', { ink: facts.markedMember }), object: noun('mark') }));
    clauses.push(action('carry', { subject: noun('control', { modifier: 'separate', ink: facts.markedContribution }), object: noun('mark') }));
    clauses.push(relate('so', action('rank', { subject: noun('layer', { modifier: 'marked' }), state: 'first',
      destination: { preposition: 'before', term: noun('contribution', { modifier: 'marked' }) } }),
      check(action('remove', { subject: noun('click'), object: count('layer', 1, facts.layers.length) }))));
  } else if (facts.strategy === 'insert_marked_contribution') {
    clauses.push(action('carry', { subject: count('layer', facts.markedMembers), object: noun('mark', { article: 'a' }) }));
    clauses.push(action('carry', { subject: noun('control', { modifier: 'separate', ink: facts.markedContribution }), object: noun('mark') }));
    clauses.push(check(action('insert', { subject: noun('control', { modifier: 'marked' }), object: count('layer', 1),
      destination: { preposition: 'into', term: noun('sequence', { of: count('layer', facts.layers.length) }) } })));
  } else {
    clauses.push(action('match', { subject: noun('edit', { modifier: 'earlier' }), object: noun('prediction'), tense: 'past' }));
    clauses.push(action('disappear', { subject: noun('mark', { modifier: 'all', plural: true }), tense: 'past' }));
    clauses.push(relate('so', action('rank', { subject: command(facts.command), state: 'first',
      destination: { preposition: 'among', term: count('command', facts.runControls, undefined, 'unaddressed') } }),
      action('reveal', { subject: command(facts.command), object: noun('effect', { of: noun('sequence', { modifier: 'edited' }) }), tense: 'can' })));
  }
  return choiceRationale('collection.' + facts.strategy, sentences(...clauses), { ...facts }, evidence);
}

export interface ComposedProgramFacts {
  kind: string; edit: boolean; word: readonly number[]; layersBefore: number; affectedStacks: number;
  measuredMove?: readonly number[]; interaction: boolean; prepareReturnProbe?: boolean; respondentProbe?: boolean;
  contact?: { destination: readonly number[]; pending: boolean }; markedTerrain?: number;
  round?: { base: readonly number[]; initialLayers: number; minimumReduction: number; editCount: number };
  respondentForecasts?: number; editsBeforeRun?: number; remainingLayers?: readonly number[];
  cost?: { edits: number; runs: number; deadlineReached: boolean };
  alternatives?: readonly { checked: number; cost: { edits: number; runs: number } | null }[];
}
export function composedProgramRationale(facts: ComposedProgramFacts, evidence: readonly string[]) {
  const clauses: Clause[] = [];
  let criterion: string;
  if (facts.kind === 'bind_program_bearer') {
    criterion = 'program.identify_bearer';
    clauses.push(action('stay', { subject: noun('sequence'), state: 'empty' }));
    clauses.push(action('produce', { subject: noun('control', { modifier: 'selected' }), object: noun('movement', { modifier: 'measured' }), tense: 'past' }));
    clauses.push(action('identify', { subject: noun('mark', { of: noun('instruction', { modifier: 'known' }) }), object: noun('stack', { of: noun('program') }), tense: 'can' }));
  } else if (facts.prepareReturnProbe || facts.respondentProbe) {
    criterion = facts.edit ? 'program.prepare_return_probe' : 'program.run_return_probe';
    clauses.push(action('cancel', { subject: count('move', 2, undefined, 'opposite'), object: noun('displacement', { of: noun('stack', { modifier: 'controlled' }) }) }));
    clauses.push(relate('while', action('preserve', { subject: noun('run'), object: noun('access', { of: noun('edit', { plural: true }) }), tense: 'can' }),
      action('reveal', { subject: noun('run'), object: noun('response', { of: count('stack', facts.affectedStacks, undefined, 'other') }), tense: 'can' })));
  } else if (facts.contact) {
    criterion = facts.edit ? 'program.prepare_unfamiliar_contact' : 'program.test_unfamiliar_contact';
    if (facts.edit) clauses.push(action('stop', { subject: noun('program', { modifier: 'current' }),
      destination: { preposition: 'before', term: noun('contact', { modifier: 'planned' }) }, tense: 'may' }));
    clauses.push(relate('so', action('prepare', { subject: sequence(), object: noun('contact', { of: noun('stack', { modifier: 'neighboring' }), location: pixel(facts.contact.destination) }) }),
      check(action('move', { subject: noun('instruction', { modifier: facts.contact.pending ? 'unmeasured' : 'selected' }),
        object: noun('stack', { modifier: 'neighboring' }), destination: { preposition: 'toward', term: noun('tile', { modifier: 'unmeasured', location: pixel(facts.contact.destination) }) } }))));
  } else if (facts.round) {
    criterion = facts.edit ? 'program.prepare_maximum_guaranteed_reduction' : 'program.run_guaranteed_reduction';
    clauses.push(action('minimize', { subject: sequence(), object: noun('count', { modifier: 'worst-case', of: noun('layer', { modifier: 'remaining', plural: true }) }),
      destination: { preposition: 'among', term: noun('sequence', { modifier: 'tested', plural: true }) } }));
    clauses.push(action('leave', { subject: noun('forecast', { modifier: 'worst-case' }),
      object: count('layer', facts.round.initialLayers - facts.round.minimumReduction, facts.round.initialLayers, 'remaining') }));
    clauses.push(action('return', { subject: noun('stack', { modifier: 'controlled' }),
      destination: { preposition: 'to', term: noun('site', { of: noun('edit', { plural: true }), location: pixel(facts.round.base) }) }, tense: 'may' }));
  } else if (facts.markedTerrain) {
    criterion = facts.edit ? 'program.prepare_supported_contact' : 'program.compare_unmeasured_surfaces';
    clauses.push(action('preserve', { subject: noun('route', { modifier: 'projected' }), object: noun('support', { modifier: 'measured', of: noun('stack', { modifier: 'controlled' }) }) }));
    clauses.push(action('approach', { subject: noun('stack', { modifier: 'other' }), object: count('tile', facts.markedTerrain, undefined, 'unmeasured'), tense: 'may' }));
  } else if (facts.kind === 'remove_program_operator') {
    criterion = 'program.preserve_shared_suffix';
    clauses.push(action('differ', { subject: noun('instruction', { modifier: 'top' }), destination: { preposition: 'from', term: noun('sequence', { modifier: 'required' }) } }));
    clauses.push(action('preserve', { subject: noun('edit', { modifier: 'selected' }), object: noun('instruction', { modifier: 'shared', plural: true }) }));
  } else if (facts.respondentForecasts) {
    criterion = 'program.run_supported_respondent_forecast';
    clauses.push(action('match', { subject: noun('sequence', { modifier: 'visible' }), object: noun('sequence', { modifier: 'planned' }) }));
    clauses.push(action('support', { subject: noun('response', { modifier: 'observed', plural: true }),
      object: count('forecast', facts.respondentForecasts, undefined, 'remaining') }));
  } else {
    criterion = facts.edit ? 'program.prepare_stack_reduction' : 'program.run_stack_reduction';
    if (facts.edit) clauses.push(facts.interaction
      ? action('reduce', { subject: noun('instruction', { modifier: 'measured' }), object: noun('stack', { modifier: 'neighboring' }),
        destination: { preposition: 'on', term: noun('contact') }, tense: 'can' })
      : relate('to', action('move', { subject: noun('instruction', { modifier: 'measured' }), object: noun('stack', { modifier: 'controlled' }), tense: 'can' }),
        action('approach', { object: noun('stack', { modifier: 'neighboring' }) })));
    else clauses.push(action('need', { subject: noun('sequence', { modifier: 'visible' }), object: count('edit', 0) }));
    clauses.push(action('reduce', { subject: noun('program', { modifier: 'projected' }), object: count('stack', facts.affectedStacks, undefined, 'neighboring'), tense: 'can' }));
  }
  if (facts.edit && facts.editsBeforeRun !== undefined) clauses.push(action('require', { subject: noun('run', { modifier: 'next' }), object: count('edit', facts.editsBeforeRun, undefined, 'remaining') }));
  if (facts.cost) {
    clauses.push(action('need', { subject: sequence(), object: pair(count('edit', facts.cost.edits), count('run', facts.cost.runs)) }));
    clauses.push(action('rank', { subject: sequence(), state: 'first', destination: { preposition: 'among', term: noun('sequence', { modifier: 'tested', plural: true }) },
      instrument: noun('cost', { of: noun('command', { modifier: 'total', plural: true }) }) }));
    const sameTotal = facts.alternatives?.some(({ cost }) => cost && cost.edits + cost.runs === facts.cost!.edits + facts.cost!.runs);
    if (sameTotal) clauses.push(action('minimize', { subject: sequence(), object: noun('count', { of: noun('edit', { plural: true }) }),
      destination: { preposition: 'among', term: noun('sequence', { modifier: 'matching', plural: true, of: noun('cost') }) } }));
    const failed = facts.alternatives?.filter(({ cost }) => !cost).length ?? 0;
    if (failed) clauses.push(action('find', { subject: noun('search'), object: noun('reduction', { modifier: 'complete' }), negative: true, tense: 'past',
      destination: { preposition: 'for', term: count('option', failed, undefined, 'other') } }));
    if (facts.cost.deadlineReached) clauses.push(action('reach', { subject: noun('search'), object: noun('limit'), tense: 'past' }));
  }
  if (!facts.edit && evidence.length && evidence.every(Boolean) && facts.word.length) {
    const stack = noun('stack', { modifier: 'controlled' });
    const follow = action('follow', { object: noun('stack', { modifier: 'other', plural: true }),
      destination: { preposition: 'during', term: noun('animation') } });
    let expected: Clause | undefined;
    if (criterion === 'program.run_return_probe') expected = sentences(follow,
      check(action('return', { subject: stack, destination: { preposition: 'to', term: noun('position', { modifier: 'initial' }) } })));
    if (criterion === 'program.test_unfamiliar_contact' && facts.contact?.destination.length === 2
      && facts.contact.destination.every(v => Number.isFinite(v) && v >= 0)) {
      const neighbor = noun('stack', { modifier: 'neighboring' });
      const tile = noun('tile', { modifier: 'unmeasured', location: pixel(facts.contact.destination) });
      expected = sentences(action('follow', { object: neighbor, destination: { preposition: 'during', term: noun('animation') } }),
        check(action('move', { subject: { kind: 'such', value: 'it' }, destination: { preposition: 'toward', term: tile } })));
    }
    if (criterion === 'program.run_supported_respondent_forecast' && facts.remainingLayers?.length
      && facts.remainingLayers.every(n => Number.isSafeInteger(n) && n >= 0))
      expected = sentences(follow, check(action('remain', { subject: count('layer', facts.remainingLayers.reduce((a,b) => a+b, 0)),
        destination: { preposition: 'after', term: noun('run') } })));
    if (expected) return choiceRationale(criterion, sentences(...clauses), { ...facts }, evidence, { expected });
  }
  return choiceRationale(criterion, sentences(...clauses), { ...facts }, evidence);
}
