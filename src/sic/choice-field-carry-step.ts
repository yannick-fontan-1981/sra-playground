import { carryPath } from './choice-carry-path.ts';
import { bridgeChoice, type Passage } from './choice-bridge-carry.ts';
import type { FieldCarryPlan } from './observed-field-carry.ts';
import { fieldCarryChoice } from './choice-transport-rationales.ts';
import { commandTerm } from './choice-input-rationale.ts';
import { action, check, count, noun, pair, relate, sentences, site, such, termList, type Clause } from './reasoning-english.ts';
import { choiceRationale } from './choice-rationale.ts';

// Planner keys locate the top-left pixels of tiles. Capture the measured grid
// before converting those positions to the same cells as the board description.
export function fieldCarryStepChoice(plan: FieldCarryPlan, index: number,
  details: Parameters<typeof fieldCarryChoice>[2], exit: string | undefined, pitch: number, gates: readonly Passage[] = []) {
  const base = basicCarryChoice(plan, index, details, exit, pitch, gates);
  const choice = carryPath(plan, index, base, pitch, exit) ?? base;
  const prior = plan.steps[index - 1];
  if (!prior || !choice.expected || !choice.facts.grid) return choice;
  // Prior projections become facts only after a successful native check
  // and a fresh guard at selection time. Retain the kind of change here.
  const start = plan.steps[index - 2]?.after ?? plan.start;
  const end = prior.after;
  const shifted = (a: unknown, b: unknown) => Array.isArray(a) && Array.isArray(b)
    && a.every(k => typeof k === 'string') && b.every(k => typeof k === 'string')
    && a.length === b.length && a.some(k => !b.includes(k));
  const held = Object.keys(plan.marks).filter(k => start.bodies.includes(k) && end.bodies.includes(k));
  // A stationary pattern can also hold a mark. A count restricted to
  // bodies would then disagree with the preceding observation. The
  // comparison still warrants continuing from the measured positions.
  const patternOnMark = (state: typeof start) => 'hazards' in state && Array.isArray(state.hazards)
    && state.hazards.some(key => typeof key === 'string' && Object.hasOwn(plan.marks, key));
  const mirror = plan.memory.mirror;
  const reflected = mirror && prior.action.action_ref === mirror.action && plan.evidence.includes(mirror.ref);
  const previousCarry = reflected && start.actor !== end.actor ? 'paired_landing'
    : 'supports' in start && 'supports' in end && shifted(start.supports, end.supports) ? 'support'
    : shifted(start.bodies, end.bodies) ? 'positions'
    : 'hazards' in start && 'hazards' in end && shifted(start.hazards, end.hazards) ? 'positions'
    : patternOnMark(start) || patternOnMark(end) ? 'positions'
    : held.length ? 'held'
    : prior.action.action_ref === plan.steps[index]!.action.action_ref ? 'repeat' : 'landing';
  return { ...choice, facts: { ...choice.facts, previousCarry, previousHolds: held.length } };
}

function basicCarryChoice(plan: FieldCarryPlan, index: number,
  details: Parameters<typeof fieldCarryChoice>[2], exit: string | undefined, pitch: number, gates: readonly Passage[]) {
  const fallback = fieldCarryChoice(plan, index, details, exit);
  const { memory, evidence, composition, bridge, localRoute } = plan;
  const { phase, radius } = memory.profile;
  const before = plan.steps[index - 1]?.after ?? plan.start, { action: input, after } = plan.steps[index]!;
  const command = commandTerm(input.action_ref);
  const point = (cell: string) => cell.split(',').map(Number) as [number, number];
  const valid = (cell: string) => /^\d+,\d+$/.test(cell) && point(cell).every((v, i) =>
    Number.isSafeInteger(v) && v % pitch === phase[i]);
  const at = (cell: string) => {
    const [x, y] = point(cell);
    return site((x - phase[0]) / pitch + 1, (y - phase[1]) / pitch + 1);
  };
  if (!command || !evidence.length || !evidence.every(Boolean) || !Number.isSafeInteger(pitch) || pitch < 1
    || ![before.actor, after.actor, ...before.bodies, ...after.bodies, ...Object.keys(plan.marks), plan.target,
      ...(composition?.target ?? []), ...(exit ? [exit] : [])].every(valid)) return fallback;
  const grid = { phase, pitch };
  const outline = noun('outline');
  const pieces = (cells: readonly string[]) => noun('piece', { plural: cells.length > 1 ? true : undefined,
    location: termList(...cells.map(at)) });
  const direction = memory.controls[input.action_ref];
  if (bridge) {
    const crossing = bridgeChoice(plan, index, details, fallback, command, grid, gates);
    if (crossing) return crossing;
  }
  if (plan.observe) {
    if (direction || index || memory.tried.includes(input.action_ref) || !before.bodies.length
      || before.actor !== after.actor) return fallback;
    const goal = action('measure', { object: noun('effect', { of: command }) });
    return choiceRationale(fallback.criterion, sentences(
      action('have', { subject: such('SIC'), object: noun('measurement', { article: 'no' }), destination: { preposition: 'for', term: command } }),
      action('use', { object: noun('outline', { location: at(before.actor) }), purpose: goal })),
    { ...fallback.facts, grid, tried: memory.tried }, evidence, { goal, expected: sentences(
      check(action('move', { subject: noun('outline', { location: at(before.actor) }) })),
      action('compare', { object: noun('position', { plural: true, of: pieces(before.bodies) }),
        destination: { preposition: 'after', term: command }, instrument: noun('position', { article: 'their', plural: true, modifier: 'current' }) })) });
  }
  // This test is only proposed when the unique preview agrees with the
  // reflected landing. It is still an experiment, not a measured command.
  if (fallback.criterion === 'carry.test_matching_reflection' && plan.reflectionTrial) {
    if (index || plan.steps.length !== 1 || direction || memory.mirror || !memory.witness
      || !evidence.includes(memory.witness) || !exit || after.actor !== plan.target || before.actor === after.actor
      || before.bodies.length !== after.bodies.length || before.bodies.some((b, i) => after.bodies[i] !== b)
      || before.bodies.includes(after.actor) || bridge || localRoute || composition) return fallback;
    const actor = noun('piece', { with: outline });
    const landing = noun('landing', { modifier: 'projected', location: at(plan.target) });
    const goal = action('test', { object: noun('reflection'), origin: at(before.actor),
      destination: { preposition: 'toward', term: noun('exit') } });
    const why = sentences(action('match', { subject: noun('mark', { modifier: 'visible' }), object: landing }),
      action('use', { object: command, purpose: goal }));
    const reach = action('appear', { subject: actor, location: at(after.actor) });
    const expected = check(before.bodies.length ? relate('while', reach, action('stay', {
      subject: pieces(before.bodies), manner: 'in place' })) : reach);
    return choiceRationale(fallback.criterion, why, { ...fallback.facts, grid, witness: memory.witness },
      evidence, { goal, expected });
  }
  // The expected return depends on this step, not on whether the route
  // already demonstrates access to a linked crossing. Keep its own proof below.
  if (fallback.criterion === 'carry.reuse_feasible_carry_route' && !bridge?.linked) {
    const actor = noun('piece', { with: outline });
    const mobile = noun('piece', { modifier: 'movable' });
    const search = composition?.searches?.at(-1);
    const placed = after.bodies.filter(cell => !before.bodies.includes(cell));
    const distinct = (cells: string[]) => new Set(cells).size === cells.length;
    if (!exit || before.actor === exit || plan.gateProbe || plan.testControl || plan.reflectionTrial
      || composition && (composition.at === index || search?.kind !== 'access' || !search.found)
      || details.addedSupport || details.movedSupport || details.onSupport
      || phase.some(v => !Number.isSafeInteger(v) || v < 0 || v >= pitch)
      || before.bodies.length !== after.bodies.length || !distinct([before.actor, ...before.bodies])
      || !distinct([after.actor, ...after.bodies]) || placed.length !== details.placed.length
      || placed.some((cell, i) => cell !== details.placed[i])) return fallback;
    // Compare indexed bodies, not just newly occupied squares. A train of
    // pieces can move into vacated positions with only one new square.
    const shifts = (start: string[], end: string[]) => start.flatMap((from, i) =>
      from === end[i] ? [] : [{ from, to: end[i]! }]);
    const bodies = shifts(before.bodies, after.bodies);
    const motion = (subject: ReturnType<typeof noun>, from: string, to: string) =>
      action('move', { subject, origin: at(from), destination: { preposition: 'to', term: at(to) } });
    const mirror = memory.mirror;
    if (before.actor === after.actor) {
      const [body] = bodies;
      if (direction || !plan.reflectiveRoute || !mirror || mirror.action !== input.action_ref
        || !evidence.includes(mirror.ref) || !body || bodies.length !== 1 || bridge) return fallback;
      // This can be the first attempted reflection of a body. Only the
      // predicted positions are in question, not a measured carrying effect.
      const expected = check(relate('while', action('stay', { subject: actor, location: at(before.actor) }),
        motion(mobile, body.from, body.to)));
      return choiceRationale(fallback.criterion, fallback.clause, { ...fallback.facts, grid, reflectiveRoute: true },
        evidence, { goal: fallback.goal, expected });
    }
    if (!direction || !evidence.includes(direction.ref) || direction.delta.length !== 2
      || direction.delta.reduce((n, v) => n + Math.abs(v), 0) !== 1
      || !Number.isSafeInteger(radius) || radius < 0) return fallback;
    const follows = ({ from, to }: { from: string; to: string }) => point(from).every((v, i) =>
      Math.abs(v - point(before.actor)[i]!) <= radius * pitch && v + pitch * direction.delta[i]! === point(to)[i]);
    if (!follows({ from: before.actor, to: after.actor }) || !bodies.every(follows)
      || bodies.length && (!memory.witness || !evidence.includes(memory.witness))) return fallback;
    const hazards: { from: string; to: string }[] = [];
    if (bridge) {
      if (!('hazards' in before) || !Array.isArray(before.hazards) || !('hazards' in after)
        || before.hazards.length !== after.hazards.length) return fallback;
      hazards.push(...shifts(before.hazards, after.hazards));
      if (hazards.some(h => !valid(h.from) || !valid(h.to) || !follows(h))) return fallback;
    }
    const landing = motion(actor, before.actor, after.actor);
    let expected: Clause;
    if (after.actor === exit) {
      if (plan.target !== exit || index !== plan.steps.length - 1 || bodies.length || hazards.length) return fallback;
      expected = check(relate('and', action('move', { subject: actor, origin: at(before.actor),
        destination: { preposition: 'to', term: noun('exit', { location: at(exit) }) } }),
      action('record', { subject: noun('game'), object: such('level completion') })));
    } else {
      const stationary = noun('piece', { modifier: 'movable', plural: before.bodies.length > 1 ? true : undefined,
        location: termList(...before.bodies.map(at)) });
      const first = bodies.length || !before.bodies.length ? check(landing)
        : check(relate('while', landing, action('stay', { subject: stationary, manner: 'in place' })));
      expected = sentences(first, ...bodies.map(b => check(action('reach', {
        subject: noun('piece', { modifier: 'movable', location: at(b.from) }), object: at(b.to) }))),
        ...hazards.map(h => check(motion(noun('pattern'), h.from, h.to))));
    }
    const chain = bodies.length === 2 && bodies.some(b => bodies.some(other => other.from === b.to));
    const solo = index === 0 && !before.bodies.length && evidence[0] === direction.ref;
    if ((chain || solo) && !bridge && !composition && localRoute?.purpose === 'reach_exit'
      && plan.target === exit && localRoute.commands > index && after.actor !== exit) {
      const why = sentences(chain
        ? relate('so', action('be', { subject: pieces(bodies.map(b => b.from)), destination: { preposition: 'in', term: outline } }),
          action('carry', { subject: command, object: such('them'), state: 'together', tense: 'should' }))
        : action('find', { subject: such('SIC'), object: noun('piece', { article: 'no', modifier: 'movable', plural: true }),
            destination: { preposition: 'after', term: noun('action', { modifier: 'earlier', evidenceActionRef: direction.ref }) }, tense: 'past' }),
        ...(chain ? [action('reach', { subject: noun('route', { modifier: 'planned' }),
          object: noun('exit', { location: at(exit) }), destination: { preposition: 'in', term: count('move', localRoute.commands - index) } })]
          : [action('find', { subject: such('SIC'), object: noun('route', { article: 'a', of: count('command', localRoute.commands) }),
            destination: { preposition: 'to', term: noun('exit', { location: at(exit) }) }, tense: 'past' }),
          action('move', { subject: command, object: actor, destination: { preposition: 'to', term: at(after.actor) }, tense: 'would' })]));
      return choiceRationale(fallback.criterion, why,
        { ...fallback.facts, grid, direction, ...(chain ? { radius, witness: memory.witness, chain } : { solo }) },
        evidence, { goal: fallback.goal, expected });
    }
    // The solver can stop its local search at a takeoff square. Its path
    // length excludes the untested command, and may exceed the issued prefix.
    const approach = localRoute?.purpose === 'reach_reflection' && plan.target !== exit;
    const direct = localRoute?.purpose === 'reach_exit' && plan.target === exit;
    if (localRoute && (approach || direct) && !bridge && !composition && !plan.reflectiveRoute
      && Number.isSafeInteger(localRoute.commands) && localRoute.commands >= plan.steps.length
      && (plan.steps.at(-1)?.after.actor === plan.target) === (localRoute.commands === plan.steps.length)
      && !plan.steps.slice(0, -1).some(s => s.after.actor === plan.target)
      && before.actor !== plan.target && bodies.length <= 1) {
      const remaining = localRoute.commands - index;
      const target = approach ? at(plan.target) : noun('exit', { location: at(exit) });
      const goal = action('reach', { object: target });
      const held = Object.keys(plan.marks).filter(mark => before.bodies.includes(mark) && after.bodies.includes(mark));
      const why: Clause[] = [];
      // Only shorten a repeated direction inside the prefix when it
      // actually reduces distance. A detour is not progress in a straight line.
      const [x,y] = point(plan.target);
      const distance = (cell: string) => Math.abs(point(cell)[0]-x) + Math.abs(point(cell)[1]-y);
      const closer = direct && index > 0 && index + 1 < plan.steps.length && !held.length
        && plan.steps[index-1]!.action.action_ref === input.action_ref && distance(after.actor) < distance(before.actor);
      if (closer) {
        why.push(action('use', { object: command, purpose: action('approach', {
          object: target, destination: { preposition: 'through', term: at(after.actor) } }) }));
      } else if (approach && index > 0) {
        // The initial choice counts the route. Subsequent steps distinguish
        // the current landing from the planned reflection point.
        why.push(action('move', { subject: command, object: outline, tense: 'would',
          destination: { preposition: 'to', term: at(after.actor) } }));
      } else {
        if (remaining > 1) why.push(action('reach', { subject: noun('route', { modifier: 'planned' }),
          object: target, destination: { preposition: 'in', term: count('move', remaining) } }));
        if (!direct || !bodies.length || remaining === 1) why.push(action('move', { subject: command,
          object: approach && held.length ? outline : actor, tense: 'would',
          destination: { preposition: 'to', term: remaining === 1 ? target : at(after.actor) } }));
      }
      if (approach) why.push(action('test', { subject: such('SIC'), object: noun('reflection', { article: 'a' }),
        tense: 'can', ...(remaining > 1 ? { origin: at(plan.target) } : {}),
        destination: { preposition: 'toward', term: noun('exit') } }));
      if (bodies.length) why.push(action('carry', { subject: !closer && direct && remaining > 1 ? command : outline, tense: 'should',
        object: pieces([bodies[0]!.from]), destination: { preposition: 'to', term: at(bodies[0]!.to) } }));
      if (held.length) why.push(action('remain', { subject: noun('mark', { plural: held.length > 1 ? true : undefined,
        location: termList(...held.map(at)) }), tense: 'should', state: 'occupied' }));
      return choiceRationale(fallback.criterion, sentences(...why), { ...fallback.facts, grid, direction, remaining, held,
        ...(bodies.length ? { witness: memory.witness } : {}) }, evidence, { goal, expected });
    }
    return choiceRationale(fallback.criterion, fallback.clause,
      { ...fallback.facts, grid, direction, ...(bodies.length ? { witness: memory.witness } : {}) },
      evidence, { goal: fallback.goal, expected });
  }
  if (!direction || !evidence.includes(direction.ref) || direction.delta.reduce((n, v) => n + Math.abs(v), 0) !== 1
    || !point(before.actor).every((v, i) => v + pitch * direction.delta[i]! === point(after.actor)[i])
    || before.bodies.length !== after.bodies.length || details.movedSupport || details.onSupport) return fallback;
  const held = Object.keys(plan.marks).filter(mark => before.bodies.includes(mark) && after.bodies.includes(mark));
  const facts = { ...fallback.facts, grid, direction, held };
  const move = action('move', { subject: command, object: outline, tense: 'would', destination: { preposition: 'to', term: at(after.actor) } });
  const landing = action('reach', { subject: outline, object: at(after.actor) });
  const moved = before.bodies.flatMap((from, i) => from === after.bodies[i] ? [] : [{ from, to: after.bodies[i]! }]);
  if (moved.some(({ from, to }) => !point(from).every((v, i) => v + pitch * direction.delta[i]! === point(to)[i]))) return fallback;
  const verifyMove = moved.length ? check(relate('and', landing, action('reach', {
    subject: pieces(moved.map(m => m.from)), object: termList(...moved.map(m => at(m.to))) })))
    : before.bodies.length ? check(relate('while', landing, action('stay', { subject: pieces(before.bodies), manner: 'in place' })))
      : check(landing);
  const keep = () => action('remain', { subject: noun('mark', { plural: held.length > 1 ? true : undefined,
    location: termList(...held.map(at)) }), tense: 'should', state: 'occupied' });

  const search = composition?.searches?.at(-1);
  if (composition && search?.kind === 'interaction' && search.found && search.commands
    && (fallback.criterion === 'carry.prepare_joint_contact' || fallback.criterion === 'carry.test_joint_effect')) {
    const [a, b] = composition.target;
    const separation = point(a).reduce((n, v, i) => n + Math.abs(v - point(b)[i]!), 0);
    const now = composition.at === index;
    if (separation !== pitch || before.bodies.length < 2 || search.commands < plan.steps.length
      || now !== (search.commands === index + 1) || now && ![a, b].every(p => after.bodies.includes(p))) return fallback;
    const sites = pair(at(a), at(b));
    const why: Clause[] = [];
    // Approaching a contact site can increase the separation between the
    // two pieces. Distinguish that alignment from closing the gap.
    const shift = moved.length === 1 ? moved[0] : undefined;
    const partner = before.bodies.find(k => shift && k !== shift.from && after.bodies.includes(k));
    const gap = (k: string, other: string) => point(k).reduce((n,v,i) => n + Math.abs(v-point(other)[i]!), 0);
    const near = (k: string) => Math.min(gap(k,a), gap(k,b));
    const closer = shift && partner && gap(shift.to, partner) < gap(shift.from, partner);
    const approach = !now && shift && partner && before.bodies.length === 2
      && memory.witness && evidence.includes(memory.witness)
      && point(shift.from).every((v,i) => Math.abs(v - point(before.actor)[i]!) <= radius * pitch)
      && (closer || near(shift.to) < near(shift.from)) && gap(shift.to, partner) > pitch;
    if ((!index || !approach) && composition.searches?.some(s => s.kind === 'exit' && !s.found)) why.push(
      action('find', { subject: such('SIC'), tense: 'past', object: noun('route', { article: 'no' }),
        destination: { preposition: 'to', term: noun('exit') } }));
    const goal = action('test', { object: noun('effect', { of: noun('contact') }) });
    if (now) {
      why.push(action('bring', { subject: command, object: count('piece', 2), tense: 'may',
        destination: { preposition: 'into', term: noun('contact', { article: undefined }) }, location: sites }),
      action('remain', { subject: noun('effect', { of: noun('contact', { article: 'this' }) }), state: 'unknown' }));
    } else if (approach && shift) {
      why.push(action('carry', { subject: command, tense: 'should', object: pieces([shift.from]),
        destination: { preposition: 'toward', term: closer ? noun('piece', { modifier: 'other' })
          : noun('site', { modifier: 'planned', plural: true }) } }),
      action('prepare', { subject: noun('move', { article: 'this' }), object: noun('contact', { article: undefined,
        location: sites }) }),
      action('remain', { subject: noun('effect', { of: noun('contact') }), state: 'unknown' }));
    } else {
      why.push(action('use', { object: command, purpose: action('reach', { object: at(after.actor) }) }),
        action('bring', { subject: noun('plan'), object: count('piece', 2), tense: 'can',
          destination: { preposition: 'into', term: noun('contact', { article: undefined }) }, location: sites }),
        action('remain', { subject: noun('effect'), state: 'unknown' }));
    }
    if (held.length) why.push(keep());
    const expected = now ? sentences(check(landing),
      check(action('change', { subject: noun('piece', { plural: true, location: sites }) })),
      check(action('change', { subject: noun('board'), manner: 'elsewhere' }))) : verifyMove;
    return choiceRationale(fallback.criterion, sentences(...why), facts, evidence, { goal, expected });
  }

  if (fallback.criterion === 'carry.leave_piece_holding_control' && moved.length === 1
    && (localRoute?.purpose === 'hold_control' || bridge?.linked && bridge.controls?.includes(plan.target))
    && plan.marks[plan.target] && memory.witness && evidence.includes(memory.witness)) {
    const { from, to } = moved[0]!;
    if (!point(from).every((v, i) => Math.abs(v - point(before.actor)[i]!) <= pitch * radius)) return fallback;
    const mark = noun('mark', { location: at(plan.target) });
    const goal = action('hold', { object: mark });
    const witness = index === 0 && direction.ref === memory.witness && evidence[0] === direction.ref;
    const why = sentences(...(witness ? [action('move', { subject: noun('command', { modifier: 'earlier', evidenceActionRef: direction.ref }),
      object: pair(outline, noun('piece', { article: 'a' })), state: 'together', tense: 'past' })] : []),
    action('need', { subject: noun('passage'), object: noun('piece', { article: 'a' }),
      destination: { preposition: 'on', term: mark } }),
    action('be', { subject: pieces([from]), destination: { preposition: 'in', term: outline } }),
    action('carry', { subject: command, object: such('it'), tense: 'may', destination: { preposition: 'to', term: at(to) } }));
    return choiceRationale(fallback.criterion, why, { ...facts, radius, witness: memory.witness }, evidence, { goal, expected: verifyMove });
  }

  if (fallback.criterion === 'carry.reuse_feasible_carry_route' && exit && plan.target === exit
    && bridge?.linked && bridge.commands === plan.steps.length && plan.steps.at(-1)?.after.actor === exit
    && !moved.length && held.length && before.actor !== exit && (after.actor === exit) === (index === bridge.commands - 1)) {
    const destination = noun('exit', { location: at(exit) });
    const goal = action('reach', { object: destination });
    const remaining = bridge.commands - index;
    const route = action('lead', { subject: noun('crossing', { modifier: 'measured' }),
      destination: { preposition: 'to', term: destination } });
    const budget = action('remain', { subject: count('command', remaining, bridge.commands) });
    const distance = (k: string) => point(k).reduce((n,v,i) => n + Math.abs(v - point(exit)[i]!), 0);
    const why = index && held.length > 1 && distance(after.actor) < distance(before.actor)
      ? sentences(budget, action('use', { object: command, purpose: after.actor === exit
        ? goal : action('approach', { object: destination, destination: { preposition: 'through', term: at(after.actor) } }) }), keep())
      : sentences(route, budget, move, keep());
    const expected = after.actor !== exit ? verifyMove : check(relate('and', action('reach', { subject: outline, object: destination }),
      action('record', { subject: noun('game'), object: such('level completion') })));
    return choiceRationale(fallback.criterion, why, { ...facts, remaining }, evidence, { goal, expected });
  }
  return fallback;
}
