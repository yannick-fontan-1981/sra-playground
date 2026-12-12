import { choiceRationale } from './choice-rationale.ts';
import { commandTerm } from './choice-input-rationale.ts';
import type { PullCircuitPlan } from './observed-pull-circuits.ts';
import { action, check, count, noun, pair, relate, sentences, site, such, termList, type Clause, type Term } from './reasoning-english.ts';

type Gates = PullCircuitPlan['field']['gates'];
type CircuitChanges = {
  bodies: string[]; vacatedBodies: string[]; pressed: string[]; released: string[]; opened: Gates; closed: Gates;
};

function captureCircuit(plan: PullCircuitPlan, index: number, effect: CircuitChanges) {
  const { phase, pitch } = plan.roles.grid;
  const before = plan.steps[index - 1]?.after ?? plan.start, step = plan.steps[index]!;
  // The issued prefix may stop at a change of gate state. Only the retained
  // pre-command path can justify referring to a later pull or crossing.
  const path = plan.choicePath ?? plan.steps;
  const nextIndex = path.findIndex((leg, i) => i > index && (leg.after.bodies.some(at => !path[i - 1]!.after.bodies.includes(at))
    || leg.after.closed.some((closed, j) => closed !== path[i - 1]!.after.closed[j])));
  const next = nextIndex < 0 ? null : path[nextIndex]!;
  const nextBefore = nextIndex < 0 ? null : path[nextIndex - 1]!.after;
  const futurePiece = next && nextBefore && !next.actuated && next.after.bodies.includes(nextBefore.actor)
    ? nextBefore.bodies.find(at => !next.after.bodies.includes(at)) : undefined;
  const futureGateCrossing = path.slice(index + 1).find(leg => effect.opened.some(gate => gate.at === leg.after.actor));
  const marks = [...new Set(plan.field.gates.flatMap(gate => gate.marks))];
  return { index, before, step, effect, next, nextBefore, stance: nextBefore?.actor ?? null,
    futurePiece: futurePiece ?? null, futureGateCrossing: futureGateCrossing ?? null, goal: plan.field.goal,
    grid: { phase, pitch }, marks, segmentRemaining: plan.steps.length - index - 1,
    routeEvidence: plan.routeEvidence ?? null, revelation: plan.revelation?.map(candidate => candidate.pose) ?? null };
}

export function pullCircuitChoice(plan: PullCircuitPlan, index: number, effect: CircuitChanges, evidence: readonly string[]) {
  return pullCircuitChoiceFromFacts(captureCircuit(plan, index, effect), evidence);
}

/** All predictions come from the projection. The current check must never
 * test a future leg of the route. */
export function pullCircuitChoiceFromFacts(facts: ReturnType<typeof captureCircuit>, evidence: readonly string[]) {
  const { before, step, effect, next, stance, futurePiece, futureGateCrossing, routeEvidence, revelation, grid, marks } = facts;
  const after = step.after;
  const cell = (key: string): Term => {
    const [x, y] = key.split(',').map(Number);
    return site((x! - grid.phase[0]) / grid.pitch + 1, (y! - grid.phase[1]) / grid.pitch + 1);
  };
  const actor = noun('piece', { modifier: 'controlled' });
  const load = noun('piece', { modifier: 'movable' });
  const control = (key: string) => noun('control', { location: cell(key) });
  const exit = noun('exit', { location: cell(facts.goal) });
  const command = commandTerm(step.action.action_ref) ?? noun('move', { article: 'this' });
  const gates = [...effect.opened, ...effect.closed];
  const passage = (key: string) => {
    const row = Number(key.split(',')[1]);
    const peer = gates.length === 2 && gates.find(gate => gate.at !== key);
    const other = peer ? Number(peer.at.split(',')[1]) : row;
    return noun('passage', { location: cell(key), modifier: row === other ? undefined : row < other ? 'upper' : 'lower' });
  };
  const retained = marks.filter(at => after.bodies.includes(at) && before.bodies.includes(at));
  const holding = (at: string) => action('keep', { subject: noun('piece', { article: 'a', modifier: 'movable' }), object: control(at), state: 'held' });
  const goalStep = after.actor === facts.goal;
  const landing = action('reach', { subject: actor, object: goalStep ? exit : cell(after.actor) });
  const moves = effect.bodies.length > 0;
  const shift = moves ? action('reach', { subject: noun('piece', {
    modifier: 'movable', ...(effect.bodies.length > 1 ? { plural: true } : {}) }),
    object: effect.bodies.length === 1 ? cell(effect.bodies[0]!) : termList(...effect.bodies.map(cell)) })
    : action('stay', { subject: noun('piece', { modifier: 'movable', plural: true }), manner: 'in place' });
  const gateChanges = [
    ...effect.opened.map(gate => action('open', { subject: passage(gate.at) })),
    ...effect.closed.map(gate => action('close', { subject: passage(gate.at) })),
  ];
  const changes = [
    ...effect.pressed.map(at => check(action('become', { subject: control(at), state: 'occupied' }))),
    ...effect.released.map(at => check(action('become', { subject: control(at), state: 'empty' }))),
    ...(gateChanges.length === 2 ? [check(relate('and', gateChanges[0]!, gateChanges[1]!))]
      : gateChanges.map(change => check(change))),
  ];
  const expected = revelation ? sentences(check(landing), check(action('become', {
    subject: noun('orientation', { of: passage(before.actor) }), state: 'visible' })))
    : sentences(check(goalStep && !moves ? landing : relate('and', landing, shift)), ...changes,
      ...(goalStep ? [...retained.map(at => check(holding(at))), check(action('record', {
        subject: noun('game'), object: such('level completion') }))] : []));

  const why: Clause[] = [];
  const to = (term: Term) => ({ preposition: 'to' as const, term });
  const pullFrom = effect.vacatedBodies[0];
  const pull = pullFrom && effect.bodies.length === 1 && effect.bodies[0] === before.actor && !step.actuated
    ? action('pull', { subject: command, object: load, tense: 'can',
      origin: effect.released.includes(pullFrom) ? control(pullFrom) : cell(pullFrom),
      destination: to(marks.includes(before.actor) ? control(before.actor) : cell(before.actor)) }) : undefined;
  const move = action('move', { subject: command, object: actor, tense: 'can', destination: to(cell(after.actor)) });
  function preparePull() {
    if (!futurePiece || !stance || !next) return;
    why.push(action('require', { subject: noun('pull', { modifier: 'measured' }), object: pair(
      noun('piece', { modifier: 'adjacent', location: cell(futurePiece) }),
      noun('landing', { modifier: 'free', location: cell(next.after.actor) })) }));
    why.push(action('prepare', { subject: noun('move', { article: 'this' }), object: noun('actor'),
      purpose: action('pull', { object: load, destination: to(cell(stance)) }) }));
  }

  let criterion: string;
  if (revelation) {
    criterion = 'uncover_ambiguous_gate';
    why.push(action('cover', { subject: actor, object: passage(before.actor) }),
      action('reveal', { subject: command, object: noun('orientation', { article: 'its' }), tense: 'can',
        purpose: action('distinguish', { object: count('orientation', revelation.length, undefined, 'compatible') }) }));
  } else if (step.actuated) {
    criterion = 'use_gate_displacement';
    const origin = step.gateMotion ?? before;
    const gate = step.gateMotion?.shifts[0]?.gate ?? effect.closed.find(g => origin.actor === g.at || origin.bodies.includes(g.at))?.at;
    const shifted = after.bodies.filter(at => !origin.bodies.includes(at));
    const subject = gate ? passage(gate) : noun('passage', { modifier: 'occupied' });
    why.push(relate('when', action('shift', { subject, object: shifted.length ? load : actor, tense: 'can',
      ...(shifted.length <= 1 ? { destination: to(cell(shifted[0] ?? after.actor)) } : {}) }),
      action('close', { subject: such('it') })));
    for (const at of shifted.filter(at => marks.includes(at))) {
      why.push(action('hold', { subject: load, object: control(at), tense: 'can' }));
    }
  } else if ((effect.pressed.length || effect.released.length) && gates.length) {
    const pressing = effect.pressed.length > 0;
    criterion = pressing ? 'press_linked_gate' : 'release_linked_gate';
    if (pull) why.push(pull);
    const jointRelease = pull && !pressing && effect.released.length === 1 && effect.opened.length === 1
      && effect.closed.length === 1 && gates.every(gate => gate.marks.includes(effect.released[0]!));
    if (jointRelease) why.push(relate('and',
      action('open', { subject: noun('release', { article: 'this' }), object: passage(effect.opened[0]!.at), tense: 'can' }),
      action('close', { object: passage(effect.closed[0]!.at) })));
    else for (const gate of gates) {
      const mark = [...effect.pressed, ...effect.released].find(at => gate.marks.includes(at));
      const change = action(effect.opened.includes(gate) ? 'open' : 'close', { subject: passage(gate.at), tense: 'can' });
      if (!mark) { why.push(change); continue; }
      const press = effect.pressed.includes(mark);
      const owner = (press ? after : before).bodies.includes(mark) ? load : noun('actor');
      why.push(relate('when', change, action(press ? 'hold' : 'release', { subject: owner, object: control(mark) })));
    }
    if (futureGateCrossing) why.push(action('use', { subject: noun('route', { modifier: 'projected' }),
      object: passage(futureGateCrossing.after.actor), destination: { preposition: 'for', term: noun('crossing', { article: 'a', modifier: 'later' }) } }));
    if (!pull) preparePull();
  } else if (effect.pressed.some(at => after.bodies.includes(at))) {
    criterion = 'leave_control_held';
    const at = effect.pressed.find(at => after.bodies.includes(at))!;
    why.push(pull ?? move, action('hold', { subject: load, object: control(at), tense: 'can',
      destination: { preposition: 'after', term: noun('departure', { of: actor }) } }));
  } else if (moves) {
    criterion = 'pull_for_later_access';
    why.push(pull ?? move);
    if (futurePiece && effect.bodies.includes(futurePiece) && next && stance) {
      why.push(action('pull', { subject: noun('move', { modifier: 'later', article: 'a' }), object: noun('piece', { modifier: 'same' }),
        tense: 'can', destination: to(cell(stance)) }));
    } else if (routeEvidence?.reachesExit) {
      why.push(action('use', { subject: noun('route', { modifier: 'projected' }), object: noun('placement', { article: 'this' }),
        purpose: action('reach', { object: exit }) }));
    }
  } else if (next && stance) {
    criterion = 'reach_gate_or_pull_stance';
    why.push(move);
    if (futurePiece) preparePull();
    else why.push(action('require', { subject: noun(next.actuated ? 'movement' : 'contact', { modifier: 'planned' }),
      object: noun('actor', { location: cell(stance) }), purpose: action('change', { object: noun('access') }) }));
  } else {
    criterion = 'walk_through_open_gates';
    const walk = goalStep ? action('move', { subject: command, object: actor, tense: 'can', destination: { preposition: 'onto', term: exit } })
      : action('move', { subject: command, object: actor, tense: 'can', destination: to(cell(after.actor)),
        ...(routeEvidence?.reachesExit ? { purpose: action('approach', { object: exit }) } : {}) });
    why.push(retained.length === 1 ? relate('while', walk, holding(retained[0]!)) : walk);
    if (facts.segmentRemaining) why.push(action('have', { subject: noun('leg', { modifier: 'current' }),
      object: count('move', facts.segmentRemaining, undefined, 'remaining') }));
  }
  if (facts.index === 0 && routeEvidence) {
    const length = count('command', routeEvidence.commands);
    why.push(routeEvidence.retained ? action('support', { subject: noun('return', { modifier: 'earlier' }),
      object: noun('route', { modifier: 'remaining', of: length }), tense: 'past' })
      : action('find', { subject: noun('model'), object: noun(routeEvidence.reachesExit ? 'route' : 'preparation',
        { article: 'a', of: length }), tense: 'past', ...(routeEvidence.reachesExit ? { destination: to(exit) } : {}) }));
  }
  return choiceRationale('circuit.' + criterion, sentences(...why), facts, evidence,
    { goal: action('reach', { object: exit }), expected });
}
