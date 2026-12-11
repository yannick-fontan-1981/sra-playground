import type { BoundExchangePlan } from './observed-exchange.ts';
import { commandTerm } from './choice-input-rationale.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, noun, relate, sentences, site, such, termList, type Clause, type Term } from './reasoning-english.ts';

type Projection = {
  swap: boolean; threatSwap: boolean; leavesWeight: boolean; preservedControl: boolean;
  openFloor: boolean; passageOpen: boolean; clearance: number;
  pressureHeld: boolean; pressureHeldAfter: boolean;
  opening: string[]; closing: string[]; openBefore: string[];
};
type BoundExchangeFacts = Projection & {
  index: number; before: BoundExchangePlan['pose']; step: BoundExchangePlan['steps'][number];
  pressureTarget: string | null; bridgeTarget: string | null;
  pressureProbe: BoundExchangePlan['pressureProbe'] | null;
  unresolvedControls: string[]; doors: BoundExchangePlan['field']['doors']; exit: string;
  movesAfter: number | null; nextPassage: string | null;
};

const pixel = (key: string) => {
  const [x, y] = key.split(',').map(Number);
  return site(x! + 1, y! + 1, 'pixel');
};
const control = (cell: string) => noun('control', { location: pixel(cell) });
const passage = (cell: string) => noun('passage', { location: pixel(cell) });
const actor = noun('piece', { modifier: 'controlled' });
const movable = noun('piece', { modifier: 'movable' });
const hazard = noun('hazard', { modifier: 'tracked' });

export function boundExchangeChoice(plan: BoundExchangePlan, index: number, projection: Projection, evidence: readonly string[]) {
  const before = plan.steps[index - 1]?.after ?? plan.pose, step = plan.steps[index]!, { field } = plan;
  // A truncated prefix proves its own steps, not the remaining distance to the exit.
  const movesAfter = plan.steps.at(-1)?.after.actor === field.exit ? plan.steps.length - index - 1 : null;
  const nextPassage = plan.steps.slice(index).find(item => field.doors[item.after.actor])?.after.actor ?? null;
  return boundExchangeChoiceFromFacts({ index, before, step, ...projection, movesAfter, nextPassage,
    pressureTarget: plan.pressureTarget ?? null, bridgeTarget: plan.bridgeTarget ?? null,
    pressureProbe: plan.pressureProbe ?? null, unresolvedControls: field.unresolvedControls ?? [],
    doors: field.doors, exit: field.exit }, evidence);
}

/** Rebuild only from the retained projection and observations available at selection. */
export function boundExchangeChoiceFromFacts(f: BoundExchangeFacts, evidence: readonly string[]) {
  const { before, step, pressureTarget: target, bridgeTarget, doors } = f, after = step.after;
  const exit = noun('exit', { modifier: 'known', location: pixel(f.exit) });
  const key = commandTerm(step.action.action_ref) ?? noun('command', { modifier: 'selected' });
  const arrival = after.actor === f.exit;
  const destination = arrival ? exit : f.passageOpen ? passage(after.actor) : pixel(after.actor);
  const footing = after.bridges?.find(cell => !before.bridges?.includes(cell));
  const unresolved = target && f.unresolvedControls.includes(target);
  const move = action('move', { subject: key, object: actor, tense: 'can', destination: { preposition: 'to', term: destination } });
  const counterpart = f.threatSwap ? hazard : movable;
  const exchange = action('move', { subject: noun('exchange', { modifier: 'measured' }), object: counterpart,
    origin: pixel(after.actor), destination: { preposition: 'to', term: pixel(before.actor) }, tense: 'can' });
  const linked = (cell: string) => {
    const matches = Object.keys(doors).filter(k => !doors[k]!.bridge && doors[k]!.controls.includes(cell));
    return matches.find(k => k === f.nextPassage) ?? (matches.length === 1 ? matches[0] : undefined);
  };
  const active = f.leavesWeight ? before.actor : target;
  const gate = active && !f.unresolvedControls.includes(active) ? linked(active) : undefined;
  let criterion: string, why: Clause;
  if (arrival) {
    criterion = 'reach_identified_exit';
    const from = doors[before.actor] ? passage(before.actor) : pixel(before.actor);
    why = action('move', { subject: key, object: actor, origin: from, destination: { preposition: 'to', term: exit }, tense: 'can' });
  } else if (f.passageOpen) {
    criterion = 'cross_open_passage';
    const marks = doors[after.actor]!.controls;
    const open = action('be', { subject: passage(after.actor), state: 'open' });
    const reason = !doors[after.actor]!.bridge && marks.length
      ? relate('because', open, action('be', { subject: termList(...marks.map(control)), state: 'held' })) : open;
    why = sentences(reason, action('move', { subject: key, object: actor, destination: { preposition: 'through', term: noun('passage') }, tense: 'can' }));
  } else if (bridgeTarget && !before.bridges?.includes(bridgeTarget)) {
    criterion = 'prepare_support_by_gate';
    why = sentences(action('require', { subject: noun('route'), object: noun('foothold', { location: pixel(bridgeTarget) }) }),
      action('form', { subject: noun('contact', { modifier: 'earlier' }), object: noun('foothold', { article: 'a' }), tense: 'past' }), move);
  } else if (f.leavesWeight) {
    criterion = 'exchange_to_hold_control';
    why = sentences(action('require', { subject: gate ? passage(gate) : noun('passage'), object: noun('control', { modifier: 'held', location: pixel(before.actor) }) }),
      relate('while', action('leave', { subject: key, object: movable, destination: { preposition: 'on', term: noun('control') }, tense: 'can' }),
        action('move', { subject: actor, destination: { preposition: 'to', term: destination } })));
  } else if (target && !f.pressureHeld) {
    if (unresolved) {
      criterion = 'approach_unmeasured_control';
      const unknown = action('identify', { subject: noun('observation', { modifier: 'earlier', plural: true }),
        object: noun('passage'), negative: true, destination: { preposition: 'for', term: control(target) } });
      const test = action('test', { object: noun('effect', { article: 'its' }) });
      if (f.pressureHeldAfter) {
        why = sentences(unknown, action('move', { subject: key, object: after.actor === target ? actor : counterpart,
          destination: { preposition: 'onto', term: noun('control') }, tense: 'can', purpose: test }));
      } else if (f.pressureProbe?.terminal.actor === target) {
        const remaining = f.pressureProbe.pathLength - f.index - 1;
        why = sentences(unknown, move, action('require', { subject: noun('route', { modifier: 'remaining' }),
          object: count('move', remaining), purpose: action('reach', { object: noun('control') }) }));
      } else {
        const path = noun('route', { modifier: 'projected',
          ...(f.pressureProbe ? { of: count('command', f.pressureProbe.pathLength - f.index) } : {}) });
        why = sentences(unknown, relate('so',
          action('hold', { subject: noun('arrangement', { modifier: 'current' }), object: noun('control'), negative: true }),
          action('hold', { subject: path, object: noun('control'), tense: 'can', purpose: test })), move);
      }
    } else {
      criterion = 'prepare_linked_pressure';
      const reason = action('require', { subject: gate ? passage(gate) : noun('passage'),
        object: noun('control', { modifier: 'held', location: pixel(target) }) });
      why = sentences(reason, f.swap || f.threatSwap ? exchange : move);
    }
  } else if (f.threatSwap || f.swap) {
    criterion = f.threatSwap ? 'exchange_avoiding_threat' : 'exchange_to_clear_landing';
    why = sentences(exchange, action('enter', { subject: actor, object: noun('square', { modifier: 'vacated' }), tense: 'can' }));
  } else if (target && !unresolved && f.pressureHeld && f.pressureHeldAfter && gate) {
    criterion = 'keep_pressure_while_crossing';
    const holder = before.threats?.includes(target) ? hazard : before.pieces.includes(target) ? movable : actor;
    why = relate('while', move, action('hold', { subject: holder, object: control(target),
      ...(f.openBefore.includes(gate) && !f.closing.includes(gate)
        ? { purpose: action('keep', { object: passage(gate), state: 'open' }) } : {}) }));
  } else if (Number.isInteger(f.clearance) && f.clearance >= 2) {
    criterion = 'keep_hazard_clearance';
    why = sentences(action('end', { subject: noun('trial', { modifier: 'earlier' }), tense: 'past',
      destination: { preposition: 'beside', term: noun('hazard', { article: 'a' }) } }),
      action('be', { subject: noun('landing', { modifier: 'projected', location: destination }), object: count('square', f.clearance),
        destination: { preposition: 'from', term: noun('hazard', { modifier: 'nearest' }) } }));
  } else {
    criterion = 'use_unoccupied_route';
    const stepReason = f.openFloor ? relate('because', move,
      action('occupy', { subject: noun('piece', { article: 'no' }), object: noun('square', { article: 'this' }) })) : move;
    const onward = f.movesAfter !== null && f.movesAfter > 0
      ? action('require', { subject: noun('route', { modifier: 'remaining' }), object: count('move', f.movesAfter),
        purpose: action('reach', { object: exit }) })
      : action('require', { subject: noun('move', { article: 'this' }), object: noun('exchange', { article: 'no' }) });
    why = sentences(stepReason, onward);
  }

  const tests: Clause[] = [check(action('reach', { subject: actor, object: destination }))];
  if (arrival) tests.push(check(action('record', { subject: noun('game'), object: such('level completion') })));
  if (f.swap || f.threatSwap) tests.push(check(action('occupy', { subject: counterpart, object: pixel(before.actor) })));
  if (footing) tests.push(check(action('appear', { subject: noun('foothold', { modifier: 'new', article: 'a' }), location: pixel(footing) })));
  for (const cell of f.opening) tests.push(check(action('open', { subject: passage(cell) })));
  for (const cell of f.closing) tests.push(check(action('close', { subject: passage(cell) })));
  if (!arrival && target && unresolved && !f.pressureHeld && f.pressureHeldAfter)
    tests.push(check(action('change', { subject: noun('passage', { article: 'a' }) })));
  if (!arrival && gate && f.openBefore.includes(gate) && !f.closing.includes(gate)
    && (f.leavesWeight || (f.pressureHeldAfter && gate !== after.actor)))
    tests.push(check(action('stay', { subject: passage(gate), state: 'open' })));
  return choiceRationale('exchange.' + criterion, why, f, evidence,
    { goal: action('reach', { object: exit }), expected: tests.length === 1 ? tests[0]! : sentences(...tests) });
}
