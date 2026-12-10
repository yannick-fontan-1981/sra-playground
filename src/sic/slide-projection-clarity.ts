import type { NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { JointSlide, JointSlideStep } from './joint-slide.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { choiceRationale, type ChoiceRationale, type CapturedChoiceRationale } from './choice-rationale.ts';
import { action, check, count, noun, pair, relate, sentences, site, such, termList, type Clause } from './reasoning-english.ts';
import { commandTerm } from './choice-input-rationale.ts';
import { measureSlideBoundarySample } from './slide-boundary.ts';

type Board = JointSlide['board'];
type Pieces = JointSlide['world']['pieces'];
type Boards = { before: NativeRows; after: NativeRows; frames?: readonly NativeRows[] };
const criterion = 'cavity-access.joint-stop-and-obstacle-phase.v1';
const family = 'sic_cavity_access';
const schema = 'sic.slide-projection.return.v1';
const at = ([x,y]: NativePoint) => site(x + 1, y + 1);
const equal = (a: NativePoint, b: NativePoint) => a[0] === b[0] && a[1] === b[1];
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const opening = (p: NativePoint) => noun('opening', { location: at(p) });
const center = (p: NativePoint) => noun('center', { of: noun('cell', { location: at(p) }) });
const pixel = (board: Board, [x,y]: NativePoint): NativePoint =>
  [board.origin[0] + x * board.pitch, board.origin[1] + y * board.pitch];

// A center sample can disprove a forecast. It cannot identify an actor by itself.
function sample(board: Board, rows: NativeRows, cell: NativePoint) {
  const [x,y] = pixel(board, cell), n = Math.floor(board.pitch / 2);
  return rows[y + n]?.[x + n] ?? null;
}
function solid(board: Board, rows: NativeRows, cell: NativePoint, ink: number) {
  const [x,y] = pixel(board, cell);
  for (let j = y; j < y + board.pitch; j++) for (let i = x; i < x + board.pitch; i++) {
    if (rows[j]?.[i] !== ink) return false;
  }
  return true;
}
function samples(board: Board, rows: NativeRows, from: Pieces, to: Pieces) {
  return [...from, ...to].map(p => sample(board, rows, p.at));
}

export function explainSlide(base: ChoiceRationale, local: JointSlide, step: JointSlideStep, rows: NativeRows) {
  const { board, world } = local, { colored, open } = board;
  const command = commandTerm(step.input);
  if (!command || base.criterion !== criterion) return base;
  const initial = samples(board, rows, world.pieces, step.next.pieces);
  if (initial.includes(null)) return base;
  const targets = open ? pair(opening(colored.at), opening(open)) : opening(colored.at);
  const why: Clause[] = [], expected: Clause[] = [];
  const plan = noun('route', { modifier: 'projected' });
  if (step.temporarilyVacatesSeat) why.push(action('leave', {
    subject: noun('piece', { modifier: 'placed' }), object: opening(colored.at), manner: 'temporarily',
    tense: 'would', purpose: action('allow', { object: noun('approach', { of: noun('piece', { modifier: 'other' }) }) }) }));
  if (!base.facts.moved && base.facts.phaseChanges) why.push(relate('while',
    action('stay', { subject: open ? noun('piece', { modifier: 'both' }) : noun('piece'), manner: 'in place', tense: 'should' }),
    action('change', { subject: noun('obstacle'), object: noun(world.patrols.some((p,i) => !equal(p.at,step.next.patrols[i]!.at)) ? 'position' : 'heading', { article: 'its' }), tense: 'may' })));
  if (step.crossedSeam) {
    const ref = base.facts.seamEvidence;
    const crossing = noun('crossing', { of: noun('border') });
    if (typeof ref === 'string' && base.evidence.includes(ref)) why.push(action('show', {
      subject: noun('action', { modifier: 'earlier', evidenceActionRef: ref }), object: crossing, tense: 'past' }));
    why.push(action('test', { subject: command, object: noun('passage'),
      destination: { preposition: 'between', term: noun('edge', { modifier: 'opposite', plural: true }) } }));
    expected.push(check(action('show', { subject: noun('animation'), object: crossing })));
  }
  if (base.facts.rejectedContact && step.goal === 'settle') why.push(action('advance', {
    subject: noun('contact', { modifier: 'earlier' }), object: noun('level'), tense: 'past', negative: true }));
  if (step.nextPlacement && step.nextPlacement.moves < step.distance) {
    why.push(action('predict', { subject: plan, object: noun('placement', { modifier: 'next', location: termList(...step.nextPlacement.openings.map(at)) }),
      destination: { preposition: 'in', term: count('command', step.nextPlacement.moves) } }));
  }
  why.push(action('begin', { subject: command, object: plan, purpose: action(
    open ? 'fill' : step.goal === 'contact' ? 'touch' : 'reach', { object: targets, ...(open ? { state: 'together' as const } : {}),
      destination: { preposition: 'in', term: count('command', step.distance) } }) }));
  if (step.goal === 'contact') why.push(check(action('advance', { subject: noun('contact'), object: noun('level'), tense: 'can' })));
  else if (!open) why.push(action('stop', { subject: noun('piece'), destination: { preposition: 'in', term: opening(colored.at) }, tense: 'should' }));

  world.pieces.forEach(({ at: from, ink }, i) => {
    const to = step.next.pieces[i]!.at;
    const actor = noun('piece', { location: at(from), ink, contrast: true });
    if (initial[i] !== ink) {
      why.unshift(action('predict', { subject: noun('model'), object: noun('piece', { article: 'a', ink, contrast: true, location: at(from) }) }));
      expected.unshift(action('compare', { object: center(from),
        destination: { preposition: 'with', term: noun('color', { modifier: 'expected' }) } }));
    }
    expected.push(check(equal(from, to) && initial[i] === ink ? action('stay', { subject: actor, manner: 'in place' }) :
      action('stop', { subject: initial[i] === ink ? actor : noun('piece', { ink, contrast: true }),
        destination: { preposition: 'at', term: at(to) } })));
  });
  for (const { at: position, direction: [x,y] } of step.next.patrols) {
    const heading = noun('heading', { modifier: x > 0 ? 'rightward' : x < 0 ? 'leftward' : y > 0 ? 'downward' : 'upward', article: 'a' });
    expected.push(check(action('have', { subject: noun('obstacle', { location: at(position) }), object: heading })));
  }
  if (step.goal === 'contact' && step.reachedSlot) expected.push(check(action('show', {
    subject: noun('animation'), object: noun('contact', { with: opening(colored.at) }) })));
  return choiceRationale(criterion, sentences(...why), { ...base.facts, initial, input: step.input, direction: step.direction },
    base.evidence, { expected: sentences(...expected) });
}

export function measureSlide(local: JointSlide, step: JointSlideStep, beforeRef: string, afterRef: string,
  first: NativeRows, second: NativeRows, frames?: readonly NativeRows[]) {
  const { board, world } = local;
  return { schema, family, beforeRef, afterRef, input: step.input, direction: step.direction, frameCount: frames?.length ?? null,
    initial: samples(board, first, world.pieces, step.next.pieces),
    settled: samples(board, second, world.pieces, step.next.pieces) };
}

// Search only the current command's frames. A wrap requires adjoining edge
// observations and an ordinary, matching step on one side of that transition.
function boundary(board: Board, pieces: Pieces, index: number, direction: NativePoint, boards: Boards) {
  const { at: start, ink } = pieces[index]!;
  const axis = direction[0] ? 0 : 1, cross = 1 - axis;
  if (!solid(board, boards.before, start, ink) || !boards.frames?.length
    || pieces.some((other,j) => j !== index && other.ink === ink && other.at[cross] === start[cross])) return;
  const strip = Array.from({ length: axis ? board.height : board.width }, (_, i): NativePoint =>
    axis ? [start[0], i] : [i, start[1]])
    .filter(p => equal(start,p) || !solid(board, boards.before, p, ink));
  const path = [start, ...boards.frames.map(frame => {
    const hits = strip.filter(p => solid(board, frame, p, ink));
    return hits.length === 1 ? hits[0]! : null;
  })];
  return measureSlideBoundarySample(path, [0, 0, board.width - 1, board.height - 1], 1, 1, direction);
}

export function slideFinding(receipt: DirectionalReturn, choice: CapturedChoiceRationale, boards: Boards) {
  const c = receipt.nativeCheck, f = c?.observationFacts, q = choice.facts;
  if (!c || !f || c.family !== family || f.schema !== schema || f.family !== family
    || choice.criterion !== criterion || f.beforeRef !== choice.capturedAt.observationRef
    || !choice.evidence.includes(choice.capturedAt.observationRef) || f.afterRef !== c.observationRef
    || f.input !== q.input || q.input !== 'ACTION' + receipt.command || typeof c.matched !== 'boolean'
    || c.reason !== (c.matched ? 'slide_projection_confirmed' : 'slide_projection_refuted')
    || !same(f.direction, q.direction) || !Array.isArray(q.direction) || q.direction.length !== 2 || !q.direction.every(Number.isSafeInteger)
    || Math.abs(q.direction[0]) + Math.abs(q.direction[1]) !== 1) return;
  const board = (q.model as { board?: Board } | undefined)?.board;
  const from = (q.before as JointSlide['world'] | undefined)?.pieces;
  const to = (q.projected as JointSlide['world'] | undefined)?.pieces;
  if (!board || !Array.isArray(from) || !Array.isArray(to) || !from.length || from.length > 2 || from.length !== to.length
    || ![board.pitch, board.width, board.height].every(v => Number.isSafeInteger(v) && v > 0 && v <= 64)
    || !Array.isArray(board.origin) || board.origin.length !== 2 || !board.origin.every(Number.isSafeInteger)
    || ![...from, ...to].every(p => Array.isArray(p.at) && p.at.length === 2 && p.at.every(Number.isSafeInteger)
      && p.at[0] >= 0 && p.at[0] < board.width && p.at[1] >= 0 && p.at[1] < board.height
      && Number.isSafeInteger(p.ink) && p.ink >= 0)) return;
  const start = samples(board, boards.before, from, to), end = samples(board, boards.after, from, to);
  if (start.includes(null) || end.includes(null) || !same(start, q.initial) || !same(start, f.initial)
    || !same(end, f.settled) || c.matched && to.some(p => !solid(board, boards.after, p.at, p.ink))) return;
  const reports: Clause[] = [];
  for (const [i, p] of from.entries()) {
    const target = to[i]!, first = center(p.at), last = center(target.at);
    const moved = !equal(p.at, target.at);
    const current = start[i] === p.ink, present = end[i + from.length] === target.ink;
    const initialTarget = start[i + from.length] === target.ink;
    if (!current) reports.push(action('match', { subject: first, negative: true, tense: 'past',
      object: noun('color', { modifier: 'expected' }), destination: { preposition: 'before', term: commandTerm(String(f.input))! } }));
    if (moved && initialTarget && present) {
      const frames = boards.frames;
      if (!frames?.length || (f.frameCount != null && frames.length !== f.frameCount) || frames.some(frame => sample(board, frame, target.at) !== target.ink)) return;
      reports.push(action('show', { subject: last, object: noun('color', { modifier: 'expected' }), tense: 'past',
        destination: { preposition: 'before', term: commandTerm(String(f.input))! } }),
        action('remain', { subject: such('it'), state: 'unchanged', tense: 'past',
          destination: { preposition: 'during', term: noun('animation') } }));
    } else if (!present) reports.push(action('match', { subject: last, object: noun('color', { modifier: 'predicted' }),
      tense: 'past', negative: true, destination: { preposition: 'after', term: commandTerm(String(f.input))! } }));
    else if (current && solid(board, boards.before, p.at, p.ink) && solid(board, boards.after, target.at, target.ink)) {
      const patch = noun('square', { ink: p.ink, contrast: true, location: at(p.at) });
      if (!moved && p.ink === target.ink) reports.push(action('match', { subject: patch, object: noun('prediction'), tense: 'past' }));
      else if (moved && !solid(board, boards.after, p.at, p.ink)) reports.push(
        action('disappear', { subject: patch, tense: 'past' }),
        action('appear', { subject: noun('square', { article: 'a', ink: target.ink, contrast: true }), tense: 'past',
          location: at(target.at) }));
    }
    if (q.crossesSeam) {
      const crossing = boundary(board, from, i, [q.direction[0],q.direction[1]], boards);
      reports.push(crossing ? action('move', { subject: noun('piece', { ink: p.ink, contrast: true }),
        origin: noun('edge', { location: at(crossing.departure) }),
        destination: { preposition: 'to', term: noun('edge', { modifier: 'opposite', location: at(crossing.arrival) }) }, tense: 'past' })
        : action('remain', { subject: noun('crossing', { of: noun('border') }), state: 'unconfirmed', tense: 'past' }));
    }
  }
  if (!reports.length) return;
  if (!c.matched) reports.push(relate('so',
    action('contradict', { subject: noun('board'), object: noun('prediction'), tense: 'past' }),
    action('end', { subject: such('SIC'), object: noun('route', { article: 'this' }), tense: 'past' }), 'comma'));
  return sentences(...reports);
}
