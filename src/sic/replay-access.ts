import { replayChoiceRationale } from './choice-replay-rationale.ts';
import { linkedNodes, linkedOpenEnclosures, linkedPhaseSlots } from '../logos-engine/v6-linked-temporal-contact.ts';
import { temporalPatch } from '../logos-engine/v6-linked-temporal-common.ts';
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import type { NativeBox, NativeExecution, NativeFamily, NativeObservation, NativePoint, NativeProgramHandle, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { chooseLanding, landingModule } from './highlighted-route-card.ts';
import { observedCompletionFrame, observedTrackedRegions } from './completion-evidence.ts';
import { sicNeedId } from './need-identity.ts';
import { describeAxisTranslation, maximumCommittedActions, unchangedOutside } from './plan-step.ts';
import { observedCommandLabel } from './public-command-label.ts';
import { beginRecording, chooseRecording, compareRecordedFirstMove, firstRecordedRouteSupport, linkedTransfers, needsTransferPulse, observeRecording, openSupports,
  projectRecordedEffects, recordingActor, recordingPulseEvidence, replaySprites,
  transferForChoice, type Recording, type RecordingChoice, type RecordingScene } from './recorded-replay-access.ts';

export const replayAccessId = 'sic_replay_access';
export const verifyRemoteReplayId = 'sic_verify_remote_replay';
export const learnRemoteReplayId = 'sic_learn_remote_replay';
export { navigationPrimitives as replayAccessStrategies } from './navigation-primitives.ts';

type Body = { signature: string; start: NativePoint; size: NativePoint; floor: number; quantum: number; palette: number; mask: readonly NativePoint[] };
type Node = { position: NativePoint; peer_support: NativePoint[] };
type Scene = { body: Body; goal: NativePoint; nodes: Node[]; slots: NativeBox[]; transfer?: RecordingScene['transfer']; transfers?: RecordingScene['transfers'] };
type Changed = { pixel: NativePoint; before: number; after: number };
type State = { epoch: number; scene: Scene; controls: Record<string, NativePoint>; tried: string[]; samples: NativePoint[];
  node: Node | null; entered: Changed[]; restored: boolean; reversible: boolean; replay: string | null; ticks: number;
  evidence: string[]; count: number; stopped: boolean; phaseEvidence?: string; controlEvidence?: Record<string, string> };
type Walk = { from: NativePoint; to: NativePoint };
type Proposal = NativeProposal & { local: State; from: NativePoint; to: NativePoint | null; walk?: Walk[]; approach?: readonly NativePoint[];
  intention: 'move' | 'probe' | 'replay'; needId: string };
type RecordedProposal = NativeProposal & { recordingChoice: RecordingChoice; needId: string };
type ReplayProposal = Proposal | RecordedProposal;
const isRecorded = (proposal: ReplayProposal): proposal is RecordedProposal => Object.hasOwn(proposal, 'recordingChoice');
const controls = ['ACTION1', 'ACTION2', 'ACTION3', 'ACTION4', 'ACTION5'];
const equal = (a: NativePoint, b: NativePoint) => a[0] === b[0] && a[1] === b[1];
const add = ([x, y]: NativePoint, [dx, dy]: NativePoint): NativePoint => [x + dx, y + dy];
const minus = ([x, y]: NativePoint, [u, v]: NativePoint): NativePoint => [x - u, y - v];
const positionKey = (p: NativePoint) => p.join(',');
const box = ([x, y]: NativePoint, [w, h]: NativePoint): NativeBox => [x, y, x + w - 1, y + h - 1];
const ordinal = (a: NativePoint, b: NativePoint) => a[0] - b[0] || a[1] - b[1];
const contains = ([l, t, r, b]: NativeBox, [x, y]: NativePoint) => l <= x && x <= r && t <= y && y <= b;
const valueAt = (rows: NativeRows, [x, y]: NativePoint) => rows[y]?.[x];
const location = ([x, y]: NativePoint) => `row ${y + 1}, column ${x + 1}`;
const countLabel = (n: number, singular: string, plural = `${singular}s`) => `${n} ${n === 1 ? singular : plural}`;
const confirmed = (observed: string) => ({ events: [], reviewEvidence: observed, resolutionFinding: { verdict: 'supported' as const, observed } });

function contactReturn(scene: Scene, node: Node, at: NativePoint, tracked: readonly Changed[],
  side: 'before' | 'after', returned: NativeRows, frames: readonly NativeRows[]) {
  const region = peerBounds(tracked.map(change => change.pixel));
  if (!region) return;
  const contact = box(node.position, scene.body.size);
  const bounds = encloseReturnRegions(contact, [box(at, scene.body.size), region]);
  const witness = observedCompletionFrame(frames, bounds, frame => tracked.every(change => valueAt(frame, change.pixel) === change[side])
    && scene.body.mask.every(offset => valueAt(frame, add(at, offset)) === valueAt(returned, add(at, offset))));
  return witness ? { ...witness, comparison: 'tracked_sites' as const, focus: [
    { label: 'Contact cell', box: contact }, { label: 'Tracked part of the distant passage', box: region },
  ] } : undefined;
}

function openAtLanding(local: State, rows: NativeRows, landing: NativePoint) {
  const footprint = box(landing, local.scene.body.size);
  return local.entered.find(change => contains(footprint, change.pixel)
    && change.after === local.scene.body.floor && valueAt(rows, change.pixel) === change.after);
}

function replayCheck(recording: Recording, landing: NativePoint, projection = projectRecordedEffects(recording, landing)) {
  const peers = projection.peers.filter(peer => !equal(peer.at, landing)).map(peer => peer.holding
    ? `a piece holding the contact at ${location(peer.at)}` : `a replayed piece at ${location(peer.at)}`);
  const shared = projection.peers.filter(peer => equal(peer.at, landing)).length;
  const due = projection.due[0];
  const check = [peers.join(' and '),
    due ? `${countLabel(projection.due.length, 'exposed terrain pixel')} changing, including ${location(due.pixel)}` : ''].filter(Boolean);
  const overlap = shared ? `SIC projects ${countLabel(shared, 'recorded route')} reaching the same square on replay step ${recording.path.length}.` : '';
  return { check, peers, overlap, support: projection.preparedLanding?.pixel };
}

function explainRecording(choice: RecordingChoice, shiftBlock: NativePoint | undefined, pulseProbe: boolean,
  transfer?: RecordingScene['transfer'], projection?: ReturnType<typeof projectRecordedEffects>) {
  const { recording, destination, expected } = choice, tick = recording.path.length;
  const contact = location(destination);
  const frames = transfer && transfer.frames.map(location).join(' and ');
  const pending = recording.pending[0];
  const measuredArea = pending ? `, including ${location(pending.pixel)}` : '';
  if (choice.intent === 'commit') return {
    why: recording.pendingPulse ? `The contact at ${contact} produced a brief signal on step ${recording.pendingPulse.tick}. Saving this route lets the next piece use that signal at the same step.`
      : `The contact at ${contact} changed ${countLabel(recording.pending.length, 'distant pixel')}${measuredArea}. Saving the route lets one piece hold that contact while the controlled piece moves on.`,
    expected: `Check that the controlled piece returns to ${location(expected)} and the board shows one more recorded route.`,
  };
  const crossingIndex = recording.route.findIndex(step => step.entry);
  const crossing = recording.route[crossingIndex];
  if (crossing?.entry) {
    const link = transferForChoice({ ...choice, entry: crossing.entry });
    const entryStep = tick + crossingIndex;
    const pulse = link && recording.paths.find(path => equal(path.contact, link.contact) && path.pulse?.tick === entryStep)?.pulse;
    const delay = crossingIndex === 0 ? 'on this command' : `in ${countLabel(crossingIndex + 1, 'command')}, counting this one`;
    const activates = link && pulse
      ? `The recorded route showed a brief signal at ${location(link.contact)} on move ${entryStep}. It should repeat ${delay}.`
      : link ? `SIC expects a piece to reach the contact at ${location(link.contact)} and briefly activate the frames ${delay}.`
        : `SIC expects the two frames to activate briefly ${delay}.`;
    const entry = `Enter at ${location(crossing.entry)} with the signal active to test arrival at ${location(crossing.position)}.`;
    if (choice.entry) return {
      purpose: 'Enter the linked frame while the connection is active',
      why: `${activates} ${entry}`,
      expected: `Look for the brief signal between the frames and check for the piece at ${location(expected)}.`,
      ...(pulse ? { primaryEvidence: pulse.ref } : {}),
    };
    if (!pulseProbe && !shiftBlock) return {
      purpose: 'Reach the linked entrance in time to cross',
      why: `${activates} ${entry} This move approaches via ${location(expected)}.`,
      expected: `Check that the moving piece reaches ${location(expected)} before the crossing.`,
      ...(pulse ? { primaryEvidence: pulse.ref } : {}),
    };
  }
  const approach = !equal(expected, destination) ? `Check the controlled piece at ${location(expected)} on the approach to the contact.` : undefined;
  if (pulseProbe) return {
    why: `The contact at ${contact} is visibly connected to ${frames ? `the frames at ${frames}` : 'two frames'}. Reaching it tests whether the connection transmits a signal.`,
    expected: approach ?? 'Check the animation for a brief change in the channel between the frames.',
  };
  if (shiftBlock) return {
    why: `The contact at ${contact} and the solid segment near ${location(shiftBlock)} are parts of the same visible shape. Reaching the contact tests whether the distant segment can move.`,
    expected: approach ?? `Check the segment near ${location(shiftBlock)} for a displacement that exposes its former footprint.`,
  };
  const goal = recording.node ? `the contact at ${location(destination)}` : `the marked destination at ${location(destination)}`;
  const remaining = countLabel(recording.route.length, 'move');
  const replay = replayCheck(recording, expected, projection);
  const recentCrossing = recording.lastTransfer;
  const choiceBasis = recording.node ? recording.contactChoice : undefined;
  let reason = `The route to ${goal} has ${remaining} left.`;
  if (choiceBasis) {
    if (recording.route.length < choiceBasis.moves) {
      reason = `Continue to ${goal}. ${remaining} left.`;
    } else if (choiceBasis.considered === 1) {
      reason = `SIC chose ${goal} as the only contact eligible for this test. ${remaining} left.`;
    } else if (choiceBasis.reachable === 1) {
      reason = `Only one candidate contact is reachable in the current model. The chosen route to ${goal} takes ${remaining}.`;
    } else if (choiceBasis.alternative === choiceBasis.moves) {
      reason = `SIC chose ${goal} first in its test order among equally short routes. ${remaining} left.`;
    } else if (choiceBasis.alternative !== undefined) {
      reason = `The route SIC chose to ${goal} takes ${remaining}. The shortest route to another contact takes ${countLabel(choiceBasis.alternative, 'move')}.`;
    }
  } else if (recentCrossing) {
    reason = `The earlier animation showed the crossing signal. After entry at ${location(recentCrossing.entrance)}, the settled board showed the piece at ${location(recentCrossing.arrival)}. Continue to ${goal} with ${remaining} left.`;
  } else if (!recording.node && recording.paths.length && recording.paths.length >= recording.scene.slots.length - 1) {
    reason = `With the recorded routes in place, the controlled piece heads to ${goal} with ${remaining} left.`;
  }
  const support = firstRecordedRouteSupport(recording);
  const origin = recording.path.at(-1);
  const input = choice.command.action_ref;
  const vector = recording.vectors[input];
  const displacement = origin && vector && equal(add(origin, vector), expected) ? describeAxisTranslation(origin, expected) : null;
  const movementRef = displacement ? recording.controlEvidence?.[input] : undefined;
  const movement = displacement ? `${observedCommandLabel(input) ?? input} was measured to move the piece ${displacement}. From ${location(origin!)}, that reaches ${location(expected)}.` : '';
  const watched = recording.node?.peer_support[0];
  const arrivesAtContact = !!recording.node && equal(expected, destination);
  const contactTest = watched && (arrivesAtContact || !choiceBasis || recording.route.length === choiceBasis.moves)
    ? `A visible connection leads from the contact to a distant part near ${location(watched)}. Reaching the contact tests whether that part changes.`
    : undefined;
  const dependency = support && `${support.index ? 'The route later lands' : 'This move lands'} at ${location(support.landing)} on step ${support.tick}. `
    + (support.timedShift ? `That landing uses floor exposed by a shift recorded for step ${support.atStep}.`
      : `That landing uses floor opened when the recorded piece reaches ${location(support.contact)} on step ${support.atStep}.`);
  return {
    ...(recentCrossing && !recording.node ? { purpose: 'Continue from the verified crossing to the destination', primaryEvidence: recentCrossing.ref }
      : support?.ref ? { primaryEvidence: support.ref } : movementRef ? { primaryEvidence: movementRef } : {}),
    why: [reason, contactTest, dependency ?? (replay.support
      ? `This landing uses ground at ${location(replay.support)} that an earlier recording is predicted to restore.`
      : replay.peers.length ? `At replay step ${tick}, SIC expects ${replay.peers.join(' and ')} while the controlled piece lands at ${location(expected)}.`
        : movement), replay.overlap].filter(Boolean).join(' '),
    expected: [`Check the controlled piece at ${location(expected)}.`,
      ...(arrivesAtContact && watched ? [`Compare the connected part near ${location(watched)} before and after contact.`] : []),
      ...replay.check.map(check => `Also check for ${check}.`)].join(' '),
  };
}

function explainRecordedRoute(choice: RecordingChoice, from: NativePoint, firstMove?: ReturnType<typeof compareRecordedFirstMove>) {
  if (choice.intent !== 'move') return {};
  const { recording, destination } = choice;
  const choiceBasis = recording.node ? recording.contactChoice : undefined;
  const alternatives = choiceBasis && recording.route.length === choiceBasis.moves ? (choiceBasis.alternatives ?? []).map(({ position, moves }) => ({
    id: `Approach the contact at ${location(position)}`,
    applicability: 'applicable',
    result: moves === null ? 'no_plan' : 'lower_priority',
    reason: moves === null ? 'The search found no usable approach to this contact with the measured floor and replayed pieces.'
      : moves === choiceBasis.moves ? `This route also takes ${countLabel(moves, 'move')}. SIC chose the first contact in the test order.`
        : `This route takes ${countLabel(moves, 'move')}. The selected contact takes ${countLabel(choiceBasis.moves, 'move')}.`,
  })) : [];
  let firstMoveReason: string | undefined;
  if (firstMove) {
    const tested = firstMove.tested.map(input => observedCommandLabel(input) ?? input).join(', ');
    const selected = observedCommandLabel(choice.command.action_ref) ?? choice.command.action_ref;
    const moves = recording.route.length;
    if (firstMove.first && firstMove.moves !== undefined) {
      const other = observedCommandLabel(firstMove.first) ?? firstMove.first;
      const tied = firstMove.moves === moves;
      firstMoveReason = tied ? `${selected} and ${other} can both start a ${countLabel(moves, 'move')} route. SIC kept the first in its search order.`
        : `${selected} starts a route of ${countLabel(moves, 'move')}. The shortest one found with a different first move starts with ${other} and takes ${countLabel(firstMove.moves, 'move')}.`;
      alternatives.push({ id: `Start with ${other}`, applicability: 'applicable', result: 'lower_priority', reason: firstMoveReason });
    } else {
      firstMoveReason = `${selected} starts a route of ${countLabel(moves, 'move')}. The search found no route to the same destination starting with ${tested}.`;
      alternatives.push({ id: `Start with ${tested}`, applicability: 'applicable', result: 'no_plan', reason: firstMoveReason });
    }
  }
  const jump = recording.route.findIndex(step => step.entry);
  const walk = jump < 0 ? recording.route : recording.route.slice(0, jump);
  const paths = walk.length ? [[from, ...walk.map(step => step.position)]] : [];
  return {
    ...(firstMoveReason ? { firstMoveReason } : {}),
    ...(alternatives.length ? { alternatives } : {}),
    ...(paths.length ? { projectedPaths: {
      destination: jump < 0 ? `${recording.node ? 'Contact' : 'Receiver'} at ${location(destination)}` : 'Approach to the linked frame',
      paths,
    } } : {}),
  };
}

function recordingReturn(choice: RecordingChoice, observed: Recording, before: NativeRows, after: NativeRows, frames: readonly NativeRows[]) {
  const previous = choice.recording;
  if (choice.intent === 'commit') {
    const saved = observed.paths.at(-1)!;
    const effects = saved.preparations?.length ?? Number(!!saved.prepared);
    return confirmed(`The controlled piece returned to the start. The recorded route has ${countLabel(saved.path.length - 1, 'move')}${effects ? ` and ${countLabel(effects, 'timed displacement')}` : ''}. There are now ${countLabel(observed.paths.length, 'recorded route')}.`);
  }
  const pulse = recordingPulseEvidence(choice, before, after, frames);
  if (pulse) return { ...confirmed(choice.entry ? `The recorded signal appeared during entry and the piece reached ${location(choice.expected)} in the linked frame.`
    : 'The contact produced a brief change between the two linked frames. The measured pixels returned to their earlier colors when the board settled.'),
    resolutionAnimation: pulse };
  const prepared = (observed.preparation?.event && !previous.preparation?.event ? observed.preparation.event : null)
    ?? (observed.lanePreparation?.event && !previous.lanePreparation?.event ? observed.lanePreparation.event : null)
    ?? observed.preparations?.find((item, index) => item.event && !previous.preparations?.[index]?.event)?.event;
  if (prepared) return confirmed(`The obstruction shifted on step ${prepared.tick}. Its original footprint opened, and the shift changed ${countLabel(prepared.changes.length, 'pixel')}.`);
  if (observed.pending.length) return confirmed(`Contact changed ${countLabel(observed.pending.length, 'pixel')} in the distant passage. This effect can now be recorded with the route.`);
  const retained = (observed.preparation?.event?.retained && !previous.preparation?.event?.retained)
    || observed.preparations?.some((item, index) => item.event?.retained && !previous.preparations?.[index]?.event?.retained);
  const landing = `The controlled piece reached ${location(choice.expected)}.`;
  if (retained) return confirmed(`${landing} The distant segment stayed displaced after the piece left its contact.`);
  const projection = projectRecordedEffects(previous, choice.expected);
  const overlaps = projection.peers.some(peer => equal(peer.at, choice.expected));
  const peers = new Map(projection.peers.filter(peer => !equal(peer.at, choice.expected)).map(peer => [positionKey(peer.at), peer]));
  const positions = [...peers.values()].map(({ at, holding }) => holding
    ? `a recorded piece at the contact at ${location(at)}` : `a recorded piece at ${location(at)}`);
  const visibleChange = projection.due.filter(({ pixel, after: predicted }) => valueAt(before, pixel) !== predicted && valueAt(after, pixel) === predicted);
  const opened = visibleChange.filter(change => change.after === previous.scene.body.floor);
  const details = [landing];
  if (positions.length) details.push(`Replay step ${previous.path.length} shows ${positions.join(' and ')}.`);
  if (overlaps) details.push('A recorded route predicts the same square. The settled view shows a single footprint there.');
  if (opened.length) details.push(`${countLabel(opened.length, 'exposed pixel')} changed to floor, including ${location(opened[0]!.pixel)}.`);
  const otherChange = visibleChange.length - opened.length;
  if (otherChange) details.push(`${countLabel(otherChange, 'other exposed pixel')} changed as projected.`);
  const changedRegion = peerBounds(visibleChange.map(change => change.pixel));
  const orderedPeers = [...peers.values()].sort((a, b) => Number(b.contributesNow) - Number(a.contributesNow));
  const animation = (changedRegion || orderedPeers.length > 0 || overlaps) && observedTrackedRegions(frames, after, [
    { label: 'Controlled piece', box: box(choice.expected, previous.scene.body.size) },
    ...(changedRegion ? [{ label: 'Terrain changed during the replay', box: changedRegion }] : []),
    ...orderedPeers.slice(0, changedRegion ? 2 : 3).map(peer => ({
      label: peer.holding ? 'Replayed piece holding the contact'
        : peer.contributesNow ? 'Replayed piece at the recorded shift' : 'Replayed piece at this step',
      box: box(peer.at, previous.scene.body.size),
    })),
  ]);
  return { events: [], reviewEvidence: details.join(' '), ...(animation ? { resolutionAnimation: animation } : {}) };
}

function replayArrival(scene: RecordingScene, from: NativePoint, to: NativePoint, before: NativeRows, frames: readonly NativeRows[]) {
  const { body, goal } = scene;
  if (!equal(to, goal) || equal(from, goal) || !body.mask.length) return undefined;
  const pixels = body.mask.map(offset => valueAt(before, add(from, offset)));
  if (pixels.some(pixel => pixel === undefined) || body.mask.every((offset, index) => valueAt(before, add(goal, offset)) === pixels[index])) return undefined;
  return observedCompletionFrame(frames, encloseReturnRegions(box(from, body.size), [box(goal, body.size)]), frame =>
    body.mask.every((offset, index) => valueAt(frame, add(goal, offset)) === pixels[index])
    && body.mask.some((offset, index) => valueAt(frame, add(from, offset)) !== pixels[index]));
}

function sceneAtStart(observation: NativeObservation, rows: NativeRows): Scene | null {
  const scenes: Scene[] = [];
  for (const entity of observation.entities) {
    const [x, y, r, b] = entity.bbox, w = r - x + 1, h = b - y + 1;
    if (Math.min(w, h) < 2 || Math.max(w, h) > 12 || entity.area < w * h * 0.75) continue;
    const floor = rows[y]?.[x - 1];
    if (floor === undefined || floor === entity.palette_value) continue;
    for (let quantum = Math.max(w, h) + 1; quantum <= 16; quantum++) {
      const body: Body = { signature: entity.signature, start: [x, y], size: [w, h], floor, quantum, palette: entity.palette_value, mask: entity.mask };
      const goals = linkedOpenEnclosures(observation, body, quantum);
      if (goals.length !== 1) continue;
      const nodes = linkedNodes(observation, body, quantum) as Node[];
      if (!nodes.length) continue;
      const slots = linkedPhaseSlots(observation, body, true) as NativeBox[] | null;
      if (slots && slots.length >= 2 && slots.length <= 4) scenes.push({ body, goal: goals[0]!, nodes, slots });
    }
  }
  const single = scenes.filter(scene => scene.slots.length === 2);
  const candidates = single.length ? single : scenes;
  if (candidates.length !== 1) return null;
  const scene = candidates[0]!, transfers = scene.slots.length > 2 ? linkedTransfers(observation, scene.body) : [];
  if (transfers.length === 1) return { ...scene, transfer: transfers[0]! };
  return transfers.length > 1 ? { ...scene, transfers } : scene;
}

function actorPosition(observation: NativeObservation, scene: Scene): NativePoint | null {
  const actors = observation.entities.filter(entity => entity.signature === scene.body.signature);
  return actors.length === 1 ? [actors[0]!.bbox[0], actors[0]!.bbox[1]] : null;
}

type Step = { to: NativePoint; delta: NativePoint };
function candidatePaths(rows: NativeRows, scene: Scene, from: NativePoint, special: readonly NativePoint[], transit: readonly NativePoint[] = []) {
  const { body } = scene, q = body.quantum, [w, h] = body.size;
  const grid: NativePoint[] = [[0, -q], [-q, 0], [q, 0], [0, q]];
  const pending = [from], paths = new Map<string, Step[]>([[positionKey(from), []]]);
  for (const origin of pending) for (const delta of grid) {
    const to = add(origin, delta), [x, y] = to, key = positionKey(to);
    if (x < 0 || y < 0 || x + w > rows[0]!.length || y + h > rows.length || paths.has(key)) continue;
    const clear = temporalPatch(rows, to, body.size).every(row => row.every(pixel => pixel === body.floor));
    const passable = transit.some(site => equal(site, to));
    if (!clear && !passable && !special.some(site => equal(site, to))) continue;
    paths.set(key, [...paths.get(positionKey(origin))!, { to, delta }]);
    if (clear || passable) pending.push(to);
  }
  return paths;
}

function peerBounds(points: readonly NativePoint[]): NativeBox | null {
  if (!points.length) return null;
  const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}

async function proposeRecording(observation: NativeObservation, rows: NativeRows, current: Recording,
  decide: NativeProgramHandle, execution: NativeExecution | undefined, family: string): Promise<RecordedProposal | null> {
  const choice = chooseRecording(observation, rows, current);
  const from = recordingActor(observation, current.scene);
  if (!choice || !from || !observation.available_action_refs.includes(choice.command.action_ref)) return null;
  const { recording, destination } = choice, { scene } = recording;
  const ref = observation.observation_ref, mode = execution?.reasoningMode ?? 'exploration';
  const knownInteraction = choice.intent === 'commit';
  const pulseProbe = needsTransferPulse(choice) && !choice.entry;
  const shifts = recording.preparations ?? (recording.transferPlan && recording.preparation ? [recording.preparation] : []);
  const measuringShift = !recording.paths.length ? shifts.find(item => !item.event && equal(item.node.position, destination)) : undefined;
  const probing = pulseProbe || !!measuringShift && equal(choice.expected, destination);
  const facts = { routeSupported: !knownInteraction && !probing, eligibleProbe: probing, knownInteraction, mode };
  const decision = await decide.run({ situation: facts }, { signal: execution?.signal });
  const strategy = knownInteraction ? 'P02' : probing ? 'P05' : 'P07';
  if (decision.result !== strategy) return null;
  const firstMove = !current.route.length && choice.intent === 'move'
    ? compareRecordedFirstMove(rows, choice, from, observation.available_action_refs) : undefined;
  const { firstMoveReason, ...routeExplanation } = explainRecordedRoute(choice, from, firstMove);
  const preparation = recording.preparation;
  const beforeFirstCommit = !!preparation && recording.paths.length === 0;
  const auxiliary = recording.lane?.points[recording.lane.index];
  const transfer = transferForChoice(choice) ?? scene.transfer;
  const projection = choice.intent === 'move' && recording.node && recording.paths.length && !equal(choice.expected, destination)
    ? projectRecordedEffects(recording, choice.expected) : undefined;
  const explanation = explainRecording(choice, measuringShift?.block, pulseProbe, transfer, projection);
  const heldContacts = projection?.peers.filter(peer => peer.holding && !equal(peer.at, choice.expected)
    && !equal(peer.at, destination)).slice(0, 2) ?? [];
  const focus = heldContacts.length ? [
    { label: 'Next square for the controlled piece', box: box(choice.expected, scene.body.size) },
    { label: 'Contact the controlled piece is approaching', box: box(destination, scene.body.size) },
    ...heldContacts.map(peer => ({ label: 'Contact a recorded piece is expected to hold', box: box(peer.at, scene.body.size) })),
  ] : [];
  const situation = choice.entry && transfer && recording.transferPlan && equal(transfer.contact, recording.transferPlan.auxiliary.contact)
    ? 'Enter the linked frame while the other piece is expected to activate it'
    : choice.entry ? 'Step into the linked frame on the tick of the recorded activation'
    : pulseProbe ? 'Reach the linked contact and check whether it sends a pulse between the frames'
      : knownInteraction && recording.pendingPulse ? 'Record the timed pulse for the next crossing'
        : knownInteraction && !recording.paths.length && recording.preparations ? 'Record the shifts and the contact held at the end'
        : knownInteraction && beforeFirstCommit ? 'Record the shift along the route and the contact held at the end'
    : measuringShift ? 'Reach the contact linked to an obstruction and measure the shift'
    : beforeFirstCommit && !preparation.event ? 'Reach the contact linked to the solid obstruction and measure what it changes'
    : beforeFirstCommit ? 'Leave the shifted obstruction behind and reach a contact to hold'
    : knownInteraction ? 'Record the measured route that opened the passage'
    : auxiliary && recording.paths.length === scene.slots.length - 1 ? 'Cross while the other piece is expected to hold the passage open'
    : recording.node ? 'Reach another contact while checking the replayed paths'
      : 'Reach the receiver while the recorded contacts keep the passages open';
  const evidence: [string, ...string[]] = [ref, ...new Set([...recording.paths.flatMap(item => item.evidence), ...recording.evidence,
    ...Object.values(recording.controlEvidence ?? {})]
    .filter(item => item !== ref))];
  const parent = 'G_official_completion';
  const objective = { kind: 'coordinate_recorded_contributions_to_access_receiver', scope: ref.split(':revision:', 1)[0]!,
    subjects: ['carrier', 'recorded_contributions', 'open_receiver'], parentObjective: parent,
    satisfactionContract: 'official_progress_after_coordinated_replayed_contacts' };
  const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
  const id = 'recorded-replay:' + need.id, actions = [choice.command];
  return {
    status: 'proposed', kind: family, actions, needId: need.id, recordingChoice: choice,
    binding: { observation_ref: ref, level_epoch: observation.level_epoch }, steps: [{ action: choice.command, expected_after: choice.expected,
      resolutionExplanation: { ...explanation,
        choice: (() => {
          const crossingIndex = recording.route.findIndex(step => step.entry), crossing = recording.route[crossingIndex];
          const link = crossing?.entry ? transferForChoice({ ...choice, entry: crossing.entry }) : null;
          const crossingTick = recording.path.length + crossingIndex;
          const pulse = link ? recording.paths.find(path => equal(path.contact, link.contact) && path.pulse?.tick === crossingTick)?.pulse : undefined;
          const support = firstRecordedRouteSupport(recording);
          return replayChoiceRationale({ kind: 'recorded', intention: choice.intent, input: choice.command.action_ref,
            ...(choice.targets ? { targetDecision: choice.targets } : {}),
            pendingPulse: recording.pendingPulse, changed: recording.pending.length, pulseProbe, shiftBlock: measuringShift?.block,
            crossing, crossingTick, crossingDelay: crossingIndex + 1, pulse, entering: !!choice.entry,
            linkedContact: link?.contact ?? transfer?.contact, linkedFrames: transfer?.frames,
            support, contactChoice: recording.node ? recording.contactChoice : undefined,
            remaining: recording.route.length, current: from, expected: choice.expected, destination, route: recording.route, history: recording,
            projection: projection ?? projectRecordedEffects(recording, choice.expected), node: recording.node,
            controls: recording.vectors, retained: !!current.route.length,
            replayTick: recording.path.length, recordedCount: recording.paths.length, start: scene.body.start,
            receiver: scene.goal, lastTransfer: recording.lastTransfer, firstMove, pendingFirst: recording.pending[0]?.pixel },
            [...new Set([...evidence, ...(pulse ? [pulse.ref] : []), ...(support?.ref ? [support.ref] : []),
              ...(recording.lastTransfer ? [recording.lastTransfer.ref] : [])])]);
        })(),
        ...routeExplanation, why: [explanation.why, firstMoveReason].filter(Boolean).join(' '), evidence,
        ...(focus.length ? { boardFocus: focus, retainDecisionBoard: true } : {}) } }],
    sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash, instructions: decision.receipt.instructions,
      edited: 'edited' in decision.receipt && decision.receipt.edited === true, situation: facts },
    sicSituationCard: { strategy, need: 'Keep the recorded contacts active while reaching the receiver', situation, evidence, agenda: [],
      mode, triggerCard: chooseLanding, actor: box(from, scene.body.size), target: box(destination, scene.body.size),
      remote: transfer?.channel ?? peerBounds(recording.node?.peer_support ?? []), slots: scene.slots,
      ...(auxiliary ? { externalCarriers: [box(auxiliary, scene.body.size)] } : {}),
      replayActors: replaySprites(observation, recording), replaySupports: [
        ...openSupports(recording), ...(scene.transfers ?? (scene.transfer ? [scene.transfer] : [])).flatMap(link => link.frames.map(point => box(point, scene.body.size))),
      ] },
    question: { reason: situation, hypothesis_refs: evidence }, route_refs: evidence,
    compositions: [{ id, observed: false, open_question: situation, relations: ['contributes_to:' + parent] }],
    sicLocalDecision: { strategy, objective: { id, label: situation, parent }, need },
    bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: situation, preconditions: {},
      preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } },
  };
}

export function createSicVerifyRemoteReplay(family = verifyRemoteReplayId): NativeFamily<ReplayProposal> {
  const learns = family === learnRemoteReplayId;
  let state: State | null = null;
  let recording: Recording | null = null;
  let decide: NativeProgramHandle | undefined;
  return {
    id: family,
    async attachPrograms(registry) {
      decide = await registry.registerProgram(chooseLanding, {}, await landingModule());
    },
    async propose(observation, rows, _inputs, remaining, execution): Promise<ReplayProposal | null> {
      if (remaining < 1 || !controls.every(control => observation.available_action_refs.includes(control)) || observation.available_action_refs.includes('ACTION6')) return null;
      const epoch = observation.level_epoch;
      const previous = state?.epoch === epoch ? state : null;
      if (previous?.stopped || (previous?.count ?? 0) >= 72) return null;
      const running = recording?.epoch === epoch ? recording : null;
      if (running) return decide ? proposeRecording(observation, rows, running, decide, execution, family) : null;
      let scene = previous?.scene ?? sceneAtStart(observation, rows);
      if (!scene) return null;
      if (scene.slots.length > 2) {
        let current: Recording | null = null;
        if (recording?.epoch === epoch - 1 && !recording.stopped) {
          current = beginRecording(scene, epoch, recording.vectors, recording.phase, recording.evidence, rows, observation, recording.controlEvidence);
        } else if (state?.epoch === epoch - 1 && state.replay && !state.stopped && state.scene.body.quantum === scene.body.quantum) {
          const evidence = [state.phaseEvidence, ...Object.values(state.controlEvidence ?? {}), ...state.evidence]
            .filter((ref): ref is string => !!ref);
          current = beginRecording(scene, epoch, state.controls, state.replay, [...new Set(evidence)], rows, observation, state.controlEvidence);
        }
        return current && decide ? proposeRecording(observation, rows, current, decide, execution, family) : null;
      }
      const from = actorPosition(observation, scene);
      if (!from) return null;
      const firstScene = scene;
      const motion = learns && !previous ? execution?.readPriorDirectionalScene?.(prior => {
        const { body } = firstScene;
        const candidates = geometricComponents(prior).filter(part => {
          const [x, y, right, bottom] = part.bbox;
          return part.color === body.palette && right - x + 1 === body.size[0] && bottom - y + 1 === body.size[1]
            && part.mask.length === body.mask.length && part.mask.every((pixel, i) => equal(pixel, body.mask[i]!));
        });
        if (candidates.length !== 1) return null;
        const [x, y] = candidates[0]!.bbox, start: NativePoint = [x, y];
        const delta = minus(from, start);
        return Math.abs(delta[0]) + Math.abs(delta[1]) === body.quantum && (!delta[0] || !delta[1])
          && firstScene.nodes.every(node => !equal(node.position, from)) ? { start, delta } : null;
      }) : null;
      if (learns && !previous && (!motion || motion.afterRef !== observation.observation_ref || motion.levelEpoch !== epoch)) return null;
      if (motion) scene = { ...scene, body: { ...scene.body, start: motion.scene.start } };
      const local: State = previous ?? { epoch: observation.level_epoch, scene, controls: {}, tried: [], samples: [from],
        node: null, entered: [], restored: false, reversible: false, replay: null, ticks: 0, evidence: [], count: 0, stopped: false };
      if (motion) {
        local.controls = { [motion.command]: motion.scene.delta };
        local.controlEvidence = { [motion.command]: motion.afterRef };
        local.evidence = [motion.beforeRef, motion.afterRef];
        local.samples = [motion.scene.start, from];
        local.count = 1;
      }
      const nodePositions = scene.nodes.map(node => node.position);
      const special = [...nodePositions, scene.goal];
      const completed = local.replay && local.ticks >= local.samples.length - 1;
      const hold = completed && local.node && local.entered.every(change => valueAt(rows, change.pixel) === change.after) ? [local.node.position] : [];
      const paths = candidatePaths(rows, scene, from, special, hold);
      const node = local.node ?? [...scene.nodes].filter(node => paths.has(positionKey(node.position))).sort((a, b) =>
        paths.get(positionKey(a.position))!.length - paths.get(positionKey(b.position))!.length || ordinal(a.position, b.position))[0] ?? null;
      if (!node) return null;
      const contact = node.position;
      const linkedRegion = node.peer_support[0];
      const evidence: [string, ...string[]] = [observation.observation_ref, ...local.evidence.filter(ref => ref !== observation.observation_ref)];
      const mode = execution?.reasoningMode ?? 'exploration';
      let proposed: Step | null = null, replayAction: string | null = null, destination: NativePoint = contact;
      let path: Step[] = [];
      let situation = 'Test a nearby object with a visible link to a distant obstruction';
      if (local.replay) {
        destination = scene.goal;
        situation = 'Use the candidate replay to reach the open-rim destination';
        const approach: { prefix: Step[]; entry: Step }[] = [];
        const vectors = Object.values(local.controls);
        for (const [key, prefix] of paths) for (const delta of vectors) {
          const [x, y] = key.split(',').map(Number), origin = [x!, y!] as const, to = add(origin, delta);
          if (local.entered.some(change => contains(box(to, scene.body.size), change.pixel))) approach.push({ prefix, entry: { to, delta } });
        }
        approach.sort((a, b) => a.prefix.length - b.prefix.length);
        const current = approach[0];
        if (completed) {
          path = paths.get(positionKey(scene.goal)) ?? [];
          proposed = path[0] ?? current?.prefix[0] ?? current?.entry ?? null;
        }
        else if (current?.prefix.length) proposed = current.prefix[0]!;
        else {
          const offsets = vectors.flatMap(delta => {
            const to = add(from, delta), key = positionKey(to), rect = box(to, scene.body.size);
            return vectors.some(other => equal(other, minus(from, to))) && paths.get(key)?.length === 1
              && !local.entered.some(change => contains(rect, change.pixel)) ? [{ to, delta }] : [];
          }).sort((a, b) => ordinal(a.to, b.to));
          proposed = offsets[0] ?? null;
          situation = 'Make a reversible move and check whether the other piece continues replaying';
        }
      } else if (!local.entered.length) {
        path = paths.get(positionKey(contact)) ?? [];
        proposed = path[0] ?? null;
      }
      else if (!local.restored) {
        const departures = [...paths.values()].filter(route => route.length === 1 && !equal(route[0]!.to, contact)
          && temporalPatch(rows, route[0]!.to, scene.body.size).every(row => row.every(pixel => pixel === scene.body.floor)));
        proposed = departures[0]?.[0] ?? null;
        destination = proposed?.to ?? contact;
        situation = 'Leave the object to see whether the distant obstruction returns';
      } else if (!local.reversible) {
        proposed = paths.get(positionKey(contact))?.[0] ?? null;
        situation = 'Return to the object to verify that its distant effect repeats';
      } else {
        const unknown = controls.filter(input => !local.controls[input] && !local.tried.includes(positionKey(from) + ':' + input));
        if (unknown.length === 1) replayAction = unknown[0]!;
        situation = 'Test the remaining control while the distant passage is open';
      }
      const known = proposed && Object.entries(local.controls).find(([, delta]) => equal(delta, proposed!.delta))?.[0];
      const untested = !known && !replayAction
        ? controls.filter(input => !local.controls[input] && !local.tried.includes(positionKey(from) + ':' + input)) : [];
      const probe = untested[0];
      const input = known ?? replayAction ?? probe;
      if (!input) return null;
      const facts = { routeSupported: !!known, eligibleProbe: !!(replayAction || probe), knownInteraction: false, mode };
      const decision = await decide?.run({ situation: facts }, { signal: execution?.signal });
      const strategy = facts.routeSupported ? 'P07' : 'P05';
      if (decision?.result !== strategy) return null;
      const intention = replayAction ? 'replay' : known ? 'move' : 'probe';
      const expected = known && proposed ? proposed.to : null;
      const parent = 'G_official_completion', ref = observation.observation_ref;
      const objective = { kind: 'use_repeated_remote_effect_to_gain_access', scope: ref.split(':revision:', 1)[0]!,
        subjects: ['carrier', 'linked_occurrence', 'replay', 'open_receiver'], parentObjective: parent,
        satisfactionContract: 'official_progress_after_verified_replay_access' };
      const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
      const id = 'replay-access:' + need.id, action = { action_ref: input, data: {} };
      const walk: Walk[] = [], commands: typeof action[] = [];
      let origin = from;
      if (intention === 'move') for (const step of path.slice(0, Math.min(remaining, maximumCommittedActions, 72 - local.count))) {
        const input = Object.entries(local.controls).find(([, delta]) => equal(delta, step.delta))?.[0];
        if (!input || equal(step.to, contact) || equal(step.to, scene.goal)
          || !temporalPatch(rows, step.to, scene.body.size).every(row => row.every(value => value === scene.body.floor))) break;
        walk.push({ from: origin, to: step.to });
        commands.push({ action_ref: input, data: {} });
        origin = step.to;
      }
      const actions = walk.length > 1 ? commands : [action];
      const approach = !local.replay && !local.entered.length && intention === 'move' ? path.map(step => step.to) : [];
      const inputLabel = observedCommandLabel(input) ?? 'This input';
      const missingMovement = proposed
        ? `SIC still needs a command that moves the piece from ${location(from)} to ${location(proposed.to)}, the next position in this test.`
        : `SIC needs to learn another way to move the piece from ${location(from)} to work toward ${location(destination)}.`;
      const explanation = intention === 'replay' ? {
        why: 'Contact opened the distant passage, leaving it restored the obstruction, and returning opened it again. This control remains untested while the passage is open.',
        expected: 'Check whether the controlled piece returns to its start and whether a second piece begins following the earlier route.',
      } : intention === 'probe' ? {
        why: `${missingMovement} ${inputLabel} comes first among controls with unknown movement that remain untried at this position.`,
        expected: local.entered.length && !local.restored && equal(from, contact)
          ? 'Check which way the piece moves. If it leaves the contact, compare the distant patch with how it looked before contact.'
          : 'Check whether the controlled piece moves one cell and in which direction.',
        alternatives: untested.slice(1).map(action => ({
          id: observedCommandLabel(action)!,
          applicability: 'applicable', result: 'lower_priority',
          reason: `Its effect is still open here. SIC tests ${inputLabel} first in the order of unmeasured controls.`,
        })),
      } : local.replay ? {
        why: completed && local.samples.at(-1) ? `The recorded piece should now hold the contact at ${location(local.samples.at(-1)!)}. The visible footholds support the route toward the receiver at ${location(scene.goal)}.`
          : 'This move uses a tile already measured open and tests where the other piece is on its recorded route.',
        expected: 'Compare both returned positions with the forecast for this step.',
      } : !local.entered.length ? {
        why: linkedRegion
          ? `A narrow line joins the contact at ${location(contact)} to a larger patch near ${location(linkedRegion)}. That visible link suggests that standing on the contact could change the distant patch. The mapped floor gives a route to try it in ${countLabel(path.length, 'move')}.`
          : `The mapped floor gives a route to the contact at ${location(contact)} in ${countLabel(path.length, 'move')}. Reaching it tests whether contact changes the distant obstruction.`,
        expected: 'Check the controlled piece’s landing and whether reaching the contact changes the distant obstruction.',
      } : !local.restored ? {
        why: `${countLabel(local.entered.length, 'distant pixel')} changed on contact. Stepping onto clear floor separates the effect of standing on the contact from a persistent change.`,
        expected: 'Check whether the distant obstruction returns to its previous appearance after the piece leaves.',
      } : {
        why: 'The obstruction returned when the piece left. Returning to the same contact checks whether opening the passage is repeatable.',
        expected: 'The same part of the distant passage should change again when the piece returns.',
      };
      return { status: 'proposed', kind: family, actions, local: { ...local, node }, from, to: expected, intention, needId: need.id,
        ...(walk.length > 1 ? { walk } : {}),
        ...(approach.length ? { approach } : {}),
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        steps: actions.map((action, index) => {
          const landing = walk[index]?.to ?? expected;
          const remaining = approach.slice(index);
          const choice = replayChoiceRationale({ kind: 'legacy', intention, input: action.action_ref, changed: local.entered.length,
            remaining: Math.max(path.length - index, 1), current: walk[index]?.from ?? from, expected: landing, destination,
            route: path, history: { samples: local.samples, entered: local.entered, ticks: local.ticks, phaseEvidence: local.phaseEvidence },
            restored: local.restored, reversible: local.reversible, replaying: !!local.replay, completed: !!completed, untested,
            node, controls: local.controls, retained: !!local.node, start: scene.body.start, receiver: scene.goal,
            proposed: proposed?.to, replayTick: local.ticks + index + 1,
            legacyPeer: local.replay && landing ? local.samples[Math.min(local.ticks + index + 1, local.samples.length - 1)] : undefined,
            legacyOpening: local.replay && landing ? openAtLanding(local, rows, landing)?.pixel : undefined,
            candidates: scene.nodes.map(node => ({ position: node.position, moves: paths.get(positionKey(node.position))?.length ?? null })) }, evidence);
          if (landing && remaining.length) {
            const origin = walk[index]?.from ?? from;
            const question = `Does standing on the contact at ${location(contact)} change the distant obstruction${linkedRegion ? ` near ${location(linkedRegion)}` : ''}?`;
            const setup = remaining.length - 1;
            return { action, expected_after: landing, resolutionExplanation: { choice,
              why: index === 0 ? explanation.why : `The route continues toward the contact at ${location(contact)}. The planned test is ${countLabel(remaining.length, 'move')} away, including this move.`,
              expected: setup > 0
                ? `Expect the piece at ${location(landing)}. This is an approach move. The planned contact comes ${countLabel(setup, 'move')} later.`
                : `Expect the piece to stand on the contact at ${location(contact)}. Compare the distant obstruction${linkedRegion ? ` near ${location(linkedRegion)}` : ''} before and after contact.`,
              evidence, plannedTest: { question, setupCommands: setup },
              projectedPaths: { destination: `Contact at ${location(contact)}`, paths: [[origin, ...remaining]] },
            } };
          }
          const tick = local.ticks + index + 1;
          const peer = local.replay && landing ? local.samples[Math.min(tick, local.samples.length - 1)] : undefined;
          const opening = local.replay && landing ? openAtLanding(local, rows, landing) : undefined;
          const foothold = completed && landing
            ? opening ? ` This step uses the floor opened on contact near ${location(opening.pixel)}.`
              : ` This step takes the controlled piece to the foothold at ${location(landing)}.`
            : '';
          const expectedReturn = peer
            ? `The controlled piece should reach ${location(landing!)}. Check for the other piece at ${location(peer)}, its recorded position for step ${tick}.`
            : landing ? `The controlled piece should reach ${location(landing)}. ${explanation.expected}` : explanation.expected;
          return { action, expected_after: landing, resolutionExplanation: { ...explanation, choice,
            ...(foothold ? { why: explanation.why + foothold }
              : opening ? { why: `The landing uses the part of the obstruction that opened on contact, including ${location(opening.pixel)}. The visible floor supports continuing toward the receiver.` } : {}),
            expected: expectedReturn, evidence } };
        }),
        sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true,
          situation: facts },
        sicSituationCard: { strategy, need: 'Keep the distant passage open long enough to reach the receiver',
          situation, evidence, agenda: [], mode, triggerCard: chooseLanding,
          actor: box(from, scene.body.size), target: box(destination, scene.body.size), remote: peerBounds(node.peer_support), slots: scene.slots },
        question: { reason: situation, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: situation, relations: ['contributes_to:' + parent] }],
        sicLocalDecision: { strategy, objective: { id, label: situation, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: situation,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, packet, observation) {
      if (index > 0 && !isRecorded(proposal) && proposal.walk) {
        const { scene, epoch } = proposal.local, { from, to } = proposal.walk[index]!;
        const current = actorPosition(observation, scene);
        const admitted = epoch === observation.level_epoch && !!current && equal(current, from)
          && temporalPatch(packet.frame_rows, to, scene.body.size).every(row => row.every(value => value === scene.body.floor));
        return { admitted, reason: admitted ? 'replay_carrier_and_open_landing_confirmed' : 'replay_context_changed' };
      }
      const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref;
      return { admitted, reason: admitted ? 'current_replay_and_carrier_bound' : 'replay_context_changed' };
    },
    after(proposal, index, before, after, first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true, reason: 'official_boundary',
        sic_need: { id: proposal.needId, status: 'satisfied' } };
      if (isRecorded(proposal)) {
        const { recording: previous, intent } = proposal.recordingChoice;
        if (needsTransferPulse(proposal.recordingChoice)) {
          const observed = recordingActor(after, previous.scene);
          return { matched: observed && equal(observed, proposal.recordingChoice.expected) ? null : false, seal_prefix: true,
            reason: 'check_linked_activation_across_return_frames' };
        }
        const next = observeRecording(proposal.recordingChoice, after, first, second);
        const oldEffect = previous.preparation?.event, newEffect = next?.preparation?.event;
        const newShift = next?.preparations?.some((item, index) => item.event && !previous.preparations?.[index]?.event);
        const reason = !next ? 'recorded_replay_prediction_changed'
          : newShift || newEffect && !oldEffect ? 'remote_block_shift_observed'
            : newEffect?.retained && !oldEffect?.retained ? 'remote_shift_persists_after_departure'
              : intent === 'commit' && (previous.preparation || previous.preparations) ? 'rewind_restored_obstructions_and_recorded_contributions'
                : previous.paths.some(path => path.prepared?.tick === previous.path.length
                  || path.preparations?.some(event => event.tick === previous.path.length)) ? 'persistent_shift_reproduced_at_recorded_tick'
                  : 'recorded_contribution_reconciled';
        return { matched: !!next, seal_prefix: true, reason };
      }
      const { scene, node } = proposal.local, position = actorPosition(after, scene);
      const from = proposal.walk?.[index]?.from ?? proposal.from, to = proposal.walk?.[index]?.to ?? proposal.to;
      const openFloor = to && temporalPatch(second, from, scene.body.size).every(row => row.every(pixel => pixel === scene.body.floor));
      const matched = to && (!node || !equal(to, node.position)) && openFloor ? !!position && equal(position, to) : null;
      const stable = matched && index + 1 < proposal.actions.length && to
        && unchangedOutside(first, second, [box(from, scene.body.size), box(to, scene.body.size)]);
      return { matched, seal_prefix: !stable, reason: 'compare_replayed_motion_and_remote_return' };
    },
    record(before, after, command, first, second, proposal, index, frames) {
      let completion;
      if (after.levels_completed > before.levels_completed) {
        const finish = isRecorded(proposal) ? { scene: proposal.recordingChoice.recording.scene,
          from: proposal.recordingChoice.recording.path.at(-1), to: proposal.recordingChoice.expected }
          : { scene: proposal.local.scene, from: proposal.walk?.[index]?.from ?? proposal.from, to: proposal.walk?.[index]?.to ?? proposal.to };
        const witness = finish.from && finish.to ? replayArrival(finish.scene, finish.from, finish.to, first, frames) : undefined;
        if (witness) completion = { events: [], resolutionCompletion: witness,
          reviewEvidence: 'The winning animation shows the controlled piece arrive at the marked destination.' };
      }
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) return completion ?? { events: [] };
      if (isRecorded(proposal)) {
        const choice = proposal.recordingChoice, observed = observeRecording(choice, after, first, second, frames);
        const prior = choice.recording, from = prior.path.at(-1), to = observed?.path.at(-1), vector = prior.vectors[command.action_ref];
        recording = observed && choice.intent === 'move' && !choice.entry && from && to && vector && equal(add(from, vector), to)
          ? { ...observed, controlEvidence: { ...prior.controlEvidence, [command.action_ref]: after.observation_ref } }
          : observed ?? { ...prior, stopped: true };
        return completion ?? (observed ? recordingReturn(choice, observed, first, second, frames) : { events: [] });
      }
      const local = (index > 0 && state?.epoch === before.level_epoch ? state : null) ?? proposal.local;
      const from = proposal.walk?.[index]?.from ?? proposal.from, { intention } = proposal, scene = local.scene;
      const position = actorPosition(after, scene);
      const next: State = { ...local, count: local.count + 1, stopped: !position, tried: [...local.tried, positionKey(from) + ':' + command.action_ref],
        evidence: [...local.evidence.slice(-5), after.observation_ref] };
      if (!position) { state = next; return completion ?? { events: [] }; }
      let reviewEvidence = equal(position, from) ? `The controlled piece stayed at ${location(from)}.` : `The controlled piece moved to ${location(position)}.`;
      let verdict: 'supported' | 'refuted' | 'undecided' | undefined;
      let returnAnimation: ReturnType<typeof contactReturn>;
      if (intention === 'replay') {
        next.replay = command.action_ref;
        next.stopped = !equal(position, scene.body.start) || equal(position, from);
        if (!next.stopped) {
          next.phaseEvidence = after.observation_ref;
          reviewEvidence = `The controlled piece returned to its start at ${location(position)}. This shows the reset of its position. SIC still has to identify a second piece and check whether it follows the earlier route.`;
          verdict = 'undecided';
        }
      } else {
        const delta = minus(position, from), moved = delta.some(Boolean);
        if (Math.abs(delta[0]) + Math.abs(delta[1]) === scene.body.quantum && (!delta[0] || !delta[1])) {
          next.controls = { ...local.controls, [command.action_ref]: delta };
          next.controlEvidence = { ...local.controlEvidence, [command.action_ref]: after.observation_ref };
        }
        if (local.replay) {
          next.ticks = local.ticks + Number(moved);
          const at = local.samples[Math.min(next.ticks, local.samples.length - 1)]!;
          const secondary = after.entities.filter(entity => entity.signature !== scene.body.signature
            && entity.bbox[2] - entity.bbox[0] + 1 === scene.body.size[0] && entity.bbox[3] - entity.bbox[1] + 1 === scene.body.size[1]
            && entity.mask.length === scene.body.mask.length && scene.body.mask.every(([x, y], i) => x === entity.mask[i]?.[0] && y === entity.mask[i]?.[1]));
          next.stopped = secondary.some(entity => !equal([entity.bbox[0], entity.bbox[1]], at));
          if (secondary.length && !next.stopped) {
            reviewEvidence += ` The other visible piece matched the recorded position ${location(at)} for this step.`;
            const opening = moved ? openAtLanding(local, first, position) : undefined;
            if (opening && local.node && equal(at, local.node.position)) {
              reviewEvidence += ` The controlled piece entered the previously obstructed patch while the other piece stood on the contact.`;
            }
          }
          else if (next.stopped) reviewEvidence += ` A visible second piece was elsewhere than the recorded position at ${location(at)}.`;
        } else if (moved) {
          next.samples = [...local.samples, position];
          const node = local.node!;
          if (!local.entered.length && equal(position, node.position)) {
            next.entered = node.peer_support.flatMap(pixel => {
              const a = valueAt(first, pixel), b = valueAt(second, pixel);
              return a !== undefined && b !== undefined && a !== b ? [{ pixel, before: a, after: b }] : [];
            });
            next.stopped = !next.entered.length;
            verdict = next.entered.length ? 'supported' : 'refuted';
            if (next.entered.length) {
              reviewEvidence += ` On contact, ${countLabel(next.entered.length, 'pixel')} changed in the distant obstruction, including ${location(next.entered[0]!.pixel)}.`;
              returnAnimation = contactReturn(scene, node, position, next.entered, 'after', second, frames);
            } else reviewEvidence += ' The tracked pixels in the distant obstruction did not change on contact.';
          } else if (local.entered.length && equal(from, node.position) && !local.restored) {
            next.restored = local.entered.every(change => valueAt(second, change.pixel) === change.before);
            next.stopped = !next.restored;
            verdict = next.restored ? 'supported' : 'refuted';
            if (next.restored) {
              reviewEvidence += ` After departure, all ${countLabel(local.entered.length, 'tracked pixel')} returned to their appearance before contact.`;
              returnAnimation = contactReturn(scene, node, position, local.entered, 'before', second, frames);
            } else reviewEvidence += ' The distant patch did not fully return to its appearance before contact.';
          } else if (local.restored && equal(position, node.position)) {
            next.reversible = local.entered.every(change => valueAt(second, change.pixel) === change.after);
            next.stopped = !next.reversible;
            verdict = next.reversible ? 'supported' : 'refuted';
            if (next.reversible) {
              reviewEvidence += ` Returning to the contact reproduced the change at the same ${countLabel(local.entered.length, 'tracked pixel')}.`;
              returnAnimation = contactReturn(scene, node, position, local.entered, 'after', second, frames);
            } else reviewEvidence += ' Returning to the contact did not reproduce the full change in the tracked patch.';
          } else if (proposal.approach?.[index] && equal(position, proposal.approach[index]!)) {
            const remaining = proposal.approach.length - index - 1;
            if (remaining > 0) reviewEvidence += ` The planned test is still ${countLabel(remaining, 'move')} away. This move reached the next step toward the contact.`;
          }
        }
      }
      state = next;
      return completion ?? { events: [], reviewEvidence, ...(verdict ? { resolutionFinding: { verdict, observed: reviewEvidence } } : {}),
        ...(returnAnimation ? { resolutionAnimation: returnAnimation } : {}) };
    },
    state: () => ({ state, ...(recording ? { recording } : {}) }),
    restore(value: NativeRecord) {
      state = structuredClone(value.state as State | null);
      recording = structuredClone(value.recording as Recording | undefined) ?? null;
    },
  };
}
