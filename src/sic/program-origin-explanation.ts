import type { NativeBox, NativeObservation, NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import { fixedActive, fixedFill, measureFixedScene } from '../logos-engine/v6-fixed-origin.ts';
import { publicCompletionFrames } from './observed-role-completion.ts';
import { choiceRationale } from './choice-rationale.ts';
import type { OriginChoiceFacts } from './choice-program-rationales.ts';
import { action, check, count, input, noun, pair, reference, relate, sentences, site, such, termList, type Clause } from './reasoning-english.ts';

export interface StartComparison {
  readonly compatible: readonly number[];
  readonly path?: readonly (readonly number[])[];
  readonly loops?: readonly (readonly number[])[];
  readonly stationaryPrefix?: number;
  readonly measuredBy?: string;
}
export interface ProgramTrial {
  readonly beforeRef: string;
  readonly afterRef: string;
  readonly origin: number;
  readonly samples: Readonly<Record<string, readonly (readonly [number, number])[]>>;
  readonly moves: ProgramOriginReturn['moves'];
  interruption?: { node: number; fill: number };
}
export interface ProgramOriginFacts extends OriginChoiceFacts {
  readonly previousTrial?: ProgramTrial;
  readonly comparison?: StartComparison;
  probe?: NonNullable<OriginChoiceFacts['probe']> & { band?: readonly number[]; marked?: readonly number[] };
  readonly nodes: readonly NativePoint[];
  readonly instructionBoxes: readonly NativeBox[];
  readonly launch: number;
}
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const pixel = (point: readonly number[]) => site(point[0]! + 1, point[1]! + 1, 'pixel');
const node = (point: readonly number[]) => noun('node', { location: pixel(point) });
const target = (point: readonly number[]) => noun('destination', { modifier: 'marked', location: pixel(point) });
const marks = (indexes: readonly number[], facts: ProgramOriginFacts) =>
  termList(...indexes.map(index => noun('mark', { location: pixel(facts.nodes[index]!) })));
const piece = () => noun('piece');
const displayed = (total: number) => count('instruction', total, undefined, 'displayed');
const instructionShapes = (total: number) => noun('shape', { plural: true, of: displayed(total) });

// Match the observations used for fitting to the separately measured public
// frames. A projection, or the next command's outcome, cannot supply this link.
function trialEvidence(f: ProgramOriginFacts, refs: readonly string[]) {
  const t = f.previousTrial;
  if (!t || t.afterRef !== (f.placed ? f.comparison?.measuredBy : refs[0])
    || !refs.includes(t.afterRef) || t.beforeRef === t.afterRef || !refs.includes(t.beforeRef)
    || !f.attempted.includes(t.origin) || !t.moves.length || t.moves.length > f.instructions
    || !same(t.moves[0]!.from, f.nodes[t.origin])) return;
  const offsets = new Map<string, number>();
  for (const [i, move] of t.moves.entries()) {
    const symbol = f.word[i]!, offset = offsets.get(symbol) ?? 0;
    const sample = t.samples[symbol]?.[offset];
    if (!sample || move.instruction !== i + 1 || !same(move.from, f.nodes[sample[0]]) || !same(move.to, f.nodes[sample[1]])
      || (i && !same(move.from, t.moves[i - 1]!.to))) return;
    offsets.set(symbol, offset + 1);
  }
  return t;
}

function probeReason(f: ProgramOriginFacts): Clause[] {
  const probe = f.probe!, options = f.comparison?.compatible;
  const tied = probe.candidates.filter(c => c.rank === probe.centralDistance);
  const other = probe.band?.find((index, i) => Math.abs(i - (probe.width - 1) / 2) === probe.centralDistance
    && probe.marked?.includes(index));
  const why: Clause[] = [];
  if (options && options.length > 1) {
    why.push(action('predict', { subject: noun('rule', { modifier: 'retained', plural: true }),
      object: count('origin', options.length, undefined, 'possible'), destination: { preposition: 'for', term: target(f.target) } }));
    why.push(action('need', { subject: such('SIC'), object: noun('trial', { article: 'a' }),
      purpose: action('test', { object: noun('rule', { article: 'these', plural: true }),
        destination: { preposition: 'on', term: noun('board', { article: 'this' }) } }) }));
  } else {
    why.push(action('need', { subject: such('SIC'), object: noun('trial', { article: 'a' }),
      purpose: action('match', { object: noun('instruction', { article: 'each' }),
        destination: { preposition: 'with', term: noun('move', { article: 'a' }) } }) }));
  }
  why.push(action('contain', { subject: noun('band', { modifier: 'widest', of: noun('node', { article: undefined, modifier: 'intermediate', plural: true }) }),
    object: count('node', probe.width) }));
  if (tied.length === 2 && probe.centralDistance === .5 && same(f.nodes[tied[0]!.node], f.origin) && f.nodes[tied[1]!.node]![0] > f.origin[0]!) {
    why.push(action('tie', { subject: pair(pixel(f.origin), pixel(f.nodes[tied[1]!.node]!)),
      destination: { preposition: 'for', term: noun('position', { modifier: 'central' }) } }));
    why.push(action('select', { subject: such('SIC'), object: noun('node', { modifier: 'leftmost', of: noun('pair') }) }));
  } else {
    if (other !== undefined) why.push(action('exclude', { subject: noun('mark', { article: 'a' }), object: node(f.nodes[other]!) }));
    why.push(action('be', { subject: node(f.origin), object: noun('candidate', { modifier: 'nearest' }),
      destination: { preposition: 'to', term: noun('center', { of: noun('band') }) } }));
  }
  return why;
}

function compatibleReason(f: ProgramOriginFacts, trial?: ProgramTrial): Clause[] {
  const why: Clause[] = [], path = f.comparison?.path, first = path?.[0];
  const step = (i: number) => reference('step', i);
  if (f.placed) return [
    action('use', { subject: such('SIC'), object: input(f.launch), purpose: action('test', { object: noun('route', { modifier: 'predicted' }) }) }),
    action('reach', { subject: piece(), object: target(f.target), tense: 'should',
      destination: { preposition: 'after', term: count('instruction', f.instructions, f.instructions,
        trial?.moves.length === f.instructions ? 'measured' : 'displayed') } }),
  ];
  if (trial && trial.moves.length === f.instructions) {
    const move = trial.moves[0]!, last = trial.moves.at(-1)!;
    const previous = noun('trial', { evidenceActionRef: trial.afterRef });
    if (!same(move.from, move.to) && same(move.to, f.target) && !same(last.to, f.target)) {
      why.push(relate('but', action('reach', { subject: piece(), object: noun('target'), tense: 'past',
        destination: { preposition: 'on', term: step(move.instruction) } }),
        action('move', { manner: 'away', tense: 'past' })));
    }
    why.push(action('use', { subject: such('SIC'), object: count('measurement', trial.moves.length, f.instructions), origin: previous,
      purpose: action('identify', { object: noun('origin', { modifier: 'unique', location: pixel(f.origin) }) }) }));
  } else why.push(action('identify', { subject: noun('rule', { modifier: 'retained', plural: true }),
    object: noun('origin', { modifier: 'unique', location: pixel(f.origin) }) }));
  const middle = f.word.slice(1, -1), cyclic = middle.length > 1 && middle.every(s => s === middle[0] &&
    f.rules?.[s]?.length === 1 && f.rules[s]![0]![0] === 'cyclic_order');
  const loops = f.comparison?.loops;
  if (path && first?.length === 2 && path.length === f.instructions && cyclic
    && path.every(row => row.every(index => !!f.nodes[index]))
    && loops?.length === first.length && loops.every((visits, i) => visits.length === middle.length + 1
      && visits[0] === first[i] && visits.at(-1) === first[i] && new Set(visits).size === middle.length
      && visits.every((node, k) => path[k]?.includes(node)))
    && path.at(-1)?.length === 1 && same(f.nodes[path.at(-1)![0]!], f.target)) {
    why.push(action('have', { subject: step(1), object: count('landing', first.length, undefined, 'possible'),
      destination: { preposition: 'at', term: termList(...first.map(i => pixel(f.nodes[i]!))) } }));
    why.push(action('return', { subject: count('move', middle.length, undefined, 'repeated'), object: piece(), tense: 'should',
      destination: { preposition: 'to', term: noun('landing', { article: 'its', modifier: 'first' }) } }));
    why.push(action('reach', { subject: noun('route', { modifier: 'both' }), tense: 'should', object: target(f.target),
      destination: { preposition: 'on', term: step(f.instructions) } }));
  } else why.push(action('predict', { subject: noun('rule', { modifier: 'retained', plural: true }),
    content: action('reach', { subject: piece(), object: target(f.target), origin: pixel(f.origin) }) }));
  return why;
}

/** Read the branch's retained facts before execution. No English string or
 * eventual success is used to reconstruct the choice. */
export function programOriginExplanation(facts: ProgramOriginFacts, evidence: readonly string[]) {
  const start = node(facts.origin), destination = target(facts.target), clauses: Clause[] = [];
  const unknown = facts.word.findIndex(symbol => !facts.ruleCounts.some(rule => rule.symbol === symbol && rule.count > 0));
  const trial = trialEvidence(facts, evidence);
  const stationary = facts.comparison?.stationaryPrefix;
  const isolated = unknown > 0 && stationary === unknown && unknown === facts.instructions - 1;
  let criterion: string;
  if (facts.placed) clauses.push(action('occupy', { subject: piece(), object: start }));
  if (facts.strategy.includes('compatible_origin')) {
    criterion = facts.placed ? 'origin.confirmed_compatible_start' : 'origin.unique_compatible_start';
    clauses.push(...compatibleReason(facts, trial));
  } else if (facts.repeat || facts.neighbor) {
    const repeat = facts.repeat;
    criterion = repeat ? (facts.placed ? 'origin.run_repeat_hypothesis' : 'origin.prepare_repeat_hypothesis')
      : (facts.placed ? 'origin.run_neighbor_hypothesis' : 'origin.prepare_neighbor_hypothesis');
    const indexes = repeat?.nodes ?? facts.neighbor!.repellers;
    const blocked = trial?.interruption;
    if (repeat && trial && blocked && repeat.blocked.includes(blocked.node) && trial.moves.length < facts.instructions
      && same(trial.moves.at(-1)!.to, facts.nodes[blocked.node])) {
      clauses.push(action('stop', { subject: noun('trial', { evidenceActionRef: trial.afterRef }), tense: 'past',
        location: noun('node', { ink: blocked.fill, location: pixel(facts.nodes[blocked.node]!) }),
        destination: { preposition: 'after', term: reference('step', trial.moves.length) } }));
      clauses.push(action('avoid', { subject: such('SIC'), object: noun('node', { ink: blocked.fill, plural: true }) }));
    }
    const hypothesis = repeat
      ? action('repeat', { subject: marks(indexes, facts), object: noun('move', { modifier: 'incoming' }) })
      : action('redirect', { subject: marks(indexes, facts), object: piece() });
    clauses.push(relate('if', action('reach', { subject: piece(), object: destination, ...(repeat && facts.placed ? {} : { origin: pixel(facts.origin) }), tense: 'may' }), hypothesis));
    if (repeat && !facts.placed) clauses.push(action('require', { subject: noun('route', { article: 'this' }),
      object: noun('move', { modifier: 'additional', article: 'a' }) }));
    if (!repeat) clauses.push(action('reach', { subject: noun('program', { modifier: 'modeled' }), object: destination, negative: true,
      destination: { preposition: 'without', term: noun('effect', { modifier: 'possible' }) } }));
    const support = repeat?.support ?? facts.neighbor?.support;
    if (!repeat && support !== undefined) clauses.push(action('support', { subject: count('variant', support, undefined, 'modeled'), object: start }));
  } else if (facts.novel) {
    criterion = 'origin.isolate_new_instruction';
    if (unknown >= 0) clauses.push(action('be', { subject: noun('effect', { of: reference('step', unknown + 1) }), state: 'unknown' }));
    if (isolated) {
      clauses.push(action('keep', { subject: count('instruction', unknown, undefined, 'known'), object: piece(),
        manner: 'in place', location: pixel(facts.origin), tense: 'may' }));
      clauses.push(action('predict', { subject: count('hypothesis', facts.novel.support),
        object: noun('move', { article: 'a' }),
        destination: { preposition: 'to', term: destination } }));
      if (facts.novel.movement === 1 && facts.novel.alternatives.length > 1 &&
        facts.novel.alternatives.slice(1).every(a => a.movement > facts.novel!.movement)) {
        clauses.push(action('require', { subject: count('origin', facts.novel.alternatives.length - 1, undefined, 'other'),
          object: noun('visit', { plural: true, article: undefined }),
          destination: { preposition: 'to', term: noun('node', { article: undefined, plural: true, modifier: 'additional' }) } }));
      }
    } else {
      clauses.push(action('predict', { subject: count('hypothesis', facts.novel.support),
        content: action('reach', { subject: piece(), object: destination, origin: pixel(facts.origin) }) }));
    }
  } else if (facts.probe) {
    criterion = 'origin.central_measurement_site';
    clauses.push(...probeReason(facts));
  } else {
    criterion = 'origin.confirmed_measurement_start';
    const remaining = facts.comparison?.compatible.length ?? 0;
    if (unknown < 0 && remaining > 1) clauses.push(action('allow', { subject: noun('rule', { modifier: 'retained', plural: true }),
      object: count('origin', remaining, undefined, 'possible'), destination: { preposition: 'for', term: destination } }));
    if (unknown >= 0) clauses.push(action('be', { subject: noun('effect', { of: reference('step', unknown + 1) }), state: 'unknown' }));
    if (isolated) clauses.push(action('use', { subject: such('SIC'), object: input(facts.launch),
      purpose: action('test', { object: noun('move', { modifier: 'predicted' }),
        destination: { preposition: 'to', term: destination } }) }));
    else clauses.push(action('use', { subject: such('SIC'), object: input(facts.launch),
      purpose: action('measure', { object: noun('position', { of: piece() }),
        destination: { preposition: 'after', term: noun('instruction', { article: 'each', modifier: 'highlighted' }) } }) }));
  }
  if (facts.placed && facts.neighbor) clauses.push(action('stay', { subject: instructionShapes(facts.instructions), state: 'unchanged' }));
  const follow = action('follow', { object: piece(), origin: pixel(facts.origin) });
  const arrival = check(action('reach', { subject: piece(), object: destination,
    destination: { preposition: 'on', term: reference('step', facts.instructions) } }));
  const landings = facts.comparison?.path?.[0];
  const firstCheck = landings?.length === 2 && landings.every(i => facts.nodes[i])
    ? action('compare', { object: noun('landing', { modifier: 'first' }),
        destination: { preposition: 'with', term: termList(...landings.map(i => pixel(facts.nodes[i]!))) } })
    : follow;
  const expected = facts.placed
    ? facts.neighbor ? sentences(action('compare', { object: pair(noun('instruction', { modifier: 'highlighted' }), noun('position', { of: piece() })) }),
        check(action('reach', { subject: piece(), object: destination })))
      : facts.repeat ? sentences(check(action('repeat', { subject: piece(), object: noun('move', { modifier: 'incoming' }),
          location: marks(facts.repeat.nodes, facts) })), arrival)
      : isolated ? sentences(check(action('keep', { subject: count('instruction', unknown, undefined, 'known'),
          object: piece(), manner: 'in place', location: pixel(facts.origin) })), arrival)
      : facts.strategy.includes('compatible_origin') ? sentences(firstCheck, arrival)
      : sentences(follow, action('match', { object: noun('instruction', { article: 'each', modifier: 'highlighted' }),
          destination: { preposition: 'with', term: noun('position', { of: piece() }) } }))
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
  readonly viaMark?: { readonly instruction: number; readonly frame: number; readonly point: NativePoint };
  readonly settledPosition: NativePoint | null;
}
const center = (bounds: readonly number[]): NativePoint => [Math.floor((bounds[0]! + bounds[2]!) / 2), Math.floor((bounds[1]! + bounds[3]!) / 2)];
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
export function measureProgramOriginReturn(args: { layout: Layout; origin: number; target: number; color: number | null; launch: number; repeat?: readonly number[];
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
  // Preserve a brief visit during the last highlight, even if the final
  // position sample for that instruction is already at the destination.
  const via = destination && moves.length === layout.word.length && traced.find(entry =>
    entry.instruction === destination.instruction && entry.frame < destination.frame
    && entry.frame > (moves.at(-2)?.frame ?? 0) && args.repeat?.includes(entry.node)
    && entry.node !== goal && !same(center(layout.nodes[entry.node]!), moves.at(-1)!.from));
  const settled = sameBoard && sameLayout(second, layout)
    ? layout.nodes.flatMap((bounds, index) => fixedFill(second, bounds) === color ? [index] : []) : [];
  return { ...base, phase: 'run', moves,
    ...(via ? { viaMark: { instruction: via.instruction, frame: via.frame, point: center(layout.nodes[via.node]!) } } : {}),
    destinationWitness: destination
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
  if (f.viaMark !== undefined) {
    const v = f.viaMark, end = f.moves.at(-1);
    if (!v || !f.destinationWitness || !end || !point(v.point) || !Number.isSafeInteger(v.frame)
      || v.instruction !== f.instructions || end.instruction !== v.instruction || !same(end.to, f.target)
      || v.frame <= (f.moves.at(-2)?.frame ?? 0) || v.frame >= f.destinationWitness.frame
      || f.destinationWitness.frame > end.frame || same(v.point, end.from) || same(v.point, end.to)) return;
  }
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
    const last = f.moves.at(-1);
    const isolated = f.moves.length === f.instructions && f.instructions > 2 && f.destinationWitness
      && f.moves.slice(0, -1).every(m => same(m.to, f.origin)) && same(last!.to, f.target);
    if (isolated) clauses.push(action('keep', { subject: count('instruction', f.instructions - 1, undefined, 'consecutive'),
      object: piece(), manner: 'in place', location: pixel(f.origin), tense: 'past' }));
    else if (first) clauses.push(relate('while', same(first.from, first.to)
      ? action('stay', { subject: piece(), location: pixel(first.from), tense: 'past' })
      : action('move', { subject: piece(), origin: pixel(first.from), destination: { preposition: 'to', term: pixel(first.to) }, tense: 'past' }),
      action('be', { subject: noun('instruction', { modifier: 'first' }), state: 'active', tense: 'past' })));
    if (f.moves.length) clauses.push(action('measure', { subject: such('SIC'),
      object: count('position', f.moves.length), destination: { preposition: 'for', term: displayed(f.instructions) }, tense: 'past' }));
    else clauses.push(action('identify', { subject: noun('return'), object: noun('position', { of: piece() }),
      destination: { preposition: 'during', term: noun('instruction', { modifier: 'first' }) }, negative: true, tense: 'past' }));
    if (first && last && f.destinationWitness && f.moves.length === f.instructions && f.instructions > 3
      && !same(first.to, first.from) && same(f.moves.at(-2)!.to, first.to)
      && f.moves.slice(1, -1).every(move => !same(move.from, move.to))) {
      clauses.push(action('return', { subject: count('move', f.instructions - 2), object: piece(), tense: 'past',
        destination: { preposition: 'to', term: pixel(first.to) } }));
    }
    if (last && f.completedLevel === null && f.moves.length > 1) {
      clauses.push(action('show', { subject: reference('frame', last.frame), tense: 'past',
        object: noun('piece', { location: pixel(last.to) }), destination: { preposition: 'during', term: reference('step', last.instruction) } }));
      if (last.instruction < f.instructions) clauses.push(action('have', { subject: reference('step', last.instruction + 1),
        object: noun('position', { article: 'no', modifier: 'confirmed' }), tense: 'past' }));
    }
    if (f.settledPosition) {
      clauses.push(action('show', { subject: noun('board', { modifier: 'settled' }),
        content: action('occupy', { subject: piece(), object: node(f.settledPosition) }), tense: 'past' }));
      if (!same(f.settledPosition, f.target)) clauses.push(action('match', { subject: noun('position', { modifier: 'final', location: pixel(f.settledPosition) }),
        object: target(f.target), negative: true, tense: 'past' }));
    } else if (f.completedLevel === null) clauses.push(action('identify', { subject: noun('return'),
      object: noun('position', { modifier: 'unique', of: piece() }),
      destination: { preposition: 'on', term: noun('board', { modifier: 'settled' }) }, negative: true, tense: 'past' }));
    if (f.viaMark && f.destinationWitness) {
      clauses.push(action('show', { subject: reference('frame', f.viaMark.frame), object: noun('piece', { location: pixel(f.viaMark.point) }), tense: 'past' }));
      clauses.push(action('show', { subject: reference('frame', f.destinationWitness.frame), object: noun('piece'), tense: 'past', location: target(f.target) }));
      clauses.push(action('stay', { subject: reference('step', f.viaMark.instruction), state: 'active', tense: 'past',
        destination: { preposition: 'in', term: noun('frame', { modifier: 'both' }) } }));
    } else if (f.destinationWitness) clauses.push(relate('while', action('reach', { subject: piece(), object: target(f.target), tense: 'past' }),
      action('be', { subject: noun('instruction', { modifier: 'last' }), state: 'active', tense: 'past' })));
    else if (f.completedLevel !== null) clauses.push(action('confirm', { subject: noun('animation'), object: noun('arrival', { of: target(f.target) }), negative: true, tense: 'past' }));
    if (f.completedLevel === null && f.moves.length === 1) clauses.push(action('compare', { subject: such('SIC'), object: noun('effect', { modifier: 'possible', plural: true }), tense: 'can' }));
  }
  if (f.completedLevel !== null) clauses.push(action('complete', { subject: such('SIC'), object: reference('level', f.completedLevel), tense: 'past' }));
  return sentences(...clauses);
}
