// Only the captured comparison, projected poses and public tiles can supply
// these clauses. The experiment outcome never enters a decision producer.
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import type { NativeRows } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale, ChoiceRationale } from './choice-rationale.ts';
import { pullCircuitChoiceFromFacts } from './choice-pull-circuit-rationale.ts';
import { inputChoiceRationale } from './choice-input-rationale.ts';
import type { ObservedCommandChoice } from './observed-command-frontier.ts';
import { ensure, key, natural, point, type Command, type Point } from './intent-language.ts';
import { action, check, count, input, noun, pair, reference, relate, sentences, site, such, termList,
  type Clause, type Term } from './reasoning-english.ts';

type Facts = Parameters<typeof pullCircuitChoiceFromFacts>[0];
type Leg = Facts['step'];
type Pose = Facts['before'];
type Gate = Facts['effect']['opened'][number];
type Reading = { reason?: Clause; expectation?: Clause; result?: Clause };
type Click = { shape: { color: number; area: number }; marker: boolean; repeated: boolean;
  box: readonly [number, number, number, number]; command: { action_ref: string; data: { x: number; y: number } } };
type Trial = { depth: number; comparison: ObservedCommandChoice; target: Click; peer: Click;
  previousChange: { action: string; evidence: string } };
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const sameSet = (a: string[], b: string[]) => new Set(a).size === a.length && same([...a].sort(), [...b].sort());
const controlled = noun('piece', { modifier: 'controlled' });
const to = (term: Term) => ({ preposition: 'to' as const, term });
const into = (term: Term) => ({ preposition: 'into' as const, term });
const direction: Record<string, Point> = { ACTION1: [0,-1], ACTION2: [0,1], ACTION3: [-1,0], ACTION4: [1,0] };

function verify(choice: CapturedChoiceRationale, rebuilt?: ChoiceRationale) {
  ensure(rebuilt && !choice.invalid && choice.evidence.length);
  for (const k of ['criterion','facts','goal','clause','expected','evidence'] as const) ensure(same(choice[k], rebuilt[k]));
}

// Locate both members. A single colour sample at the mouse position could
// neither identify the entire region nor establish its size.
function clickTest(choice: CapturedChoiceRationale, command: Command, rows: NativeRows): Reading {
  const { comparison: c, depth, target, peer, previousChange } = choice.facts as unknown as Trial;
  ensure(command.id === 6 && c.probe === key(command) && c.alternative && c.alternative !== c.probe);
  ensure(depth === 0 && c.criterion === 'encounter_order' && c.witnessedReturns === 0 && c.alternativeReturns === 0);
  ensure(previousChange.evidence === choice.capturedAt.observationRef && choice.evidence.includes(previousChange.evidence));
  const parts = geometricComponents(rows);
  const identify = (p: Click, id: string) => {
    const { x, y } = p.command.data;
    ensure(p.command.action_ref === 'ACTION6' && key({ id: 6, data: p.command.data }) === id && !p.marker && !p.repeated);
    const matches = parts.filter(a => a.color === p.shape.color && a.area === p.shape.area && same(a.bbox, p.box)
      && a.mask.some(([u,v]) => u + p.box[0] === x && v + p.box[1] === y));
    ensure(matches.length === 1);
    return noun('shape', { ink: p.shape.color, location: site(x+1, y+1) });
  };
  const shape = identify(target, c.probe);
  identify(peer, c.alternative);
  ensure(!same(target.box, peer.box));
  // Historical receipts use the original vocabulary. Rebuild both from the
  // very same decision, requiring the entire clause and evidence in either case.
  const candidates = new Map([[c.probe, target], [c.alternative, peer]]);
  const refs = [choice.capturedAt.observationRef];
  const current = inputChoiceRationale(c, depth, previousChange, candidates, refs);
  verify(choice, same(choice.clause, current?.clause) ? current :
    inputChoiceRationale(c, depth, previousChange, candidates, refs, 'original'));
  return { expectation: sentences(
    action('watch', { object: pair(shape, noun('shape', { modifier: 'nearby', plural: true })), destination: { preposition: 'during', term: noun('click') } }),
    action('compare', { object: noun('animation'), destination: { preposition: 'with', term: noun('board', { modifier: 'settled' }) } }),
    check(action('change', { subject: noun('command', { modifier: 'available', plural: true }) }))) };
}

const arms = [1,3,5,7], corners = [0,2,6,8];
function tile(rows: NativeRows, at: string) {
  const [x,y] = point(at);
  const pixels = rows.slice(y,y+3).flatMap(row => row.slice(x,x+3));
  ensure(pixels.length === 9);
  return pixels;
}
function actor(t: number[]) {
  return arms.filter(i => t[i] === t[4]).length === 3 && corners.every(i => t[i] !== t[4]);
}
function body(t: number[], ink: number[]) {
  return arms.every(i => t[i] === ink[1]) && t[4] === ink[4] && t[4] !== ink[1];
}
function shifted(at: string, [dx,dy]: Point, n = 1) {
  const [x,y] = point(at);
  return [x + dx*n, y + dy*n].join(',');
}
function checkedMove(start: Pose, leg: Leg, pitch: number) {
  const delta = direction[leg.action.action_ref]!;
  const dest = shifted(start.actor, delta, pitch), rear = shifted(start.actor, delta, -pitch);
  ensure(dest === leg.after.actor && !start.bodies.includes(dest));
  const expected = start.bodies.map(s => s === rear ? start.actor : s);
  const pulled = start.bodies.includes(rear) ? rear : undefined;
  const motion = leg.gateMotion;
  ensure(!!leg.actuated === !!motion);
  if (!motion) {
    ensure(sameSet(expected, leg.after.bodies));
    return { pulled };
  }
  ensure(motion.actor === dest && sameSet(expected, motion.bodies) && motion.shifts.length === 1);
  const shift = motion.shifts[0]!, n = shift.bodies.length;
  ensure(!shift.actor && n && Math.abs(shift.delta[0]) + Math.abs(shift.delta[1]) === pitch && !shift.delta.every(Boolean));
  const chain = Array.from({ length: n }, (_,i) => shifted(shift.gate, shift.delta, i));
  ensure(sameSet(chain, shift.bodies) && chain.every(s => expected.includes(s)));
  const end = shifted(shift.gate, shift.delta, n);
  ensure(!expected.includes(end) && sameSet(expected.map(s => s === shift.gate ? end : s), leg.after.bodies));
  return { pulled, shift: { gate: shift.gate, n, end } };
}

function terms(f: Facts) {
  const { phase: [u,v], pitch } = f.grid;
  const cell = (at: string) => {
    const [x,y] = point(at);
    return site(natural((x-u)/pitch)+1, natural((y-v)/pitch)+1);
  };
  const control = (at: string) => noun('control', { location: cell(at) });
  const passage = (at: string) => noun('passage', { location: cell(at) });
  const held = f.marks.filter(m => f.before.bodies.includes(m) && f.step.after.bodies.includes(m));
  const pieces = count('piece', f.before.bodies.length, f.before.bodies.length, 'movable');
  const exit = noun('exit', { location: cell(f.goal) });
  return { cell, control, passage, held, pieces, exit };
}

function inspect(f: Facts, command: Command, rows: NativeRows) {
  const { before: a, step, effect: e, grid: { pitch } } = f, b = step.after;
  ensure(pitch === 3 && step.action.action_ref === key(command) && a.bodies.length && !a.bodies.includes(a.actor));
  const { cell } = terms(f);
  for (const p of [a.actor, b.actor, ...a.bodies, ...b.bodies, ...f.marks, f.goal]) cell(p);
  const glyph = tile(rows, a.actor), ink = tile(rows, a.bodies[0]!);
  ensure(actor(glyph) && a.bodies.every(k => body(tile(rows,k), ink)));
  const { pulled, shift } = checkedMove(a, step, pitch);
  const pressed = (pose: Pose, m: string) => pose.actor === m || pose.bodies.includes(m);
  ensure(sameSet(e.bodies, b.bodies.filter(k => !a.bodies.includes(k))));
  ensure(sameSet(e.vacatedBodies, a.bodies.filter(k => !b.bodies.includes(k))));
  ensure(sameSet(e.pressed, f.marks.filter(k => !pressed(a,k) && pressed(b,k))));
  ensure(sameSet(e.released, f.marks.filter(k => pressed(a,k) && !pressed(b,k))));
  ensure(a.closed.length === b.closed.length && e.opened.length === a.closed.filter((v,i) => v && !b.closed[i]).length &&
    e.closed.length === a.closed.filter((v,i) => !v && b.closed[i]).length);
  if (shift) ensure(e.closed.some(g => g.at === shift.gate && g.marks.includes(b.actor)));
  return { glyph, ink, pulled, shift };
}

function advance(f: Facts, command: Command) {
  const { cell, control, held, pieces } = terms(f);
  const move = action('move', { subject: input(command.id), object: controlled,
    origin: cell(f.before.actor), destination: to(cell(f.step.after.actor)) });
  if (f.revelation) return sentences(check(move), check(action('become', { subject:
    noun('orientation', { of: noun('passage', { location: cell(f.before.actor) }) }), state: 'visible' })));
  if (f.effect.opened.length || f.effect.closed.length || f.effect.bodies.length || f.step.after.actor === f.goal) return;
  const poised = f.stance === f.step.after.actor && f.next && f.marks.includes(f.next.after.actor) && !f.futurePiece;
  return sentences(check(poised ? { ...move, purpose: action('prepare', { object: noun('press', { modifier: 'next' }) }) } : move),
    action('stay', { subject: pieces, manner: 'in place', tense: 'should' }),
    ...held.map(k => action('remain', { subject: control(k), state: 'held', tense: 'should' })));
}

function shutter(t: number[], g: Gate, closed: boolean) {
  if ('pattern' in g) return t.join(',') === (closed ? g.pattern.closed : g.pattern.open);
  return corners.every(i => t[i] === g.rim) && arms.includes(g.back)
    && arms.every(i => i === g.back || t[i] === g.accent)
    && t[4] !== g.rim && t[g.back] === (closed ? g.rim : t[4]);
}

function observation(f: Facts, rows: NativeRows, out: NativeRows, scan: ReturnType<typeof inspect>): Clause {
  const { before: a, step: { after: b }, effect: e } = f;
  const { cell, control, passage, held, pieces } = terms(f);
  ensure(out.length === rows.length && out.every((r,i) => r.length === rows[i]?.length));
  const arrival = tile(out, b.actor), origin = tile(out, a.actor);
  ensure(actor(arrival) && arrival[4] === scan.glyph[4] && !actor(origin));
  ensure(b.bodies.every(k => body(tile(out,k), scan.ink)) && e.vacatedBodies.every(k => !body(tile(out,k), scan.ink)));
  ensure(held.every(k => same(tile(rows,k),tile(out,k))));
  const clauses: Clause[] = [action('move', { subject: controlled, tense: 'past',
    origin: cell(a.actor), destination: to(f.marks.includes(b.actor) ? control(b.actor) : cell(b.actor)) })];
  if (scan.shift) {
    // The line's new front is visible. Which individual piece moved is not.
    const { end, n } = scan.shift;
    clauses.push(action('occupy', { subject: n > 1 ? noun('front', { of: noun('line') }) :
      noun('piece', { article: 'a', modifier: 'movable' }), object: f.marks.includes(end) ? control(end) : cell(end) }));
  } else if (scan.pulled) {
    clauses.push(action('follow', { subject: noun('piece', { article: 'a', modifier: 'movable' }), tense: 'past',
      origin: cell(scan.pulled), destination: to(cell(a.actor)) }));
  } else {
    ensure(a.bodies.every(k => same(tile(rows,k),tile(out,k))));
    clauses.push(action('stay', { subject: pieces, tense: 'past', manner: 'in place' }));
  }
  for (const k of held) clauses.push(action('remain', { subject: control(k), state: 'held', tense: 'past' }));
  for (const k of e.released) {
    const t = tile(out,k);
    ensure(corners.every(i => t[i] === t[0]) && arms.every(i => t[i] === t[1]) && t[1] !== t[0]);
    clauses.push(action('become', { subject: control(k), state: 'empty', tense: 'past' }));
  }
  for (const gate of [...e.closed, ...e.opened]) {
    const closed = e.closed.includes(gate);
    const t = tile(out, gate.at), old = tile(rows, gate.at);
    ensure(!same(t, old) && shutter(t, gate, closed));
    if (a.actor !== gate.at && !a.bodies.includes(gate.at)) ensure(shutter(old, gate, !closed));
    clauses.push(action(closed ? 'close' : 'open', { subject: passage(gate.at), tense: 'past' }));
  }
  if (f.revelation) {
    ensure(corners.every(i => origin[i] === origin[0]) && origin[4] !== origin[0] &&
      arms.filter(i => origin[i] === origin[4]).length === 1);
    clauses.push(action('be', { subject: passage(a.actor), state: 'open' }),
      action('remain', { subject: noun('connection', { of: passage(a.actor), with: noun('control', { article: 'a' }) }), state: 'unconfirmed' }));
  }
  return sentences(...clauses);
}

// Resolve the pair from the rim and cross geometry before the press.
function linkedPair(f: Facts, rows: NativeRows, target: string) {
  const mark = tile(rows, target);
  ensure(mark[0] !== mark[4] && corners.every(i => mark[i] === mark[0]) && arms.every(i => mark[i] === mark[4]));
  const { phase: [u,v], pitch } = f.grid;
  const sites: string[] = [];
  for (let y=v; y+pitch<=rows.length; y+=pitch) for (let x=u; x+pitch<=rows[0]!.length; x+=pitch) {
    const at = [x,y].join(','), t = tile(rows, at);
    if (t[4] !== mark[4] && t.every((c,i) => i === 4 || c === mark[4])) sites.push(at);
  }
  ensure(sites.length === f.before.closed.length && sites.length === 2);
  return sites;
}

function reason(f: Facts, command: Command, rows: NativeRows, scan: ReturnType<typeof inspect>): Clause | undefined {
  const { before: a, step: { after: b }, effect: e, routeEvidence: route, next, nextBefore, marks } = f;
  const { cell, control, passage, held, exit } = terms(f);
  const cmd = input(command.id), origin = cell(a.actor), dest = cell(b.actor);
  const barrier = (at: string) => noun('barrier', { location: cell(at) });
  const piece = (at: string) => noun('piece', { location: cell(at) });
  const move = action('move', { subject: cmd, object: controlled, origin, destination: to(dest), tense: 'would' });
  const why: Clause[] = [];
  const routeNote = () => {
    if (!route) return;
    const length = count('command', natural(route.commands));
    if (route.retained) why.push(action('support', { subject: noun('return', { modifier: 'earlier' }),
      object: noun('route', { modifier: 'remaining', of: length }), tense: 'past' }));
    else if (route.reachesExit) why.push(action('find', { subject: such('SIC'), object: noun('route', { article: 'a', of: length }),
      destination: to(exit), tense: 'past' }));
  };
  const remaining = () => {
    if (f.segmentRemaining) why.push(action('leave', { subject: noun('step', { article: 'this' }),
      object: count('move', natural(f.segmentRemaining)), destination: { preposition: 'in', term: noun('segment', { modifier: 'current' }) } }));
  };
  const push = (shift: NonNullable<typeof scan.shift>) => {
    const { gate, n, end } = shift;
    const load = n > 1 ? noun('line', { of: count('piece', n) }) : noun('piece');
    const place = marks.includes(end) ? control(end) : cell(end);
    why.push(relate('when', action('push', { subject: barrier(gate), object: load, tense: 'should', manner: 'one cell' }),
      action('close', { subject: such('it') })));
    why.push(action('reach', { subject: n > 1 ? noun('front', { of: noun('line') }) : noun('piece'), object: place, tense: 'should' }));
  };

  if (f.revelation) return;
  if (scan.shift) {
    ensure(e.pressed.includes(b.actor));
    why.push(action('press', { subject: cmd, object: control(b.actor) }));
    if (scan.pulled) {
      ensure(scan.shift.gate === a.actor);
      why.push(action('pull', { subject: cmd, object: piece(scan.pulled), destination: { preposition: 'onto', term: barrier(a.actor) }, tense: 'would' }));
    }
    push(scan.shift);
    for (const g of e.opened) {
      ensure(g.marks.includes(scan.shift.end) && g.marks.every(m => b.bodies.includes(m)));
      why.push(relate('if', action('open', { subject: passage(g.at), tense: 'should' }),
        action('remain', { subject: termList(...g.marks.map(control)), state: 'held' })));
    }
  } else if (e.opened.length || e.closed.length) {
    if (scan.pulled || e.pressed.length + e.released.length !== 1) return;
    const trigger = e.pressed[0] ?? e.released[0]!;
    why.push(move);
    for (const m of held) why.push(action('remain', { subject: control(m), tense: 'should', state: 'held' }));
    for (const g of [...e.opened,...e.closed]) {
      ensure(g.marks.includes(trigger));
      why.push(relate('if', action(e.opened.includes(g) ? 'open' : 'close', { subject: barrier(g.at), tense: 'should' }),
        action(e.pressed.length ? 'press' : 'release', { subject: controlled, object: control(trigger) })));
    }
    if (f.futureGateCrossing) {
      const crossing = f.futureGateCrossing.after.actor;
      ensure(e.opened.some(g => g.at === crossing));
      why.push(action('use', { subject: noun('route', { modifier: 'projected' }), object: passage(crossing),
        destination: { preposition: 'for', term: noun('crossing', { article: 'a', modifier: 'later' }) } }));
    }
    routeNote();
  } else if (scan.pulled) {
    if (f.futurePiece === a.actor) return;
    ensure(e.bodies.length === 1 && e.bodies[0] === a.actor);
    why.push(move, action('bring', { subject: noun('pull', { modifier: 'measured' }), object: piece(scan.pulled),
      destination: into(noun('square', { modifier: 'vacated', location: origin })), tense: 'would',
      purpose: action('prepare', { object: noun('route'), destination: to(exit) }) }));
    routeNote();
  } else if (b.actor === f.goal) {
    ensure(same(a.closed,b.closed) && sameSet(a.bodies,b.bodies));
    why.push(action('reach', { subject: cmd, object: exit, destination: { preposition: 'in', term: count('move',1) } }));
    why.push(held.length && held.length === marks.length
      ? action('keep', { subject: noun('piece', { modifier: 'movable', plural: true }), object: noun('control',{ modifier: 'all' }), state: 'held', tense: 'can' })
      : action('require', { subject: noun('route', { article: 'this' }), object: noun('change', { article: 'no', of: noun('barrier', { plural: true }) }) }));
  } else if (!next) {
    ensure(route);
    why.push({ ...move, purpose: action('approach', { object: exit }) });
    remaining();
    routeNote();
  } else {
    ensure(nextBefore && f.stance === nextBefore.actor && same(b.closed, nextBefore.closed) && sameSet(b.bodies, nextBefore.bodies));
    const future = checkedMove(nextBefore, next, f.grid.pitch);
    const { actor: stance } = nextBefore, target = next.after.actor;
    const [x,y] = point(b.actor), [u,v] = point(stance), [i,j] = point(a.actor);
    const gap = natural((Math.abs(x-u)+Math.abs(y-v))/f.grid.pitch);
    const turn = input(Number(next.action.action_ref.slice(6)));
    if (!gap) why.push({ ...move, purpose: action('prepare', { object: noun(future.pulled ? 'pull':'press', { modifier: 'next' }) }) });
    else {
      const aligned = x === u && i !== u ? reference('column', (u-f.grid.phase[0])/f.grid.pitch+1)
        : y === v && j !== v ? reference('row', (v-f.grid.phase[1])/f.grid.pitch+1) : undefined;
      why.push(aligned || gap === 1 ? move : { ...move, purpose: action('approach', { object: cell(stance) }) });
      if (aligned) why.push(action('align', { subject: cmd, object: controlled, destination: { preposition: 'with', term: aligned },
        purpose: action('approach', { object: cell(stance) }) }));
      if (gap === 1) why.push(action('remain', { subject: count('step',1),
        destination: { preposition: 'to', term: cell(stance) } }));
    }
    if (future.pulled && !future.shift) {
      ensure(future.pulled === f.futurePiece);
      why.push(relate('and', action('move', { subject: turn, object: controlled, origin: cell(stance),
        destination: to(cell(target)), tense: 'would' }),
        action('pull', { object: piece(future.pulled), destination: into(cell(stance)) })));
      if (marks.includes(stance)) why.push(relate('when',
        action('hold', { subject: noun('piece', { article: 'this' }), object: control(stance), tense: 'can' }),
        action('leave', { subject: controlled })));
      remaining();
      routeNote();
    } else {
      ensure(marks.includes(target) && b.closed.length === next.after.closed.length && !future.pulled);
      const opens = b.closed.filter((closed,i) => closed && !next.after.closed[i]).length;
      const closes = b.closed.filter((closed,i) => !closed && next.after.closed[i]).length;
      ensure(opens+closes);
      why.push(action('press', { subject: turn, object: control(target), origin: cell(stance), tense: 'would' }));
      if (future.shift) {
        ensure(closes === 1);
        push(future.shift);
        if (opens) why.push(action('open', { subject: count('passage',opens), tense: 'should' }));
      } else if (held.length === 1 && marks.length === 2 && opens === 2 && !closes) {
        const gates = linkedPair(f, rows, target);
        why.push(relate('if', action('open', { subject: noun('barrier', { modifier: 'both' }),
          location: pair(cell(gates[0]!), cell(gates[1]!)), tense: 'should' }),
          action('remain', { subject: control(held[0]!), state: 'held' })));
      } else {
        ensure(!opens || !closes);
        why.push(action(opens ? 'open' : 'close', { subject: count('barrier',opens+closes), tense: 'should' }));
      }
    }
  }
  return sentences(...why);
}

function optional<T>(read: () => T): T | undefined {
  try { return read(); } catch (error) {
    if (error instanceof TypeError || error instanceof RangeError) return;
    throw error;
  }
}

export function circuitReading(choice: CapturedChoiceRationale, command: Command, before: NativeRows, after?: NativeRows): Reading | undefined {
  return optional(() => {
    if (choice.criterion.startsWith('input.encounter_order.')) return after ? undefined : clickTest(choice, command, before);
    if (!choice.criterion.startsWith('circuit.')) return;
    const f = choice.facts as unknown as Facts, stamp = choice.capturedAt;
    ensure(stamp.stepIndex === f.index && (!f.index || (choice.continuation?.matched === true &&
      choice.continuation.action === stamp.sequence && choice.continuation.observationRef === stamp.observationRef)));
    verify(choice, pullCircuitChoiceFromFacts(f, choice.evidence));
    const scan = inspect(f, command, before);
    if (after) {
      if (f.step.after.actor === f.goal) return;
      return { result: observation(f, before, after, scan) };
    }
    const reading: Reading = {};
    const why = optional(() => reason(f, command, before, scan));
    const test = optional(() => advance(f, command));
    if (why) reading.reason = why;
    if (test) reading.expectation = test;
    return Object.keys(reading).length ? reading : undefined;
  });
}
