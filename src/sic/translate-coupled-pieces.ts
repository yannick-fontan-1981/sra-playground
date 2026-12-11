import { contactExpectation } from './choice-contact-expectation.ts';
import { choiceRationale } from './choice-rationale.ts';
import { contactChoiceRationale, type ContactChoiceFacts } from './choice-route-rationales.ts';
import { contactDetourChoiceRationale, type ContactDetour } from './choice-contact-detour-rationale.ts';
import { periodicRelayChoiceRationale, periodicRelayDependency, type PeriodicRelayChoiceFacts } from './periodic-relay-dependency.ts';
import { geometricComponents, ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import type { NativeBox, NativeCommand, NativeExecution, NativeFamily, NativeObservation, NativePoint, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { navigationPrimitives, resolveNavigationPrimitives } from './navigation-primitives.ts';
import { observedCompletionFrame, observedTrackedRegions } from './completion-evidence.ts';
import { colorName } from './contact-discoveries.ts';
import type { ReasoningMode } from './reasoning-mode.ts';
import { sicNeedId } from './need-identity.ts';
import { observedMechanicsGroup } from './strategy-agenda.ts';
import { describeAxisTranslation, maximumCommittedActions, nextPlanMilestone, unchangedOutside } from './plan-step.ts';
import { contactBox, identifyContactRoute, identifyMaskedContactRoute, identifyRelayContactRoute, observeContactRoute, planContacts, selectionPoint,
  type ContactCalibration, type ContactRoute, type ContactRouteMove } from './rectangular-contact-route.ts';
import { calibratedPeriodicContact, choosePeriodicSample, createPeriodicContactProjection, matchesPeriodicContact, matchesPeriodicPlacements, measurePeriodicContact, observePeriodicContact,
  observedPeriodicExtension, periodicContactBox, planPeriodicContact, projectPeriodicSnapshot,
  type PeriodicContactRoute, type PeriodicContactMove, type PeriodicPose } from './periodic-contact-route.ts';
import { planPeriodicRelay } from './periodic-relay-planner.ts';
import { boardPixelLocation } from './public-command-label.ts';

export const translateCoupledPiecesId = 'sic_translate_coupled_pieces';
export const learnContactAccessId = 'sic_learn_contact_access';

const directions = [['ACTION1', 0, -1], ['ACTION2', 0, 1], ['ACTION3', -1, 0], ['ACTION4', 1, 0]] as const;

// A missing causal certificate is an explanation gap. It must not become an
// explicit undefined field in the lossless native prefix ledger.
function contactChoiceMetadata(facts: PeriodicRelayChoiceFacts, evidence: readonly string[]) {
  const choice = periodicRelayChoiceRationale(facts, evidence)
    ?? contactDetourChoiceRationale(facts, evidence) ?? contactChoiceRationale(facts, evidence);
  if (!choice || choice.expected) return choice ? { choice } : {};
  const expected = contactExpectation(facts, evidence);
  // Use the normal serializer to omit optional fields in grammar terms.
  return { choice: expected ? choiceRationale(choice.criterion, choice.clause, choice.facts, choice.evidence,
    { expected, ...(choice.goal ? { goal: choice.goal } : {}) }) : choice };
}

type Model = {
  pitch: number;
  color: number;
  divider: NativeBox;
  domain: NativePoint[];
  targets: NativePoint[];
};
type Position = { pieces: NativePoint[]; selected: number };
type Move = { input: string; click?: NativePoint; position: Position; contact?: number };
type ContactEffect = { input: string; offset: NativePoint; evidence: string; from: NativePoint; to: NativePoint };
type State = { epoch: number; model: Model; position: Position; refs: string[]; attempts: Record<string, number>;
  controls?: Record<string, string>; contacts?: ContactEffect[]; launch?: ContactCalibration; motionEvidence?: Record<string, string> };
type Proposal = NativeProposal & { local: State; move: Move; walk?: Move[]; needId: string; attempt: string;
  focusValues?: readonly number[] };
type RouteProposal = NativeProposal & { contactRoute: ContactRoute; contactMove: ContactRouteMove; needId: string };
type PeriodicProposal = NativeProposal & { periodicRoute: PeriodicContactRoute; periodicMoves: PeriodicContactMove[]; needId: string };
type CoupledProposal = Proposal | RouteProposal | PeriodicProposal;
const isRoute = (proposal: CoupledProposal): proposal is RouteProposal => Object.hasOwn(proposal, 'contactRoute');
const isPeriodic = (proposal: CoupledProposal): proposal is PeriodicProposal => Object.hasOwn(proposal, 'periodicRoute');

const eq = ([x, y]: NativePoint, [a, b]: NativePoint) => x === a && y === b;
const label = (p: NativePoint) => p.join(',');
const advance = ([x,y]: NativePoint, dx: number, dy: number): NativePoint => [x + dx, y + dy];
const key = (p: Position) => p.selected + '/' + p.pieces.map(label).join(';');
const size = ([l, t, r, b]: NativeBox) => [r - l + 1, b - t + 1] as const;
const boardPosition = ([x, y]: readonly number[]) => `(${x}, ${y})`;

type ContactDependencyPose = { pieces: readonly NativePoint[]; selected: number };
type ContactDependencyStep = { position: ContactDependencyPose; input: string; contact?: number | null };

/** A geometric consumer already present in the retained path, not a new plan.
 * A parking move needs either a later contact, a vacated footprint consumed by
 * another piece, or a missing matching placement. Missing consumers stay gaps. */
export function contactChoiceDependency(initial: ContactDependencyPose, path: readonly ContactDependencyStep[], index: number,
  targets: readonly (readonly NativePoint[])[], footprints: readonly (readonly NativePoint[])[]): ContactChoiceFacts['dependency'] {
  const move = path[index], before = path[index - 1]?.position ?? initial;
  if (!move || move.input === 'ACTION6' || move.contact != null) return;
  const subject = move.position.selected, from = before.pieces[subject], to = move.position.pieces[subject];
  if (!from || !to) return;
  const cells = (member: number, at: NativePoint) => (footprints[member] ?? [[0, 0]]).map(([x, y]) => label(advance(at, x, y)));
  const overlaps = (member: number, at: NativePoint, other: number, there: NativePoint) => {
    const occupied = new Set(cells(member, at));
    return cells(other, there).some(cell => occupied.has(cell));
  };
  const selection = path.findIndex((step, later) => later > index && step.position.selected !== subject);
  if (selection >= 0) {
    const stance = path[selection - 1]!.position.pieces[subject]!;
    for (let later = selection + 1; later < path.length; later++) {
      const consumer = path[later]!, prior = path[later - 1]!.position;
      if (!eq(prior.pieces[subject]!, stance) || consumer.position.selected === subject) break;
      const contributor = consumer.position.selected;
      if (consumer.contact === subject) return { kind: 'contact', subject, stance, contributor,
        contactFrom: prior.pieces[contributor]!, landing: consumer.position.pieces[subject]!, commands: later - index + 1 };
      const needed = consumer.position.pieces[contributor]!;
      if (consumer.input !== 'ACTION6' && consumer.contact == null && !eq(prior.pieces[contributor]!, needed)
        && overlaps(subject, from, contributor, needed) && !overlaps(subject, stance, contributor, needed)) {
        return { kind: 'clearance', subject, stance, contributor, vacated: from, needed, commands: later - index + 1 };
      }
    }
  }
  // A selection can interrupt a useful approach before its final placement.
  // The retained complete path still supplies the matching target; require the
  // present move to reduce that exact placement error, including such legs.
  const endpoint = path.at(-1)?.position.pieces[subject];
  const target = endpoint && targets[subject]?.find(goal => eq(goal, endpoint));
  if (!target) return;
  const distance = (at: NativePoint) => Math.abs(at[0] - target[0]) + Math.abs(at[1] - target[1]);
  const distanceBefore = distance(from), distanceAfter = distance(to);
  if (!distanceBefore || distanceAfter >= distanceBefore) return;
  const fittedOthers = before.pieces.filter((at, member) => member !== subject && targets[member]?.some(goal => eq(goal, at))
    && eq(at, move.position.pieces[member]!)).length;
  return { kind: 'fit', subject, from, to, target, distanceBefore, distanceAfter, fittedOthers };
}

/** Retain the measured phase and the exact selected arrival/extension event. */
export function periodicChoiceWindow(route: PeriodicContactRoute, path: readonly PeriodicContactMove[], index: number): ContactChoiceFacts['extensionWindow'] {
  const before = path[index - 1]?.pose ?? route.pose;
  const next = nextPlanMilestone(path, index, distinctPeriodicStep), source = next?.step.automatic[0];
  if (!next || source === undefined) return;
  const rhythm = route.rhythms[source], extensionAfter = next.moves;
  if (!rhythm?.period || !rhythm.reach || (before.phases[source]! + extensionAfter) % rhythm.period !== 0) return;
  const preceding = path[index + extensionAfter - 2]?.pose ?? before;
  const at = (cell: number): NativePoint => {
    const box = periodicContactBox(route, cell);
    return [box[0], box[1]];
  };
  return { source, at: at(preceding.sources[source]!), period: rhythm.period, phase: before.phases[source]!,
    extensionAfter, arrivalAfter: extensionAfter - 1, stance: at(preceding.actor), landing: at(next.step.pose.actor), reach: rhythm.reach };
}

/** A longer immediate distance can be necessary to go around observed terrain.
 * Verify the already selected suffix with the same one-command model, then
 * retain what that suffix does if this move is omitted. No route is reselected. */
export function periodicDetourDependency(route: PeriodicContactRoute, path: readonly PeriodicContactMove[], index: number): ContactDetour | undefined {
  const move = path[index], before = path[index - 1]?.pose ?? route.pose;
  // The single-piece geometric claim does not establish a multi-body detour.
  if (!move || !calibratedPeriodicContact(route) || route.carriers || route.payloads
    || move.direction[0] === 'ACTION6' || distinctPeriodicStep(move)) return;
  const [width, height] = route.size;
  const at = (cell: number): NativePoint => {
    const box = periodicContactBox(route, cell); return [box[0], box[1]];
  };
  const from = at(before.actor), to = at(move.pose.actor), target = at(route.goal);
  const distance = (point: NativePoint) => Math.abs(point[0] - target[0]) + Math.abs(point[1] - target[1]);
  const distanceBefore = distance(from), distanceAfter = distance(to);
  if (distanceAfter <= distanceBefore) return;
  const x = before.actor % width, y = Math.floor(before.actor / width);
  const closer = directions.flatMap(([, dx, dy]) => {
    const nx = x + dx, ny = y + dy;
    if (nx < 0 || ny < 0 || nx >= width || ny >= height) return [];
    const cell = ny * width + nx;
    return distance(at(cell)) < distanceBefore ? [cell] : [];
  });
  if (!closer.length || closer.some(cell => route.field[cell] !== 1 && route.field[cell] !== 2)) return;
  const blocked = closer.map(cell => ({ at: at(cell), terrain: route.field[cell] === 1 ? 'separator' as const : 'obstacle' as const }));
  const project = createPeriodicContactProjection(route, true);
  const samePose = (a: PeriodicPose, b: PeriodicPose) => a.actor === b.actor
    && JSON.stringify(a.sources) === JSON.stringify(b.sources) && JSON.stringify(a.phases) === JSON.stringify(b.phases);
  let selected = before;
  for (const expected of path.slice(index)) {
    const projected = project(selected, expected.direction);
    if (!projected || !samePose(projected.pose, expected.pose)) return;
    selected = projected.pose;
  }
  if (selected.actor !== route.goal) return;
  let omitted = before;
  let refusedAfter: number | undefined;
  for (let later = index + 1; later < path.length; later++) {
    const projected = project(omitted, path[later]!.direction);
    if (!projected) { refusedAfter = later - index; break; }
    omitted = projected.pose;
  }
  if (refusedAfter === undefined && omitted.actor === route.goal) return;
  return { from, to, target, distanceBefore, distanceAfter, blocked, remainingCommands: path.length - index,
    without: at(omitted.actor), ...(refusedAfter === undefined ? {} : { refusedAfter }) };
}

function explainPairStep(local: State, path: readonly Move[], index: number, supported: boolean) {
  const move = path[index]!;
  const selected = move.position.selected, destination = move.position.pieces[selected]!;
  if (move.click) {
    const next = path[index + 1];
    const recipient = next?.contact === undefined ? undefined : move.position.pieces[next.contact];
    const landing = next && !next.click ? next.position.pieces[selected] : undefined;
    const purpose = recipient ? `The next planned contact uses this piece to move the one at ${boardPosition(recipient)}.`
      : landing && !eq(landing, destination) ? `The selected route needs this piece to take the next step to ${boardPosition(landing)}.`
        : 'The observed center mark lets SIC test which piece will receive the next movement.';
    return { why: `Select the piece at ${boardPosition(destination)}. ${purpose}`,
      expected: 'Check whether its center mark changes to show selection while both pieces stay in place.' };
  }
  if (move.contact !== undefined) return {
    why: supported ? 'An earlier contact moved the other piece across the separator. Use that contact again to bring it toward its opening.'
      : 'The other piece has a target across the separator. Test whether approaching it from this side sends it across.',
    expected: `The other piece should reach ${boardPosition(move.position.pieces[move.contact]!)} while the controlled piece stays in place.`,
  };
  const end = path.findIndex((step, i) => i >= index && (step.click || step.contact !== undefined
    || local.model.targets.some(goal => eq(goal, step.position.pieces[selected]!))));
  const milestone = end < 0 ? path.at(-1)! : path[end]!;
  const moves = end < 0 ? path.length - index : end - index + Number(!milestone.click && milestone.contact === undefined);
  const approach = path[index + moves - 1]!.position;
  const landing = approach.pieces[selected]!;
  const count = `${moves} ${moves === 1 ? 'move' : 'moves'}`;
  const other = milestone.contact;
  const triedContact = other !== undefined && local.contacts?.some(effect => effect.input === milestone.input
    && eq(advance(approach.pieces[other]!, ...effect.offset), milestone.position.pieces[other]!));
  const why = milestone.contact !== undefined
    ? `${triedContact ? 'An earlier contact moved the other piece across the separator.' : 'The separator blocks a direct route for the other piece.'} SIC approaches ${boardPosition(landing)} to ${triedContact ? 'repeat' : 'test'} that contact in ${count}.`
    : milestone.click
      ? `The plan parks this piece at ${boardPosition(landing)} before selecting the other piece. It takes ${count} to reach that position.`
      : `The shortest projected route to fit both pieces reaches the matching opening at ${boardPosition(landing)} in ${count} from here.`;
  return { why,
  expected: `The selected piece should reach ${boardPosition(destination)} while the other piece stays in place.` };
}

function distinctPeriodicStep(move: PeriodicContactMove) {
  return move.contact !== null || move.automatic.length > 0 || move.payloadContact !== undefined
    || move.carrierContact !== undefined || move.direction[0] === 'ACTION6';
}

function periodicContactTarget(route: PeriodicContactRoute, move: PeriodicContactMove, from: PeriodicPose) {
  if (move.carrierContact !== undefined && from.carriers) {
    const index = move.carrierContact;
    return periodicContactBox(route, from.carriers[index]!, route.carriers?.[index]?.size);
  }
  if (move.payloadContact !== undefined && from.payloads) {
    const { mask } = route.payloads![move.payloadContact]!;
    const size = [1 + Math.max(...mask.map(([x]) => x)), 1 + Math.max(...mask.map(([, y]) => y))] as const;
    return periodicContactBox(route, from.payloads[move.payloadContact]!, size);
  }
  const index = move.contact ?? move.automatic[0];
  return index === undefined ? undefined : periodicContactBox(route, from.sources[index]!, route.sources[index]!.size);
}

function nearbyPeriodicFronts(route: PeriodicContactRoute, pose: PeriodicPose, actor: NativeBox) {
  const separation = ([l, t, r, b]: NativeBox) => Math.max(l - actor[2], actor[0] - r, 0) + Math.max(t - actor[3], actor[1] - b, 0);
  return route.sources.map(({ size }, index) => {
    const box = periodicContactBox(route, pose.sources[index]!, size);
    return { box, separation: separation(box), phase: pose.phases[index]! };
  }).sort((a, b) => a.separation - b.separation).slice(0, 2);
}

function describePeriodicSample(before: PeriodicContactRoute, after: PeriodicContactRoute, palette: readonly string[]) {
  const actor = periodicContactBox(after, after.pose.actor);
  const where = boardPixelLocation(actor[0], actor[1]);
  const movement = after.pose.actor === before.pose.actor ? `The controlled piece stayed at ${where}.`
    : `The controlled piece reached ${where}.`;
  const fronts = after.sources.slice(0, 3).map((source, i) => {
    const [left, top] = periodicContactBox(after, after.pose.sources[i]!, source.size);
    const at = boardPixelLocation(left, top);
    const rhythm = after.rhythms[i];
    if (!rhythm) return `The front at ${at} is visible, but its extension direction is still uncertain.`;
    const pixels = after.pose.phases[i]!;
    const axis = source.axis === 0 ? 'across' : 'down';
    const ink = colorName(source.inks[rhythm.side], palette);
    const measured = pixels ? `The ${ink} band fills ${pixels} ${pixels === 1 ? 'pixel' : 'pixels'} ${axis} inside the front at ${at}.`
      : `The front at ${at} shows its resting colors.`;
    return rhythm.period && !before.rhythms[i]?.period
      ? `${measured} It returned to that appearance after ${rhythm.period} commands.`
      : measured;
  });
  return [movement, ...fronts].join(' ');
}

function explainTimedStep(route: PeriodicContactRoute, move: PeriodicContactMove, timed: boolean,
  path: readonly PeriodicContactMove[], index: number) {
  if (!timed) {
    const pending = route.rhythms.filter(rhythm => !rhythm?.period || !rhythm.reach).length;
    const need = pending === 1 ? 'One front still needs a measure of its cycle or reach.' : `${pending} fronts still need a measure of their cycles or reach.`;
    const why = path[0] === move ? 'This move follows the proposed approach without testing a contact yet.'
      : route.pose.actor === move.pose.actor ? 'This input can keep the controlled piece in place so SIC can compare the fronts from the same position.'
        : 'This input gives a contact-free move to keep measuring the fronts.';
    return { why: `${need} ${why}`,
      expected: 'Compare where the controlled piece lands and how far the nearby edges extend or retract.' };
  }
  const where = (cell: number) => {
    const [x, y] = periodicContactBox(route, cell);
    return boardPixelLocation(x, y);
  };
  const pose = move.pose;
  const before = index ? path[index - 1]!.pose : route.pose;
  const [x, y] = periodicContactBox(route, before.actor), [u, v] = periodicContactBox(route, pose.actor);
  const shift = describeAxisTranslation([x, y], [u, v]);
  const expected = move.direction[0] === 'ACTION6' ? `The selection marker should move to the piece at ${where(pose.actor)}.`
    : move.carrierContact !== undefined ? `The contacted piece should reach ${where(pose.carriers![move.carrierContact]!)}, with control still on the current piece.`
      : move.payloadContact !== undefined ? `The shaped piece should reach ${where(pose.payloads![move.payloadContact]!)}, its planned position.`
        : move.contact !== null ? `The contacted pusher should move to ${where(pose.sources[move.contact]!)}, clearing its prior position.`
          : `${shift ? `The piece should move ${shift} to ${where(pose.actor)}` : `The piece should ${pose.actor === before.actor ? 'stay at' : 'reach'} ${where(pose.actor)}`} as the moving edges advance.`;
  if (distinctPeriodicStep(move)) {
    const source = periodicContactTarget(route, move, before);
    const predicted = periodicContactTarget(route, move, pose);
    const site = source && boardPixelLocation(source[0], source[1]);
    const target = predicted && boardPixelLocation(predicted[0], predicted[1]);
    const payload = move.payloadContact === undefined ? undefined : route.payloads?.[move.payloadContact];
    const why = move.direction[0] === 'ACTION6' ? `The next leg starts from the piece at ${where(pose.actor)}. Give it the direction controls before moving.`
      : move.carrierContact !== undefined ? `This contact is projected to move the other piece from ${site} to ${target}, with control staying on the current piece.`
        : payload ? `Contact with the shaped piece at ${site} moves it toward its matching opening at ${where(payload.goal)} in the projection.`
          : move.contact !== null ? `The moving piece at ${site} blocks this line. The model sends it to ${target} on contact so the approach can use the cleared square.`
            : `The measured cycle predicts that the front at ${site} extends on this command. The route uses that extension to bring the controlled piece to ${where(pose.actor)}.`;
    return { why, expected };
  }
  const next = nextPlanMilestone(path, index, distinctPeriodicStep);
  const turns = (count: number) => `${count} ${count === 1 ? 'move' : 'moves'}`;
  const contactFrom = next && path[index + next.moves - 2]?.pose;
  const contact = next && contactFrom && periodicContactTarget(route, next.step, contactFrom);
  const site = contact && boardPixelLocation(contact[0], contact[1]);
  const why = next?.step.direction[0] === 'ACTION6'
    ? `The plan moves this piece through the available gap in ${turns(next.moves - 1)} before selecting the other piece.`
    : next?.step.automatic.length
      ? `The approach uses the gap so the moving edge${site ? ` at ${site}` : ''} can carry the controlled piece in ${turns(next.moves)}.`
      : next ? `${pose.actor === before.actor ? `Keep the piece at ${where(pose.actor)} while the fronts advance.`
        : `The model predicts a clear approach to ${where(pose.actor)} as the fronts advance.`} The route then reaches its next contact${site ? ` at ${site}` : ''} in ${turns(next.moves)}, counting this command.`
        : `The measured rhythm keeps a route available for the remaining ${turns(path.length - index)} to fit the pieces into their openings.`;
  return { why, expected, ...(contact ? { boardFocus: [
    { label: 'Controlled piece at this step', box: periodicContactBox(route, before.actor, route.carriers?.[before.selected!]?.size) },
    ...nearbyPeriodicFronts(route, before, periodicContactBox(route, before.actor)).map(({ box }) => ({ label: 'Nearby moving front', box })),
    { label: 'Projected place of the next contact', box: contact },
  ], retainDecisionBoard: true } : {}) };
}

function measure(rows: NativeRows): { model: Model; position: Position } | null {
  const parts = geometricComponents(rows), layouts = [];
  const at = (x: number, y: number) => rows[y]?.[x];
  for (const a of parts) {
    const [pitch, height] = size(a.bbox);
    if (pitch < 3 || pitch > 7 || height !== pitch || a.area !== pitch * pitch - 1) continue;
    const rings = parts.filter(p => p.color === a.color && p.area === a.area && size(p.bbox).every(v => v === pitch));
    if (rings.length !== 2 || rings[0] !== a) continue;
    const slots = parts.filter(p => p.area === 4 * (pitch + 1) && size(p.bbox).every(v => v === pitch + 2)
      && p.mask.every(([x, y]) => x === 0 || y === 0 || x === pitch + 1 || y === pitch + 1));
    if (slots.length !== 2 || slots[0]!.color !== slots[1]!.color || slots[0]!.color === a.color) continue;
    const toPoint = ([x,y]: NativeBox): NativePoint => [x, y];
    const pieces = rings.map(p => toPoint(p.bbox));
    const targets = slots.map(p => advance(toPoint(p.bbox), 1, 1));
    const aligned = ([x,y]: NativePoint) => (x - pieces[0]![0]) % pitch === 0 && (y - pieces[0]![1]) % pitch === 0;
    if (![...pieces, ...targets].every(aligned)) continue;
    const [left, right] = targets.sort((a, b) => a[0] - b[0]);
    const dividers = parts.filter(p => {
      const [l, t, r, b] = p.bbox, [w,h] = size(p.bbox);
      return l > left![0] + pitch - 1 && r < right![0] && h >= 4 * pitch && w >= pitch
        && p.area === w * h && pieces.every(([x,y]) => (x < l || x > r) && y >= t && y + pitch - 1 <= b);
    });
    if (dividers.length !== 1) continue;
    const [x0, y0] = pieces[0]!;
    const phase: NativePoint = [x0 % pitch, y0 % pitch];
    const divider = dividers[0]!.bbox, [l, t, r, b] = divider, half = Math.floor(pitch / 2);
    const support = at(left![0] + half, left![1] + half);
    if (support === undefined || support !== at(right![0] + half, right![1] + half)) continue;
    const domain: NativePoint[] = [];
    for (let y = phase[1]; y + pitch - 1 <= b; y += pitch) {
      if (y < t) continue;
      for (let x = phase[0]; x + pitch - 1 < rows[0]!.length; x += pitch) {
        if (x + pitch - 1 >= l && x <= r) continue;
        const p: NativePoint = [x,y];
        if (at(x + half, y + half) === support || pieces.some(piece => eq(piece, p)) || targets.some(goal => eq(goal, p))) domain.push(p);
      }
    }
    if (domain.length < 2 * pitch || domain.length > 140) continue;
    layouts.push({ model: { pitch, color: a.color, divider, domain, targets }, position: { pieces, selected: -1 } });
  }
  return layouts.length === 1 ? layouts[0]! : null;
}

function choose({ model, position, attempts, contacts }: State): Move[] | null {
  const { pitch, domain, divider, targets } = model;
  const domainKeys = new Set(domain.map(label));
  type Node = { position: Position; from?: { parent: Node; move: Move } };
  const queue: Node[] = [{ position }];
  const seen = new Set([key(position)]);
  const half = Math.floor(pitch / 2);
  for (let i = 0; i < queue.length && i < 14000; i++) {
    const node = queue[i]!, p = node.position;
    if (targets.every(goal => p.pieces.some(piece => eq(piece, goal)))) {
      const path: Move[] = [];
      for (let entry = node; entry.from; entry = entry.from.parent) path.push(entry.from.move);
      return path.reverse();
    }
    const offer = (move: Move) => {
      const k = key(move.position);
      const tried = attempts[key(p) + '>' + k] ?? 0;
      if (seen.has(k) || !node.from && tried >= (move.contact === undefined ? 1 : 2)) return;
      seen.add(k);
      queue.push({ position: move.position, from: { parent: node, move } });
    };
    const m = p.selected, other = 1 - m;
    const click = (selected: number) => offer({ input: 'ACTION6', click: advance(p.pieces[selected]!, half, half), position: { ...p, selected } });
    if (m < 0) {
      for (let j = 0; j < p.pieces.length; j++) click(j);
      continue;
    }
    click(other);
    for (const [input, dx, dy] of directions) {
      const target = advance(p.pieces[m]!, dx * pitch, dy * pitch);
      if (!domainKeys.has(label(target))) continue;
      if (!eq(p.pieces[other]!, target)) {
        offer({ input, position: { ...p, pieces: p.pieces.map((piece, j) => j === m ? target : piece) } });
        continue;
      }
      if (!dx) continue;
      const next = advance(target, dx * pitch, 0), [l,,r] = divider;
      if (next[0] + pitch - 1 < l || next[0] > r) continue;
      const effect = contacts?.find(contact => contact.input === input);
      const beyond = domain.filter(([x,y]) => y === target[1] && (dx > 0 ? x > r : x + pitch - 1 < l));
      beyond.sort((a, b) => dx * (a[0] - b[0]));
      if (effect) {
        const predicted = advance(target, ...effect.offset);
        const index = beyond.findIndex(point => eq(point, predicted));
        if (index > 0) beyond.unshift(...beyond.splice(index, 1));
      }
      for (const landing of beyond) {
        offer({ input, contact: other, position: { ...p, pieces: p.pieces.map((piece, j) => j === other ? landing : piece) } });
      }
    }
  }
  return null;
}

function returned(rows: NativeRows, proposal: Pick<Proposal, 'local' | 'move'>): Position | null {
  const { local: { model, position }, move } = proposal;
  const { pitch, color, domain } = model;
  const at = (x:number,y:number) => rows[y]?.[x];
  const ring = ([x,y]: NativePoint) => {
    let count = 0;
    for (let i = 0; i < pitch; i++) {
      count += Number(at(x + i,y) === color) + Number(at(x + i,y + pitch - 1) === color);
      if (i && i < pitch - 1) count += Number(at(x,y + i) === color) + Number(at(x + pitch - 1,y + i) === color);
    }
    const present = count === 4 * (pitch - 1);
    const adjacent = (points: NativePoint[]) => points.some(other => !eq(other, [x,y])
      && other[1] === y && Math.abs(other[0] - x) === pitch);
    const deformedContact = move.contact === undefined && [position.pieces, move.position.pieces]
      .some(points => points.some(point => eq(point, [x,y])) && adjacent(points))
      && count >= 4 * (pitch - 1) - pitch;
    return present || deformedContact;
  };
  const seen = domain.filter(ring);
  if (seen.length !== position.pieces.length) return null;
  const pieces = move.position.pieces.every(p => seen.some(q => eq(p,q))) ? move.position.pieces
    : position.pieces.map((p, i) => seen.find(q => eq(p,q)) ?? seen.find(q => !position.pieces.some(previous => eq(previous,q))) ?? position.pieces[i]!);
  if (new Set(pieces.map(label)).size !== pieces.length) return null;
  if (move.click) {
    const half = Math.floor(pitch / 2);
    const [otherX, otherY] = pieces[1 - move.position.selected]!;
    if (at(...move.click) === at(otherX + half, otherY + half)) return null;
  }
  return { pieces, selected: move.position.selected };
}

function focusValues(rows: NativeRows, position: Position, pitch: number): number[] {
  const half = Math.floor(pitch / 2);
  return position.pieces.map(([x, y]) => rows[y + half]![x + half]!);
}

function leg(proposal: Proposal, index: number): Pick<Proposal, 'local' | 'move'> {
  const position = proposal.walk?.[index - 1]?.position;
  return { local: position ? { ...proposal.local, position } : proposal.local,
    move: proposal.walk?.[index] ?? proposal.move };
}

async function proposeContactRoute(id: string, observation: NativeObservation, rows: NativeRows, initial: ContactRoute,
  mode: ReasoningMode): Promise<RouteProposal | null> {
  if (initial.stopped) return null;
  const route = initial.path.length ? initial : { ...initial, path: planContacts(initial, directions) };
  const move = route.path[0];
  if (!move || !observation.available_action_refs.includes(move.input)) return null;
  const { scene, position } = route;
  const chosen = move.position.selected, at = position.pieces[chosen]!;
  const click = move.input === 'ACTION6' ? selectionPoint(scene, chosen, at) : null;
  const ref = observation.observation_ref;
  const evidence: [string, ...string[]] = [ref, ...new Set([scene.calibration.evidence, ...Object.values(route.observedControls), ...route.evidence,
    ...(route.contactRef ? [route.contactRef] : [])]
    .filter(item => item !== ref))];
  const fixed = scene.fixedCarrier !== undefined, masked = fixed || !!scene.carriers;
  const reuseContact = masked && !!route.contactRef && move.contact !== null;
  const isProbe = !!click || !reuseContact && (move.contact !== null || !route.observedControls[move.input]);
  const goalIndex = move.contact ?? chosen;
  const points = move.position.pieces.map((cell, index) => contactBox(scene, cell, index));
  const [x, y] = points[goalIndex]!;
  const offer = { input: move.input, expected: [x, y] as NativePoint, evidence };
  const choice = resolveNavigationPrimitives({ mode, evidence, probe: isProbe ? offer : null,
    access: isProbe || reuseContact ? null : offer, interaction: reuseContact ? offer : null });
  if (!choice.selected) return null;
  const situation = click ? 'Select the piece needed for the next placement or contact'
    : move.contact !== null ? scene.carriers ? 'Transfer the contacted piece while keeping the current launcher in place'
      : fixed ? 'Push the cargo toward the planned position while keeping control of the carrier'
      : 'Test the projected landing while keeping the launcher available'
      : fixed ? route.path.some(step => step.contact !== null) ? 'Approach the next contact through the free cells of the shape'
        : 'Move the controlled piece into its own opening'
        : 'Move the selected piece along the available route';
  const witness = click ? await ObservedInputDomain.makeLocusWitness(observation, rows, click, { reason: situation, evidence }) : null;
  if (click && !witness) return null;
  const parent = 'G_official_completion';
  const objective = { kind: masked ? 'place_matching_shapes_using_contact_transfers' : 'place_matching_rectangular_pieces_using_contact_transfers',
    scope: ref.split(':revision:', 1)[0]!,
    subjects: ['selectable_pieces', 'matching_openings', 'contact_transfers'], parentObjective: parent,
    satisfactionContract: 'official_progress_after_all_matching_openings_are_filled' };
  const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
  const composition = id + ':' + need.id;
  const action: NativeCommand = { action_ref: move.input, data: click ? { x: click[0], y: click[1] } : {} };
  const actions = [action];
  const beforePosition = (piece: number) => boardPosition(contactBox(scene, position.pieces[piece]!, piece));
  const exactGoal = (piece: number) => boardPosition(contactBox(scene, route.path.at(-1)!.position.pieces[piece]!, piece));
  const transferIndex = route.path.findIndex(step => step.contact !== null);
  const transfer = route.path[transferIndex];
  const milestone = !click && move.contact === null
    ? nextPlanMilestone(route.path, 1, step => step.input === 'ACTION6' || step.contact !== null) : null;
  const approachMoves = milestone?.moves ?? 0;
  const legTiming = approachMoves === 1 ? 'With this move' : `After ${approachMoves} moves, including this one`;
  const finalLeg = !click && move.contact === null && !milestone
    && scene.pieces.every((piece, i) => i === chosen || (piece.goalOptions ?? [piece.goal]).includes(position.pieces[i]!));
  const legEnd = milestone && milestone.step.input === 'ACTION6'
    ? ` ${legTiming}, this piece will wait at ${boardPosition(contactBox(scene,
      milestone.step.position.pieces[chosen]!, chosen))}. SIC then selects the piece at ${boardPosition(contactBox(scene,
      milestone.step.position.pieces[milestone.step.position.selected]!, milestone.step.position.selected))} for the next leg.`
    : milestone?.step.contact != null ? ` ${legTiming}, the selected piece is in position to contact the piece at ${boardPosition(contactBox(scene,
      route.path[approachMoves - 1]!.position.pieces[milestone.step.contact]!, milestone.step.contact))}.`
      : finalLeg ? ' This leg completes the final placement while the other pieces stay in their openings.' : '';
  const approach = transfer?.contact != null && transferIndex > 0 && transfer.position.selected === chosen
    ? `The next contact uses it to move the piece at ${boardPosition(contactBox(scene,
      route.path[transferIndex - 1]!.position.pieces[transfer.contact]!, transfer.contact))} toward its opening at ${exactGoal(transfer.contact)}.`
    : `Its matching opening in this route is at ${exactGoal(chosen)}.`;
  const reason = click ? `Select the piece at ${beforePosition(chosen)} for this route. ${approach}`
    : move.contact !== null ? `The controlled piece can make contact to move the piece from ${beforePosition(goalIndex)} to ${boardPosition(points[goalIndex]!)}. Its matching opening in this route is at ${exactGoal(goalIndex)}.`
      : `Move the selected piece to ${boardPosition(points[chosen]!)}. ${approach}${legEnd}`;
  const expected = click ? `The piece at ${boardPosition(points[chosen]!)} should show the selection mark. The pieces should stay in place.`
    : move.contact !== null ? `The contacted piece should reach ${boardPosition(points[goalIndex]!)} while the controlled piece stays available.`
      : `The selected piece should reach ${boardPosition(points[chosen]!)} and the other pieces should stay in place.`;
  const dependencyPose = (pose: ContactRoute['position']): ContactDependencyPose => ({ selected: pose.selected,
    pieces: pose.pieces.map((at, piece) => { const box = contactBox(scene, at, piece); return [box[0], box[1]]; }) });
  const dependency = contactChoiceDependency(dependencyPose(position), route.path.map(step => ({ ...step, position: dependencyPose(step.position) })), 0,
    scene.pieces.map((piece, index) => (piece.goalOptions ?? [piece.goal]).map(at => {
      const box = contactBox(scene, at, index); return [box[0], box[1]] as NativePoint;
    })), scene.pieces.map(piece => (piece.mask ?? Array.from({ length: piece.width * piece.height }, (_, i) =>
      [i % piece.width, Math.floor(i / piece.width)] as NativePoint)).map(([x, y]) => [x * scene.calibration.pitch, y * scene.calibration.pitch])));
  return {
    status: 'proposed', kind: id, contactRoute: route, contactMove: move, needId: need.id, actions,
    binding: { observation_ref: ref, level_epoch: observation.level_epoch },
    steps: [{ action, expected_after: points, resolutionExplanation: { ...contactChoiceMetadata({ kind: 'contact_route', selecting: !!click, contact: move.contact !== null,
        known: true, milestone: milestone?.step.input === 'ACTION6' ? 'selection' : milestone?.step.contact != null ? 'contact' : 'goal',
        movesToMilestone: approachMoves, before: position, expected: move.position, plan: route.path, controls: route, targets: scene.pieces.map(piece => piece.goalOptions ?? [piece.goal]),
        remaining: route.path.length, model: scene, dependency }, evidence), why: `${reason} The plan uses ${route.path.length} remaining ${route.path.length === 1 ? 'command' : 'commands'} to fit the pieces into their openings.`, expected },
      ...(witness ? { point_binding: witness } : {}) }],
    sicSituationCard: { strategy: choice.selected.id, need: fixed ? 'Fit the controlled piece and pushed cargo into their openings'
      : 'Fill each opening while keeping the remaining launchers available',
      situation, evidence, agenda: choice.entries, mode, triggerCard: choice.card,
      focus: contactBox(scene, fixed ? position.pieces[chosen]! : at, chosen),
      related: move.contact === null ? null : contactBox(scene, position.pieces[goalIndex]!, goalIndex),
      projected: move.contact === null ? null : points[goalIndex]!,
      target: contactBox(scene, masked ? route.path.at(-1)!.position.pieces[goalIndex]! : scene.pieces[goalIndex]!.goal, goalIndex) },
    question: { reason: situation, hypothesis_refs: evidence }, route_refs: evidence,
    compositions: [{ id: composition, observed: false, open_question: situation, relations: ['contributes_to:' + parent] }],
    sicLocalDecision: { strategy: choice.selected.id, objective: { id: composition, label: navigationPrimitives[choice.selected.id], parent }, need },
    bundle_template: { operation_key: 'OP18', composition_ref: composition, objective_ref: parent, purpose: situation,
      preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: composition } },
  };
}

async function proposePeriodicRoute(id: string, observation: NativeObservation, rows: NativeRows, route: PeriodicContactRoute,
  remaining: number, mode: ReasoningMode, execution?: NativeExecution): Promise<PeriodicProposal | null> {
  const timed = calibratedPeriodicContact(route);
  if (route.stopped || !matchesPeriodicContact(route, rows) || !timed && route.samples >= 12) return null;
  const keys = directions.filter(([key]) => observation.available_action_refs.includes(key));
  const path = route.carriers
    ? timed ? route.planned?.length ? route.planned
      : await planPeriodicRelay(route, keys.filter(([key]) => Object.hasOwn(route.observedControls, key)), remaining, execution) : []
    : route.payloads && !timed ? [] : planPeriodicContact(route, keys, Math.min(remaining, route.payloads ? 96 : 48));
  const first = timed ? path[0] : choosePeriodicSample(route, path, keys);
  if (!first) return null;
  const contact = distinctPeriodicStep(first);
  const batch = [first];
  if (timed && !contact) for (const move of path.slice(1, Math.min(maximumCommittedActions, remaining))) {
    if (distinctPeriodicStep(move)) break;
    batch.push(move);
  }
  const ref = observation.observation_ref;
  const evidence: [string, ...string[]] = [ref, ...new Set([...route.evidence,
    ...(route.observedControls[first.direction[0]] ? [route.observedControls[first.direction[0]]!] : [])].filter(value => value !== ref))];
  const aim = periodicContactBox(route, first.pose.actor);
  const offer = { input: first.direction[0], expected: [aim[0], aim[1]] as NativePoint, evidence };
  const choice = resolveNavigationPrimitives({ mode, evidence, probe: !timed ? offer : null,
    access: timed && !contact ? offer : null, interaction: timed && contact ? offer : null });
  if (!choice.selected) return null;
  const focusCarrier = route.carriers?.[first.carrierContact ?? first.pose.selected!];
  const target = periodicContactBox(route, focusCarrier?.goal ?? route.goal, focusCarrier?.size);
  const activeSource = first.contact ?? first.automatic[0];
  const box = (source: number, at = route.pose.sources[source]!) => periodicContactBox(route, at, route.sources[source]!.size);
  const selecting = first.direction[0] === 'ACTION6';
  const reason = !timed ? 'Approach the opening and measure when the moving fronts extend and retract'
    : selecting ? 'Transfer control to the piece needed for the next step'
      : first.carrierContact !== undefined ? 'Move the other selectable piece to its next working area'
    : first.contact !== null ? 'Clear the passage by projecting the contacted pusher across the separating band'
      : first.payloadContact !== undefined ? 'Project the shaped payload into the matching opening'
      : first.automatic.length ? 'Use the measured extension to move the controlled piece toward the opening'
        : 'Follow the route that reaches the opening between the measured extensions';
  const parent = 'G_official_completion';
  const objective = { kind: 'reach_opening_with_periodic_contacts', scope: ref.split(':revision:', 1)[0]!,
    subjects: ['controlled_piece', 'moving_fronts', 'matching_opening'], parentObjective: parent,
    satisfactionContract: 'official_progress_after_reaching_the_matching_opening' };
  const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
  const composition = id + ':' + need.id;
  const click = selecting ? periodicContactBox(route, first.pose.actor, route.carriers![first.pose.selected!]!.size) : null;
  const point: NativePoint | null = click ? [Math.floor((click[0] + click[2]) / 2), Math.floor((click[1] + click[3]) / 2)] : null;
  const witness = point ? await ObservedInputDomain.makeLocusWitness(observation, rows, point, { reason, evidence }) : null;
  if (selecting && !witness) return null;
  const data: Record<string, number> = point ? { x: point[0], y: point[1] } : {};
  const actions = batch.map(move => ({ action_ref: move.direction[0], data: { ...data } }));
  const dependencyPoint = (at: number): NativePoint => { const box = periodicContactBox(route, at); return [box[0], box[1]]; };
  const dependencyPose = (pose: PeriodicPose): ContactDependencyPose => ({ selected: pose.selected ?? 0,
    pieces: [...(pose.carriers ?? [pose.actor]), ...(pose.payloads ?? [])].map(dependencyPoint) });
  const dependencyPath = path.map(step => ({ input: step.direction[0], position: dependencyPose(step.pose),
    contact: step.carrierContact ?? (step.payloadContact === undefined ? undefined : (route.carriers?.length ?? 1) + step.payloadContact) }));
  const dependencyTargets = [...(route.carriers?.map(carrier => carrier.goal) ?? [route.goal]), ...(route.payloads?.map(payload => payload.goal) ?? [])]
    .map(goal => [dependencyPoint(goal)]);
  const dependencyFootprints: NativePoint[][] = [...(route.carriers?.map(carrier => Array.from({ length: carrier.size[0] * carrier.size[1] }, (_, i) =>
    [i % carrier.size[0], Math.floor(i / carrier.size[0])] as NativePoint)) ?? [[[0, 0] as NativePoint]]), ...(route.payloads?.map(payload => [...payload.mask]) ?? [])]
    .map(mask => mask.map(([x, y]) => [x * route.step, y * route.step]));
  return { status: 'proposed', kind: id, periodicRoute: route.carriers && timed ? { ...route, planned: path } : route,
    periodicMoves: batch, needId: need.id, actions,
    binding: { observation_ref: ref, level_epoch: route.epoch },
    steps: actions.map((action, i) => ({ action, expected_after: timed ? batch[i]!.pose : null,
      resolutionExplanation: { ...explainTimedStep(route, batch[i]!, timed, path, i), ...(() => {
        const move = batch[i]!, before = batch[i - 1]?.pose ?? route.pose, next = nextPlanMilestone(path, i, distinctPeriodicStep);
        const dependency = contactChoiceDependency(dependencyPose(route.pose), dependencyPath, i, dependencyTargets, dependencyFootprints);
        return contactChoiceMetadata({ kind: 'periodic', selecting: move.direction[0] === 'ACTION6',
          contact: move.contact !== null || move.payloadContact !== undefined || move.carrierContact !== undefined, known: timed,
          automatic: move.automatic.length, payload: move.payloadContact !== undefined, carrier: move.carrierContact !== undefined, timed,
          pendingRhythms: route.rhythms.filter(rhythm => !rhythm?.period || !rhythm.reach).length, stationary: before.actor === move.pose.actor,
          milestone: next?.step.direction[0] === 'ACTION6' ? 'selection' : next?.step.automatic.length ? 'automatic' : next ? 'contact' : 'goal',
          movesToMilestone: next?.moves, before, expected: move.pose, plan: path, controls: route.observedControls,
          targets: [route.goal, ...(route.payloads?.map(payload => payload.goal) ?? []), ...(route.carriers?.map(carrier => carrier.goal) ?? [])],
          remaining: path.length - i, model: { rhythms: route.rhythms, sources: route.sources, field: route.field, calibration: route.calibration,
            origin: route.origin, size: route.size, step: route.step, goal: route.goal, carriers: route.carriers, payloads: route.payloads },
          dependency, detour: timed && !dependency ? periodicDetourDependency(route, path, i) : undefined,
          relayDependency: timed && !dependency ? periodicRelayDependency(route, path, i) : undefined,
          extensionWindow: timed ? periodicChoiceWindow(route, path, i) : undefined }, evidence);
      })() },
      ...(witness ? { point_binding: witness } : {}) })),
    sicSituationCard: { strategy: choice.selected.id, need: 'Reach the matching opening through periodic contact', situation: reason,
      evidence, agenda: choice.entries, mode, triggerCard: choice.card,
      focus: click ?? periodicContactBox(route, route.pose.actor, route.carriers?.[route.pose.selected!]?.size), target,
      ...(route.carriers ? { carriers: route.carriers.map((body, i) => ({
        box: periodicContactBox(route, route.pose.carriers![i]!, body.size), goal: periodicContactBox(route, body.goal, body.size),
        selected: i === route.pose.selected,
      })) } : {}),
      ...(route.payloads ? { payloads: route.payloads.map((payload, i) => {
        const size = [1 + Math.max(...payload.mask.map(([x]) => x)), 1 + Math.max(...payload.mask.map(([, y]) => y))] as const;
        return { box: periodicContactBox(route, route.pose.payloads![i]!, size), destination: periodicContactBox(route, payload.goal, size),
          placed: route.pose.payloads![i] === payload.goal };
      }) } : {}),
      ...(first.contact === null ? {} : { projected: box(first.contact, first.pose.sources[first.contact]) }),
      timedSources: route.sources.map((_, i) => ({ box: box(i), active: activeSource === i,
        phase: route.rhythms[i] ? route.pose.phases[i] : null, period: route.rhythms[i]?.period ?? null })) },
    question: { reason, hypothesis_refs: evidence }, route_refs: evidence,
    compositions: [{ id: composition, observed: false, open_question: reason, relations: ['contributes_to:' + parent] }],
    sicLocalDecision: { strategy: choice.selected.id, objective: { id: composition, label: navigationPrimitives[choice.selected.id], parent }, need },
    bundle_template: { operation_key: 'OP18', composition_ref: composition, objective_ref: parent, purpose: reason,
      preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: composition } } };
}

export function createSicTranslateCoupledPieces(id = translateCoupledPiecesId): NativeFamily<CoupledProposal> {
  const learns = id === learnContactAccessId;
  let state: State | null = null;
  let route: ContactRoute | null = null;
  let periodic: PeriodicContactRoute | null = null;
  return {
    id,
    async proposeInGroup(group, observation, rows, inputs, remaining, execution) {
      if (group !== observedMechanicsGroup) return this.propose(observation, rows, inputs, remaining, execution);
      const epoch = observation.level_epoch;
      const recurring = periodic && (periodic.epoch === epoch || periodic.epoch === epoch - 1);
      if (!recurring && (!route || (route.epoch !== epoch - 1 && (route.epoch !== epoch || route.scene.fixedCarrier === undefined && !route.scene.carriers)))) return null;
      const proposal = await this.propose(observation, rows, inputs, remaining, execution);
      return proposal && (isPeriodic(proposal) || isRoute(proposal)
        && (proposal.contactRoute.scene.fixedCarrier !== undefined || proposal.contactRoute.scene.carriers)) ? proposal : null;
    },
    async propose(observation, rows, _inputs, remaining, execution): Promise<CoupledProposal | null> {
      if (remaining < 1 || !['ACTION6', ...directions.map(([id]) => id)].every(id => observation.available_action_refs.includes(id))) return null;
      const epoch = observation.level_epoch, mode = execution?.reasoningMode ?? 'exploration';
      if (periodic?.epoch === epoch) return proposePeriodicRoute(id, observation, rows, periodic, remaining, mode, execution);
      if (route?.epoch === epoch) return proposeContactRoute(id, observation, rows, route, mode);
      const retained = route?.epoch === epoch - 1 && !route.stopped ? route : null;
      if (retained?.scene.fixedCarrier !== undefined || retained?.scene.carriers) {
        const relay = identifyRelayContactRoute(observation, rows, retained);
        if (relay) return proposeContactRoute(id, observation, rows, relay, mode);
      }
      const priorPeriodic = periodic?.epoch === epoch - 1 && !periodic.stopped ? periodic : null;
      const periodicMaterial = priorPeriodic ? [priorPeriodic.actorInk, priorPeriodic.actorMarker] as const
        : retained?.scene.carrierInk === undefined ? null : [retained.scene.carrierInk, retained.scene.selectedInk] as const;
      const acquired = priorPeriodic ?? retained;
      if (acquired && periodicMaterial) {
        const scene = measurePeriodicContact(observation, rows, priorPeriodic?.calibration ?? retained!.scene.calibration,
          ...periodicMaterial, acquired.observedControls, priorPeriodic ?? undefined);
        if (scene) return proposePeriodicRoute(id, observation, rows, scene, remaining, mode, execution);
      }
      const prior = state?.epoch === epoch ? state : null;
      const initial = prior ?? measure(rows);
      if (!initial) {
        if (retained) {
          const masked = identifyMaskedContactRoute(observation, rows, retained.scene.calibration, retained.observedControls);
          if (masked) return proposeContactRoute(id, observation, rows, {
            ...masked, evidence: [...new Set([...masked.evidence, ...retained.evidence.slice(-1)])],
          }, mode);
        }
        const previous = state?.epoch === epoch - 1 ? state : null;
        const fresh = previous?.launch && identifyContactRoute(observation, rows, previous.launch, previous.motionEvidence ?? {});
        return fresh ? proposeContactRoute(id, observation, rows, fresh, mode) : null;
      }
      const local = prior ?? { ...initial, epoch: observation.level_epoch, refs: [], attempts: {}, ...(learns ? { controls: {}, contacts: [] } : {}) };
      const path = choose(local), move = path?.[0];
      if (!move) return null;
      const ref = observation.observation_ref;
      const control = local.controls?.[move.input];
      const contact = move.contact === undefined ? undefined : local.contacts?.find(effect => effect.input === move.input);
      const supportedContact = contact && move.contact !== undefined
        && eq(advance(local.position.pieces[move.contact]!, ...contact.offset), move.position.pieces[move.contact]!);
      const evidence: [string, ...string[]] = [ref, ...new Set([...local.refs, ...(control ? [control] : []), ...(contact ? [contact.evidence] : [])].filter(v => v !== ref))];
      const offer = { input: move.input, expected: move.position.pieces[move.position.selected]!, evidence };
      const probe = learns ? !!move.click || (move.contact === undefined ? !control : !supportedContact)
        : !local.refs.length || !!move.click || move.contact !== undefined;
      const { selected, entries, card } = resolveNavigationPrimitives({ mode, evidence,
        probe: probe ? offer : null, access: probe ? null : offer, interaction: null });
      if (!selected) return null;
      const witness = move.click ? await ObservedInputDomain.makeLocusWitness(observation, rows, move.click, { reason: 'Select a piece for movement', evidence }) : null;
      if (move.click && !witness) return null;
      const parent = 'G_official_completion';
      const objective = { kind: 'place_movable_pieces_in_fitting_targets', scope: ref.split(':revision:', 1)[0]!,
        subjects: ['movable_pieces', 'matching_target_openings', 'separating_obstacle'], parentObjective: parent, satisfactionContract: 'official_progress_after_target_coverage' };
      const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
      const composition = id + ':' + need.id;
      const action: NativeCommand = { action_ref: move.input, data: move.click ? { x: move.click[0], y: move.click[1] } : {} };
      const situation = move.click ? 'Select the piece needed for the next move' : move.contact !== undefined
        ? 'Test whether directed contact carries the blocked piece across the separator' : 'Move the controlled piece toward a target or contact position';
      const box = ([x,y]: NativePoint) => [x, y, x + local.model.pitch - 1, y + local.model.pitch - 1];
      const attempt = key(local.position) + '>' + key(move.position);
      const visibleFocus = focusValues(rows, local.position, local.model.pitch), walk: Move[] = [];
      if (!probe && new Set(visibleFocus).size === local.position.pieces.length) {
        for (const step of path!.slice(0, Math.min(remaining, maximumCommittedActions))) {
          if (step.click || step.contact !== undefined || !local.motionEvidence?.[step.input]) break;
          walk.push(step);
        }
      }
      const actions = walk.length > 1 ? walk.map(step => ({ action_ref: step.input, data: {} })) : [action];
      return {
        status: 'proposed', kind: id, local, move, needId: need.id, attempt,
        ...(walk.length > 1 ? { walk, focusValues: visibleFocus } : {}),
        binding: { observation_ref: ref, level_epoch: observation.level_epoch }, actions,
        steps: actions.map((action, index) => ({ action, expected_after: (walk[index] ?? move).position.pieces,
          resolutionExplanation: { ...explainPairStep(local, path!, index, supportedContact === true), ...(() => {
            const leg = path![index]!, next = path!.find((candidate, i) => i >= index && (!!candidate.click || candidate.contact !== undefined));
            return contactChoiceMetadata({ kind: 'pair', selecting: !!leg.click, contact: leg.contact !== undefined,
              known: supportedContact === true, milestone: next?.click ? 'selection' : next?.contact !== undefined ? 'contact' : 'goal',
              before: path![index - 1]?.position ?? local.position, expected: leg.position, plan: path, controls: local.controls,
              targets: local.model.targets, remaining: path!.length - index, model: local.model,
              dependency: contactChoiceDependency(local.position, path!, index, local.position.pieces.map(() => local.model.targets),
                local.position.pieces.map(() => [[0, 0]])) }, evidence);
          })() },
          ...(witness ? { point_binding: witness } : {}) })),
        sicSituationCard: { strategy: selected.id, need: 'Place the pieces in the matching openings', situation, evidence, agenda: entries, mode,
          triggerCard: card, focus: box(local.position.pieces[move.position.selected]!),
          related: box(local.position.pieces[1 - move.position.selected]!), target: box(local.model.targets.find(goal => !local.position.pieces.some(p => eq(p, goal)))!),
          ...(local.contacts?.length ? { observedContact: local.contacts.map(effect => ({ evidence: effect.evidence,
            from: box(effect.from), to: box(effect.to) })) } : {}) },
        question: { reason: situation, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id: composition, observed: false, open_question: situation, relations: ['contributes_to:' + parent] }],
        sicLocalDecision: { strategy: selected.id, objective: { id: composition, label: navigationPrimitives[selected.id], parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: composition, objective_ref: parent, purpose: situation,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: composition } },
      };
    },
    before(proposal, index, packet, current) {
      if (index === 0) {
        const admitted = proposal.binding?.observation_ref === current.observation_ref;
        return { admitted, reason: admitted ? 'piece_move_bound' : 'piece_layout_changed' };
      }
      if (isPeriodic(proposal)) {
        const previous = proposal.periodicMoves[index - 1];
        const local = proposal.periodicRoute;
        const admitted = !!previous && local.epoch === current.level_epoch
          && matchesPeriodicContact(projectPeriodicSnapshot(local, previous), packet.frame_rows);
        return { admitted, reason: admitted ? 'positions_and_actuator_phases_confirmed' : 'timed_contact_context_changed' };
      }
      if (!isRoute(proposal) && proposal.walk) {
        const previous = leg(proposal, index - 1), position = previous.move.position;
        const observed = returned(packet.frame_rows, previous);
        const values = focusValues(packet.frame_rows, position, previous.local.model.pitch);
        const admitted = current.level_epoch === previous.local.epoch && !!observed && key(position) === key(observed)
          && values.every((value, i) => value === proposal.focusValues?.[i]);
        return { admitted, reason: admitted ? 'retained_focus_and_piece_positions_confirmed' : 'piece_layout_changed' };
      }
      return { admitted: false, reason: 'piece_layout_changed' };
    },
    after(proposal, index, before, after, first, second, frames) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true, reason: 'official_boundary',
        sic_need: { id: proposal.needId, status: 'satisfied' } };
      if (isPeriodic(proposal)) {
        const initial = proposal.periodicRoute;
        const local = index > 0 ? projectPeriodicSnapshot(initial, proposal.periodicMoves[index - 1]!) : initial;
        const prediction = calibratedPeriodicContact(local) ? proposal.periodicMoves[index] : undefined;
        const observed = after.level_epoch === before.level_epoch && after.state === before.state
          && observePeriodicContact(local, second, frames ?? [], after.observation_ref, prediction);
        const description = observed && (() => {
          if (!prediction) return describePeriodicSample(local, observed, before.palette ?? []);
          const where = (cell: number) => {
            const [x, y] = periodicContactBox(observed, cell);
            return boardPixelLocation(x, y);
          };
          const position = where(observed.pose.actor);
          if (prediction.direction[0] === 'ACTION6') return `The selection marker moved to the piece at ${position}.`;
          if (prediction.payloadContact !== undefined) {
            const at = observed.pose.payloads![prediction.payloadContact]!;
            const goal = observed.payloads![prediction.payloadContact]!.goal;
            return `The shaped piece reached ${where(at)}.${at === goal ? ' It is in its matching opening.' : ` Its opening is at ${where(goal)}.`}`;
          }
          if (prediction.carrierContact !== undefined) return `The contacted piece reached ${where(observed.pose.carriers![prediction.carrierContact]!)}. The selection marker remains on the piece at ${position}.`;
          if (prediction.contact !== null) {
            const [, dx, dy] = prediction.direction;
            const pressed = local.pose.actor + dx + dy * local.size[0];
            const [x, y] = periodicContactBox(observed, pressed);
            const clear = observed.sources.every(({ size }, index) => {
              const [l, t, r, b] = periodicContactBox(observed, observed.pose.sources[index]!, size);
              return x < l || x > r || y < t || y > b;
            });
            return `The moving piece reached ${where(observed.pose.sources[prediction.contact]!)}.${clear
              ? ` The contact square at ${where(pressed)} is clear of the moving pieces.` : ''}`;
          }
          const movement = observed.pose.actor === local.pose.actor ? `The controlled piece stayed at ${position}.` : `The controlled piece reached ${position}.`;
          const wrapped = observed.pose.phases.filter((phase, i) => phase === 0 && (local.pose.phases[i] ?? 0) > 0).length;
          const timing = wrapped
            ? `${wrapped === 1 ? 'One moving edge finished' : `${wrapped} moving edges finished`} an extension and returned to the starting phase.`
            : 'The moving edges were in their projected positions.';
          if (distinctPeriodicStep(prediction)) return `${movement} ${timing}`;
          const actor = periodicContactBox(observed, observed.pose.actor, observed.carriers?.[observed.pose.selected!]?.size);
          const fronts = nearbyPeriodicFronts(observed, observed.pose, actor).map(({ box, phase }) =>
            `the front at ${boardPixelLocation(box[0], box[1])} shows ${phase
              ? `${phase} ${phase === 1 ? 'pixel' : 'pixels'} of extension` : 'its resting appearance'}`);
          const detail = fronts.length ? ` In the returned view, ${fronts.join(' and ')}.` : '';
          return `${movement} ${timing}${detail}`;
        })();
        return { matched: observed ? prediction ? true : null : false, seal_prefix: !observed || !prediction,
          ...(description ? { observed: description } : {}),
          reason: !observed ? 'periodic_contact_projection_contradicted'
            : prediction ? 'compare_step_contact_and_periodic_response' : 'measure_actuator_phases_and_actual_controlled_pose' };
      }
      if (isRoute(proposal)) {
        const result = observeContactRoute(second, proposal.contactRoute, proposal.contactMove, after.observation_ref);
        const matched = result?.position === proposal.contactMove.position;
        const { scene } = proposal.contactRoute;
        const reason = scene.fixedCarrier === undefined && !scene.carriers ? 'compare_carrier_and_contact_piece_poses'
          : !matched ? 'shape_footprint_prediction_contradicted'
            : scene.carriers && proposal.contactMove.input === 'ACTION6' ? 'carrier_selection_confirmed'
              : proposal.contactMove.contact === null ? 'carrier_moved_and_cargo_preserved' : 'cargo_translated_and_carrier_held_position';
        const { contactMove: move } = proposal;
        const moved = move.contact ?? move.position.selected;
        const position = boardPosition(contactBox(scene, move.position.pieces[moved]!, moved));
        const observed = matched ? move.input === 'ACTION6' ? `The piece at ${position} was selected. The pieces stayed in place.`
          : move.contact !== null ? `The contacted piece reached ${position}. The selected piece kept its position.`
            : `The selected piece reached ${position}. All other pieces stayed in place.` : result ? 'The tracked pieces stayed in their previous positions.' : undefined;
        return { matched, ...(observed ? { observed } : {}), seal_prefix: true, reason };
      }
      const step = leg(proposal, index), result = returned(second, step);
      const matched = result !== null && (key(result) === key(step.move.position) || step.move.contact !== undefined && key(result) !== key(step.local.position));
      const side = step.local.model.pitch, selected = step.local.position.selected;
      const boxes = index + 1 < proposal.actions.length ? [step.local.position.pieces[selected]!, step.move.position.pieces[selected]!]
        .map(([x, y]): NativeBox => [x, y, x + side - 1, y + side - 1]) : [];
      const stable = boxes.length > 0 && unchangedOutside(first, second, boxes);
      const moved = result && result.pieces.flatMap((part, i) => eq(part, step.local.position.pieces[i]!) ? [] : [part]);
      const peer = 1 - selected;
      const stationary = result && moved?.length === 1 && eq(result.pieces[peer]!, step.local.position.pieces[peer]!)
        ? ` The other piece stayed at ${boardPosition(result.pieces[peer]!)}.` : '';
      const observed = moved ? moved.length ? `The ${moved.length === 1 ? 'piece reached' : 'pieces reached'} ${moved.map(boardPosition).join(' and ')}.${stationary}`
        : matched && step.move.click ? 'The selection mark changed while both pieces stayed in place.' : 'Both pieces stayed in place.' : undefined;
      return { matched, ...(observed ? { observed } : {}), seal_prefix: !matched || !stable,
        reason: matched ? 'piece_positions_observed' : 'piece_projection_unconfirmed' };
    },
    record(before, after, _action, first, second, proposal, index, frames = []) {
      const scored = after.levels_completed > before.levels_completed;
      const bounds: NativeBox = [0, 0, first[0]!.length - 1, first.length - 1];
      if (isPeriodic(proposal)) {
        const local = index > 0 && periodic?.epoch === before.level_epoch ? periodic : proposal.periodicRoute;
        if (scored) {
          periodic = { ...local, evidence: [...local.evidence.slice(-5), after.observation_ref] };
          const pose = proposal.periodicMoves[index]?.pose;
          const placed = pose && (local.payloads ?? []).every((body, i) => body.goal === pose.payloads?.[i])
            && (local.carriers ? local.carriers.every((body, i) => body.goal === pose.carriers?.[i]) : pose.actor === local.goal);
          const resolutionCompletion = placed && observedCompletionFrame(frames, bounds, frame => matchesPeriodicPlacements(local, frame, pose));
          return resolutionCompletion ? { events: [], resolutionCompletion,
            reviewEvidence: local.carriers || local.payloads?.length
              ? 'The winning animation shows the projected pieces inside their matching openings.'
              : 'The winning animation shows the controlled piece in the matching opening after the timed approach.' } : { events: [] };
        }
        const prediction = calibratedPeriodicContact(local) ? proposal.periodicMoves[index] : undefined;
        const observed = after.level_epoch === before.level_epoch && after.state === before.state
          ? observePeriodicContact(local, second, frames, after.observation_ref, prediction) : null;
        periodic = observed ? observed.planned ? { ...observed, planned: observed.planned.slice(1) } : observed : { ...local, stopped: true };
        if (observed && !prediction) {
          const piece = periodicContactBox(local, observed.pose.actor, local.carriers?.[observed.pose.selected!]?.size);
          const focus = [{ label: 'Controlled piece after the sample', box: piece },
            ...observed.sources.slice(0, 3).map((source, i) => ({
              label: `Moving front ${i + 1}`, box: periodicContactBox(local, observed.pose.sources[i]!, source.size),
            }))];
          const proof = observedTrackedRegions(frames, second, focus);
          if (proof) return { events: [], resolutionAnimation: proof };
        }
        if (observed && prediction) {
          const origin = periodicContactBox(local, local.pose.actor, local.carriers?.[local.pose.selected!]?.size);
          const stop = periodicContactBox(observed, observed.pose.actor, observed.carriers?.[observed.pose.selected!]?.size);
          const focus = [{ label: 'Controlled piece before the move', box: origin }, { label: 'Controlled piece after the move', box: stop }];
          const contact = periodicContactTarget(local, prediction, local.pose);
          const moved = periodicContactTarget(observed, prediction, observed.pose);
          if (contact && moved) focus.push({ label: 'Contact site before the command', box: contact },
            { label: 'Tracked front or piece after the command', box: moved });
          else if (!distinctPeriodicStep(prediction)) {
            focus.push(...nearbyPeriodicFronts(observed, observed.pose, stop).map(({ box }) => ({ label: 'Nearby moving front after the move', box })));
          }
          const extension = prediction.automatic.flatMap(source => observedPeriodicExtension(observed, source, first, frames) ?? [])[0];
          if (extension) {
            focus.push({ label: 'Observed extent of the moving front', box: extension.extended });
            const start = extension.frameIndex + 1;
            const settled = observedTrackedRegions(frames.slice(start), second, focus);
            if (settled) return { events: [], resolutionAnimation: { ...settled, frameIndex: settled.frameIndex + start,
              beforeFrameIndex: extension.frameIndex },
              reviewEvidence: `An animation frame shows the front at ${boardPixelLocation(extension.box[0], extension.box[1])} extending ${extension.length} ${extension.length === 1 ? 'pixel' : 'pixels'} beyond its resting outline.` };
          }
          const proof = observedTrackedRegions(frames, second, focus);
          if (proof) return { events: [], resolutionAnimation: proof };
        }
        return { events: [] };
      }
      if (isRoute(proposal)) {
        if (scored) {
          route = { ...proposal.contactRoute, position: proposal.contactMove.position, path: [],
            evidence: [...proposal.contactRoute.evidence.slice(-5), after.observation_ref] };
          const { contactRoute: previous, contactMove: move } = proposal;
          const placed = previous.scene.pieces.every((piece, i) => (piece.goalOptions ?? [piece.goal]).includes(move.position.pieces[i]!));
          const resolutionCompletion = placed && observedCompletionFrame(frames, bounds, frame =>
            observeContactRoute(frame, previous, move, after.observation_ref)?.position === move.position);
          if (resolutionCompletion) return { events: [], resolutionCompletion,
            reviewEvidence: 'The winning animation shows all the tracked pieces occupying their matching openings.' };
        } else if (before.level_epoch === after.level_epoch && before.state === after.state) {
          route = observeContactRoute(second, proposal.contactRoute, proposal.contactMove, after.observation_ref) ??
            { ...proposal.contactRoute, stopped: true };
        }
        return { events: [] };
      }
      if (scored) {
        const step = leg(proposal, index), { targets } = step.local.model;
        const resolutionCompletion = observedCompletionFrame(frames, bounds, frame => {
          const measured = returned(frame, step);
          return !!measured && targets.every(target => measured.pieces.some(piece => eq(piece, target)));
        });
        if (resolutionCompletion) return { events: [], resolutionCompletion,
          reviewEvidence: 'The winning animation shows the two pieces in the two matching openings.' };
      }
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [] };
      const step = leg(proposal, index), local = (index > 0 && state?.epoch === before.level_epoch ? state : null) ?? step.local;
      const { move } = step, result = returned(second, { local, move });
      const attempt = index === 0 ? proposal.attempt : key(local.position) + '>' + key(move.position);
      state = { ...local, position: result ?? local.position, refs: result ? [...local.refs.slice(-4), after.observation_ref] : local.refs,
        attempts: result && key(result) === key(move.position) ? local.attempts : { ...local.attempts, [attempt]: (local.attempts[attempt] ?? 0) + 1 } };
      if (!result || move.click) return { events: [] };
      const selected = local.position.selected, peer = 1 - selected;
      if (move.contact === undefined && eq(result.pieces[peer]!, local.position.pieces[peer]!)
        && eq(result.pieces[selected]!, move.position.pieces[selected]!) && !eq(result.pieces[selected]!, local.position.pieces[selected]!)) {
        state.motionEvidence = { ...local.motionEvidence, [move.input]: after.observation_ref };
        if (learns) state.controls = { ...local.controls, [move.input]: after.observation_ref };
      }
      if (move.contact === peer) {
        const from = local.position.pieces[peer]!, to = result.pieces[peer]!;
        const [left, , right] = local.model.divider;
        const crossed = from[0] < left ? to[0] > right : to[0] < left;
        if (crossed && from[1] === to[1] && eq(result.pieces[selected]!, local.position.pieces[selected]!)) {
          const [x, y] = local.model.divider, band = first[y]?.[x], steps = Math.abs(to[0] - from[0]) / local.model.pitch;
          if (band !== undefined && Number.isInteger(steps) && steps > (local.launch?.steps ?? 0) && steps <= 12) {
            state.launch = { pitch: local.model.pitch, band, steps, evidence: after.observation_ref };
          }
        }
        if (!learns) return { events: [] };
        const contacts = local.contacts?.filter(effect => effect.input !== move.input) ?? [];
        state.contacts = crossed && from[1] === to[1] ? [...contacts,
          { input: move.input, offset: [to[0] - from[0], to[1] - from[1]], evidence: after.observation_ref, from, to }] : contacts;
      }
      if (move.contact === undefined && eq(result.pieces[peer]!, local.position.pieces[peer]!)
        && !eq(result.pieces[selected]!, local.position.pieces[selected]!)) {
        const size = local.model.pitch;
        const area = ([x, y]: NativePoint): NativeBox => [x, y, x + size - 1, y + size - 1];
        const resolutionAnimation = observedTrackedRegions(frames, second, [
          { label: 'Moving piece before the action', box: area(local.position.pieces[selected]!) },
          { label: 'Moving piece after the action', box: area(result.pieces[selected]!) },
          { label: 'Other piece that stayed in place', box: area(result.pieces[peer]!) },
        ]);
        if (resolutionAnimation) return { events: [], resolutionAnimation };
      }
      return { events: [] };
    },
    state: () => ({ state, ...(route ? { route } : {}), ...(periodic ? { periodic } : {}) }),
    restore(value: NativeRecord) {
      state = structuredClone(value.state as State | null);
      route = structuredClone(value.route as ContactRoute | undefined) ?? null;
      periodic = structuredClone(value.periodic as PeriodicContactRoute | undefined) ?? null;
    },
  };
}
