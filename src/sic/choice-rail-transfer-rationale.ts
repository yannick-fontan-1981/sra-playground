import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, noun, pair, relate, sentences, site, such, termList, type Clause, type Term } from './reasoning-english.ts';

type Cell = { col: number; row: number };
type Grid = { x: number; y: number; pitch: number };
type Move = { train: number; rail: Cell; col: number; travel: number };
type Train = Cell & { length: number; bays?: { box: string | null }[] };
export type RailTransferEffect = { source: Cell; arm: Cell; destination: Cell; load: string; fills: boolean; exposes: boolean };
type Rank = { filled: number; exposed: number; disturbed: number; transfers: number };
export interface RailChoiceFacts {
  grid: Grid;
  sourceBoard: { trains: unknown[]; arms: unknown[]; rails: Cell[]; stock: unknown[] };
  before: Train;
  after: Train;
  move: Move;
  selection: 'retained' | 'immediate' | 'preparation';
  prediction: Rank & { arms: Cell[] };
  effect: RailTransferEffect | null;
  transferTrace?: RailTransferEffect[];
  exposedSites?: Cell[];
  alternatives: (Rank & { move: Move })[];
  continuation: { purpose: 'fill' | 'expose'; moves: Move[]; nextBefore: Train; nextAfter: Train; nextTransfers?: RailTransferEffect[];
    firstRetainedReception?: { afterMoves: number; effect: RailTransferEffect } | null;
    terminalEffect: RailTransferEffect | null } | null;
  retainedReturn: string | null;
  response?: {before:string;at:string;changed:boolean;recipients:Train[];predictions: (import('./inner-voice-reactions.ts').Reaction & {contrast:boolean})[] };
}

export const point = (grid: Grid, cell: Cell): readonly [number, number] =>
  [grid.x + cell.col * grid.pitch + Math.floor(grid.pitch / 2), grid.y + cell.row * grid.pitch + Math.floor(grid.pitch / 2)];
export const position = (grid: Grid, cell: Cell) => {
  const [x, y] = point(grid, cell);
  return site(x + 1, y + 1, 'pixel');
};
export const trainCenter = (grid: Grid, train: Train) => site(
  grid.x + train.col * grid.pitch + Math.floor(train.length * grid.pitch / 2) + 1,
  grid.y + train.row * grid.pitch + Math.floor(grid.pitch / 2) + 1, 'pixel');
const trainAt = (grid: Grid, train: Train) => noun('train', { location: trainCenter(grid, train),
  ...(train.bays?.length ? { modifier: train.bays.some(bay => bay.box) ? 'loaded' as const : 'empty' as const } : {}) });
const receiverAt = (grid: Grid, effect: RailTransferEffect) => effect.fills
  ? noun('slot', { modifier: 'matching', location: position(grid, effect.destination) })
  : noun('receiver', { location: position(grid, effect.destination) });

/** The cell sites in an effect belong to the projected alignment, not necessarily
 * to the current picture. Keep that distinction in the text and in the facts. */
function transferProjection(grid: Grid, effect: RailTransferEffect): Clause {
  return action('move', {
    subject: noun('transferArm', { location: position(grid, effect.arm) }),
    object: noun('load'), tense: 'should', origin: position(grid, effect.source),
    destination: { preposition: 'to', term: receiverAt(grid, effect) },
    purpose: effect.exposes ? action('expose', { object: noun('slot', { location: position(grid, effect.source) }) }) : undefined,
  });
}

/** Join only consecutive movements of the same projected load. The trace is
 * emitted by project(), in its actual wave order; no route is guessed here. */
function transferPaths(trace: readonly RailTransferEffect[]) {
  const paths: RailTransferEffect[][] = [];
  for (const event of trace) {
    const path = [...paths].reverse().find(candidate => {
      const last = candidate.at(-1)!;
      return last.load === event.load && last.destination.row === event.source.row && last.destination.col === event.source.col;
    });
    if (path) path.push(event);
    else paths.push([event]);
  }
  return paths;
}

// The departure cell of a delivered load can receive a different load
// during the same shift. Keep origins explicit even if both shapes agree.
function slotAndRefill(grid: Grid, trace: readonly RailTransferEffect[]) {
  const [out, incoming] = trace;
  if (trace.length !== 2 || !out?.fills || !incoming || incoming.fills || out.exposes || incoming.exposes
    || out.source.row !== incoming.destination.row || out.source.col !== incoming.destination.col
    || transferPaths(trace).length !== 2) return;
  const arrive = action('reach', { subject: noun('load', { location: position(grid, out.source) }),
    object: receiverAt(grid, out) });
  const refill = action('occupy', { subject: noun('load', { location: position(grid, incoming.source) }),
    object: noun('position', { modifier: 'vacated', location: position(grid, out.source) }) });
  return { arrive, refill };
}

function transferClauses(grid: Grid, trace: readonly RailTransferEffect[], timing?: 'next' | number): Clause[] {
  const paths = transferPaths(trace);
  const paired = slotAndRefill(grid, trace);
  if (paired && (timing === undefined || timing === 'next')) {
    const forecast = relate('and', { ...paired.arrive, tense: 'should' }, { ...paired.refill, tense: 'should' }, 'comma');
    return [timing === 'next' ? relate('when', forecast,
      action('be', { subject: noun('move', { modifier: 'next' }), state: 'complete' })) : forecast];
  }
  // A pair of independent transfers happens on the very same shift.
  // Give it one deadline without merging origins, arms or destinations.
  if (timing === 'next' && paths.length===2 && paths.every(path => path.length===1 && !path[0]!.exposes)) {
    const [first, second] = trace;
    return [relate('when', relate('and', transferProjection(grid,first!), transferProjection(grid,second!), 'comma'),
      action('be', { subject: noun('move', { modifier: 'next' }), state: 'complete' }))];
  }
  return paths.map(path => {
    const first = path[0]!, last = path.at(-1)!;
    const clause = path.length === 1 ? transferProjection(grid, last) : action('reach', {
      subject: noun('load', { location: position(grid, first.source) }),
      object: last.fills ? receiverAt(grid, last) : position(grid,last.destination), tense: 'should',
      destination: { preposition: 'through', term: noun('transferArm', { plural: true,
        location: termList(...path.map(effect => position(grid, effect.arm))) }) },
    });
    if (timing === undefined) return clause;
    if (typeof timing === 'number' && timing > 0 && clause.kind === 'action')
      return { ...clause, afterMoves: { moves: timing, anchor: noun('shift',{article:'this'}) } };
    // All deadlines start at the same shift. Counting again from the first
    // reception would extend the projected route.
    return relate('when', clause, timing === 'next'
      ? action('be', { subject: noun('move', { modifier: 'next' }), state: 'complete' })
      : action('complete', { subject: such('SIC'), object: count('move', timing),
        destination: { preposition: 'after', term: noun('shift', { article: 'this' }) } }));
  });
}

const sameTransfer = (a: RailTransferEffect, b: RailTransferEffect) => a.load === b.load && a.fills === b.fills && a.exposes === b.exposes
  && (['source', 'arm', 'destination'] as const).every(part => a[part].row === b[part].row && a[part].col === b[part].col);

// A shape code is not an identity. Carry a projected load across one
// intervening train shift only when the very same bay feeds the next arm.
// A transient receipt (forwarded by a later wave) cannot establish this.
function retainedBay(train: Train, pickups: readonly RailTransferEffect[], shift: Move, drop: RailTransferEffect) {
  const bay = drop.source.col - shift.col - 1;
  if (drop.source.row !== train.row || train.bays?.[bay]?.box !== drop.load) return;
  const source = train.col + bay + 1;
  const entries = pickups.filter(e => e.destination.row === train.row && e.destination.col === source);
  if (entries.length !== 1 || entries[0]!.load !== drop.load
    || pickups.some(e => e.source.row === train.row && e.source.col === source)) return;
  return entries[0];
}

function movement(grid: Grid, before: Train, after: Train, command?: Term) {
  return action(command ? 'shift' : 'move', { subject: command, object: trainAt(grid, before),
    destination: { preposition: 'to', term: trainCenter(grid, after) },
    ...(command ? { tense: 'should' as const } : {}) });
}

function preference(facts: RailChoiceFacts): { criterion: string; clause: Clause } {
  const other = facts.alternatives[0], current = facts.prediction;
  const selected = noun('alignment', { modifier: 'selected' }), rival = noun('alignment', { modifier: 'next' });
  const contrast = (field: 'filled' | 'exposed' | 'disturbed' | 'transfers', head: 'slot' | 'load' | 'transfer',
    modifier: 'filled' | 'exposed' | 'displaced' | undefined) => {
    const quantity = (amount: number) => modifier === 'displaced'
      ? noun('displacement', { of: count(head, amount) }) : count(head, amount, undefined, modifier);
    return relate('while', action('project', { subject: selected, object: quantity(current[field]) }),
      action('project', { subject: rival, object: quantity(other![field]) }), 'comma');
  };
  if (!other) return { criterion: 'only_available_alignment',
    clause: action('have', { subject: noun('board'), object: count('alignment', 1, undefined, 'available') }) };
  if (current.filled !== other.filled) return { criterion: 'fill_more_slots', clause: contrast('filled', 'slot', 'filled') };
  if (current.exposed !== other.exposed) return { criterion: 'expose_more_slots', clause: contrast('exposed', 'slot', 'exposed') };
  if (current.disturbed !== other.disturbed) return { criterion: 'preserve_placed_loads', clause: contrast('disturbed', 'load', 'displaced') };
  if (current.transfers !== other.transfers) return { criterion: 'prefer_more_transfers', clause: sentences(
    action('project', { subject: pair(selected, rival), object: pair(count('slot', current.filled, undefined, 'filled'), count('slot', current.exposed, undefined, 'exposed')) }),
    contrast('transfers', 'transfer', undefined)) };
  if (facts.move.travel !== other.move.travel) return { criterion: 'prefer_shorter_shift', clause: sentences(
    action('project', { subject: pair(selected, rival), object: noun('effect', { modifier: 'same', plural: true }) }),
    relate('while', action('require', { subject: selected, object: noun('shift', { of: count('cell', facts.move.travel) }) }),
      action('require', { subject: rival, object: noun('shift', { of: count('cell', other.move.travel) }) }), 'comma')) };
  if (facts.response?.changed && facts.response.recipients.length && facts.response.predictions.some(p=>p.contrast)) {
    const recipients = facts.response.recipients.map(t=>trainAt(facts.grid,t));
    return { criterion:'test_reciprocal_transfer', clause: sentences(
      action('project', { subject:noun('alignment',{modifier:'both', plural:true}),
        object:termList(count('slot',current.filled,undefined,'filled'),count('slot',current.exposed,undefined,'exposed'),count('transfer',current.transfers)) }),
      action('require', { subject:pair(selected,rival), object:noun('shift',{of:count('cell',facts.move.travel)}) }),
      action('test', {subject:selected, object:noun('transfer', {of:noun('load',{article:'a'})}),
        origin:trainAt(facts.grid,facts.before), destination:{preposition:'to',term:recipients.length===1?recipients[0]!:termList(...recipients)}})) };
  }
  return { criterion: 'retain_search_order', clause: sentences(
    action('have', { subject: pair(selected, rival), object: pair(noun('effect', { modifier: 'same', plural: true }), noun('distance', { modifier: 'same' })) }),
    action('select', { subject: noun('search'), object: noun('alignment', { modifier: 'earlier' }), instrument: noun('order', { of: noun('search') }) })) };
}

/** A long relay can have several independent arrivals. Lead with the slot,
 * then the step feeding it. A projected arrival at the same position is
 * not evidence that a particular copy travelled across both shifts. */
function cascadePurpose(facts: RailChoiceFacts, trace: RailTransferEffect[], shift: Clause, reason: Clause, criterion: string) {
  const { grid, continuation: route, prediction, move } = facts;
  const next = route?.nextTransfers ?? [];
  const horizon = route?.moves.length ?? 0;
  const waves = horizon === 2 ? next : trace;
  const paths = transferPaths(waves);
  if (paths.length < 3 || paths.length === waves.length) return;
  if (!route && criterion === 'prefer_shorter_shift') {
    const other = facts.alternatives[0];
    const fills = paths.filter(p => p.at(-1)!.fills);
    if (!other || !fills.length || fills.length !== prediction.filled || prediction.transfers !== trace.length
      || move.travel >= other.move.travel
      || waves.some(e => e.exposes && e.fills)) return;
    // Only the counts are tied. The other alignment need not deliver to the
    // same positions. Retain the distance tie-break and every exposed slot.
    return sentences(...fills.flatMap(path => transferClauses(grid, path)),
      action('project', { subject: noun('alignment', { modifier: 'both', plural: true }),
        object: termList(count('slot', prediction.filled, undefined, 'filled'),
          count('slot', prediction.exposed, undefined, 'exposed'), count('transfer', prediction.transfers)) }),
      relate('while', action('require', { subject: noun('shift', { article: 'this' }), object: count('cell', move.travel) }),
        action('require', { subject: noun('shift', { modifier: 'other' }), object: count('cell', other.move.travel) }), 'comma'),
      ...waves.filter(e => e.exposes).map(e => transferProjection(grid, e)));
  }
  const goal = route?.terminalEffect;
  if (!route || !goal?.fills || goal.exposes || route.purpose !== 'fill' || route.firstRetainedReception
    || route.moves.at(-1)?.rail.row === goal.source.row
    || waves.some(e => e.fills || e.exposes) || !(horizon === 2 && !trace.length
      || horizon === 1 && next.some(e => sameTransfer(e, goal)))) return;
  const feeds = paths.filter(p => p.at(-1)!.destination.row === goal.source.row
    && p.at(-1)!.destination.col === goal.source.col);
  if (feeds.length !== 1 || feeds[0]![0]!.load !== goal.load) return;
  const origin = feeds[0]![0]!.source;
  const supply = action('bring', { subject: horizon === 1 ? noun('shift', { article: 'this' }) : noun('move', { modifier: 'next' }),
    tense: 'should', object: noun('load', { article: 'a' }), origin: position(grid, origin),
    destination: { preposition: 'to', term: position(grid, goal.source) } });
  const delivery = transferClauses(grid, [goal], horizon);
  // When another load will take this bay as soon as it feeds the slot,
  // introduce the bay first. Only the next shift can deliver to the slot.
  if (horizon === 1 && slotAndRefill(grid, next) && sameTransfer(next[0]!, goal))
    return sentences(shift, reason, supply, ...delivery);
  return sentences(shift, reason, ...delivery, supply);
}

/** The selector passes its exact ranking and retained route. No outcome or
 * inherited prose is used to construct this pre-command certificate. */
export function railTransferChoice(facts: RailChoiceFacts, evidence: readonly string[]) {
  const { grid, before, after, move, prediction, effect, continuation } = facts;
  const trace = facts.transferTrace ?? (effect ? [effect] : []);
  const emptied = !!before.bays?.some(bay => bay.box) && !!after.bays?.length && after.bays.every(bay => !bay.box);
  const shift = action('use', { object: noun('rail', { location: position(grid, move.rail) }),
    purpose: movement(grid, before, after) });
  const direction = after.col < before.col ? 'leftward' : 'rightward';
  const orientation = check(action('complete', { subject: trainAt(grid, before),
    object: noun('shift', { article: 'a', modifier: direction, of: count('railCell', move.travel) }),
    destination: { preposition: 'with', term: noun('rear', { article: 'its', location: position(grid, after) }) } }));
  let criterion: string, selectedBecause: Clause;
  if (facts.selection === 'retained') {
    criterion = facts.retainedReturn ? 'continue_confirmed_route' : 'continue_available_route';
    selectedBecause = facts.retainedReturn ? action('confirm', {
      subject: noun('action', { evidenceActionRef: facts.retainedReturn, modifier: 'earlier' }),
      object: noun('placement', { modifier: 'predicted' }), tense: 'past' })
      : action('have', { subject: noun('route', { modifier: 'retained' }),
        object: noun('alignment', { modifier: 'available' }), destination: { preposition: 'at', term: noun('step', { modifier: 'next' }) } });
  } else if (facts.selection === 'preparation') {
    criterion = 'prepare_later_transfer';
    selectedBecause = relate('or',
      action('fill', { subject: noun('shift', { article: 'no', modifier: 'available' }), object: noun('slot', { article: 'a' }), tense: 'should' }),
      action('expose', { object: noun('slot', { article: 'a' }), destination: { preposition: 'in', term: count('move', 1) } }));
  } else {
    const ranked = preference(facts);
    criterion = ranked.criterion;
    selectedBecause = ranked.clause;
  }
  const routeClauses: Clause[] = [];
  // A next-step transfer already names its receiving point. Longer preparations
  // need the first reception on this carrier, before that carrier moves again.
  const preparedReception = continuation?.firstRetainedReception && continuation.firstRetainedReception.afterMoves > 1
    ? continuation.firstRetainedReception : null;
  if (continuation?.moves[0]) {
    if (!continuation.terminalEffect || continuation.purpose === 'expose') routeClauses.push(action('require', { subject: noun('route', { modifier: 'prepared' }),
      object: count('move', continuation.moves.length, undefined, 'remaining'),
      purpose: action(continuation.purpose === 'fill' ? 'fill' : 'expose', { object: noun('slot') }) }));
    if (!preparedReception) {
      const following = continuation.moves[0], drops = continuation.nextTransfers;
      const pickup = following.train === move.train && drops?.length === 1
        ? retainedBay(after, trace, following, drops[0]!) : undefined;
      const next = noun('move', { modifier: 'next' });
      routeClauses.push(pickup ? action('shift', { subject: next, tense: 'should',
        object: trainAt(grid, continuation.nextBefore), destination: { preposition: 'to', term: trainCenter(grid, continuation.nextAfter) },
        purpose: action('bring', { object: noun('load', { location: position(grid, pickup.destination) }),
          destination: { preposition: 'to', term: position(grid, drops![0]!.source) } }) })
        : movement(grid, continuation.nextBefore, continuation.nextAfter, next));
      const drop = pickup && drops?.[0];
      // The aligned source has just been named. Only a proven bay
      // correspondence licenses 'the same load' on the following shift.
      if (drop && !drop.exposes) routeClauses.push(action('move',{
        subject:noun('transferArm',{location:position(grid,drop.arm)}),tense:'should',
        object:noun('load',{modifier:'same'}),destination:{preposition:'to',term:receiverAt(grid,drop)},
      }));
      else routeClauses.push(...transferClauses(grid, continuation.nextTransfers ?? [], 'next'));
    } else if (continuation.nextTransfers?.length === 1) {
      const pickup = continuation.nextTransfers[0]!;
      routeClauses.push(action('bring', { subject: noun('move', { modifier: 'next' }), object: noun('load'),
        origin: position(grid, pickup.source), destination: { preposition: 'to', term: position(grid, pickup.destination) }, tense: 'should' }));
    } else if (continuation.nextTransfers?.length) {
      // A forecast for the *following* shift. Name the arm and receiver of every
      // independent pick-up, but state its horizon only once. A chain still
      // needs its intermediate arms, as does any load that exposes a slot.
      const events = continuation.nextTransfers;
      if (events.every(event => !event.exposes && !event.fills) && transferPaths(events).length === events.length) {
        routeClauses.push(action('use', { subject: noun('move', { modifier: 'next' }), tense: 'should',
          object: noun('transferArm', { plural: true, location: termList(...events.map(e => position(grid, e.arm))) }),
          purpose: action('bring', { object: noun('load', { plural: true, location: termList(...events.map(e => position(grid, e.source))) }),
            destination: { preposition: 'to', term: termList(...events.map(e => position(grid, e.destination))) } }) }));
      } else routeClauses.push(...transferClauses(grid, events, 'next'));
    }
    if (preparedReception) {
      const { effect: reception, afterMoves } = preparedReception;
      const [pickupShift, deliveryShift] = continuation.moves;
      const pickups = continuation.nextTransfers ?? [];
      const linked = afterMoves === 2 && deliveryShift && pickupShift?.train === deliveryShift.train
        ? retainedBay(continuation.nextAfter, pickups, deliveryShift, reception) : undefined;
      // Only the first listed destination can be called the first load, and
      // only when all of those destinations are independent single pickups.
      const identifiable = linked && linked === pickups[0] && transferPaths(pickups).length === pickups.length;
      // The alignment has just named the arm. Keep its exact source, timing
      // and receiver, without naming the same arm twice.
      if (!reception.exposes) routeClauses.push(action('move', {
        afterMoves: { moves: afterMoves, anchor: noun('shift', { article: 'this' }) },
        subject: noun('load', identifiable ? { modifier: pickups.length > 1 ? 'first' : 'same' } : {}), tense: 'should',
        origin: position(grid, reception.source), destination: { preposition: 'to', term: receiverAt(grid, reception) },
      }));
      else routeClauses.push(...transferClauses(grid, [reception], afterMoves));
    }
    if (continuation.terminalEffect && (continuation.moves.length > 1 || !continuation.nextTransfers?.length)
      && !(preparedReception?.afterMoves === continuation.moves.length && sameTransfer(preparedReception.effect, continuation.terminalEffect))) {
      routeClauses.push(...transferClauses(grid, [continuation.terminalEffect], continuation.moves.length));
    }
  }
  // The selected rail and landing are the immediate purpose. Keep
  // the earlier confirmation attached, then explain the projected chain.
  const why = cascadePurpose(facts, trace, shift, selectedBecause, criterion) ?? sentences(...(facts.selection!=='immediate' ? [shift,selectedBecause] : [selectedBecause,shift]),
    ...(trace.length > 1 && trace.length !== transferPaths(trace).length ? [action('predict', { subject: noun('model'), object: count('transfer', prediction.transfers),
      destination: { preposition: 'after', term: noun('shift', { modifier: 'current' }) } })] : []),
    ...transferClauses(grid, trace),
    ...(emptied ? [action('be', { subject: noun('train', { location: trainCenter(grid, after) }), state: 'empty', tense: 'should' })] : []),
    ...(preparedReception ? [action('align', { subject: noun('shift', { modifier: 'current' }),
      object: receiverAt(grid, preparedReception.effect),
      destination: { preposition: 'with', term: noun('transferArm', { location: position(grid, preparedReception.effect.arm) }) } })] : []),
    ...routeClauses);
  const paired = slotAndRefill(grid, trace);
  const paths = transferPaths(trace);
  const ends = paths.map(p => p.at(-1)!);
  // Once several paths share a shift, test the settled receivers as a
  // group. The matching slot and any newly exposed slot keep separate tests.
  const receivers = ends.filter(e => !e.fills);
  const grouped = paths.length >= 3 && receivers.length > 1
    && new Set(ends.map(e => e.destination.col + ',' + e.destination.row)).size === paths.length
    ? [check(action('be', { subject: noun('receiver', { plural: true,
        location: termList(...receivers.map(e => position(grid, e.destination))) }), state: 'occupied' })),
      ...ends.filter(e => e.fills).map(e => check(action('occupy', {
        subject: noun('load', { modifier: 'transferred' }), object: receiverAt(grid, e),
      })))] : undefined;
  const returnedLoad = trace.length ? sentences(
    ...(paired ? [check(paired.arrive), check(paired.refill)] : grouped ?? paths.map(path => check(trace.length>1 ? action('move',{
      // Test each projected source and receiver. A matching endpoint
      // by itself cannot establish identity on the returned board.
      subject:noun('load'),origin:position(grid,path[0]!.source),
      destination:{preposition:'to',term:receiverAt(grid,path.at(-1)!)},
    }) : action('occupy', {
      subject: noun('load', { modifier: 'transferred' }), object: receiverAt(grid, path.at(-1)!),
    })))),
    ...(facts.exposedSites ?? (effect?.exposes ? [effect.source] : [])).map(cell => check(action('be', {
      subject: noun('slot', { location: position(grid, cell) }), state: 'visible',
    }))),
    ...(emptied ? [check(action('be', { subject: noun('train', { location: trainCenter(grid, after) }), state: 'empty' }))] : []))
    : prediction.transfers ? check(action('match', {
      subject: noun('position', { of: noun('load', { plural: true }), plural: true }),
      object: noun('prediction', { of: count('transfer', prediction.transfers) }) }))
      : check(action('keep', { subject: noun('load', { article: 'each' }), object: such('its place'),
        destination: { preposition: 'on', term: noun('train', { article: 'its' }) } }));
  const firstArm = prediction.transfers > 0 ? prediction.arms[0] : undefined;
  // When the shift both fills and uncovers a slot, these two visible
  // endpoints distinguish the tasks. Count transfers separately from paths.
  const sameSite = (a: Cell, b: Cell) => a.row === b.row && a.col === b.col;
  const filled = ends.filter(e => e.fills), exposed = trace.filter(e => e.exposes);
  const freed = facts.exposedSites?.[0];
  const contrast = grouped && !paired && !emptied && prediction.disturbed === 0
    && filled.length === 1 && prediction.filled === 1 && exposed.length === 1 && prediction.exposed === 1
    && freed && facts.exposedSites?.length === 1 && sameSite(freed, exposed[0]!.source)
    && !ends.some(e => sameSite(e.destination, freed)) && trace.length === prediction.transfers;
  const expected = contrast ? sentences(
    action('verify', { object: noun('shift', { article: 'a', modifier: direction, of: count('railCell', move.travel) }),
      destination: { preposition: 'with', term: noun('rear', { location: position(grid, after) }) } }),
    action('expect', { object: count('transfer', trace.length) }),
    check(relate('and',
      action('occupy', { subject: noun('load', { article: 'a', modifier: 'transferred' }), object: receiverAt(grid, filled[0]!) }),
      action('be', { subject: noun('slot', { location: position(grid, freed) }), state: 'visible' }))))
    : sentences(orientation,
    ...(firstArm ? [check(action('transfer', { subject: noun('transferArm', { location: position(grid, firstArm) }),
      object: noun('load', { article: 'a' }) })),
      ...(prediction.transfers > 1 ? [action('predict', { subject: noun('model'), object: count('transfer', prediction.transfers) })] : [])] : []),
    returnedLoad);
  return choiceRationale('rail.' + criterion, why, facts as unknown as Record<string, unknown>, evidence, {
    goal: action('fill', { object: noun('slot', { modifier: 'matching', plural: true }), instrument: noun('load', { plural: true }) }),
    expected,
  });
}
