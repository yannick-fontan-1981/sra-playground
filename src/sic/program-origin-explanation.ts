import type { NativeBox, NativeObservation, NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import { fixedActive, fixedFill, measureFixedScene } from '../logos-engine/v6-fixed-origin.ts';
import { publicCompletionFrames } from './observed-role-completion.ts';
import { choiceRationale } from './choice-rationale.ts';
import type { OriginChoiceFacts } from './choice-program-rationales.ts';
import { action, check, count, input, noun, pair, reference, relate, sentences, site, such, termList, type Clause } from './reasoning-english.ts';

export interface ProgramOriginFacts extends OriginChoiceFacts {
  readonly nodes: readonly NativePoint[];
  readonly instructionBoxes: readonly NativeBox[];
  readonly launch: number;
}
const pixel = (point: readonly number[]) => site(point[0]! + 1, point[1]! + 1, 'pixel');
const node = (point: readonly number[]) => noun('node', { location: pixel(point) });
const target = (point: readonly number[]) => noun('destination', { modifier: 'marked', location: pixel(point) });
const marks = (indexes: readonly number[], facts: ProgramOriginFacts) =>
  termList(...indexes.map(index => noun('mark', { location: pixel(facts.nodes[index]!) })));
const piece = () => noun('piece');
const displayed = (total: number) => count('instruction', total, undefined, 'displayed');
const instructionShapes = (total: number) => noun('shape', { plural: true, of: displayed(total) });

/** Read the branch's retained facts before execution. No English string or
 * eventual success is used to reconstruct the choice. */
export function programOriginExplanation(facts: ProgramOriginFacts, evidence: readonly string[]) {
  const start = node(facts.origin), destination = target(facts.target), clauses: Clause[] = [];
  const unknown = facts.word.findIndex(symbol => !facts.ruleCounts.some(rule => rule.symbol === symbol && rule.count > 0));
  let criterion: string;
  if (facts.placed) clauses.push(action('occupy', { subject: piece(), object: start }));
  if (facts.strategy.includes('compatible_origin')) {
    criterion = facts.placed ? 'origin.confirmed_compatible_start' : 'origin.unique_compatible_start';
    clauses.push(action('predict', { subject: noun('rule', { modifier: 'retained', plural: true }),
      content: action('reach', { subject: piece(), object: destination, origin: pixel(facts.origin) }) }));
    if (!facts.placed) clauses.push(action('satisfy', { subject: count('node', 1, undefined, 'untested'),
      object: noun('rule', { modifier: 'all', plural: true }) }));
  } else if (facts.repeat || facts.neighbor) {
    const repeat = facts.repeat;
    criterion = repeat ? (facts.placed ? 'origin.run_repeat_hypothesis' : 'origin.prepare_repeat_hypothesis')
      : (facts.placed ? 'origin.run_neighbor_hypothesis' : 'origin.prepare_neighbor_hypothesis');
    const indexes = repeat?.nodes ?? facts.neighbor!.repellers;
    const hypothesis = repeat
      ? action('repeat', { subject: marks(indexes, facts), object: noun('move', { modifier: 'incoming' }) })
      : action('redirect', { subject: marks(indexes, facts), object: piece() });
    clauses.push(relate('if', action('reach', { subject: piece(), object: destination, origin: pixel(facts.origin), tense: 'may' }), hypothesis));
    clauses.push(action('reach', { subject: noun('program', { modifier: 'modeled' }), object: destination, negative: true,
      destination: { preposition: 'without', term: noun('effect', { modifier: 'possible' }) } }));
    const support = repeat?.support ?? facts.neighbor?.support;
    if (support !== undefined) clauses.push(action('support', { subject: count('variant', support, undefined, 'modeled'), object: start }));
  } else if (facts.novel) {
    criterion = 'origin.isolate_new_instruction';
    if (unknown >= 0) clauses.push(action('be', { subject: noun('effect', { of: reference('step', unknown + 1) }), state: 'unknown' }));
    clauses.push(action('minimize', { subject: noun('placement', { location: pixel(facts.origin) }),
      object: noun('count', { of: count('node', facts.novel.movement, undefined, 'other') }),
      destination: { preposition: 'among', term: count('origin', facts.novel.alternatives.length, undefined, 'modeled') } }));
    clauses.push(action('predict', { subject: count('hypothesis', facts.novel.support),
      content: action('reach', { subject: piece(), object: destination, origin: pixel(facts.origin) }) }));
  } else if (facts.probe) {
    criterion = 'origin.central_measurement_site';
    clauses.push(action('be', { subject: noun('placement', { location: pixel(facts.origin) }),
      object: noun('candidate', { modifier: 'nearest' }), destination: { preposition: 'to', term: noun('center', { of: noun('band') }) } }));
    clauses.push(action('contain', { subject: noun('band', { modifier: 'widest', of: noun('node', { modifier: 'intermediate', plural: true }) }),
      object: count('node', facts.probe.width) }));
    clauses.push(action('reveal', { subject: noun('placement', { location: pixel(facts.origin) }),
      object: noun('effect', { of: noun('instruction', { modifier: 'displayed', plural: true }) }), tense: 'can' }));
    clauses.push(action('have', { subject: start, object: noun('trial', { modifier: 'earlier', article: 'no' }) }));
  } else {
    criterion = 'origin.confirmed_measurement_start';
    if (unknown >= 0) clauses.push(action('be', { subject: noun('effect', { of: reference('step', unknown + 1) }), state: 'unknown' }));
    clauses.push(action('use', { subject: such('SIC'), object: input(facts.launch),
      purpose: action('measure', { object: noun('position', { of: piece() }),
        destination: { preposition: 'after', term: noun('instruction', { article: 'each', modifier: 'highlighted' }) } }) }));
  }
  if (facts.placed) clauses.push(action('stay', { subject: instructionShapes(facts.instructions), state: 'unchanged' }));
  const expected = facts.placed
    ? sentences(action('compare', { object: pair(noun('instruction', { modifier: 'highlighted' }), noun('position', { of: piece() })) }),
        ...(facts.strategy.includes('compatible_origin') || facts.repeat || facts.neighbor
          ? [check(action('reach', { subject: piece(), object: destination }))] : []))
    : sentences(check(action('appear', { subject: piece(), location: pixel(facts.origin) }), 'that'),
        check(action('stay', { subject: instructionShapes(facts.instructions), state: 'unchanged' }), 'that'),
        check(action('stay', { subject: noun('node', { modifier: 'other', plural: true }), state: 'unchanged' }), 'that'));
  return choiceRationale(criterion, sentences(...clauses), { ...facts }, evidence, { expected });
}

interface Layout {
  readonly nodes: number[][]; readonly boxes: number[][]; readonly word: string[]; readonly common_fill: number;
}
export interface ProgramOriginReturn {
  readonly [key: string]: unknown;
  readonly schema: 'sic.program-origin-return.v1';
  readonly beforeRef: string; readonly afterRef: string;
  readonly phase: 'placement' | 'run';
  readonly origin: NativePoint; readonly target: NativePoint;
  readonly instructions: number; readonly launch: number;
  readonly completedLevel: number | null;
  readonly placement?: { readonly color: number | null; readonly confirmed: boolean;
    readonly instructionsUnchanged: boolean; readonly otherNodesUnchanged: boolean };
  readonly moves: readonly { readonly instruction: number; readonly from: NativePoint; readonly to: NativePoint; readonly frame: number }[];
  readonly destinationWitness: { readonly frame: number; readonly instruction: number } | null;
  readonly settledPosition: NativePoint | null;
}
const center = (bounds: readonly number[]): NativePoint => [Math.floor((bounds[0]! + bounds[2]!) / 2), Math.floor((bounds[1]! + bounds[3]!) / 2)];
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const safeRaster = (rows: NativeRows, layout: Layout) => Array.isArray(rows) && rows.length > 0
  && rows.every(row => Array.isArray(row) && row.length === rows[0]!.length && row.every(Number.isFinite))
  && [...layout.nodes, ...layout.boxes].every(([l, t, r, b]) => l! >= 0 && t! >= 0 && r! < rows[0]!.length && b! < rows.length);
function sameLayout(rows: NativeRows, layout: Layout): boolean {
  if (!safeRaster(rows, layout)) return false;
  const found = measureFixedScene(rows) as Layout | null;
  return !!found && same(found.nodes, layout.nodes) && same(found.boxes, layout.boxes) && same(found.word, layout.word);
}

/** Measure on public frames only. An official transition cannot turn pixels
 * from the next board into a placement or destination witness. */
export function measureProgramOriginReturn(args: { layout: Layout; origin: number; target: number; color: number | null; launch: number;
  before: NativeObservation; after: NativeObservation; first: NativeRows; second: NativeRows; frames: readonly NativeRows[] }): ProgramOriginReturn {
  const { layout, origin, target: goal, color, launch, before, after, second, frames } = args;
  const won = after.levels_completed > before.levels_completed;
  const sameBoard = before.level_epoch === after.level_epoch && before.state === after.state && !won;
  const base = { schema: 'sic.program-origin-return.v1' as const, beforeRef: before.observation_ref, afterRef: after.observation_ref,
    origin: center(layout.nodes[origin]!), target: center(layout.nodes[goal]!), instructions: layout.word.length, launch,
    completedLevel: won ? before.level_epoch : null };
  if (color === null) {
    const readable = sameBoard && safeRaster(args.first, layout) && safeRaster(second, layout);
    const instructionsUnchanged = readable && sameLayout(second, layout);
    const otherNodesUnchanged = readable && layout.nodes.every((bounds, index) => index === origin
      || fixedFill(args.first, bounds) === fixedFill(second, bounds));
    const observedColor = readable ? fixedFill(second, layout.nodes[origin]!) as number | null : null;
    const changed = observedColor !== null && observedColor !== fixedFill(args.first, layout.nodes[origin]!);
    return { ...base, phase: 'placement', placement: { color: observedColor,
      confirmed: changed && instructionsUnchanged && otherNodesUnchanged, instructionsUnchanged, otherNodesUnchanged },
      moves: [], destinationWitness: null, settledPosition: null };
  }
  if (!sameBoard && !won) return { ...base, phase: 'run', moves: [], destinationWitness: null, settledPosition: null };
  const allowed = won ? new Set(publicCompletionFrames(before, after, second, frames)) : null;
  const traced = frames.flatMap((frame, index) => {
    if ((allowed && !allowed.has(frame)) || !sameLayout(frame, layout)) return [];
    const occupied = layout.nodes.flatMap((bounds, siteIndex) => fixedFill(frame, bounds) === color ? [siteIndex] : []);
    const active = fixedActive(frame, layout) as number | null;
    return occupied.length === 1 && active !== null ? [{ instruction: active + 1, node: occupied[0]!, frame: index + 1 }] : [];
  });
  const moves: ProgramOriginReturn['moves'][number][] = [];
  let previous = origin;
  for (let instruction = 1; instruction <= layout.word.length; instruction++) {
    const result = traced.filter(entry => entry.instruction === instruction).at(-1);
    if (!result) break;
    moves.push({ instruction, from: center(layout.nodes[previous]!), to: center(layout.nodes[result.node]!), frame: result.frame });
    previous = result.node;
  }
  const destination = traced.find(entry => entry.instruction === layout.word.length && entry.node === goal);
  const settled = sameBoard && sameLayout(second, layout)
    ? layout.nodes.flatMap((bounds, index) => fixedFill(second, bounds) === color ? [index] : []) : [];
  return { ...base, phase: 'run', moves, destinationWitness: destination
    ? { instruction: destination.instruction, frame: destination.frame } : null,
    settledPosition: settled.length === 1 ? center(layout.nodes[settled[0]!]!) : null };
}

const point = (v: unknown): v is NativePoint => Array.isArray(v) && v.length === 2
  && v.every(n => Number.isSafeInteger(n) && n >= 0 && n < 64);
export function readProgramOriginReturn(value: unknown, beforeRef: string, afterRef: string): ProgramOriginReturn | undefined {
  if (!value || typeof value !== 'object') return;
  const f = value as ProgramOriginReturn;
  if (f.schema !== 'sic.program-origin-return.v1' || f.beforeRef !== beforeRef || f.afterRef !== afterRef
    || !point(f.origin) || !point(f.target) || (f.settledPosition !== null && !point(f.settledPosition))
    || !Number.isSafeInteger(f.instructions) || f.instructions < 1
    || !Number.isSafeInteger(f.launch) || f.launch < 1 || f.launch > 5
    || (f.completedLevel !== null && (!Number.isSafeInteger(f.completedLevel) || f.completedLevel < 1))
    || !Array.isArray(f.moves) || f.moves.length > f.instructions || !f.moves.every((move, i) => move && typeof move === 'object'
      && move.instruction === i + 1 && point(move.from) && point(move.to)
      && same(move.from, i ? f.moves[i - 1]!.to : f.origin)
      && Number.isSafeInteger(move.frame) && move.frame > 0 && (!i || move.frame >= f.moves[i - 1]!.frame))) return;
  if (f.phase === 'placement') {
    const p = f.placement;
    if (!p || typeof p.confirmed !== 'boolean' || typeof p.instructionsUnchanged !== 'boolean'
      || typeof p.otherNodesUnchanged !== 'boolean' || (p.color !== null && (!Number.isSafeInteger(p.color) || p.color < 0))
      || (p.confirmed && (p.color === null || !p.instructionsUnchanged || !p.otherNodesUnchanged))
      || f.moves.length || f.destinationWitness !== null) return;
  } else if (f.phase !== 'run' || f.placement !== undefined) return;
  if (f.destinationWitness !== null && (!f.destinationWitness || f.destinationWitness.instruction !== f.instructions
    || !Number.isSafeInteger(f.destinationWitness.frame) || f.destinationWitness.frame < 1)) return;
  return f;
}

/** Candidate Observed for common integration. It is intentionally not installed
 * in the shared resolution renderer by this lot. */
export function composeProgramOriginReturn(f: ProgramOriginReturn): Clause {
  const clauses: Clause[] = [];
  if (f.phase === 'placement') {
    const p = f.placement!;
    clauses.push(p.confirmed ? action('appear', { subject: noun('piece', { ink: p.color! }), location: pixel(f.origin), tense: 'past' })
      : action('confirm', { subject: noun('return'), object: noun('placement', { location: pixel(f.origin) }), tense: 'past', negative: true }));
    if (p.instructionsUnchanged) clauses.push(action('stay', {
      subject: instructionShapes(f.instructions), state: 'unchanged', tense: 'past' }));
    if (p.otherNodesUnchanged) clauses.push(action('stay', {
      subject: noun('node', { modifier: 'other', plural: true }), state: 'unchanged', tense: 'past' }));
    if (p.confirmed) clauses.push(action('allow', { subject: noun('placement', { modifier: 'confirmed' }),
      object: noun('run', { of: noun('program', { modifier: 'displayed' }) }), instrument: input(f.launch) }));
  } else {
    const first = f.moves[0];
    if (first) clauses.push(relate('while', same(first.from, first.to)
      ? action('stay', { subject: piece(), location: pixel(first.from), tense: 'past' })
      : action('move', { subject: piece(), origin: pixel(first.from), destination: { preposition: 'to', term: pixel(first.to) }, tense: 'past' }),
      action('be', { subject: noun('instruction', { modifier: 'first' }), state: 'active', tense: 'past' })));
    if (f.moves.length) clauses.push(action('measure', { subject: such('SIC'),
      object: count('position', f.moves.length), destination: { preposition: 'for', term: displayed(f.instructions) }, tense: 'past' }));
    else clauses.push(action('identify', { subject: noun('return'), object: noun('position', { of: piece() }),
      destination: { preposition: 'during', term: noun('instruction', { modifier: 'first' }) }, negative: true, tense: 'past' }));
    if (f.settledPosition) {
      clauses.push(action('show', { subject: noun('board', { modifier: 'settled' }),
        content: action('occupy', { subject: piece(), object: node(f.settledPosition) }), tense: 'past' }));
      if (!same(f.settledPosition, f.target)) clauses.push(action('match', { subject: noun('position', { modifier: 'final', location: pixel(f.settledPosition) }),
        object: target(f.target), negative: true, tense: 'past' }));
    } else if (f.completedLevel === null) clauses.push(action('identify', { subject: noun('return'),
      object: noun('position', { modifier: 'unique', of: piece() }),
      destination: { preposition: 'on', term: noun('board', { modifier: 'settled' }) }, negative: true, tense: 'past' }));
    if (f.destinationWitness) clauses.push(relate('while', action('reach', { subject: piece(), object: target(f.target), tense: 'past' }),
      action('be', { subject: noun('instruction', { modifier: 'last' }), state: 'active', tense: 'past' })));
    else if (f.completedLevel !== null) clauses.push(action('confirm', { subject: noun('animation'), object: noun('arrival', { of: target(f.target) }), negative: true, tense: 'past' }));
    if (f.completedLevel === null && f.moves.length) clauses.push(action('compare', { subject: such('SIC'), object: noun('effect', { modifier: 'possible', plural: true }), tense: 'can' }));
  }
  if (f.completedLevel !== null) clauses.push(action('complete', { subject: such('SIC'), object: reference('level', f.completedLevel), tense: 'past' }));
  return sentences(...clauses);
}
