import { choiceRationale } from './choice-rationale.ts';
import type { BatteryDecision } from './element-test-battery.ts';
import { action, check, compareTerms, count, input, noun, pair, relate, sentences, site, such, type Clause, type Term } from './reasoning-english.ts';

export type ActorCell = readonly [number, number];
type ActorOfferSummary = { kind: string; score: number; commands: number; actor: number; target?: string };
export interface ActorChoiceSelection {
  method: 'ordered_admissible' | 'revise_repeated_return' | 'battery_due' | 'battery_before_contact' | 'bound_experiment' | 'measured_holder';
  selectedRank: number; alternatives: readonly ActorOfferSummary[]; excluded: readonly { offer: ActorOfferSummary; reason: string }[];
  cause?: readonly string[];
}
type RelayMotion = { ink: number; from: ActorCell; to: ActorCell };
export interface ActorChoiceFacts {
  relayStep?: {
    pieces: readonly RelayMotion[];
    transfer?: { command: string; pieces: readonly RelayMotion[] };
    laterTransfer?: { command: string; offset: number; evidence: string; piece: RelayMotion };
    turnLength?: number;
    remaining?: { moves: number; goal: ActorCell };
    nextHolder?: number;
  };
  kind: string; command: string; actor: number; index: number; planned: number; from: ActorCell; to?: ActorCell;
  select?: number; target?: ActorCell; goals: readonly ActorCell[]; unoccupied: readonly ActorCell[];
  actors: readonly { ink: number; cell: ActorCell }[]; directions: readonly { action: string; axis: readonly number[]; evidence: string }[];
  selection?: ActorChoiceSelection; knownSelection?: string; continuesSelection?: boolean;
  calibration?: { mark: number | null; firstEligible: boolean; reversal?: { command: string; from: ActorCell; evidence: string } };
  role: { moved: boolean; contact: boolean; capacity: number; push?: string; pull?: string; exchange?: string; joint?: string };
  preserved?: ActorCell; selectionTargets?: readonly ActorCell[]; next?: { from: ActorCell; to?: ActorCell; contact?: ActorCell; command: string; actor: number };
  routeChange?: { retry: boolean; at: ActorCell; expected: string; observed: string; current: string; evidence: readonly string[] };
  replacedContact?: { previousPattern?: string; currentPattern?: string; command: string; at: ActorCell; evidence: readonly string[] };
  contact?: { at: ActorCell; stance: ActorCell; rowLength: number; unknownCommand: boolean; observedCapacity: number; withdrawal: boolean;
    exchangeEvidence?: string; contrastEvidence?: string; repeatsPush?: boolean };
  alignment?: { mirror: ActorCell; stance: ActorCell; destination: ActorCell; placement?: ActorCell; gain?: number; distanceToMarks?: number; clear?: readonly ActorCell[] };
  reflection?: { landings: readonly ActorCell[]; knownCommand?: string; evidence?: string; visible: boolean; mirror?: ActorCell };
  objectMove?: { from: readonly ActorCell[]; to: readonly ActorCell[]; support?: ActorCell; laterStance?: ActorCell };
  control?: { at: ActorCell; passages: readonly ActorCell[]; evidence: readonly string[]; release: boolean;
    matchingAppearance?: boolean; heldByObject?: boolean; independentlyRetained?: boolean; obstruction?: ActorCell };
  coverage?: { controls: readonly ActorCell[]; gate: ActorCell; purpose: string; openBefore?: boolean; openAfter?: boolean;
    changedPieces: readonly ActorCell[]; nearby?: number; approach?: number; unmeasuredDirection?: boolean };
  coverageCalibration?: { nearby: number; approach: number; unmeasuredDirection: boolean };
  coverageSelection?: { controls: number; blockedPassages: number; activeReturns?: number; selectedReturns?: number };
  battery?: BatteryDecision;
  routeLeg?: { actor:number; from:ActorCell; end:ActorCell; moves:number; assigned?:ActorCell;
    mirror?:ActorCell; event?:boolean; gates:readonly {cell:ActorCell;open:boolean}[] };
  relay?: { goals: readonly ActorCell[]; remaining: number; addedSupports: readonly ActorCell[]; movedLoads: readonly ActorCell[];
    swap?: 'actor' | 'object'; held?: { control: ActorCell; before: boolean; after: boolean }; passage?: ActorCell;
    future?: { kind: 'transfer' | 'contact' | 'support' | 'control' | 'destination'; at: ActorCell; target?: ActorCell; remaining: number;
      command?: string; evidence?: string; objectFrom?: readonly ActorCell[]; objectTo?: readonly ActorCell[] };
    finalActors: readonly ActorCell[]; supportKnown?: string; observedSupport?: boolean };
  detached?: { target: ActorCell; required: ActorCell; payload: boolean; finish: boolean; arrives: boolean; known: boolean };
  supportRoute?: { purpose: string; remaining: number; newSupport?: ActorCell; evidence: readonly string[] };
  experiment?: { goal: 'separate_from_loss_risk' | 'gain_access' | 'occupy_destinations'; before?: number; expected?: number;
    destination?: ActorCell; passage?: ActorCell; holder?: 'reflector' | 'load'; terminal: boolean; effect: string;
    knownAccess?: string; lossEvidence?: string };
  exchangeTrial?: { from: ActorCell; to: ActorCell; evidence: string };
  revision?: { kind: 'changed_appearance' | 'different_approach' | 'refuted_effect' | 'nearer_preview' | 'different_preview';
    at?: ActorCell; evidence: readonly string[]; remaining?: number };
  deficit?: { actors: number; goals: readonly ActorCell[] };
  unsupported?: { at: ActorCell; medium: number; command: string };
  hydraulic?: { control:ActorCell;release:boolean;surfaces:readonly ActorCell[];supportEvidence?:string;responseEvidence?:string;
    cost:number;alternatives:readonly {actor:number;control:ActorCell;cost:number}[] };
  pressure?: { purpose:'independent_test'|'transport_alignment'|'persistent_weight'|'auxiliary_release';control:ActorCell;
    outcome:'actor'|'load'|'either'|'release';reserved:readonly ActorCell[];clear:readonly ActorCell[];barriers:readonly ActorCell[];
    alignment:readonly {stance:ActorCell;destination:ActorCell;ray:readonly ActorCell[]}[];routeCost:number;score:number;
    alternatives:readonly {kind:string;score:number;control:ActorCell;routeCost:number}[];evidence:readonly string[] };
}
const at = (cell: ActorCell) => site(cell[0] + 1, cell[1] + 1);
const piece = (facts: ActorChoiceFacts) => noun('piece', { ink: facts.select ?? facts.actor,
  ...(facts.select === undefined || facts.routeLeg ? { modifier: 'selected' as const } : {}) });
const control = (cell: ActorCell) => noun('control', { modifier: 'marked', location: at(cell) });
const destination = (cell?: ActorCell) => noun('destination', { modifier: 'marked', ...(cell ? { location: at(cell) } : {}) });
const command = (ref: string) => input(Number(ref.replace('ACTION', '')));
const projected = (facts: ActorChoiceFacts) => facts.index ? 'projected' as const : 'visible' as const;

function goalReason(facts: ActorChoiceFacts): Clause[] {
  const goals = facts.relay?.goals.length ? facts.relay.goals : facts.goals;
  const clauses: Clause[] = [];
  if (goals.length) clauses.push(action('require', { subject: noun('model', { modifier: 'selected' }),
    object: noun('occupancy', { modifier: goals.length > 1 ? 'simultaneous' : 'required', of: count('destination', goals.length, undefined, 'matching') }) }));
  const future = facts.relay?.future;
  if (future) {
    if(future.kind==='transfer') {
      clauses.push(action('require',{subject:noun('transfer',{modifier:future.evidence?'measured':'projected'}),
        object:noun('alignment',{of:piece(facts),location:at(future.at)})}));
      if(future.command&&future.target)clauses.push(action('project',{subject:command(future.command),object:noun('landing',{location:at(future.target)}),
        origin:at(future.at),tense:'can'}));
    }else if(future.kind==='contact'&&future.objectFrom?.length){
      clauses.push(action('require',{subject:noun('displacement',{of:count('object',future.objectFrom.length,undefined,'movable')}),
        object:noun('contact',{of:piece(facts),location:at(future.at)})}));
      if(future.objectTo?.length)clauses.push(action('prepare',{subject:noun('contact',{modifier:'projected'}),
        object:noun('clearance',{of:noun('crossing')}),tense:'may'}));
    }else if(future.kind==='support'){
      clauses.push(action('lack',{subject:noun('crossing',{modifier:'required'}),object:noun('foothold',{location:at(future.at)})}));
      clauses.push(action('supply',{subject:noun('placement',{of:noun('object',{modifier:'movable'})}),object:noun('foothold'),tense:facts.relay?.supportKnown?'can':'may'}));
    }else if(future.kind==='control')clauses.push(action('require',{subject:noun('passage',{modifier:'open'}),object:noun('occupancy',{of:control(future.at)})}));
  } else if (facts.unoccupied.length) clauses.push(action('stay', { subject: count('destination', facts.unoccupied.length, undefined, 'matching'), state: 'empty' }));
  if(facts.relay?.finalActors.length&&goals.length){
    const covered=goals.filter(goal=>facts.relay!.finalActors.some(position=>position[0]===goal[0]&&position[1]===goal[1])).length;
    if(covered){
      if(facts.unoccupied.length)clauses.push(action('stay',{subject:count('destination',facts.unoccupied.length,undefined,'matching'),state:'empty'}));
      clauses.push(action('predict',{subject:noun('model',{of:noun('movement',{modifier:'composed',plural:true})}),
        object:noun('occupancy',{modifier:'simultaneous',of:count('destination',covered,goals.length,'matching')})}));
    }
  }
  if (facts.preserved) clauses.push(action('preserve', { subject: noun('route', { modifier: 'selected' }),
    object: noun('occupancy', { of: destination(facts.preserved) }) }));
  return clauses;
}

const sameCell = (a: ActorCell, b: ActorCell) => a[0] === b[0] && a[1] === b[1];

// A relay click reserves control. Only the next proposal can spend it.
// For a retained prefix, use the origin of this step, not the initial roster.
function relayReason(f: ActorChoiceFacts, evidence: readonly string[]) {
  const step = f.relayStep;
  if (!step || !f.relay || f.battery || f.experiment || f.revision || f.unsupported) return;
  const held = f.relay.held;
  const active = noun('piece', { ink: f.actor });
  if (f.select !== undefined) {
    const next = f.next, selected = f.select;
    const requested = step.pieces.find(p => p.ink === selected);
    if (f.kind !== 'select_actor_for_relay_plan' || f.command !== 'ACTION6' || selected === f.actor
      || !next || next.actor !== selected || !requested || !sameCell(next.from, requested.from)
      || !f.actors.some(p => p.ink === selected && sameCell(p.cell, requested.from))
      || !f.actors.some(p => p.ink === f.actor && sameCell(p.cell, f.from))) return;
    const target = noun('piece', { ink: selected, location: at(requested.from) });
    const mark = noun('mark', { modifier: 'selection' });
    const why: Clause[] = [
      relate('but', action('have', { subject: active, object: mark }),
        action('need', { subject: noun('plan'), object: target }), 'comma'),
      action('select', { object: noun('piece', { ink: selected }), destination: { preposition: 'before', term: command(next.command) } }),
    ];
    if (held?.before && !held.after && sameCell(held.control, requested.from) && !sameCell(requested.from, requested.to))
      why.push(action('leave', { subject: noun('piece', { ink: selected }), object: control(held.control),
        destination: { preposition: 'for', term: at(requested.to) }, tense: 'would', instrument: command(next.command) }));
    if (step.turnLength) why.push(action('require', { subject: noun('plan'),
      object: count('command', step.turnLength), destination: { preposition: 'before', term: noun('switch', { modifier: 'next' }) } }));
    const expected = check(relate('while',
      action('move', { subject: mark, origin: active, destination: { preposition: 'to', term: target } }),
      action('stay', { subject: count('piece', f.actors.length, f.actors.length), manner: 'in place' })));
    return choiceRationale('actors.relay_selection', sentences(...why), { ...f }, evidence, { expected });
  }
  const current = step.pieces.find(p => p.ink === f.actor);
  if (!current || !sameCell(current.from, f.from) || !f.to || !sameCell(current.to, f.to)) return;
  const move = (p: RelayMotion) => action('move', { subject: chosen, object: noun('piece', { ink: p.ink }),
    origin: at(p.from), destination: { preposition: 'to', term: at(p.to) }, tense: 'should' });
  const chosen = command(f.command);
  const future = step.transfer;
  if (future?.pieces.length === 1) {
    const arrival = future.pieces[0]!;
    const imminent = f.relay.future?.remaining === 0 && future.command === f.command;
    if (imminent && f.reflection?.landings.some(p => sameCell(p, arrival.to))) {
      const reason: Clause[] = [];
      if (f.reflection.visible && f.index === 0) reason.push(action('match', {
        subject: noun('outline', { modifier: 'visible', location: at(arrival.to) }),
        object: noun('landing', { modifier: 'projected' }) }));
      if (f.reflection.knownCommand === f.command && f.reflection.evidence && evidence.includes(f.reflection.evidence))
        reason.push(action('produce', { subject: chosen, object: noun('transfer', { article: 'a' }), tense: 'past',
          destination: { preposition: 'in', term: noun('test', { article: 'a', modifier: 'earlier' }) } }));
      reason.push(sameCell(current.from, current.to) ? relate('while', move(arrival),
        action('stay', { subject: active, location: at(current.from) })) : move(arrival));
      return choiceRationale('actors.relay_transfer', sentences(...reason), { ...f }, evidence);
    }
    if (arrival.ink === f.actor && sameCell(current.to, arrival.from) && !sameCell(current.from, current.to)) {
      return choiceRationale('actors.relay_alignment', sentences(
        action('require', { subject: noun('transfer', { modifier: 'planned' }),
          object: noun('piece', { ink: f.actor, location: at(arrival.from) }) }), move(current),
        action('project', { subject: command(future.command), object: noun('piece', { ink: arrival.ink }),
          destination: { preposition: 'to', term: at(arrival.to) }, tense: 'may' })), { ...f }, evidence);
    }
  }
  if (sameCell(current.from, current.to)) return;
  const goals = f.relay.goals.length ? f.relay.goals : f.goals;
  if ((held || step.pieces.length === 1) && goals.some(p => sameCell(p, current.to))
    && goals.every(goal => step.pieces.some(p => sameCell(p.to, goal)))) {
    return choiceRationale('actors.relay_destination', sentences(
      action('reach', { subject: active, object: destination(current.to), origin: at(current.from), instrument: chosen, tense: 'can' }),
      ...(goals.length > 1 ? [action('occupy', { subject: noun('piece', { plural: true }),
        object: count('destination', goals.length, goals.length), state: 'together', tense: 'should' })] : [])), { ...f }, evidence);
  }
  if (held?.before && held.after && step.nextHolder !== undefined && step.nextHolder !== current.ink) {
    const holder = step.pieces.find(p => p.ink === step.nextHolder);
    if (holder && sameCell(holder.from, held.control) && sameCell(holder.to, held.control)) {
      const peer = noun('piece', { ink: holder.ink });
      return choiceRationale('actors.relay_before_switch', sentences(
        relate('while', move(current), action('hold', { subject: peer, object: control(held.control) })),
        action('keep', { subject: noun('control', { modifier: 'held' }), object: noun('crossing'), state: 'open', tense: 'can' }),
        action('require', { subject: noun('command', { modifier: 'next' }), object: noun('control', { of: peer }) })),
        { ...f }, evidence);
    }
  }
  if (held?.before && !held.after && sameCell(held.control, current.from)) {
    const why: Clause[] = [action('leave', { subject: active, object: control(held.control),
      destination: { preposition: 'for', term: at(current.to) }, tense: 'would' })];
    const target = f.relay.future?.objectFrom;
    if (step.remaining) why.push(action('require', { subject: noun('route'), object: count('move', step.remaining.moves, undefined, 'remaining'),
      purpose: action('reach', { object: destination(step.remaining.goal) }) }));
    else if (target?.length === 1) why.push(action('prepare', { subject: noun('move', { article: 'this' }),
      object: noun('contact', { with: noun('object', { location: at(target[0]!) }) }), tense: 'can' }));
    why.push(check(action('stay', { subject: noun('crossing'), state: 'open' })));
    return choiceRationale('actors.relay_release', sentences(...why), { ...f }, evidence);
  }
}

// A held route needs its current pose, not the roster at the start of a prefix.
// Keep the reason local to the current step. A projected contact or transfer
// cannot establish that the crossing will still be available when it happens.
function routeProgress(f: ActorChoiceFacts, evidence: readonly string[]) {
  const step = f.relayStep, route = f.relay, end = f.to, remaining = step?.remaining, future = route?.future;
  if (!step || !route || !end || !remaining || !future || f.select !== undefined || f.revision || f.unsupported
      || f.contact || f.experiment || f.battery || f.reflection || f.objectMove || f.supportRoute
      || f.selection?.method !== 'ordered_admissible' || step.nextHolder !== undefined
      || route.swap || route.passage || route.addedSupports.length || route.movedLoads.length
      || !Number.isInteger(remaining.moves) || remaining.moves <= 0 || remaining.moves >= route.remaining
      || sameCell(end, remaining.goal) || !route.goals.some(g => sameCell(g, remaining.goal))
      || !route.finalActors.some(g => sameCell(g, remaining.goal))
      || !step.pieces.some(p => p.ink === f.actor && sameCell(p.from, f.from) && sameCell(p.to, end))
      || !f.directions.some(d => d.action === f.command && evidence.includes(d.evidence)
        && d.axis[0] === end[0] - f.from[0] && d.axis[1] === end[1] - f.from[1])
      || Math.abs(end[0] - f.from[0]) + Math.abs(end[1] - f.from[1]) !== 1) return;
  const active = noun('piece', { ink: f.actor });
  const move = action('move', { subject: command(f.command), object: active,
    destination: { preposition: 'to', term: at(end) }, tense: 'should' });
  const finish = action('need', { subject: such('it'), object: count('move', remaining.moves, undefined, 'more'),
    purpose: action('reach', { object: destination(remaining.goal) }) });
  const why: Clause[] = [move, finish];
  const held = route.held;
  if (held) {
    if (!held.before || !held.after || sameCell(f.from, held.control) || sameCell(end, held.control)) return;
    const holder = step.pieces.find(p => p.ink !== f.actor && sameCell(p.from, held.control) && sameCell(p.to, held.control));
    const crossing = action('stay', { subject: noun('crossing'), state: 'open', tense: 'may' });
    if (f.kind === 'cross_while_the_observed_platforms_are_held' && holder && step.pieces.length === 2
        && f.actors.some(p => p.ink === holder.ink && sameCell(p.cell, held.control))) {
      why.push(relate('if', crossing, action('hold', { subject: noun('piece', { ink: holder.ink }),
        object: control(held.control) })));
    } else if (f.kind === 'compose_reflection_and_conditional_platform_access' && step.pieces.length === 1) {
      why.push(relate('if', crossing, action('stay', { subject: control(held.control), state: 'occupied' })));
    } else return;
    // Separate the position needed to launch a transfer from what moves.
    // A stationary actor can trigger a transfer of a load off the control.
    if (future.kind === 'transfer' && future.remaining > 0 && future.remaining <= 2 && future.evidence
        && evidence.includes(future.evidence) && future.command && future.objectFrom?.length === 1
        && future.objectTo?.length === 1 && sameCell(future.objectFrom[0]!, held.control)
        && future.target && sameCell(future.at, future.target) && step.pieces.length === 1) {
      why.push(action('transfer', { subject: command(future.command), object: noun('load'),
        origin: control(held.control), destination: { preposition: 'to', term: at(future.objectTo[0]!) }, tense: 'may' }));
    }
    if (future.kind === 'contact' && future.remaining === 1 && sameCell(end, future.at)
        && f.next?.actor === f.actor && f.next.command === future.command && sameCell(f.next.from, end)
        && future.objectFrom?.length === 1 && future.target && sameCell(future.target, future.objectFrom[0]!)) {
      why.push(action('test', { subject: such('SIC'), object: noun('contact', { with: noun('load', { location: at(future.target) }) }),
        instrument: command(f.next.command), tense: 'can' }));
    }
  } else if (f.kind === 'compose_reflection_and_support_access' && step.pieces.length === 2
      && step.pieces.some(p => p.ink !== f.actor && sameCell(p.from, p.to))) {
    const t = step.transfer?.pieces.length === 1 ? step.transfer.pieces[0] : undefined;
    if (future.kind === 'transfer' && future.remaining > 0 && t && t.ink === f.actor && !sameCell(t.from, t.to)
        && future.evidence && evidence.includes(future.evidence) && future.command === step.transfer?.command
        && future.command && sameCell(future.at, t.from) && future.target && sameCell(future.target, t.to)) {
      why.push(action('transfer', { subject: command(future.command), object: such('it'), origin: at(t.from),
        destination: { preposition: 'to', term: at(t.to) }, tense: 'may' }));
    } else if (future.kind === 'contact' && future.remaining === 1 && sameCell(end, future.at)
        && f.next?.actor === f.actor && f.next.command === future.command && sameCell(f.next.from, end)
        && future.objectFrom?.length === 1 && future.objectTo?.length === 1) {
      const source = future.objectFrom[0]!, arrival = future.objectTo[0]!;
      if (sameCell(source, end) || sameCell(source, arrival)) return;
      // Only an exchange needs exact inverse endpoints. A contact can move
      // a load beyond the next square, without the piece entering its cell.
      const next = command(f.next.command);
      if (sameCell(arrival, end) && future.target && f.next.to
          && sameCell(future.target, source) && sameCell(f.next.to, source)) {
        why.push(action('exchange', { subject: pair(active, noun('load', { location: at(source) })),
          object: noun('position', { article:'their', plural: true }), instrument: next, tense: 'may' }));
      } else {
        const displacement = { object: noun('load'), origin: at(source),
          destination: { preposition: 'to' as const, term: at(arrival) } };
        why.push(f.next.command === f.command
          ? action('repeat', { subject:such('SIC'), object:next, tense:'may', purpose:action('move', displacement) })
          : action('move', { subject: next, ...displacement, tense: 'may' }));
      }
    } else return;
  } else return;
  return choiceRationale(held ? 'actors.preserve_conditional_access' : 'actors.follow_required_route',
    sentences(...why), { ...f }, evidence);
}

/** Only structured decision premises enter these clauses. An unknown mechanism
 * deliberately leaves a gap; legacy purpose/why strings are never read. */
// A change of pattern invalidates a forecast, not the measured direction or the move just completed.
function approachUpdate(f: ActorChoiceFacts, evidence: readonly string[]): Clause[] {
  const r = f.routeChange;
  if (!r || f.index || !r.expected || !r.observed || r.expected === r.observed || r.evidence.length !== 3
      || !r.evidence.every(ref => evidence.includes(ref)) || r.evidence[0] === r.evidence[1]) return [];
  const pattern = noun('pattern',{location:at(r.at)});
  if (r.retry && r.expected === r.current && r.evidence[1] !== r.evidence[2])
    return [relate('so',action('match',{subject:pattern,object:noun('prediction',{modifier:'earlier'})}),
      action('retry',{subject:such('SIC'),object:noun('approach'),tense:'can'}),'comma')];
  if (!r.retry && r.current === r.observed && r.evidence[1] === r.evidence[2])
    return [relate('so',action('change',{subject:pattern,tense:'past'}),
      action('revise',{subject:such('SIC'),object:noun('route'),tense:'past'}),'comma')];
  return [];
}

export function actorChoiceRationale(facts: ActorChoiceFacts, evidence: readonly string[]) {
  // Keep this projection local to its Why. Unrelated choices must retain
  // their own premises even when a later part of the plan changes.
  const later = facts.relayStep?.laterTransfer;
  if (later && facts.relayStep) {
    const { laterTransfer: unused, ...step } = facts.relayStep;
    facts = { ...facts, relayStep: step };
  }
  const relay = relayReason(facts, facts.relayStep && facts.knownSelection && facts.select === undefined
    ? [...evidence, facts.knownSelection] : evidence);
  if (relay) return relay;
  // The initial board and a later step can put the same actor at
  // different sites. A predicted occupied control does not identify its holder.
  const route = facts.relay, goal = facts.unoccupied[0], end = facts.to;
  const motion = facts.relayStep?.pieces.find(p => p.ink === facts.actor);
  const sameStep = !facts.relayStep || (motion && end && sameCell(motion.from, facts.from)
    && sameCell(motion.to, end) && !facts.relayStep.transfer && facts.relayStep.nextHolder === undefined);
  // A command cap can start a fresh prefix in the middle of the route.
  // Require the complete current pose and the same occupied partner goal.
  // Neither an old control nor the actor's initial position proves a holder.
  const continuation = motion && facts.relayStep?.pieces.length === 2 && route?.goals.length === 2
    && facts.relayStep.pieces.some(p => p.ink !== facts.actor && sameCell(p.from, p.to)
      && route.goals.some(g => sameCell(g, p.to)) && goal && !sameCell(p.to, goal)
      && route.finalActors.some(g => sameCell(g, p.to))
      && facts.actors.some(a => a.ink === p.ink && sameCell(a.cell, p.from)))
    && facts.actors.some(a => a.ink === facts.actor && (facts.index > 0 || sameCell(a.cell, facts.from)));
  if (route?.held?.before && route.held.after && (facts.index > 0 || continuation) && facts.select === undefined
      && sameStep && !facts.revision && !facts.contact && !facts.objectMove && !facts.reflection
      && !facts.unsupported && !facts.battery && !facts.experiment
      && route.future?.kind === 'destination' && !route.swap && !route.addedSupports.length && !route.movedLoads.length
      && (continuation || facts.actors.some(a => a.ink === facts.actor && sameCell(a.cell, route.held!.control)))
      && end && !sameCell(facts.from, route.held.control) && !sameCell(end, route.held.control)
      && goal && facts.unoccupied.length === 1 && route.goals.some(p => sameCell(p, goal))
      && route.finalActors.some(p => sameCell(p, goal)) && route.remaining === facts.planned - facts.index
      && facts.directions.some(d => d.action === facts.command && evidence.includes(d.evidence)
        && d.axis[0] === end[0] - facts.from[0] && d.axis[1] === end[1] - facts.from[1])) {
    const active = noun('piece', { ink: facts.actor });
    const checks: Clause[] = [check(action('move', { subject: active,
      origin: at(facts.from), destination: { preposition: 'to', term: at(end) } }))];
    for (const p of facts.relayStep?.pieces ?? []) {
      if (p.ink !== facts.actor && sameCell(p.from, p.to) && route.goals.some(g => sameCell(g, p.to))) {
        checks.push(check(action('stay', { subject: noun('piece', { ink:p.ink }), location: at(p.from) })));
      }
    }
    return choiceRationale('actors.follow_required_route', sentences(
      action('move', { subject: command(facts.command), object: active, origin: at(facts.from),
        destination: { preposition: 'to', term: at(end) }, tense: 'should' }),
      action('require', { subject: noun('route', { modifier: 'selected' }),
        object: count('command', route.remaining, undefined, 'remaining'),
        purpose: action('reach', { object: destination(goal) }) })),
      { ...facts }, evidence, { expected: sentences(...checks) });
  }
  // Bind the next intermediate goal to the moving body, not to the
  // recipient of a future command (a reflection may move its partner).
  const step = facts.relayStep, remaining = step?.remaining, transfer = step?.transfer;
  const linkedApproach = later && facts.kind === 'compose_reflection_and_linked_gate_access';
  if ((facts.kind === 'compose_group_destination_after_access' || linkedApproach) && route && step && motion && end
      && facts.select === undefined && /^ACTION[1-4]$/.test(facts.command) && step.pieces.length === 2
      && sameCell(facts.from, motion.from) && sameCell(motion.to, end) && !sameCell(facts.from, end)
      && step.pieces.some(q => q.ink !== facts.actor && sameCell(q.from, q.to))
      && !route.held && !route.passage && !route.swap && !route.addedSupports.length && !route.movedLoads.length
      && !facts.contact && !facts.experiment && !facts.battery && !facts.unsupported && !facts.reflection
      && !facts.objectMove && !facts.supportRoute && (!facts.revision || (facts.revision.kind === 'refuted_effect'
        && facts.revision.evidence?.length && facts.revision.evidence.every(ref => evidence.includes(ref))))) {
    const active = noun('piece', { ink:facts.actor });
    const why: Clause[] = [];
    if (facts.revision) why.push(relate('so',
      action('match', { subject:noun('board'), object:noun('prediction', { modifier:'earlier' }), negative:true, tense:'past' }),
      action('revise', { subject:such('SIC'), object:noun('route'), tense:'past' }), 'comma'));
    why.push(action('move', { subject:command(facts.command), object:active,
      destination:{ preposition:'to', term:at(end) }, tense:'should' }));
    const arrival = transfer?.pieces.length === 1 ? transfer.pieces[0] : undefined;
    if (later && remaining && later.piece.ink === facts.actor && later.evidence && evidence.includes(later.evidence)
      && Number.isInteger(later.offset) && later.offset > 0 && later.offset < route.remaining
      && /^ACTION[1-5]$/.test(later.command) && !sameCell(later.piece.from,later.piece.to)
      && (!transfer || (arrival?.ink === facts.actor && transfer.command === later.command
        && sameCell(arrival.from,later.piece.from) && sameCell(arrival.to,later.piece.to)))
      && remaining.moves > 0 && remaining.moves < route.remaining && !sameCell(end,remaining.goal)
      && route.goals.some(g => sameCell(g,remaining.goal)) && route.finalActors.some(g => sameCell(g,remaining.goal))) {
      // The body count includes the transfer, but excludes the current step.
      // Use "from" only when the launch cell has not already been named.
      const aligned = later.offset === 1 && sameCell(end, later.piece.from);
      const project = action('transfer', { subject:command(later.command), object:such('it'),
        ...(!aligned ? { origin:at(later.piece.from) } : {}),
        destination:{ preposition:'to', term:at(later.piece.to) }, tense:'may' });
      const finish = action('need', { subject:such('it'), object:count('move',remaining.moves,undefined,'more'),
        purpose:action('reach', { object:destination(remaining.goal) }) });
      if (aligned) {
        const now = why.pop()!;
        why.push(relate('so', now, project, 'comma'), finish);
      } else {
        // Put the count before the projection. It is measured from this
        // step, not from the projected landing several commands later.
        why.push(finish, project);
      }
      return choiceRationale('actors.follow_required_route', sentences(...why),
        { ...facts, relayStep: { ...step, laterTransfer:later } }, evidence);
    }
    if (linkedApproach) why.length = 0;
    else if (arrival && transfer && arrival.ink === facts.actor && route.future?.kind === 'transfer'
      && route.future.remaining > 0 && transfer.command === route.future.command
      && !sameCell(arrival.from, arrival.to) && !sameCell(arrival.from,end)) {
      why.push(action('require', { subject:noun('transfer', { modifier:'planned' }), object:noun('piece', { ink:facts.actor, location:at(arrival.from) }) }),
        action('move', { subject:command(transfer.command), object:active, origin:at(arrival.from),
          destination:{ preposition:'to', term:at(arrival.to) }, tense:'may' }));
    } else if (remaining && !transfer && remaining.moves > 0 && !sameCell(end,remaining.goal)
      && route.goals.some(g => sameCell(g,remaining.goal)) && route.finalActors.some(g => sameCell(g,remaining.goal))) {
      why.push(action('need', { subject:active, object:count('move',remaining.moves,undefined,'remaining'),
        purpose:action('reach', { object:destination(remaining.goal) }) }));
    } else why.length = 0;
    if (why.length) return choiceRationale('actors.follow_required_route', sentences(...why), { ...facts }, evidence);
  }
  const progress = routeProgress(facts, evidence);
  if (progress) return progress;
  // Do not change the recorded facts or evidence of unrelated route choices.
  // Their reviewed expectations are bound to the entire original certificate.
  if (facts.relayStep) {
    const { relayStep: unused, ...unchanged } = facts;
    facts = unchanged;
  }
  const clauses: Clause[] = [], actor = piece(facts), chosen = command(facts.command);
  let criterion: string | undefined;
  const battery = facts.battery;
  if (battery) {
    if (battery.phase === 'return') {
      criterion = 'actors.restore_comparable_arrangement';
      clauses.push(action('need', { subject: count('inputValue', battery.alternatives, undefined, 'untested'), object: noun('arrangement', { modifier: 'reference' }) }));
      clauses.push(battery.recovery === 'witnessed_return_path'
        ? action('restore', { subject: noun('route', { modifier: 'observed', of: count('command', battery.returnCommands!) }), object: noun('arrangement', { modifier: 'reference' }), tense: 'can' })
        : check(action('reverse', { subject: chosen, object: noun('change', { modifier: 'earlier' }) })));
    } else if (battery.comparison) {
      criterion = 'actors.contrast_changed_condition';
      const changed = noun(battery.comparison.condition === 'selected_actor' ? 'recipient' : 'position', { of: noun('control', { plural: true }) });
      clauses.push(action('produce', { subject: chosen, object: noun('effect', { modifier: 'observed' }), tense: 'past', destination: { preposition: 'before', term: noun('change', { of: changed }) } }));
      clauses.push(check(action('preserve', { subject: noun('change', { of: changed }), object: noun('effect', { modifier: 'measured' }) })));
    } else {
      criterion = 'actors.compare_untested_input';
      clauses.push(action('need', { subject: chosen, object: noun('return', { modifier: 'observed' }), destination: { preposition: 'from', term: noun('arrangement', { modifier: 'reference' }) } }));
      const selection = battery.selection;
      if (selection?.contrast) clauses.push(action('allow', { subject: noun('selection', { modifier: 'reversible' }), object: noun('comparison', { of: noun('effect', { modifier: 'measured' }) }), tense: 'can' }));
      if (selection?.returnCost !== undefined) clauses.push(action('rank', { subject: chosen, state: 'first',
        destination: { preposition: 'by', term: noun('cost', { of: count('command', selection.returnCost, undefined, 'return') }) } }));
      else if (selection) clauses.push(action('rank', { subject: chosen, state: 'first', destination: { preposition: 'by', term: noun('risk', { modifier: selection.risk === 'selection' ? 'selection' : selection.risk === 'clear_step' ? 'measured' : 'unmeasured' }) } }));
      if (battery.recovery === 'witnessed_return_from_predicted_outcome') clauses.push(action('restore', { subject: noun('route', { modifier: 'observed' }), object: noun('arrangement', { modifier: 'reference' }), tense: 'can' }));
      else if (battery.inverse) clauses.push(check(action('reverse', { subject: command(battery.inverse.action_ref), object: noun('effect', { of: chosen }) })));
    }
  } else if (facts.hydraulic) {
    const hydraulic=facts.hydraulic;
    criterion=hydraulic.release?'actors.test_support_after_pressure_release':'actors.prepare_pressure_support_test';
    if (!hydraulic.release && !hydraulic.surfaces.length && !hydraulic.responseEvidence
        && hydraulic.alternatives.length === 1 && facts.select === undefined && !facts.revision && end
        && facts.next?.actor === facts.actor && sameCell(end, facts.next.from) && !sameCell(end, hydraulic.control)
        && facts.next.to && sameCell(facts.next.to, hydraulic.control) && facts.next.command === facts.command
        && facts.directions.some(d => d.action === facts.command && evidence.includes(d.evidence)
          && d.axis[0] === end[0] - facts.from[0] && d.axis[1] === end[1] - facts.from[1]
          && d.axis[0] === hydraulic.control[0] - end[0] && d.axis[1] === hydraulic.control[1] - end[1])) {
      return choiceRationale(criterion, sentences(
        action('move', { subject: chosen, object: noun('piece', { ink: facts.actor }),
          destination: { preposition: 'to', term: at(end) }, tense: 'should' }),
        action('reach', { subject: such('it'), object: control(hydraulic.control), instrument: command(facts.next.command), tense: 'can' }),
        check(action('activate', { subject: noun('occupancy', { of: noun('control') }),
          object: noun('support', { modifier: 'nearby', plural: true }) }))), { ...facts }, evidence);
    }
    if(hydraulic.release){
      clauses.push(action('occupy',{subject:actor,object:control(hydraulic.control)}));
      if(hydraulic.responseEvidence)clauses.push(action('change',{subject:noun('occupancy',{of:control(hydraulic.control)}),object:noun('support'),tense:'past'}));
      clauses.push(check(action('preserve',{subject:noun('release'),object:noun('support',{modifier:'temporary',plural:true})})));
    }else{
      clauses.push(hydraulic.surfaces.length ? action('share',{subject:pair(control(hydraulic.control),count('surface',hydraulic.surfaces.length,undefined,'marked')),object:noun('color')})
        : action('lack',{subject:control(hydraulic.control),object:noun('response',{modifier:'measured'})}));
      clauses.push(check(action('activate',{subject:noun('occupancy',{of:control(hydraulic.control)}),object:noun('support',{modifier:'nearby',plural:true})})));
      clauses.push(action('require',{subject:noun('test'),object:noun('access',{of:control(hydraulic.control)})}));
      if(hydraulic.alternatives.length>1)clauses.push(action('minimize',{subject:noun('preparation',{modifier:'selected'}),object:noun('count',{of:noun('command',{plural:true})}),
        destination:{preposition:'among',term:count('approach',hydraulic.alternatives.length,undefined,'compared')}}));
    }
  } else if (facts.pressure) {
    const pressure=facts.pressure;
    criterion='actors.pressure_'+pressure.purpose;
    if(pressure.purpose==='independent_test'){
      clauses.push(action('lack',{subject:control(pressure.control),object:noun('test',{modifier:'recorded'})}));
      clauses.push(check(action('change',{subject:noun('occupancy',{of:control(pressure.control)}),object:noun('access',{of:noun('passage')})})));
      clauses.push(action('require',{subject:noun('test'),object:noun('occupancy',{of:control(pressure.control)})}));
    }else if(pressure.purpose==='transport_alignment'){
      const crossed=pressure.barriers.filter(barrier=>pressure.alignment.some(stage=>stage.ray.some(cell=>cell[0]===barrier[0]&&cell[1]===barrier[1])));
      clauses.push(action('cross',{subject:noun('ray',{modifier:'modeled',plural:true}),object:count('passage',crossed.length,undefined,'gated')}));
      clauses.push(action('require',{subject:noun('transfer',{modifier:'modeled'}),object:noun('alignment',{of:count('piece',pressure.alignment.length),location:at(pressure.control)})}));
    }else if(pressure.purpose==='persistent_weight'){
      clauses.push(action('require',{subject:noun('crossing'),object:noun('occupancy',{of:control(pressure.control)})}));
      clauses.push(check(action('hold',{subject:noun('object',{modifier:'movable'}),object:control(pressure.control),purpose:action('free',{object:noun('piece',{modifier:'both',plural:true})})})));
    }else{
      clauses.push(action('block',{subject:noun('passage',{modifier:'closed'}),object:noun('ray',{modifier:'modeled'})}));
      clauses.push(check(action('open',{subject:noun('release',{of:control(pressure.control)}),object:noun('passage')})));
    }
    if(pressure.reserved.length)clauses.push(action('preserve',{subject:noun('route',{modifier:'modeled'}),object:noun('occupancy',{of:count('control',pressure.reserved.length,undefined,'reserved')})}));
    if(pressure.clear.length)clauses.push(action('require',{subject:noun('transfer'),object:noun('release',{of:count('control',pressure.clear.length,undefined,'other')})}));
    if(pressure.alternatives.length>1){
      const runnerUp=pressure.alternatives[1]!;
      clauses.push(action('rank',{subject:noun('approach',{of:count('command',pressure.routeCost)}),state:'first',
        instrument:noun('score',{of:count('point',pressure.score)}),destination:{preposition:'among',term:count('approach',pressure.alternatives.length,undefined,'compared')}}));
      clauses.push(pressure.score===runnerUp.score?action('resolve',{subject:noun('order',{of:noun('search')}),object:noun('tie')})
        :compareTerms(count('point',pressure.score),'exceeds',count('point',runnerUp.score)));
    }
  } else if (facts.experiment) {
    const experiment = facts.experiment;
    criterion = 'actors.' + experiment.goal;
    if (experiment.goal === 'separate_from_loss_risk') {
      clauses.push(action('end', { subject: noun('approach', { modifier: 'earlier' }), object: noun('trial'), tense: 'past' }));
      clauses.push(action('avoid', { subject: noun('route', { modifier: 'selected' }), object: noun('pattern', { modifier: 'repeated' }) }));
    } else if (experiment.goal === 'gain_access') {
      const holder = noun(experiment.holder === 'reflector' ? 'reflector' : 'object');
      clauses.push(action('share', { subject: pair(control(experiment.destination!), noun('passage', { ...(experiment.passage ? { location: at(experiment.passage) } : {}) })), object: noun('color') }));
      clauses.push(relate('so', check(action('hold', { subject: holder, object: control(experiment.destination!) })),
        action('release', { subject: noun('placement'), object: noun('piece', { modifier: 'both', plural: true }), purpose: action('cross', { object: noun('passage') }) })));
    } else if (experiment.knownAccess) {
      clauses.push(action('keep', { subject: noun('reflector'), object: noun('passage'), state: 'open', tense: 'past' }));
      clauses.push(...goalReason(facts));
    } else clauses.push(...goalReason(facts));
  } else if (facts.exchangeTrial) {
    criterion = 'actors.test_reverse_exchange';
    clauses.push(action('exchange', { subject: count('pattern', 2, undefined, 'remote'), object: noun('position', { plural: true }), tense: 'past' }));
    clauses.push(check(action('restore', { subject: chosen, object: noun('position', { modifier: 'earlier', plural: true }), destination: { preposition: 'from', term: at(facts.from) } })));
  } else if (facts.calibration) {
    criterion = 'actors.measure_control_direction';
    const cue = facts.calibration;
    clauses.push(cue.mark !== null
      ? action('mark', { subject: noun('mark', { ink: cue.mark }), object: actor, destination: { preposition: 'for', term: noun('control', { plural: true }) }, tense: facts.knownSelection ? 'past' : 'may' })
      : action('match', { subject: count('piece', 1), object: noun('shape', { modifier: 'controlled' }) }));
    clauses.push(action('need', { subject: chosen, object: noun('movement', { modifier: 'measured' }), destination: { preposition: 'for', term: actor } }));
    if (cue.firstEligible) clauses.push(action('rank', { subject: chosen, state: 'first', destination: { preposition: 'among', term: noun('command', { modifier: 'eligible', plural: true }) }, instrument: noun('order', { of: noun('inputValue', { plural: true }) }) }));
    if (cue.reversal) clauses.push(relate('so', action('move', { subject: command(cue.reversal.command), object: actor, tense: 'past', origin: at(cue.reversal.from), destination: { preposition: 'to', term: at(facts.from) } }),
      check(action('return', { subject: chosen, object: actor, destination: { preposition: 'to', term: at(cue.reversal.from) } }))));
    if (facts.preserved) clauses.push(...goalReason(facts));
  } else if (facts.detached) {
    const detached = facts.detached;
    criterion = detached.finish ? 'actors.use_retained_control_effect' : detached.payload ? 'actors.prepare_receiver_test' : 'actors.isolate_control_from_receiver';
    clauses.push(action('occupy', { subject: noun('object'), object: control(detached.required) }));
    if (detached.finish) {
      clauses.push(action('preserve', { subject: noun('control', { modifier: 'held' }), object: noun('support', { modifier: 'observed' }), tense: 'past' }));
      clauses.push(...goalReason(facts));
    } else if (detached.payload) {
      clauses.push(action('require', { subject: noun('test', { of: control(detached.target) }),
        object: noun('object', { location: at(detached.target) }), destination: { preposition: 'before', term: noun('change', { of: noun('control', { modifier: 'measured' }) }) } }));
    } else {
      clauses.push(action('match', { subject: noun('surface', { location: at(detached.target) }), object: noun('surface', { modifier: 'earlier', of: noun('control') }) }));
      clauses.push(relate('while', check(action('change', { subject: control(detached.target), object: noun('receiver') })),
        action('stay', { subject: control(detached.required), state: 'occupied' })));
    }
  } else if (facts.coverageSelection) {
    const selected = facts.coverageSelection;
    criterion = selected.activeReturns === undefined ? 'actors.verify_cooperative_recipient' : 'actors.compare_less_observed_recipient';
    if (selected.activeReturns !== undefined && selected.selectedReturns !== undefined) {
      clauses.push(action('have', { subject: noun('piece', { modifier: 'other' }), object: count('return', selected.activeReturns, undefined, 'observed') }));
      clauses.push(action('have', { subject: actor, object: count('return', selected.selectedReturns, undefined, 'observed') }));
      clauses.push(action('require', { subject: noun('comparison', { of: noun('control', { plural: true }) }), object: noun('measurement', { of: actor }) }));
    } else {
      clauses.push(action('need', { subject: pair(count('control', selected.controls, undefined, 'marked'), count('passage', selected.blockedPassages, undefined, 'closed')),
        object: noun('relation', { modifier: 'measured' }) }));
      clauses.push(check(action('transfer', { subject: noun('click'), object: noun('control', { plural: true }), destination: { preposition: 'to', term: actor } })));
    }
  } else if (facts.coverageCalibration || facts.coverage) {
    const coverage = facts.coverage, calibration = facts.coverageCalibration;
    criterion = calibration || coverage?.purpose === 'measure_direction_for_coverage' ? 'actors.measure_joint_motion' : 'actors.preserve_control_coverage';
    if (calibration) {
      clauses.push(action('rank', { subject: noun('position', { modifier: 'selected', location: at(facts.contact?.stance ?? facts.from) }), state: 'first',
        destination: { preposition: 'by', term: pair(count('piece', calibration.nearby, undefined, 'nearby'), count('command', calibration.approach, undefined, 'preparatory')) } }));
      if (calibration.unmeasuredDirection) clauses.push(action('need', { subject: noun('direction', { of: chosen }), object: noun('effect', { modifier: 'measured' }) }));
    }
    if (coverage) {
      clauses.push(action('require', { subject: noun('access', { of: noun('passage', { location: at(coverage.gate) }) }),
        object: noun('occupancy', { modifier: 'simultaneous', of: count('control', coverage.controls.length, undefined, 'matching') }),
        ...(coverage.purpose === 'verify_controller' || coverage.purpose === 'measure_direction_for_coverage' ? { tense: 'may' } : {}) }));
      if (coverage.openBefore && coverage.openAfter) clauses.push(action('keep', { subject: noun('move', { modifier: 'projected' }),
        object: noun('control', { modifier: 'all', plural: true }), state: 'occupied' }));
      else if (coverage.openAfter) clauses.push(check(action('open', { subject: noun('occupancy', { modifier: 'simultaneous' }), object: noun('passage') })));
      else clauses.push(action('prepare', { subject: noun('placement', { modifier: 'projected' }), object: noun('occupancy', { of: noun('control', { modifier: 'remaining', plural: true }) }) }));
    } else clauses.push(check(action('move', { subject: chosen, object: noun('piece', { modifier: 'nearby', plural: true }) })));
  } else if (facts.control) {
    const gate = facts.control, held = control(gate.at);
    const passage = noun('passage', { ...(gate.passages.length === 1 ? { location: at(gate.passages[0]!) } : { plural: true }) });
    criterion = gate.release ? 'actors.contrast_control_release' : gate.heldByObject ? 'actors.keep_control_held_by_object' : 'actors.test_control_link';
    if (gate.evidence.length) clauses.push(action('change', { subject: noun('occupancy', { of: held }), object: passage, tense: 'past' }));
    else if (gate.matchingAppearance) clauses.push(action('share', { subject: pair(held, passage), object: noun('color') }));
    else clauses.push(action('reach', { subject: actor, object: held, tense: 'can', instrument: noun('direction', { modifier: 'measured' }) }));
    if (gate.heldByObject) {
      clauses.push(relate('so', action('hold', { subject: noun('object', { modifier: 'movable' }), object: held, tense: gate.independentlyRetained ? 'can' : 'may' }),
        action('release', { object: noun('piece', { modifier: 'both', plural: true }), purpose: action('use', { object: passage }) })));
    } else clauses.push(check(action('change', { subject: noun(gate.release ? 'release' : 'occupancy', { of: held }), object: passage })));
  } else if (facts.reflection || facts.alignment) {
    const alignment = facts.alignment, reflection = facts.reflection;
    criterion = reflection ? 'actors.test_supported_landing' : 'actors.prepare_transfer_alignment';
    if (reflection?.visible) clauses.push(action('match', { subject: noun('outline', { modifier: 'visible' }), object: noun('landing', { modifier: 'projected', ...(reflection.landings[0] ? { location: at(reflection.landings[0]) } : {}) }) }));
    if (alignment && facts.kind === 'approach_a_visible_transfer_alignment' && !reflection && !alignment.placement
        && !facts.revision && !facts.unsupported && !facts.experiment && !facts.battery
        && facts.select === undefined && end && !sameCell(end,facts.from) && /^ACTION[1-4]$/.test(facts.command)
        && alignment.gain !== undefined && alignment.gain > 0 && facts.index < facts.planned
        && sameCell(end,alignment.stance) === (facts.index + 1 === facts.planned)) {
      const here = sameCell(end,alignment.stance);
      const walk = action('move', { subject:chosen, object:noun('piece',{ink:facts.actor}),
        destination:{preposition:'to',term:at(end)},tense:'should' });
      const aim = action('redirect', { subject:noun('reflector',{location:at(alignment.mirror)}),
        object:here ? such('it') : noun('piece'),
        destination:{preposition:'to',term:at(alignment.destination)},tense:'may' });
      const gain = action('bring', { subject:noun('landing',{article:'this'}), object:noun('piece'),
        extent:{...count('cell',alignment.gain),quantity:'at least'},
        destination:{preposition:'closer to',term:noun('destination',{modifier:'marked',article:'a'})},tense:'would' });
      const left = facts.planned - facts.index - 1;
      const progress = action('remain', {subject:count('command',left),
        purpose:action('reach',{object:noun('position',{modifier:'required',location:at(alignment.stance)})})});
      const selected = facts.selection;
      const reason: Clause[] = approachUpdate(facts,evidence);
      // The memory may contain additional causes besides the three returns.
      // Require the complete set, and do not attribute failure to this step.
      if (selected?.method === 'revise_repeated_return' && selected.selectedRank > 0
          && selected.alternatives[selected.selectedRank]?.kind === facts.kind
          && selected.cause && new Set(selected.cause).size >= 3 && selected.cause.every(ref => evidence.includes(ref)))
        reason.push(facts.index ? action('prompt',{subject:count('observation',3,undefined,'identical'),
          object:noun('revision',{article:'this'}),tense:'past'}) : relate('so', action('repeat', { subject: count('return',3,undefined,'earlier'),
          object: noun('observation',{modifier:'same'}), tense:'past' }),
          action('revise', { subject:such('SIC'), object:noun('plan'), tense:'past' }), 'comma'));
      return choiceRationale(criterion, here ? sentences(...reason,relate('so',walk,aim,'comma'),gain)
        : sentences(...reason,walk,progress,aim,gain), {...facts},evidence);
    }
    if (alignment) {
      clauses.push(action('require', { subject: noun('transfer', { of: noun('landing', { modifier: 'projected', location: at(alignment.destination) }) }),
        object: noun('alignment', { of: pair(actor, noun('reflector', { location: at(alignment.placement ?? alignment.mirror) })), location: at(alignment.stance) }) }));
      if (alignment.distanceToMarks !== undefined) clauses.push(action('leave', { subject: noun('landing', { modifier: 'projected' }),
        object: count('cell', alignment.distanceToMarks), destination: { preposition: 'before', term: destination() } }));
      else if (alignment.gain !== undefined) clauses.push(action('reduce', { subject: noun('landing', { modifier: 'projected' }), object: noun('distance', { of: destination() }),
        destination: { preposition: 'by', term: count('cell', alignment.gain) } }));
    }
    if (reflection) clauses.push(reflection.knownCommand
      ? action('produce', { subject: command(reflection.knownCommand), object: noun('transfer'), tense: 'past' })
      : check(action('reach', { subject: actor, object: noun('landing', { modifier: 'projected' }), instrument: chosen })));
    if (reflection && !alignment) {
      clauses.push(action('predict', { subject: noun('arrangement', { modifier: projected(facts) }),
        object: noun('landing', { modifier: 'projected', ...(reflection.landings[0] ? { location: at(reflection.landings[0]) } : {}) }) }));
      clauses.push(...goalReason(facts));
    }
  } else if (facts.contact) {
    const contact = facts.contact, object = noun('object', { location: at(contact.at) });
    criterion = contact.withdrawal ? 'actors.test_withdrawal_contact' : contact.rowLength > contact.observedCapacity && contact.observedCapacity > 0
      ? 'actors.test_capacity_above_observed_bound' : contact.rowLength > 1 ? 'actors.test_joint_contact' : 'actors.test_reachable_object_response';
    // The visible neighbour is a target for a test. A direction learned
    // elsewhere cannot establish a push here, even at the contact stance.
    if (facts.kind === 'test_observed_object_interaction' && contact.rowLength === 1
        && !contact.exchangeEvidence && !contact.contrastEvidence && !contact.withdrawal && !contact.repeatsPush
        && facts.target && sameCell(facts.target,contact.at) && !facts.revision && !facts.experiment
        && !facts.unsupported && facts.select === undefined && /^ACTION[1-5]$/.test(facts.command)
        && Math.abs(contact.at[0]-contact.stance[0])+Math.abs(contact.at[1]-contact.stance[1]) === 1) {
      const body = noun('piece',{ink:facts.actor});
      const peers = facts.actors.filter(a => a.ink !== facts.actor && sameCell(a.cell,contact.at));
      const peer = peers.length === 1 && facts.actors.length === 2 ? peers[0] : undefined;
      const target = peer ? noun('piece',{ink:peer.ink,location:at(contact.at)}) : noun('object',{location:at(contact.at)});
      if (end && !sameCell(end,facts.from) && facts.index + 1 < facts.planned && facts.next?.actor === facts.actor
          && sameCell(facts.next.from,end)) {
        const walk = action('move',{subject:chosen,object:body,destination:{preposition:'to',term:at(end)},tense:'should'});
        if (sameCell(end,contact.stance) && facts.next.contact && sameCell(facts.next.contact,contact.at)) {
          if (!peer && facts.actors.length === 1 && facts.index === 0 && facts.planned === 2) {
            const prior = facts.replacedContact;
            const reason: Clause[] = approachUpdate(facts,evidence);
            if (prior && prior.command !== facts.command && !sameCell(prior.at, contact.at)
                && prior.evidence.length === 2 && prior.evidence.every(ref => evidence.includes(ref))) {
              reason.push(action('include', {subject:noun('plan',{modifier:'earlier'}), object:command(prior.command),
                purpose:action('test',{object:noun('pattern',{location:at(prior.at)})}), tense:'past'}));
              if (prior.previousPattern && prior.currentPattern && prior.previousPattern !== prior.currentPattern)
                reason.push(relate('so',action('change',{subject:noun('pattern',{article:'this'}),tense:'past'}),
                  action('cancel',{subject:such('SIC'),object:noun('test',{modifier:'planned'}),tense:'past'}),'comma'));
            }
            reason.push(walk, action('test',{subject:command(facts.next.command),
              object:noun('response',{of:noun('pattern',{location:at(contact.at)})}), tense:'may'}));
            return choiceRationale(criterion,sentences(...reason),{...facts},evidence);
          }
          return choiceRationale(criterion,sentences(walk,
            action('test',{subject:such('SIC'),object:noun('response',{of:target}),instrument:command(facts.next.command),tense:'can'})),
            {...facts},evidence);
        }
        if (!sameCell(end,contact.stance)) return choiceRationale(criterion,sentences(...approachUpdate(facts,evidence),walk,
          action('need',{subject:noun('piece'),object:noun('position',{location:at(contact.stance)}),
            purpose:action('test',{object:noun('contact',{with:target})})})),{...facts},evidence);
      }
      if (!end && peer && sameCell(facts.from,contact.stance) && facts.index + 1 === facts.planned
          && facts.directions.some(d => d.action === facts.command && evidence.includes(d.evidence)
            && d.axis[0] === contact.at[0] - facts.from[0] && d.axis[1] === contact.at[1] - facts.from[1]))
        return choiceRationale(criterion,sentences(
          action('be',{subject:noun('piece',{ink:facts.actor,location:at(facts.from)}),destination:{preposition:'beside',term:target}}),
          check(action('move',{subject:chosen,object:noun('piece',{ink:peer.ink})})),
          check(action('enter',{subject:body,object:noun('square',{location:at(contact.at)})}))),
          {...facts},evidence);
      if (!end && peer && sameCell(facts.from,contact.stance) && facts.index + 1 === facts.planned) {
        const away = facts.directions.some(d => d.action === facts.command && evidence.includes(d.evidence)
          && d.axis[0] === facts.from[0] - contact.at[0] && d.axis[1] === facts.from[1] - contact.at[1]);
        if (away || facts.command === 'ACTION5')
          return choiceRationale(criterion,sentences(
            action('be',{subject:noun('piece',{ink:facts.actor,location:at(facts.from)}),destination:{preposition:'beside',term:target}}),
            away ? action('move',{subject:chosen,object:body,manner:'away',tense:'should'})
              : check(action('move',{subject:chosen,object:body})),
            check(away ? action('follow',{subject:noun('piece',{ink:peer.ink}),object:body})
              : action('move',{subject:chosen,object:noun('piece',{ink:peer.ink})}))),{...facts},evidence);
      }
      if (!end && sameCell(facts.from,contact.stance) && facts.index + 1 === facts.planned)
        return choiceRationale(criterion,sentences(
          action('be',{subject:noun('piece',{ink:facts.actor,location:at(facts.from)}),destination:{preposition:'beside',term:target}}),
          check(relate('or',action('move',{subject:chosen,object:noun('object')}),
            action('enter',{subject:noun('piece'),object:noun('square',{location:at(contact.at)})})))),
          {...facts},evidence);
    }
    if (contact.exchangeEvidence) clauses.push(action('exchange', { subject: chosen, object: noun('pattern', { modifier: 'remote', plural: true }), tense: 'past' }));
    if (contact.contrastEvidence) clauses.push(action('exchange', { subject: noun('command', { modifier: 'other' }), object: noun('pattern', { modifier: 'remote', plural: true }), tense: 'past' }));
    clauses.push(action('reach', { subject: actor, object, tense: 'can', instrument: noun('direction', { modifier: 'measured' }) }));
    if (contact.rowLength > 1) clauses.push(action('contain', { subject: noun('row', { modifier: 'reachable' }), object: count('object', contact.rowLength) }));
    if (contact.rowLength > contact.observedCapacity && contact.observedCapacity > 0) clauses.push(action('move', { subject: actor, object: count('object', contact.observedCapacity), tense: 'past', destination: { preposition: 'in', term: noun('test', { modifier: 'earlier' }) } }));
    clauses.push(contact.withdrawal ? check(action('follow', { subject: object, object: noun('withdrawal', { of: actor }) }))
      : check(action('move', { subject: chosen, object: contact.rowLength > 1 ? count('object', contact.rowLength) : object })));
    if (facts.index + 1 < facts.planned) clauses.push(action('require', { subject: noun('contact', { modifier: 'planned' }), object: noun('position', { of: actor, location: at(contact.stance) }) }));
  } else if (facts.relay || facts.supportRoute || facts.objectMove) {
    const relay = facts.relay, object = facts.objectMove, route = facts.supportRoute;
    criterion = relay?.addedSupports.length || object?.support || route?.newSupport ? 'actors.prepare_support_for_access'
      : relay?.swap ? 'actors.exchange_for_access' : relay?.held ? 'actors.preserve_conditional_access'
        : relay?.movedLoads.length || object ? 'actors.prepare_object_placement' : 'actors.follow_required_route';
    if (relay?.addedSupports.length || object?.support || route?.newSupport) {
      clauses.push(relay?.supportKnown || relay?.observedSupport
        ? action('form', { subject: noun('object', { modifier: 'movable' }), object: noun('foothold'), tense: 'past' })
        : check(action('form', { subject: noun('object', { modifier: 'movable' }), object: noun('foothold') })));
      clauses.push(action('require', { subject: noun('crossing', { modifier: 'selected' }), object: noun('foothold', {
        location: at(relay?.addedSupports[0] ?? object?.support ?? route!.newSupport!) }) }));
    }
    if (relay?.swap) clauses.push(action('allow', { subject: noun('exchange', { modifier: 'measured' }),
      object: noun('access', { of: noun('region', { modifier: 'other' }) }), tense: 'can' }));
    if (relay?.held) clauses.push(relate('while', action('keep', { subject: control(relay.held.control), object: noun('crossing'), state: 'open', tense: 'can' }),
      action('stay', { subject: control(relay.held.control), state: 'occupied' })));
    if (relay?.held && !relay.held.after) clauses.push(check(action('preserve', { subject: noun('release', { of: control(relay.held.control) }), object: noun('foothold', { modifier: 'loaded', plural: true }) })));
    if (object?.from.length && object.to.length) clauses.push(action('require', { subject: noun('route', { modifier: 'selected' }),
      object: noun('placement', { of: noun('object', { modifier: 'movable', location: at(object.from[0]!) }), location: at(object.to[0]!) }) }));
    if (relay?.passage) clauses.push(action('stay', { subject: noun('passage', { modifier: projected(facts), location: at(relay.passage) }), state: 'open' }));
    clauses.push(...goalReason(facts));
    if (!clauses.length) return undefined;
  } else if (facts.select !== undefined) {
    criterion = 'actors.verify_recipient_for_next_effect';
    if (facts.selectionTargets?.length) {
      clauses.push(action('match', { subject: count('piece', facts.actors.length, undefined, 'similar'), object: count('destination', facts.selectionTargets.length) }));
      clauses.push(action('move', { subject: noun('control', { plural: true }), object: count('piece', 1), tense: 'past' }));
    } else if (facts.role.moved) clauses.push(action('move', { subject: actor, tense: 'past', instrument: noun('control', { modifier: 'measured', plural: true }) }));
    if (facts.next) clauses.push(action('require', { subject: noun('effect', { modifier: 'next' }), object: noun('control', { of: actor }) }));
    else if (facts.preserved) clauses.push(...goalReason(facts));
    else clauses.push(check(action('transfer', { subject: noun('click'), object: noun('control', { plural: true }), destination: { preposition: 'to', term: actor } })));
  } else if (facts.goals.length && (facts.kind === 'bring_actor_to_unoccupied_destination' || facts.kind === 'test_complete_destination_arrangement'
    || facts.kind === 'approach_frontier_of_preserved_destination' || facts.kind === 'test_movement_after_preserving_destination')) {
    criterion = 'actors.complete_joint_destination_assignment';
    clauses.push(...goalReason(facts));
    clauses.push(action('support', { subject: noun('movement', { modifier: 'measured' }), object: noun('route', { modifier: 'selected' }) }));
  }
  if (!criterion || !clauses.length) return undefined;
  if (facts.select !== undefined && criterion !== 'actors.verify_recipient_for_next_effect') clauses.push(action('require', {
    subject: noun('effect', { modifier: 'next' }), object: noun('control', { of: actor }) }));
  if (facts.continuesSelection && facts.knownSelection) clauses.unshift(action('confirm', { subject: noun('click', { modifier: 'earlier' }), object: noun('control', { of: actor }), tense: 'past' }));
  if (facts.revision) {
    const revision = facts.revision;
    const cause = revision.kind === 'changed_appearance' || revision.kind === 'different_approach'
      ? action('change', { subject: noun('appearance', { of: noun('cell', { ...(revision.at ? { location: at(revision.at) } : {}) }) }), tense: 'past' })
      : action('contradict', { subject: noun('return', { modifier: 'earlier' }), object: noun('landing', { modifier: 'planned' }), tense: 'past' });
    clauses.unshift(relate('so', cause, action('require', { subject: noun('observation', { modifier: 'earlier' }), object: noun('route', { modifier: 'new' }) })));
  }
  if (facts.unsupported) clauses.unshift(action('lack', { subject: noun('landing', { modifier: 'projected', location: at(facts.unsupported.at) }), object: noun('foothold', { modifier: 'known' }) }));
  if (facts.selection?.method === 'revise_repeated_return') clauses.unshift(action('repeat', { subject: count('return', 3, undefined, 'earlier'), object: noun('observation', { modifier: 'same' }), tense: 'past' }));
  if (facts.selection?.method === 'ordered_admissible' && facts.selection.alternatives.length > 1) clauses.push(action('rank', {
    subject: noun('plan', { modifier: 'selected' }), state: 'first',
    destination: { preposition: 'among', term: count('option', facts.selection.alternatives.length, undefined, 'eligible') },
    instrument: noun('priority', { modifier: 'retained' }) }));
  return choiceRationale(criterion, sentences(...clauses), { ...facts }, evidence);
}

export type ActorStopFacts =
  | { reason: 'material_loss'; before: number; remaining: number; unexpected: readonly string[]; expected: readonly number[]; command: string; beforeRef: string }
  | { reason: 'motion_cycle'; cycle: readonly string[]; visits: readonly string[]; repetitions: number; recovered: number }
  | { reason: 'revision_restart'; checked: number; previousMirrors: string; currentMirrors: string; laws: number }
  | { reason: 'terminal_movement'; route: string }
  | { reason: 'control_recovery'; entry: string; route: readonly { actor: number; action: string }[]; currentRouteRefuted: true }
  | { reason: 'support_recovery'; entry: string; route: readonly { actor: number; action: string }[]; cost: number; budget: number; currentSearchExhausted: true };

export function actorStopRationale(facts: ActorStopFacts, evidence: readonly string[]) {
  const clauses: Clause[] = [];
  if (facts.reason === 'material_loss') {
    clauses.push(action('reduce', { subject: command(facts.command), object: noun('count', { of: noun('object', { modifier: 'movable', plural: true }) }),
      origin: count('object',facts.before), destination: { preposition: 'to', term: count('object',facts.remaining) }, tense:'past' }));
    clauses.push(action('appear', { subject: count('foothold',facts.unexpected.length,undefined,'unplanned'), tense:'past' }));
    clauses.push(action('contradict', { subject: noun('return', { modifier:'observed' }), object: noun('conservation', { of:noun('material') }), tense:'past' }));
  } else if (facts.reason === 'motion_cycle') {
    clauses.push(action('repeat', { subject: noun('sequence', { of:count('position',facts.cycle.length) }),
      destination: { preposition:'for',term:count('cycle',facts.repetitions) }, tense:'past' }));
    clauses.push(action('change', { subject:noun('return',{modifier:'repeated',plural:true}), object:noun('arrangement'),negative:true,tense:'past' }));
  } else if (facts.reason === 'revision_restart') {
    clauses.push(action('find', { subject:noun('search'),object:noun('route'),negative:true,tense:'past',
      destination:{preposition:'after',term:count('arrangement',facts.checked,undefined,'tested')} }));
    clauses.push(action('change', { subject:noun('reflector',{plural:true}),object:noun('position',{plural:true}),tense:'past' }));
    clauses.push(action('preserve', { subject:noun('reset'),object:count('rule',facts.laws,undefined,'measured') }));
  } else if (facts.reason === 'terminal_movement') {
    clauses.push(action('end', { subject:noun('movement',{modifier:'earlier'}),object:noun('game'),tense:'past' }));
    clauses.push(action('exclude', { subject:noun('recovery'),object:noun('route',{modifier:'failed'}) }));
  } else {
    clauses.push(action('reach', { subject:noun('arrangement',{modifier:'current'}),object:noun('destination',{modifier:'required',plural:true}),
      negative:true,tense:'can',instrument:noun('model',{modifier:'measured'}) }));
    clauses.push(action('allow', { subject:noun('arrangement',{modifier:'initial'}),object:noun('route',{of:count('step',facts.route.length)}),tense:'can' }));
    if(facts.reason==='support_recovery')clauses.push(action('fit',{subject:count('command',facts.cost),object:count('command',facts.budget,undefined,'remaining') }));
  }
  return choiceRationale('recovery.source_actor_'+facts.reason,sentences(...clauses),{...facts},evidence);
}
