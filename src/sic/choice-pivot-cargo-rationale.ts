import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, input, noun, pair, relate, sentences, site, such, termList, type Clause, type Term } from './reasoning-english.ts';
import type { NativePoint } from '../logos-engine/v6-native-types.ts';
const cell = (p: readonly number[]) => site(p[0]! + 1, p[1]! + 1);
const command = (ref: string) => input(Number(ref.replace(/^ACTION/, '')));

export interface CargoChoiceFacts {
  intent: 'move' | 'attach' | 'turn' | 'drop'; known: boolean; input: string;
  at: { actor: NativePoint; cargo: NativePoint[][]; held: number; delivered: number };
  next: { actor: NativePoint; cargo: NativePoint[][]; held: number; delivered: number };
  subject: number; nextInteraction?: { intent: 'move' | 'attach' | 'turn' | 'drop'; subject: number; actor: NativePoint; cargo: NativePoint[][] };
  approach: number | null; placement?: NativePoint[]; fitsAfterTurn: boolean; turningCell: boolean;
  plan?: { length: number; method: 'shorter_sequences_first' | 'compare_placements' }; index: number; totalSteps: number;
  floor: string[]; destinations: string[][]; pivot: string[];
  approachComparison?: { plannedMoves: number; stance: NativePoint; shortestAlternative: number | null; otherInputs: string[] };
  deliveryOrder?: { firstPlacement: NativePoint[]; remainingGroups: number };
  recentSplit?: { subject: number; changed: NativePoint[]; resting: NativePoint[]; beforeRef: string; afterRef: string };
  turnPath?: { releaseActor: NativePoint; pivots: NativePoint[] };
  detour?: { input: string; start: NativePoint; conflict?: { origin: NativePoint; blocked: NativePoint; occupied: boolean } };
}
const cells = (points: readonly NativePoint[]) => termList(...points.map(cell));
const receivers = (points?: readonly NativePoint[]) => noun('cell', { modifier: 'receiving', ...(points?.length === 1 ? {} : { plural: true as const }),
  ...(points?.length ? { location: cells(points) } : {}) });

const samePoint = (a: NativePoint, b: NativePoint) => a[0] === b[0] && a[1] === b[1];
const atPoint = (p: NativePoint) => noun('position', { location: cell(p) });
const heldTile = (p: NativePoint) => noun('tile', { modifier: 'held', location: cell(p) });

// This is the attachment gate in pivot-cargo, applied to the retained pre-command
// pose. A group touching the actor on two sides still counts only once.
function soleUnplacedNeighbor({ at, subject }: CargoChoiceFacts) {
  if (at.held >= 0) return false;
  const neighbors = at.cargo.flatMap((group, j) => !(at.delivered & (1 << j))
    && group.some(([x, y]) => Math.abs(x - at.actor[0]) + Math.abs(y - at.actor[1]) === 1) ? [j] : []);
  return neighbors.length === 1 && neighbors[0] === subject;
}

// A single square has the same footprint after every turn. The useful change
// is its position relative to the actor. A further planned turn breaks the link.
function singleTileTurn(f: CargoChoiceFacts, subject: number, origin: NativePoint): Clause[] {
  const pivot = f.at.actor, moved = f.next.cargo[subject]![0]!, next = f.nextInteraction;
  const dx = moved[0] - pivot[0], dy = moved[1] - pivot[1];
  const target = noun('cell', { modifier: 'free', location: cell(moved),
    relativeTo: { anchor: noun('piece', { modifier: 'controlled' }), dx, dy, unit: 'cell' } });
  const result: Clause[] = [action('move', { subject: noun('rotation', { modifier: 'clockwise' }), tense: 'should',
    object: noun('tile', { modifier: 'held' }), origin: cell(origin), destination: { preposition: 'to', term: target } })];
  const destination = f.placement?.[0];
  if (next?.intent === 'drop' && next.subject === subject && f.placement?.length === 1 && destination
    && next.cargo[subject]?.length === 1 && samePoint(next.cargo[subject]![0]!, destination)
    && f.turningCell && f.pivot.includes(pivot.join(',')) && samePoint(pivot, f.next.actor)
    && f.at.held === subject && f.next.held === subject && dx === pivot[1] - origin[1] && dy === origin[0] - pivot[0]
    && !samePoint(origin, moved) && destination[0] - next.actor[0] === dx && destination[1] - next.actor[1] === dy
    && f.destinations[subject]?.includes(destination.join(','))) {
    result.push(relate('when', action('align', { subject: noun('offset', { modifier: 'same' }), tense: 'should',
      object: noun('tile'), destination: { preposition: 'with', term: receivers(f.placement) } }),
      action('reach', { subject: noun('piece', { modifier: 'controlled' }), object: cell(next.actor) })));
  } else if (next?.intent === 'turn' && next.subject === subject) {
    result.push(action('require', { subject: noun('plan'), object: noun('rotation', { article: 'a', modifier: 'later',
      location: cell(next.actor) }) }));
  }
  if ((result.length === 1 || next?.intent === 'turn') && destination && f.placement?.length === 1) {
    result.push(plannedDestination(f.placement));
  }
  return result;
}

const plannedDestination = (placement: NativePoint[]): Clause => action('be', {
  subject: noun('destination', { modifier: 'planned', ...(placement.length > 1 ? { plural: true as const } : {}) }),
  object: receivers(placement) });

// A straight line can have the right footprint yet extend from the wrong
// side of the actor. Compare the actual planned poses, not the bounding boxes.
function oppositeSide(f: CargoChoiceFacts, subject: number): Clause[] | undefined {
  const path = f.turnPath, next = f.nextInteraction, target = f.placement, pivot = f.at.actor;
  const projected = f.next.cargo[subject];
  if (!path || !target || !projected || projected.length < 2 || projected.length !== target.length
    || !f.fitsAfterTurn || !f.turningCell || !samePoint(pivot, f.next.actor) || f.next.held !== subject
    || next?.intent !== 'turn' || next.subject !== subject || path.pivots.length !== 2
    || !path.pivots.every(p => samePoint(p, next.actor) && f.pivot.includes(p.join(',')))
    || !target.every(p => f.destinations[subject]?.includes(p.join(',')))) return;
  const [x, y] = path.releaseActor;
  const adjacent = projected.find(([a, b]) => Math.abs(a - pivot[0]) + Math.abs(b - pivot[1]) === 1);
  if (!adjacent) return;
  const dx = adjacent[0] - pivot[0], dy = adjacent[1] - pivot[1];
  for (let n = 1; n <= projected.length; n++) {
    if (!projected.some(p => samePoint(p, [pivot[0] + n * dx, pivot[1] + n * dy]))
      || !target.some(p => samePoint(p, [x - n * dx, y - n * dy]))
      || !next.cargo[subject]?.some(p => samePoint(p, [next.actor[0] - n * dy, next.actor[1] + n * dx]))) return;
  }
  return [action('match', { subject: noun('orientation', { modifier: 'projected' }), object: receivers(target) }),
    relate('but',
    action('occupy', { subject: noun('group'), tense: 'would', object: noun('cell', { plural: true,
      relativeTo: { dx, dy, unit: 'cell', anchor: noun('piece', { modifier: 'controlled' }) } }) }),
    action('require', { subject: noun('release', { modifier: 'planned' }), object: noun('cell', { modifier: 'receiving',
      plural: true, relativeTo: { dx: -dx, dy: -dy, unit: 'cell',
        anchor: noun('piece', { modifier: 'controlled', location: cell(path.releaseActor) }) } }) }), 'comma'),
    action('require', { subject: noun('plan'), object: count('rotation', path.pivots.length, undefined, 'additional'),
      location: cell(next.actor) })];
}

export function cargoChoiceRationale(facts: CargoChoiceFacts, evidence: readonly string[]) {
  const subject = facts.subject >= 0 ? facts.subject : facts.at.held;
  const group = subject >= 0 ? facts.at.cargo[subject]! : [];
  const single = group.length === 1;
  const tiles: Term = single ? noun('tile', { modifier: 'held' }) : count('tile', group.length, group.length);
  const actor = noun('piece', { modifier: 'controlled', location: cell(facts.at.actor) });
  const next = facts.nextInteraction;
  const clauses: Clause[] = [];
  const comparison = facts.approachComparison;
  const equalDetour = facts.intent === 'move' && facts.detour && single && next?.intent === 'drop'
    && next.subject === subject && comparison && comparison.otherInputs.length === 1
    && comparison.otherInputs[0] !== facts.input && facts.approach === comparison.plannedMoves
    && comparison.plannedMoves === comparison.shortestAlternative && samePoint(next.actor,comparison.stance);
  const split = facts.recentSplit;
  if (split && facts.index === 0 && facts.plan?.length === facts.totalSteps && facts.totalSteps > 0
    && split.beforeRef !== split.afterRef && evidence[0] === split.afterRef && evidence.includes(split.beforeRef)
    && subject === split.subject && subject === facts.at.held && group.length > 0 && split.resting.length > 0
    && group.length === split.changed.length && group.every((p, i) => samePoint(p, split.changed[i]!))
    && new Set([...group, ...split.resting].map(p => p.join(','))).size === group.length + split.resting.length
    && split.resting.every(p => facts.at.cargo.some((other, i) => i !== subject && other.some(q => samePoint(p, q))))) {
    clauses.push(relate('so', action('show', { tense: 'past',
      subject: noun('action', { modifier: 'earlier', evidenceActionRef: split.afterRef }),
      content: action('change', { tense: 'past', subject: count('tile', group.length, group.length + split.resting.length),
        object: { kind: 'noun', head: 'color' } }) }),
      action('revise', { subject: such('SIC'), tense: 'past', object: noun('plan') }), 'comma'));
  }
  if (facts.intent === 'move' && facts.detour && next && facts.approach && facts.approach > 1) {
    const { input, start, conflict } = facts.detour;
    if (conflict) {
      const { origin, blocked, occupied } = conflict;
      const held = facts.at.cargo[facts.at.held]?.some(p => samePoint(p, origin));
      const fixed = facts.at.cargo.some((g, j) => j !== facts.at.held && g.some(p => samePoint(p, blocked)));
      if ((held || samePoint(origin, facts.at.actor)) && (occupied ? fixed : !facts.floor.includes(blocked.join(',')))) {
        clauses.push(action('enter', { subject: held ? heldTile(origin) : actor, tense: 'can', negative: true,
          object: noun('cell', { modifier: occupied ? 'occupied' : 'blocked', location: cell(blocked) }), instrument: command(input) }));
      }
    }
    if (equalDetour) clauses.push(action('use', { object: command(facts.input),
      purpose: action('enable', { object: command(input), origin: cell(start) }) }));
    else clauses.push(relate('and', action('move', { subject: command(facts.input), object: noun('piece', { modifier: 'controlled' }),
      tense: 'should', destination: { preposition: 'toward', term: cell(start) } }),
      action('use', { subject: noun('plan'), object: command(input), origin: cell(start) }), 'comma'));
  }
  if (facts.intent === 'attach') {
    const load = noun(single ? 'tile' : 'group', { modifier: 'adjacent', location: cells(group) });
    if (soleUnplacedNeighbor(facts)) {
      clauses.push(action('touch', { subject: actor, object: count('group', 1, undefined, 'unplaced') }));
    }
    clauses.push(check(action('attach', { subject: command(facts.input), object: load, ...(facts.known ? { tense: 'can' as const } : {}) })));
    if (next?.intent === 'turn' && next.subject === subject) {
      clauses.push(action('require', { subject: noun('plan'),
        object: noun('rotation', { article: 'a', location: cell(next.actor) }) }));
    } else if (next?.intent === 'drop' && next.subject === subject && facts.placement?.length) {
      clauses.push(action('require', { subject: noun('plan'), object: noun('release', { article: 'a', location: cell(next.actor) }),
        purpose: action('deliver', { object: noun(single ? 'tile' : 'group'), destination: { preposition: 'to', term: receivers(facts.placement) } }) }));
    }
  } else if (facts.intent === 'turn') {
    clauses.push(action('occupy', { subject: noun('piece', { modifier: 'controlled' }), object: noun('cell', { modifier: 'marked', location: cell(facts.at.actor) }) }));
    if (single && facts.next.cargo[subject]?.length === 1) {
      clauses.push(...singleTileTurn(facts, subject, group[0]!));
    } else {
      clauses.push(action('move', { subject: noun('rotation', { modifier: 'clockwise' }), object: tiles, tense: 'should',
        purpose: action('occupy', { object: noun('cell', { modifier: 'free', plural: true, location: cells(facts.next.cargo[subject]!) }) }) }));
      const reversal = oppositeSide(facts, subject);
      if (reversal) {
        clauses.push(...reversal);
      } else if (facts.fitsAfterTurn) {
        clauses.push(relate('but',
          action('match', { subject: noun('orientation', { modifier: 'current' }),
            object: noun('layout', { modifier: 'required' }), negative: true }),
          action('match', { subject: noun('orientation', { modifier: 'projected' }),
            object: receivers(facts.placement) }), 'comma'));
      } else if (!next || next.intent !== 'turn' || next.subject !== subject) {
        clauses.push(action('preserve', { subject: noun('rotation', { modifier: 'modeled' }),
          object: noun('route', { modifier: 'compatible' }) }));
        if (facts.placement?.length) clauses.push(plannedDestination(facts.placement));
      }
      if (!reversal && next?.intent === 'turn' && next.subject === subject) {
        clauses.push(action('require', { subject: noun('plan'),
          object: noun('rotation', { article: 'a', modifier: 'later', location: cell(next.actor) }) }));
        if (!facts.fitsAfterTurn && facts.placement?.length) clauses.push(plannedDestination(facts.placement));
      }
    }
  } else if (facts.intent === 'drop') {
    const receiving = receivers(facts.next.cargo[subject]);
    if (single) {
      clauses.push(relate('so', action('occupy', { subject: tiles, object: receiving }),
        action('release', { subject: command(facts.input), object: such('it'), tense: facts.known ? 'can' : 'may', manner: 'in place' }), 'comma'));
    } else {
      clauses.push(relate('so', action('occupy', { subject: tiles, object: receiving }),
        action('leave', { subject: noun('release'), object: noun('group'), tense: facts.known ? 'can' : 'may', manner: 'in place' }), 'comma'));
    }
  } else if (next?.intent === 'turn') {
    const pivot = noun('cell', { modifier: 'marked', location: cell(next.actor) });
    if (single && next.subject === subject && next.cargo[subject]?.length === 1) {
      clauses.push(action('reach', { subject: actor, object: pivot, tense: facts.known ? 'can' : 'may',
        purpose: action('rotate', { object: tiles }) }));
      clauses.push(action('move', { subject: noun('rotation', { modifier: 'clockwise' }), object: noun('tile'),
        tense: 'would', destination: { preposition: 'to', term: noun('cell', { modifier: 'free', location: cell(next.cargo[subject]![0]!) }) } }));
    } else {
      clauses.push(action('reach', { subject: actor, object: pivot, tense: facts.known ? 'can' : 'may',
        purpose: action('change', { object: noun('orientation', { of: noun('tile', { modifier: 'held', plural: true }) }) }) }));
      clauses.push(action('occupy', { subject: noun('group', { modifier: 'projected' }),
        object: noun('cell', { modifier: 'free', plural: true, location: cells(next.cargo[next.subject]!) }),
        destination: { preposition: 'after', term: noun('rotation', { location: cell(next.actor) }) } }));
    }
  } else if (next?.intent === 'drop') {
    if (single && next.subject === subject && next.cargo[subject]?.length === 1) {
      if (equalDetour) clauses.push(action('release', { subject: such('SIC'),
        object: noun('tile',{modifier:'held'}), tense: facts.known ? 'can' : 'may', origin: cell(next.actor),
        destination: {preposition:'onto',term:receivers(next.cargo[subject])} }));
      else {
        clauses.push(action('carry', { subject: actor, object: heldTile(group[0]!), tense: facts.known ? 'can' : 'may',
          destination: { preposition: 'onto', term: receivers(next.cargo[subject]) } }));
        clauses.push(action('release', { subject: noun('piece', { modifier: 'controlled' }), object: such('it'),
          tense: 'can', origin: cell(next.actor) }));
      }
    } else {
      clauses.push(action('align', { subject: noun('route', { modifier: 'modeled' }), object: noun('tile', { modifier: 'held', plural: true }),
        tense: 'can', destination: { preposition: 'with', term: receivers(next.cargo[next.subject]) } }));
      clauses.push(action('enable', { subject: noun('position', { location: cell(next.actor) }), object: noun('release', { of: noun('group') }) }));
    }
  } else if (next?.intent === 'attach') {
    const target = next.cargo[next.subject]!;
    clauses.push(action('reach', { subject: actor, object: atPoint(next.actor), tense: facts.known ? 'can' : 'may',
      purpose: action('test', { object: noun('attachment', { of: noun(target.length === 1 ? 'tile' : 'group', { location: cells(target) }) }) }) }));
    if (target.length === 1 && facts.placement?.length === 1) clauses.push(plannedDestination(facts.placement));
  } else clauses.push(action('preserve', { subject: noun('move', { modifier: 'modeled' }), object: noun('arrangement', { modifier: 'compatible' }) }));

  if (facts.placement?.length && (facts.intent === 'attach' && next?.intent !== 'drop'
      || facts.intent === 'move' && next?.intent === 'turn')) {
    clauses.push(plannedDestination(facts.placement));
  }
  if (equalDetour && comparison) {
    // The cost of the full delivery plan below cannot break the tie
    // between two routes to the same release stance.
    clauses.push(action('tie', { subject: pair(command(facts.input), command(comparison.otherInputs[0]!)),
      destination: { preposition: 'at', term: count('move', comparison.plannedMoves) },
      purpose: action('reach', { object: noun('position', { modifier: 'same' }) }) }));
  } else if (facts.intent === 'move' && facts.approach !== null) {
    const length = action('require', { subject: noun('approach'), object: count('move', facts.approach) });
    clauses.push(facts.approachComparison ? relate('when', length,
      action('begin', { subject: noun('route'), destination: { preposition: 'with', term: command(facts.input) } })) : length);
  }
  if (comparison && !equalDetour) clauses.push(comparison.shortestAlternative === null
    ? action('have', { subject: noun('direction', { article: 'no', modifier: 'other' }), object: noun('route', { article: 'a' }),
      destination: { preposition: 'to', term: noun('position', { modifier: 'same', location: cell(comparison.stance) }) }, instrument: noun('arrangement', { modifier: 'current' }) })
    : relate('when', action('require', { subject: noun('route', { modifier: 'shortest' }),
      object: count('move', comparison.shortestAlternative), destination: { preposition: 'to', term: noun('position', { modifier: 'same', location: cell(comparison.stance) }) } }),
      comparison.otherInputs.map(ref => action('begin', { subject: noun('route'), destination: { preposition: 'with', term: command(ref) } }))
        .reduce<Clause | null>((joined, clause) => joined ? relate('or', joined, clause) : clause, null)!));
  if (facts.index === 0 && facts.plan?.length === facts.totalSteps) {
    if (facts.plan.method === 'shorter_sequences_first') clauses.push(
      action('compare', { subject: noun('search'), object: noun('sequence', { modifier: 'shorter', plural: true }),
        destination: { preposition: 'before', term: noun('sequence', { modifier: 'longer', plural: true }) } }),
      action('rank', { subject: noun('route', { modifier: 'complete', of: count('command', facts.plan.length) }), state: 'first',
        destination: { preposition: 'among', term: noun('sequence', { modifier: 'compared', plural: true }) } }));
    else if (equalDetour) clauses.push(action('need', {
      subject: noun('route', { modifier: 'shortest complete', of: noun('comparison', { article: 'this' }) }),
      object: count('command', facts.plan.length) }));
    else clauses.push(action('use', { subject: noun('route', { modifier: 'complete', of: count('command', facts.plan.length) }),
      object: noun('command', { modifier: 'fewest', plural: true }),
      destination: { preposition: 'among', term: noun('route', { modifier: 'compared', plural: true }) } }));
    if (facts.deliveryOrder) clauses.push(action('preserve', {
      subject: (facts.intent === 'attach' || equalDetour) && facts.placement?.length === facts.deliveryOrder.firstPlacement.length
        && facts.placement.every((p, i) => samePoint(p, facts.deliveryOrder!.firstPlacement[i]!))
        ? noun('placement', { article: 'this' })
        : noun('placement', { modifier: 'modeled', location: cells(facts.deliveryOrder.firstPlacement) }), object: noun('route'),
      destination: { preposition: 'for', term: count('group', facts.deliveryOrder.remainingGroups, undefined, 'remaining') } }));
  }
  return choiceRationale(`cargo.${facts.intent}_${facts.known ? 'measured' : 'modeled'}`, sentences(...clauses), { ...facts }, evidence);
}

