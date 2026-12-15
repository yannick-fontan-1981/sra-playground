import { timedOperation } from './observed-timing.ts';
import { latticeChoiceRationale, type LatticeChoiceFacts } from './choice-route-rationales.ts';
import { markerStepChoiceRationale } from './choice-marker-step-rationale.ts';
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import type { NativeBox, NativeCommand, NativeFamily, NativePoint, NativeProgramHandle, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { chooseLanding, landingModule } from './highlighted-route-card.ts';
import { sicNeedId } from './need-identity.ts';
import { maximumCommittedActions } from './plan-step.ts';
import { observedCompletionFrame, observedTrackedRegions } from './completion-evidence.ts';
import { boardPixelLocation } from './public-command-label.ts';
import { colorName } from './contact-discoveries.ts';
import { assessMarkerStep, markerDirections, markerWalkMatches, nextMarkerStep, readMarkerField, readMobileMarker, retainMarkerStep,
  type MarkerField, type MarkerLeg, type MarkerStep } from './observed-marker-field.ts';
import { assessRendezvous, nextRendezvousStep, readRendezvousField, retainRendezvous,
  type RendezvousField, type RendezvousStep } from './marker-rendezvous.ts';

export const markedLatticeId = 'sic_marked_lattice';
export const verifyMarkedLatticeId = 'sic_verify_marked_lattice';
export const learnMarkedLatticeId = 'sic_learn_marked_lattice';
export const continueMarkedField = 'continue_observed_marked_field';
export const markedLatticeStrategies = {
  acquire_marked_lattice_motion: 'Test how the cursor moves on the marked surface',
  approach_unvisited_marker: 'Move toward the nearest marker still awaiting a test',
  apply_at_current_marker: 'Test the local command on the reached marker',
} as const;

type State = { epoch: number; field: NativeBox; color: number; pitch: number; markers: NativeBox[];
  at: NativePoint; visited: number[]; count: number; evidence: string[]; stopped: boolean; movements?: string[] };
type LegacyProposal = NativeProposal & { local: State; landing: NativePoint | null; walk?: MarkerLeg[]; target: number; needId: string };
type FieldProposal = NativeProposal & { field: MarkerField; step: MarkerStep; needId: string };
type PatrolProposal = NativeProposal & { patrol: RendezvousField; rendezvous: RendezvousStep; needId: string };
type Proposal = LegacyProposal | FieldProposal | PatrolProposal;
type Transfer = { completed: number; evidence: string[]; movements: string[]; preparation?: string };
const isFieldProposal = (proposal: Proposal): proposal is FieldProposal => 'field' in proposal;
const isPatrolProposal = (proposal: Proposal): proposal is PatrolProposal => 'patrol' in proposal;
const distance = ([x, y]: NativePoint, [u, v]: NativePoint) => Math.abs(x - u) + Math.abs(y - v);
const center = ([x, y, r, b]: NativeBox): NativePoint => [(x + r) / 2, (y + b) / 2];
const inside = ([x, y]: NativePoint, [l, t, r, b]: NativeBox) => l <= x && x <= r && t <= y && y <= b;
const ordered = (markers: NativeBox[], at: NativePoint) =>
  markers.map((box, i) => ({ i, at: center(box) })).sort((a, b) => distance(at, a.at) - distance(at, b.at) || a.at[1] - b.at[1] || a.at[0] - b.at[0]);
const site = ([x, y]: NativePoint) => `board position (${x}, ${y})`;
const pointBox = ([x, y]: NativePoint): NativeBox => [x, y, x, y];
const filled = (initial: readonly string[], current: readonly string[]) => initial.filter((block, i) => current[i] !== block).length;

function fieldExplanation(field: MarkerField, step: MarkerStep, landing: NativePoint | null, completedMoves = 0, evidence: readonly string[] = field.evidence) {
  const { target, markerChoice } = step;
  const { mobile } = field;
  const moves = (markerChoice?.moves ?? 0) - completedMoves;
  const remaining = moves > 0 ? ` The route to it takes ${moves} more ${moves === 1 ? 'move' : 'moves'}.` : '';
  const cycle = mobile?.cycle;
  const { mobileContact: timing, mobileSample: sample } = step;
  const contact = boardPixelLocation(...target.point);
  const firstMarker = cycle?.positions[cycle.phase] ?? mobile?.history.at(-1);
  const mobileWhy = cycle && timing
    ? `No untested fixed marker is reachable, and the counter has an empty slot. The marker repeats a ${cycle.positions.length}-turn track. SIC can ${timing.turns
      ? `reach its first available pause at ${contact} in ${timing.turns} ${timing.turns === 1 ? 'move' : 'moves'}`
      : `try contact now at ${contact}`}. The track puts the marker there before and after the press.`
    : sample ? `The counter still has an empty slot and the moving marker is the remaining candidate. SIC heads to ${boardPixelLocation(...sample.point)}, the nearest reachable position outside the recorded marker positions, in ${sample.moves} ${sample.moves === 1 ? 'move' : 'moves'}. Each step gives another observation to check for a repeating track.`
      : 'No untested fixed marker is reachable. SIC takes another step to measure the route of the moving marker.';
  const expectedMarker = timing ? ` The track puts the marker at ${boardPixelLocation(...timing.next)} on the next turn.`
    : sample && firstMarker ? ` Record the marker’s next position and compare it with its last recorded position at ${boardPixelLocation(...firstMarker)}.` : '';
  const why = field.prepared ? 'The previous activation changed the preparation indicator. Stay on this marker to see whether a second press fills a slot.'
    : step.followsMobile ? mobileWhy
      : target.kind === 'calibration' ? 'The separate control is reachable while the counter is empty. Its return can reveal a change to the controls.'
        : target.kind === 'mode' ? 'The current group has no untested reachable markers and the counter still has empty slots. Try the separate control for another group.'
          : markerChoice?.retained
            ? `SIC keeps the marker at ${site(target.point)} because it is still reachable and its effect on the counter is open.${remaining} Pressing on it can show whether a slot fills.`
            : `The marker at ${site(target.point)} has the shortest route among reachable marker tests.${remaining}${markerChoice?.tie
              ? ' Equally short routes are ordered by row and then column of the marker.' : ''} Pressing on it can show whether a slot fills.`;
  const expected = landing ? `Check that the cursor reaches ${boardPixelLocation(...landing)} and the counter keeps its current value.${expectedMarker}`
    : target.kind === 'calibration' ? 'Check for a change below the field while the markers and the counter stay as they are.'
      : target.kind === 'mode' ? 'Compare which markers are visible before and after pressing the control.'
        : 'Check whether an empty counter slot fills or a preparation indicator appears while the cursor stays on the marker.';
  const reference = field.prepared?.evidence ?? (step.followsMobile ? mobile?.cycleRef : undefined);
  const box = ([x, y]: NativePoint): NativeBox => [x, y, x + field.scene.extent - 1, y + field.scene.extent - 1];
  const focus = step.followsMobile ? [
    ...(firstMarker ? [{ label: 'Last recorded marker position', box: box(firstMarker) }] : []),
    ...(timing ? [{ label: 'Projected pause for contact', box: box(target.point) }] : []),
    ...(sample ? [{ label: 'Selected position for sampling the track', box: box(sample.point) }] : []),
  ] : [];
  const leg = step.walk?.legs[completedMoves];
  const facts: LatticeChoiceFacts = { phase: 'field', at: leg?.from ?? field.at,
    target: target.point, landing, targetKind: target.kind, prepared: !!field.prepared, markerChoice: step.markerChoice, movesCompleted: completedMoves,
    followsMobile: !!step.followsMobile, sample: step.mobileSample, cycle: field.mobile?.cycle, timing: step.mobileContact,
    history: field.mobile?.history, filled: filled(field.initialCounter, field.counter), slots: field.scene.counter.length, tried: field.tried };
  const references = [...new Set([...evidence, ...(reference ? [reference] : [])])];
  const choice = target.kind === 'marker' && !step.followsMobile
    ? markerStepChoiceRationale({ ...facts, command: (leg?.command ?? step.command).action_ref, pitch: field.scene.pitch,
      preparationSlots: field.scene.preparation?.length,
      preparation: field.prepared && field.initialPreparation ? { point: field.prepared.point,
        changed: filled(field.initialPreparation, field.prepared.values), evidence: field.prepared.evidence } : undefined }, references)
    : latticeChoiceRationale(facts, references);
  return { why, expected, choice, ...(reference ? { evidence: [...new Set([...field.evidence, reference])], primaryEvidence: reference } : {}),
    ...(focus.length ? { boardFocus: focus, retainDecisionBoard: true } : {}) };
}

function reviewMobileField(before: MarkerField, after: MarkerField, step: MarkerStep,
  result: ReturnType<typeof assessMarkerStep>, rows: NativeRows, frames: readonly NativeRows[]) {
  const learnedCycle = !before.mobile?.cycle && after.mobile?.cycle;
  if (!step.followsMobile && !learnedCycle) return {};
  if (result.kind !== 'moved' && result.kind !== 'prepared' && result.kind !== 'tested') return {};
  const visible = readMobileMarker(after.scene, rows);
  const actual = visible && visible.tag === before.mobile?.tag ? visible.at : null;
  const marker = actual ? `The moving marker was visible at ${boardPixelLocation(...actual)}.`
    : step.mobileContact && step.mobileContact.next.every((value, i) => value === after.at[i])
      ? 'The cursor covers the predicted marker square. The marker itself could not be measured separately.' : '';
  const track = learnedCycle ? `The recorded track repeated after ${learnedCycle.positions.length} turns.` : '';
  const reviewEvidence = [marker, track].filter(Boolean).join(' ');
  const box = ([x, y]: NativePoint): NativeBox => [x, y, x + after.scene.extent - 1, y + after.scene.extent - 1];
  const focus = [{ label: 'Cursor after the test', box: box(after.at) },
    ...(actual ? [{ label: 'Moving marker after the test', box: box(actual) }] : []),
    ...(result.kind === 'prepared' && after.scene.preparation?.length ? [{ label: 'Preparation indicator',
      box: encloseReturnRegions(after.scene.preparation[0]!, after.scene.preparation.slice(1)) }] : [])];
  const proof = observedTrackedRegions(frames, rows, focus);
  return { ...(reviewEvidence ? { reviewEvidence } : {}), ...(proof ? { resolutionAnimation: proof } : {}) };
}

function assessContactCompletion(proposal: Proposal, first: NativeRows, frames: readonly NativeRows[]) {
  if (isFieldProposal(proposal) || isPatrolProposal(proposal)) {
    const { scene, counter, initialCounter, at } = isFieldProposal(proposal) ? proposal.field : proposal.patrol;
    if (filled(initialCounter, counter) !== scene.counter.length - 1) return undefined;
    const step = isFieldProposal(proposal) ? proposal.step : proposal.rendezvous;
    if (step.landing) return undefined;
    const proof = observedCompletionFrame(frames, encloseReturnRegions(pointBox(at), scene.counter), rows => {
      if (isFieldProposal(proposal)) {
        const result = assessMarkerStep(proposal.field, proposal.step, first, rows);
        return result.kind === 'acquired' && filled(initialCounter, result.counter) === scene.counter.length;
      }
      const result = assessRendezvous(proposal.patrol, proposal.rendezvous, rows);
      return result.kind === 'acquired' && result.observed !== null
        && filled(initialCounter, result.observed.counter) === scene.counter.length;
    });
    return proof ? { resolutionCompletion: proof, reviewEvidence: 'The winning animation shows the last counter slot fill while the cursor is on the marker.' } : undefined;
  }
  if (proposal.landing) return undefined;
  const { local, target } = proposal;
  const otherMarkers = local.markers.filter((_, i) => target !== i);
  if (!otherMarkers.length) return undefined;
  const proof = observedCompletionFrame(frames, local.markers[target]!, rows => observed(proposal, first, rows)
    && otherMarkers.every(([l, t, r, b]) => {
      for (let y = t; y <= b; y++) for (let x = l; x <= r; x++) {
        if (first[y]?.[x] !== rows[y]?.[x]) return false;
      }
      return true;
    }));
  return proof ? { resolutionCompletion: proof, reviewEvidence: 'The winning animation shows the marker change while the cursor stays on it.' } : undefined;
}

function measure(rows: NativeRows, epoch: number): State | null {
  const parts = geometricComponents(rows);
  const fields = parts.filter(part => !part.rectangular && part.area >= rows.length * rows[0]!.length / 4);
  const candidates: State[] = [];
  for (const field of fields) {
    const [l, t, r, b] = field.bbox;
    const inner = parts.filter(part => part.rectangular && part.bbox[0] > l && part.bbox[1] > t && part.bbox[2] < r && part.bbox[3] < b);
    const dots = inner.filter(part => part.area === 1);
    if (dots.length !== 1) continue;
    const cursor = dots[0]!, at = center(cursor.bbox);
    const groups = new Map<string, NativeBox[]>();
    for (const { bbox, color, area } of inner) {
      const side = bbox[2] - bbox[0] + 1;
      if (side < 3 || side % 2 === 0 || area !== side * side) continue;
      const key = `${side}:${color}`, markers = groups.get(key) ?? [];
      markers.push(bbox);
      groups.set(key, markers);
    }
    for (const markers of groups.values()) {
      if (markers.length !== 4) continue;
      const centers = markers.map(center);
      const cols = [...new Set(centers.map(([x]) => x))], lines = [...new Set(centers.map(([, y]) => y))];
      if (cols.length !== 2 || lines.length !== 2) continue;
      const [x, y] = centers[0]!;
      const gcd = (a: number, b: number): number => b ? gcd(b, a % b) : Math.abs(a);
      const pitch = [...centers, at].flatMap(([a, b]) => [a - x, b - y]).reduce(gcd, 0);
      if (pitch <= markers[0]![2] - markers[0]![0] + 1) continue;
      candidates.push({ epoch, field: field.bbox, color: cursor.color, pitch, markers, at, visited: [],
        count: 0, evidence: [], stopped: false });
    }
  }
  return candidates.length === 1 ? candidates[0]! : null;
}

export function createSicVerifyMarkedLattice(family = verifyMarkedLatticeId): NativeFamily<Proposal> {
  const learns = family === learnMarkedLatticeId;
  let state: State | null = null;
  let measured: MarkerField | null = null;
  let patrol: RendezvousField | null = null;
  let transfer: Transfer | null = null;
  let decide: NativeProgramHandle | undefined;
  return {
    id: family,
    async attachPrograms(registry) {
      decide = await registry.registerProgram(chooseLanding, {}, await landingModule());
    },
    async proposeInSubquestion(_group, subquestion, observation, rows, inputs, remaining, execution) {
      if (subquestion !== continueMarkedField || transfer?.completed !== observation.levels_completed) return null;
      const proposal = await this.propose(observation, rows, inputs, remaining, execution);
      return proposal && (isFieldProposal(proposal) || isPatrolProposal(proposal)) ? proposal : null;
    },
    async propose(observation, rows, inputs, remaining, execution) {
      if (remaining < 1 || observation.available_action_refs.includes('ACTION6') || !inputs.some(command => command.action_ref === 'ACTION5')) return null;
      if (patrol?.epoch === observation.level_epoch) {
        const step = nextRendezvousStep(patrol, rows, inputs, remaining, observation.observation_ref);
        return step ? rendezvousProposal(observation, patrol, step, decide, execution) : null;
      }
      const current = measured?.epoch === observation.level_epoch ? measured : null;
      const previous = state?.epoch === observation.level_epoch ? state : null;
      let local = current ? null : previous ?? (learns ? null : measure(rows, observation.level_epoch));
      if (learns && !previous && !current && !transfer) {
        const motion = execution?.readPriorDirectionalScene?.(first => {
          const scene = measure(first, observation.level_epoch);
          const direction = markerDirections.find(([, dx, dy]) => {
            if (!scene) return false;
            const at: NativePoint = [scene.at[0] + dx * scene.pitch, scene.at[1] + dy * scene.pitch];
            return inside(at, scene.field) && observed({ local: scene, landing: at, target: 0 }, first, rows);
          });
          return scene && direction ? { scene, direction } : null;
        });
        if (!motion || motion.afterRef !== observation.observation_ref || motion.levelEpoch !== observation.level_epoch
          || motion.scene.direction[0] !== motion.command) return null;
        const { scene, direction: [, dx, dy] } = motion.scene;
        local = { ...scene, at: [scene.at[0] + dx * scene.pitch, scene.at[1] + dy * scene.pitch],
          evidence: [motion.beforeRef, motion.afterRef], movements: [motion.command], count: 1 };
      }
      if (!local) {
        if (!transfer || transfer.completed !== observation.levels_completed) return null;
        const field = current ?? readMarkerField(rows, observation.level_epoch, transfer.evidence, transfer.movements);
        if (field) {
          const step = nextMarkerStep(field, rows, inputs, remaining, observation.observation_ref);
          return step ? fieldProposal(observation, field, step, decide, execution) : null;
        }
        const moving = transfer.preparation ? readRendezvousField(rows, observation.level_epoch,
          [...new Set([...transfer.evidence, transfer.preparation])], transfer.movements) : null;
        const step = moving ? nextRendezvousStep(moving, rows, inputs, remaining, observation.observation_ref) : null;
        return moving && step ? rendezvousProposal(observation, moving, step, decide, execution) : null;
      }
      if (local.stopped || local.count >= 32) return null;
      const [x, y] = local.at, { pitch } = local;
      if (rows[y]?.[x] !== local.color) return null;
      const target = ordered(local.markers, local.at).find(marker => !local.visited.includes(marker.i));
      if (!target) return null;
      const onTarget = distance(local.at, target.at) === 0;
      const approach = (from: NativePoint) => markerDirections.flatMap(([action, dx, dy]) => {
        const command = inputs.find(input => input.action_ref === action);
        const landing: NativePoint = [from[0] + dx * pitch, from[1] + dy * pitch];
        return command && inside(landing, local!.field) && distance(landing, target.at) < distance(from, target.at)
          ? [{ command, landing, from }] : [];
      });
      const move = approach(local.at)[0] ?? null;
      const command: NativeCommand | null = onTarget ? inputs.find(input => input.action_ref === 'ACTION5') ?? null : move?.command ?? null;
      if (!command) return null;
      const ref = observation.observation_ref, evidence: [string, ...string[]] = [ref, ...local.evidence.filter(item => item !== ref)];
      const mode = execution?.reasoningMode ?? (onTarget ? 'exploration' : 'solving');
      const routeSupported = !onTarget && local.count > local.visited.length;
      const knownInteraction = onTarget && local.visited.length > 0;
      const facts = { routeSupported, knownInteraction, eligibleProbe: !routeSupported && !knownInteraction, mode };
      const decision = await decide?.run({ situation: facts }, { signal: execution?.signal });
      const strategy = routeSupported ? 'P07' : knownInteraction ? 'P02' : 'P05';
      if (decision?.result !== strategy) return null;
      const phase = onTarget ? 'apply_at_current_marker' : routeSupported ? 'approach_unvisited_marker' : 'acquire_marked_lattice_motion';
      const label = markedLatticeStrategies[phase], parent = 'G_official_completion';
      const goal = { kind: 'test_repeated_markers_in_reachable_order', scope: ref.split(':revision:', 1)[0]!, subjects: ['cursor_and_visible_markers'],
        parentObjective: parent, satisfactionContract: 'observe_official_progress_after_marker_contacts' };
      const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence };
      const walk: MarkerLeg[] = [];
      if (routeSupported && move) {
        let at = local.at;
        while (walk.length < Math.min(remaining, maximumCommittedActions, 32 - local.count)) {
          if (ordered(local.markers, at).find(marker => !local!.visited.includes(marker.i))?.i !== target.i) break;
          const leg = approach(at)[0];
          if (!leg || !local.movements?.includes(leg.command.action_ref)) break;
          walk.push(leg);
          at = leg.landing;
        }
      }
      const id = `marked-lattice:${need.id}`, actions = walk.length > 1 ? walk.map(step => step.command) : [command];
      return { status: 'proposed', kind: family, actions, local, target: target.i, ...(walk.length > 1 ? { walk } : {}),
        landing: onTarget ? null : move!.landing, needId: need.id,
        steps: actions.map((action, index) => {
          const landing = walk[index]?.landing ?? move?.landing;
          return { action, expected_after: walk[index]?.landing ?? null, resolutionExplanation: {
            choice: markerStepChoiceRationale({ phase: 'legacy', command: action.action_ref, pitch,
              at: walk[index]?.from ?? local.at, target: target.at, landing: onTarget ? null : landing ?? null, prepared: false,
              candidates: ordered(local.markers, walk[index]?.from ?? local.at).filter(marker => !local.visited.includes(marker.i))
                .map(marker => ({ point: marker.at, distance: distance(walk[index]?.from ?? local.at, marker.at) / pitch })),
              distanceBefore: distance(walk[index]?.from ?? local.at, target.at) / pitch,
              distanceAfter: landing ? distance(landing, target.at) / pitch : 0 }, evidence),
            why: onTarget ? `The cursor is on the untested marker at ${site(target.at)}. A press here can reveal its effect.`
              : `The marker at ${site(target.at)} is the closest one still awaiting a test. This move reduces the distance to it.`,
            expected: landing && !onTarget ? `Check that the cursor leaves its current cell and appears at ${site(landing)}.`
              : 'Check for a visible change under the cursor after pressing on the marker.',
          } };
        }),
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true,
          situation: facts },
        sicSituationCard: { strategy, need: 'Find the effect of visiting and using the marked cells', mode,
          situation: label, agenda: [], evidence, triggerCard: decision.receipt.workflow,
          cursor: [x - 1, y - 1, x + 1, y + 1], target: local.markers[target.i],
          distance: distance(local.at, target.at) / pitch },
        question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${parent}`] }],
        sicLocalDecision: { strategy, objective: { id, label, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, packet, observation) {
      if (index > 0 && isFieldProposal(proposal) && proposal.step.walk) {
        const { walk } = proposal.step, leg = walk.legs[index];
        const admitted = !!leg && proposal.field.epoch === observation.level_epoch && markerWalkMatches(proposal.field, walk, leg, packet.frame_rows);
        return { admitted, reason: admitted ? 'marked_field_walk_still_visible' : 'marked_field_walk_changed' };
      }
      if (index > 0 && !isPatrolProposal(proposal) && !isFieldProposal(proposal) && proposal.walk) {
        const { from: [x, y], landing: [nx, ny] } = proposal.walk[index]!, { local } = proposal;
        const admitted = local.epoch === observation.level_epoch && packet.frame_rows[y]?.[x] === local.color
          && packet.frame_rows[ny]?.[nx] !== local.color;
        return { admitted, reason: admitted ? 'marked_lattice_step_still_visible' : 'marked_lattice_changed' };
      }
      const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref;
      return { admitted, reason: admitted ? 'marked_lattice_bound' : 'marked_lattice_changed' };
    },
    after(proposal, index, before, after, first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true,
        reason: 'official_boundary', sic_need: { id: proposal.needId, status: 'satisfied' } };
      if (isPatrolProposal(proposal)) {
        const { patrol, rendezvous } = proposal;
        const result = assessRendezvous(patrol, rendezvous, second);
        const where = result.observed?.moving ? ` The moving marker is now at ${site(result.observed.moving)}.` : '';
        const predicted = rendezvous.timing?.markerNext, nextMarker = result.observed?.moving;
        const timing = predicted && nextMarker && (predicted[0] !== nextMarker[0] || predicted[1] !== nextMarker[1])
          ? `${result.kind === 'contradicted' ? where : ''} The cycle forecast ${site(predicted)} for this turn. SIC checks the timing again from the return.` : '';
        const observed = result.kind === 'moved' ? `The cursor reached ${site(rendezvous.landing!)} and the counter stayed the same.` + where
          : result.kind === 'acquired' ? `A counter slot filled at contact. The counter now shows ${filled(patrol.initialCounter, result.observed!.counter)} of ${patrol.scene.counter.length}.`
            : result.kind === 'prepared' ? 'One preparation indicator is active and the counter stayed the same. The next press can test whether continued contact fills a slot.'
              : result.kind === 'waited' ? 'The cursor stayed in place and the counter stayed the same.' + where
                : result.kind === 'tested' ? 'Contact left the counter unchanged and no preparation was observed.' + where
                  : 'The return did not preserve the predicted cursor and counter state. The timing needs a new check.';
        return { matched: result.kind === 'tested' ? null : result.kind !== 'contradicted', seal_prefix: true,
          reason: `marker_rendezvous_${result.kind}`, observed: observed + timing };
      }
      if (isFieldProposal(proposal)) {
        const leg = proposal.step.walk?.legs[index];
        const field = leg ? { ...proposal.field, at: leg.from } : proposal.field;
        const step = leg ? { ...proposal.step, command: leg.command, landing: leg.landing } : proposal.step;
        const result = assessMarkerStep(field, step, first, second);
        const observed = result.kind === 'moved' ? `The cursor reached ${boardPixelLocation(...step.landing!)} and the counter stayed the same.`
          : result.kind === 'blocked' ? `The cursor stayed at ${boardPixelLocation(...field.at)}. This direction is blocked from the current cell.`
            : result.kind === 'acquired' ? `A counter slot filled. The counter now shows ${filled(field.initialCounter, result.counter)} of ${field.scene.counter.length}.`
              : result.kind === 'prepared' ? 'A preparation indicator changed while the counter stayed the same. The cursor can stay here for another press.'
                : result.kind === 'calibrated' ? 'The panel below the field changed. The markers kept their positions and the counter stayed the same.'
                  : result.kind === 'mode_changed' ? 'A different arrangement of markers appeared. The counter stayed at the same value.'
                    : result.kind === 'tested' ? 'The press left the counter unchanged and showed no new preparation.'
                      : 'The return did not match the predicted cursor or counter change.';
        return { matched: result.kind === 'tested' ? null : result.kind !== 'contradicted' && result.kind !== 'blocked',
          seal_prefix: result.kind !== 'moved' || index + 1 >= proposal.actions.length, reason: `marker_field_${result.kind}`, observed };
      }
      const leg = proposal.walk?.[index];
      const matched = observed(leg ? { ...proposal, local: { ...proposal.local, at: leg.from }, landing: leg.landing } : proposal, first, second);
      const landing = leg?.landing ?? proposal.landing;
      return { matched, seal_prefix: !matched || index + 1 >= proposal.actions.length,
        reason: matched ? 'marked_lattice_return_observed' : 'marked_lattice_return_contradicted',
        observed: landing ? matched ? `The cursor moved to ${site(landing)}.` : 'The predicted cursor movement was not confirmed.'
          : matched ? describeFixedMarkerPress(proposal.local.markers[proposal.target]!, proposal.local.at,
            first, second, after.palette ?? before.palette ?? []) : 'The return did not confirm a change at the marked cell.' };
    },
    record(before, after, command, first, second, proposal, index, frames) {
      if (after.levels_completed > before.levels_completed) {
        const local = isPatrolProposal(proposal) ? proposal.patrol : isFieldProposal(proposal) ? proposal.field : proposal.local;
        const preparation = isPatrolProposal(proposal) && proposal.rendezvous.finish ? after.observation_ref
          : isFieldProposal(proposal) ? proposal.field.prepared?.evidence : undefined;
        transfer = { completed: after.levels_completed, evidence: [...local.evidence.slice(-4), after.observation_ref],
          movements: local.movements ?? [], ...(preparation ? { preparation } : {}) };
        return { events: [], ...assessContactCompletion(proposal, first, frames) };
      }
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [] };
      if (isPatrolProposal(proposal)) {
        const result = assessRendezvous(proposal.patrol, proposal.rendezvous, second);
        patrol = retainRendezvous(proposal.patrol, proposal.rendezvous, result, after.observation_ref);
        return { events: [], ...(!proposal.patrol.cycle && patrol.cycle ? {
          reviewEvidence: 'Two successive ordered tracks show the same cycle.',
        } : {}) };
      }
      if (isFieldProposal(proposal)) {
        const field = index > 0 && measured?.epoch === before.level_epoch ? measured : proposal.field;
        const leg = proposal.step.walk?.legs[index];
        const step = leg ? { ...proposal.step, command: leg.command, landing: leg.landing } : proposal.step;
        const result = assessMarkerStep(field, step, first, second);
        measured = retainMarkerStep(field, step, result, after.observation_ref, second);
        return { events: [], ...reviewMobileField(field, measured, step, result, second, frames ?? []) };
      }
      const local = (index > 0 && state?.epoch === before.level_epoch ? state : null) ?? proposal.local;
      const { target } = proposal, landing = proposal.walk?.[index]?.landing ?? proposal.landing;
      const matched = observed({ local, landing, target }, first, second);
      state = { ...local, at: landing ?? local.at, visited: matched && !landing ? [...local.visited, target] : local.visited,
        stopped: !matched, count: local.count + 1, evidence: [...local.evidence.slice(-4), after.observation_ref],
        ...(matched && landing ? { movements: [...new Set([...(local.movements ?? []), command.action_ref])] } : {}) };
      if (!matched || landing) return { events: [] };
      const box = local.markers[target]!;
      const resolutionAnimation = observedTrackedRegions(frames ?? [], second, [{ label: 'Marker before and after the press', box }]);
      return { events: [], ...(resolutionAnimation ? { resolutionAnimation } : {}) };
    },
    state: () => ({ state, measured, transfer, ...(patrol ? { patrol } : {}) }),
    restore(value: NativeRecord) {
      state = structuredClone(value.state as State | null);
      measured = structuredClone((value.measured as MarkerField | undefined) ?? null);
      patrol = structuredClone((value.patrol as RendezvousField | undefined) ?? null);
      transfer = structuredClone((value.transfer as Transfer | undefined) ?? null);
    },
  };
}

function describeFixedMarkerPress([left, top, right, bottom]: NativeBox, position: NativePoint,
  before: NativeRows, after: NativeRows, palette: readonly string[]) {
  const changes = new Map<string, { from: number; to: number; count: number }>();
  let pixels = 0;
  for (let row = top; row <= bottom; row++) for (let col = left; col <= right; col++) {
    const from = before[row]?.[col], to = after[row]?.[col];
    if (from === undefined || to === undefined || from === to) continue;
    const key = `${from},${to}`;
    const change = changes.get(key) ?? { from, to, count: 0 };
    change.count++;
    changes.set(key, change);
    pixels++;
  }
  const main = [...changes.values()].sort((a, b) => b.count - a.count)[0];
  const color = (ink: number) => colorName(ink, palette);
  const detail = main ? ` ${main.count} ${main.count === 1 ? 'pixel turned' : 'pixels turned'} from ${color(main.from)} to ${color(main.to)}.` : '';
  return `The cursor stayed at ${site(position)} and the press changed ${pixels} ${pixels === 1 ? 'pixel' : 'pixels'} of the marker.${detail} The game stayed on the same level.`;
}

function observed({ local, landing, target }: Pick<LegacyProposal, 'local' | 'landing' | 'target'>, first: NativeRows, second: NativeRows): boolean {
  const [x, y] = local.at;
  if (landing) return first[landing[1]]?.[landing[0]] !== local.color && second[landing[1]]?.[landing[0]] === local.color
    && second[y]?.[x] !== local.color;
  const [l, t, r, b] = local.markers[target]!;
  if (second[y]?.[x] !== local.color) return false;
  for (let v = t; v <= b; v++) for (let u = l; u <= r; u++) if (first[v]?.[u] !== second[v]?.[u]) return true;
  return false;
}

async function fieldProposal(observation: Parameters<NativeFamily['propose']>[0], field: MarkerField, step: MarkerStep,
  decide: NativeProgramHandle | undefined, execution: Parameters<NativeFamily['propose']>[4]): Promise<FieldProposal | null> {
  const { command, target, landing } = step, { at, scene } = field;
  const [x, y] = target.point, size = scene.extent - 1;
  const ref = observation.observation_ref;
  const cadence = step.mobileContact ? field.mobile?.cycle?.cadence?.question : undefined;
  const evidence: [string, ...string[]] = [ref, ...new Set([...field.evidence, ...(cadence ? [cadence.source] : []), ...(field.calibration ? [field.calibration] : [])]
    .filter(item => item !== ref))];
  const mode = execution?.reasoningMode ?? (landing ? 'solving' : 'exploration');
  const routeSupported = landing !== null && field.movements.includes(command.action_ref);
  const knownInteraction = false;
  const facts = { routeSupported, knownInteraction, eligibleProbe: !routeSupported, mode };
  const decision = await decide?.run({ situation: facts }, { signal: execution?.signal });
  const strategy = routeSupported ? 'P07' : 'P05';
  if (decision?.result !== strategy) return null;
  const label = field.prepared ? 'Keep the cursor on the prepared marker and test the next activation'
    : step.mobileSample ? 'Observe the moving marker to test for a repeating track'
      : step.followsMobile ? 'Approach the next observed pause of the moving marker'
      : target.kind === 'calibration' ? 'Test the distinct control while the counter is still empty'
    : target.kind === 'mode' ? 'Check whether the remaining acquisitions require a different visible group'
      : 'Approach the visible candidate and verify whether it fills the counter';
  const parent = 'G_official_completion';
  const goal = { kind: 'complete_marker_counter_across_access_modes', scope: ref.split(':revision:', 1)[0]!,
    subjects: ['controlled_cursor', 'unresolved_marker', 'acquisition_counter'], parentObjective: parent,
    satisfactionContract: 'observe_official_progress_after_marker_contacts' };
  const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence };
  const walk = step.walk?.legs;
  const id = `marked-lattice:${need.id}`, actions = walk ? walk.map(leg => leg.command) : [command];
  return { status: 'proposed', kind: verifyMarkedLatticeId, actions, field, step, needId: need.id,
    ...timedOperation(verifyMarkedLatticeId, ref, actions, cadence, !!step.mobileContact?.turns, step.cadenceUse),
    steps: walk ? walk.map((leg, index) => ({ action: leg.command, expected_after: leg.landing,
      resolutionExplanation: fieldExplanation(field, step, leg.landing, index, evidence) }))
      : [{ action: command, expected_after: landing, resolutionExplanation: fieldExplanation(field, step, landing, 0, evidence) }],
    binding: { observation_ref: ref, level_epoch: observation.level_epoch },
    sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash, instructions: decision.receipt.instructions,
      edited: 'edited' in decision.receipt && decision.receipt.edited === true, situation: facts },
    sicSituationCard: { strategy, need: 'Fill the remaining acquisition slots', mode, situation: label,
      agenda: [], evidence, triggerCard: decision.receipt.workflow, cursor: [at[0], at[1], at[0] + size, at[1] + size],
      target: target.kind === 'calibration' ? scene.calibrator : target.kind === 'mode' ? scene.control : [x, y, x + size, y + size],
      counter: scene.counter, ...(field.prepared && scene.preparation ? { preparation: scene.preparation } : {}) },
    question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
    compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${parent}`] }],
    sicLocalDecision: { strategy, objective: { id, label, parent }, need },
    bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label, preconditions: {},
      preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } },
  };
}

async function rendezvousProposal(observation: Parameters<NativeFamily['propose']>[0], patrol: RendezvousField, step: RendezvousStep,
  decide: NativeProgramHandle | undefined, execution: Parameters<NativeFamily['propose']>[4]): Promise<PatrolProposal | null> {
  const ref = observation.observation_ref;
  const cadence = step.timing ? patrol.cycle?.cadence?.question : undefined;
  const evidence: [string, ...string[]] = [ref, ...new Set([...patrol.evidence, ...(cadence ? [cadence.source] : [])].filter(value => value !== ref))];
  const mode = execution?.reasoningMode ?? (step.landing || patrol.cycle ? 'solving' : 'exploration');
  const routeSupported = !!step.landing && patrol.movements.includes(step.command.action_ref);
  const knownInteraction = step.finish === true;
  const facts = { routeSupported, knownInteraction, eligibleProbe: !routeSupported && !knownInteraction, mode };
  const decision = await decide?.run({ situation: facts }, { signal: execution?.signal });
  const strategy = routeSupported ? 'P07' : knownInteraction ? 'P02' : 'P05';
  if (decision?.result !== strategy) return null;
  const label = step.finish ? 'Complete the contact while the preparation indicator is still on'
    : step.kind === 'observe' ? 'Wait a turn to measure the next position of the moving marker'
      : step.kind === 'mobile' ? step.landing ? 'Reach the cell where the moving marker stays for two turns'
        : step.window ? 'Use the contact window predicted by the observed cycle'
          : 'Wait for the measured contact window'
      : 'Test a stationary marker for an acquisition';
  const parent = 'G_official_completion';
  const goal = { kind: 'hold_contact_until_marker_acquired', scope: ref.split(':revision:', 1)[0]!,
    subjects: ['cursor', 'visible_marker', 'preparation_indicator'], parentObjective: parent,
    satisfactionContract: 'observe_official_progress_after_marker_contacts' };
  const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence };
  const id = `marked-lattice:${need.id}`, actions = [step.command];
  const box = ([x, y]: NativePoint, radius: number): NativeBox => [x - radius, y - radius, x + radius, y + radius];
  const tail = patrol.history.at(-1);
  const turns = (count: number) => `${count} ${count === 1 ? 'turn' : 'turns'}`;
  const timing = step.timing;
  const contactWindow = timing && (timing.turns === 0
    ? `The cursor and marker are at ${site(step.target)}. The recorded cycle predicts the marker will stay there through the next turn.`
    : `The recorded cycle predicts the marker will be at ${site(step.target)} in ${turns(timing.turns)} and stay there on the following turn. The selected route reaches it in time.`);
  const comparison = timing?.fixedTurns === undefined ? ''
    : ` The nearest untested fixed marker takes ${turns(timing.fixedTurns)} to reach.`;
  const primaryEvidence = timing ? patrol.evidence.at(-1) : undefined;
  const radius = (patrol.scene.size - 1) / 2;
  const focus = [{ label: 'Projected contact square', box: box(step.target, radius) }];
  if (tail && site(tail) !== site(step.target)) focus.push({ label: 'Moving marker before the turn', box: box(tail, radius) });
  const why = step.finish ? 'The preparation indicator is still active and the cursor is in contact. Repeat the press before the contact ends.'
    : step.kind === 'observe' ? 'The recorded positions have yet to establish a cycle. Keep the cursor still for one more observation.'
      : step.kind === 'mobile' ? (contactWindow ?? `The recorded cycle predicts a pause at ${site(step.target)} that gives time for contact.`) + comparison
        : `The fixed marker at ${site(step.target)} is an available test. Check what contact does before looking for another marker.`;
  const markerForecast = timing ? `The next marker position should be ${site(timing.markerNext)}.` : 'Track the next position of the moving marker.';
  const expected = step.landing ? `Check the cursor at ${site(step.landing)}. ${markerForecast}`
    : step.finish ? 'Check whether a counter slot fills while the two pieces remain in contact.'
      : step.kind === 'observe' ? 'Record where the moving marker appears on the next turn.'
        : timing && timing.turns > 0 ? `Check that the cursor stays at ${site(step.at)}. ${markerForecast}`
          : 'Compare the preparation indicator and counter while the cursor stays over the contact site.';
  return { status: 'proposed', kind: verifyMarkedLatticeId, actions, patrol, rendezvous: step, needId: need.id,
    ...timedOperation(verifyMarkedLatticeId, ref, actions, cadence, !!step.timing?.turns, step.cadenceUse),
    steps: [{ action: step.command, expected_after: step.landing, resolutionExplanation: { why, expected,
      choice: latticeChoiceRationale({ phase: 'rendezvous', at: step.at, target: step.target, landing: step.landing, targetKind: step.kind,
        prepared: !!step.finish, cycle: patrol.cycle, history: patrol.history, timing, window: !!step.window,
        filled: filled(patrol.initialCounter, patrol.counter), slots: patrol.scene.counter.length, tried: patrol.fixedTested }, evidence),
      ...(timing ? { evidence, boardFocus: focus, retainDecisionBoard: true } : {}),
      ...(primaryEvidence ? { primaryEvidence } : {}) } }],
    binding: { observation_ref: ref, level_epoch: observation.level_epoch },
    sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
      instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true, situation: facts },
    sicSituationCard: { strategy, need: 'Keep contact long enough to acquire the marker', mode, situation: label, agenda: [], evidence,
      triggerCard: decision.receipt.workflow, cursor: box(patrol.at, 0), target: box(step.target, (patrol.scene.size - 1) / 2),
      ...(tail ? { moving: box(tail, (patrol.scene.size - 1) / 2) } : {}), preparation: patrol.scene.preparation, counter: patrol.scene.counter,
      ...(patrol.cycle ? { cycleLength: patrol.cycle.positions.length } : {}) },
    question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
    compositions: [{ id, observed: false, open_question: label, relations: ['contributes_to:' + parent] }],
    sicLocalDecision: { strategy, objective: { id, label, parent }, need },
    bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label, preconditions: {},
      preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } },
  };
}
