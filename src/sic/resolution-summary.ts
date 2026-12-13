import type { VoiceEntry } from './inner-voice.ts';
import { voiceLinks, selectionReference, type Dialogue } from './inner-voice-common.ts';
import { capturePassages } from './passage-proof.ts';
import { captureReading, type DecisionReading } from './decision-reading.ts';
import type { NativeBox, NativeProjectedMove, NativeRows } from '../logos-engine/v6-native-types.ts';
import { cropReturn, describeMeasuredPatch, encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { sicProbeReset, sicReversibleProbe, sicObservedControlRecovery, sicObservedCoverageDeadlock, sicObservedGameOver, sicObservedMotionCycle, sicObservedRecoverableSupportRoute, sicObservedTransportDeadlock,
  sicObservedUnplannedMaterialLoss, sicObservedWeightShortage } from '../logos-engine/v6-native-types.ts';
import type { ContactFinding } from './contact-discoveries.ts';
import { boardPixelLocation, publicActionLabels, stationaryInputReport } from './public-command-label.ts';
import { cropCompletionWitness, cropObservedAnimation } from './completion-evidence.ts';
import type { DirectionalReturn } from './directional-return.ts';
import type { NativeResolution, RecordedResolutionReturn, ResolutionEvidence, ResolutionEvidenceSource, ResolutionStopEvidence } from './native-resolution.ts';
import { isLevelCompletion } from './recovery.ts';
import { completedLevel, observedBoardClause, projectResolutionReasoning, type ResolutionReasoning } from './resolution-reasoning.ts';
import { action, count, noun, reference, relate, renderSentence, such, type Clause } from './reasoning-english.ts';
import { describeRecoveryReturn, type RecoveryPublicReturn, type RecoveryReturnFacts } from './recovery-return.ts';

type ReturnReview = NonNullable<import('../logos-engine/v6-native-types.ts').NativeAfterResult['returnReview']>;
export interface ResolutionRecoveryEvent {
  readonly returnReview?: ReturnReview;
  readonly returnClause?: Clause;
  readonly returnExpected?: Clause;
  readonly method: 'undo' | 'reset';
  readonly reason: string;
  readonly rationale?: string;
  readonly choice?: ResolutionEvidence['choice'];
  readonly evidence?: ResolutionEvidence['observations'];
  readonly board?: NativeRows;
  readonly resultClause?: Clause;
  readonly resultFacts?: RecoveryReturnFacts;
  readonly afterBoard?: NativeRows;
  readonly targetBoard?: NativeRows;
  readonly targetAction?: number;
}

export interface ResolutionStep {
  readonly voice?: VoiceEntry;
  readonly reading?: DecisionReading;
  readonly choice?: ResolutionEvidence['choice'];
  readonly reasoning?: ResolutionReasoning;
  readonly boardFinding?: Clause;
  readonly controlHoldingClaim?: NonNullable<NativeResolution['outcome']>['controlHoldingClaim'];
  readonly passageProof?: ReturnType<typeof capturePassages>;
  readonly controlSprites?: readonly (readonly [string, NativeRows])[];
  readonly experimentReturn?: NonNullable<NativeResolution['outcome']>['experimentReturn'];
  readonly experiment?: Omit<NonNullable<ResolutionEvidence['experiment']>, 'transferred'> & {
    readonly transferred?: readonly (import('./experiment-grammar.ts').ExperimentFact & {
      readonly source?: { readonly level: number; readonly action: number };
    })[];
  };
  readonly action: number;
  readonly latest: number;
  readonly count: number;
  readonly command: number;
  readonly title: string;
  readonly rationale?: string;
  readonly expected?: string;
  readonly plannedTest?: ResolutionEvidence['plannedTest'];
  readonly projectedPaths?: ResolutionEvidence['projectedPaths'];
  readonly decisionBoard?: { readonly rows: NativeRows; readonly origin?: readonly [number, number]; readonly focus: NonNullable<ResolutionEvidence['boardFocus']> };
  readonly measurement?: boolean;
  readonly evidence?: ResolutionEvidence['observations'];
  readonly revision?: ResolutionEvidence['revision'];
  readonly alternatives?: ResolutionEvidence['alternatives'];
  readonly execution?: ResolutionEvidence['execution'];
  readonly check?: {
    readonly reason: string | null;
    readonly matched: boolean | null;
    readonly experimentVerdict?: 'supported' | 'refuted' | 'undecided';
  };
  readonly completed?: true;
  readonly possibleWinningCondition?: string;
  readonly returnedToStart?: true;
  readonly recovery?: string;
  readonly recoveryClause?: Clause;
  readonly recoveryEvents?: readonly ResolutionRecoveryEvent[];
  readonly contactFindings?: readonly ContactFinding[];
  readonly recordedEffect?: true;
  readonly publicResponse?: true;
  readonly result: string;
  readonly proof?: { readonly action: number; readonly label: string; readonly before: NativeRows; readonly after: NativeRows | null;
    readonly beforeLabel?: string; readonly afterLabel?: string; readonly caption?: string;
    readonly focus?: ResolutionEvidence['boardFocus']; readonly projectedMove?: NativeProjectedMove };
}

export interface ResolutionLevel {
  readonly level: number;
  readonly actions: number;
  readonly decisions: number;
  readonly reasons: number;
  readonly checks: number;
  readonly contradictions: number;
  readonly completedAt?: number;
  readonly phases: readonly ResolutionStep[];
  readonly timeline: readonly ResolutionStep[];
  readonly stop?: string;
  readonly suspension?: Dialogue;
  readonly stopEvidenceAction?: number;
  readonly stopCode?: string;
  readonly stoppedAt?: { readonly action: number; readonly result: string; readonly plannedTest?: ResolutionEvidence['plannedTest'] };
  readonly repeatedReturns?: { readonly firstAction: number; readonly actions: number; readonly period: number;
    readonly setupInputs?: readonly number[] };
  readonly recentObjectives?: { readonly commands: number; readonly repeated: readonly { readonly title: string; readonly count: number }[] };
  readonly omitted: number;
}

export function resolutionExperiments(timeline: readonly ResolutionStep[]) {
  const trials = new Map<string, ResolutionStep[]>();
  for (const step of timeline) {
    if (!step.experiment) continue;
    const { id } = step.experiment;
    if (!trials.has(id)) trials.set(id, []);
    trials.get(id)!.push(step);
  }
  return [...trials.values()].map(steps => {
    const first = steps[0]!, last = steps.at(-1)!;
    const prepared = steps.filter(step => step.experiment?.phase === 'preparation' && step.check?.matched === true).length;
    return { first, last, steps, prepared, verdict: last.check?.experimentVerdict };
  });
}

export function isCompletionProof(label: string | undefined): boolean {
  return label === 'Completion animation' || label === 'Submitted arrangement' || label === 'Final board';
}

type PublicAction = { readonly sessionId: string; readonly level: number; readonly sequence: number;
  readonly command: number; readonly completed: boolean };
type UnchangedClick = { readonly family: string; readonly fingerprint: string; readonly position: string };
type Landmark = { readonly priority: number; readonly step: ResolutionStep; readonly captured?: true;
  readonly measured?: readonly string[]; readonly decided?: boolean; readonly returnIdentity?: string;
  readonly unchangedClick?: UnchangedClick };
type Recovery = { readonly text: string; readonly clause: Clause; readonly events: NonNullable<ResolutionStep['recoveryEvents']> };
type MutableLevel = { actions: number; decisions: number; reasons: number; checks: number; contradictions: number; completedAt?: number; stop?: string;
  stopEvidenceAction?: number; stopCode?: string; suspension?: Dialogue;
  lastReceipt?: { readonly returnedRef: string; readonly decisionRef: string };
  lastCommandBoard?: NativeRows; lastCommandAction?: number;
  entryBoard?: NativeRows; entryAction?: number; lastDecisionBoard?: NativeRows; lastDecisionAction?: number;
  readonly actionsByNumber: Map<number, Landmark>; readonly recoveries: Map<number, Recovery>;
  readonly recordedEffects: Map<number, { text: string; proof?: ResolutionStep['proof']; supportingObservationRef?: string }>; };

function repeatedGroupClicks(history: readonly Landmark[], index: number, revision: NonNullable<ResolutionEvidence['revision']>) {
  const tests = revision.groupTests;
  if (!tests || tests.families.length < 2 || tests.clicks > index) return '';
  const start = index - tests.clicks, nextAction = history[index]!.step.action;
  const fingerprint = history[start]?.unchangedClick?.fingerprint;
  const sites = new Set<string>();
  for (let i = start; i < index; i++) {
    const { step, unchangedClick } = history[i]!;
    if (!unchangedClick || !tests.families.includes(unchangedClick.family) || unchangedClick.fingerprint !== fingerprint
        || step.action !== nextAction - index + i) return '';
    sites.add(unchangedClick.position);
  }
  const repeats = tests.clicks - sites.size;
  if (!repeats) return '';
  const repeated = repeats === 1 ? 'One click repeated a position' : `${repeats} clicks repeated positions`;
  return ` ${repeated} already tested on this board. Every click in those approaches returned the same board and available inputs.`;
}

export function recordedExplorationOutcome(reason: string | null | undefined): string | null {
  switch (reason) {
    case 'reserved_support_formed': return 'The movable object changed into a foothold on the reserved surface cell.';
    case 'reserved_access_reached': return 'The actor used the foothold and reached the platform. The access gain is now observed.';
    case sicObservedUnplannedMaterialLoss: return 'The return consumed movable material without the planned access or another verified gain.';
    case 'actor_observed_on_trial_cell': return 'The actor was observed on the target cell.';
    case 'trial_cell_not_occupied_by_actor': return 'The actor did not occupy the target in this trial.';
    case 'control_highlight_transferred': return 'The selection highlight transferred to the other sprite.';
    case 'control_transfer_unresolved': return 'No transfer of the selection highlight was observed.';
    case 'mark_entered_and_other_cells_changed': return 'The actor entered the mark and other cells changed.';
    case 'target_displaced_by_contact': return 'The actor pushed the sprite one cell in the direction of movement.';
    case 'contact_changed_other_cells_without_entry': return 'Other cells changed while the actor stayed outside the mark.';
    case 'mark_entered_without_other_cell_changes': return 'The actor entered the mark. No other cell changed in the settled return.';
    case 'mark_not_entered_and_no_other_cell_changed': return 'The actor stayed outside the mark and no other cell changed.';
    case 'crate_displaced_by_contact': return 'The movable object moved to the projected cell after contact.';
    case 'crate_followed_retreating_actor': return 'The movable object followed the retreating actor.';
    case 'crate_formed_crossing_foothold': return 'A movable object formed a foothold on the blue surface.';
    case 'aligned_actor_reached_goal': return 'Space from the aligned foothold moved the actor onto a yellow cell.';
    case 'aligned_command_produced_visible_effect': return 'Space from the aligned foothold changed the board.';
    case 'aligned_command_produced_no_effect': return 'Space from this alignment produced no visible effect.';
    case 'no_crate_displacement_observed': return 'The movable object did not move to the projected cell.';
    case 'projected_floor_route_diverged': return 'The approach changed before the test could be completed.';
    default: return null;
  }
}

const plain = (value: string) => value.replace(/_/g, ' ').replace(/\s+/g, ' ').trim();
const maxPhases = 9;

// Normalize legacy display aliases without changing native strategy or reason identifiers.
function explanationText(value: string): string {
  return plain(value).replace(/\bcrates\b/gi, 'movable objects').replace(/\bcrate\b/gi, 'movable object');
}

const sentenceSegmenter = new Intl.Segmenter('en', { granularity: 'sentence' });

function mergeReturnSentences(texts: readonly string[]): string {
  const sentences = new Map<string, string>();
  for (const text of texts) {
    for (const { segment } of sentenceSegmenter.segment(explanationText(text))) {
      const sentence = segment.trim();
      const key = sentence.toLowerCase().replace(/[.!?]+$/, '');
      if (key && !sentences.has(key)) {
        sentences.set(key, /[.!?]$/.test(sentence) ? sentence : sentence + '.');
      }
    }
  }
  return [...sentences.values()].join(' ');
}

const checkDescriptions: Readonly<Record<string, string>> = {
  walk_confirmed: 'The actor arrived at the expected position.',
  camera_registration_ambiguous: 'SIC could not line up the old and new views well enough to track the pieces.',
  carrier_arrived_from_outside_the_observed_rails: 'A moving platform entered the visible area along a rail.',
  carrier_left_toward_unobserved_rails: 'A moving platform left the visible part of the rail.',
  camera_registered_and_new_pieces_observed: 'The view shifted and exposed pieces beyond the area SIC had seen.',
  tracked_population_preserved_across_camera_shift: 'The view shifted. SIC still found the tracked pieces in the same places on its map.',
  carrier_and_population_projection_confirmed: 'The platform and pieces were found where the plan predicted.',
  tracked_population_or_carrier_motion_refuted: 'The new view disagreed with the predicted platform motion or piece positions.',
  carrier_or_population_projection_refuted: 'The returned platform or piece positions differed from the forecast.',
  walk_observation_changed: 'The observed return interrupted the planned walk.',
  push_pose_confirmed: 'The actor reached the predicted pushing position.',
  approach_pose_confirmed: 'The actor reached the predicted approach position.',
  check_transfer_selection: 'The click selected the expected exposed member.',
  check_ordered_transfer: 'The resulting support configuration matched the transfer predicted by SRA.',
  crossing_restored_start: 'The crossing attempt returned the board to its starting arrangement.',
  slide_projection_contradicted: 'The settled positions and contacts did not match the projected slide.',
  slide_projection_refuted: 'The resting position or obstacle phase differed from the projected slide.',
  slide_projection_confirmed: 'The resting positions and obstacle state matched the projected slide.',
  piece_positions_and_matching_contacts_confirmed: 'The pieces reached their projected positions and made the expected contacts.',
  observed_joint_displacement: 'Both pieces arrived at their predicted positions.',
  gauge_increase_confirmed: 'The measured gauge increased as predicted.',
  predicted_gauge_increase_not_observed: 'The predicted change to the gauge was not observed.',
  input_left_playing_surface_unchanged: 'The playing surface stayed the same after the input.',
  input_changed_playing_surface: 'The playing surface changed after the input.',
  pressure_plate_changed_matching_passages: 'A pressure plate changed state and the associated passages changed.',
  joint_positions_or_passage_prediction_refuted: 'The returned piece positions or passage states disagreed with the forecast.',
  verify_joint_positions_and_held_passages: 'Both piece positions and the held passages matched the forecast.',
};
const milestonePriorities: Readonly<Record<string, number>> = {
  verified_transfer_preparation: 100,
  linked_passage_changed_under_complete_coverage: 104,
  passage_opened: 102,
  passage_closed: 102,
  aligned_actor_reached_goal: 99,
  crate_formed_crossing_foothold: 98,
  target_displaced_by_contact: 91,
};

function sourceAction(ref: string | undefined): string | null {
  const match = ref?.match(/:epoch:(\d+):revision:(\d+):frame:/);
  return match ? `level ${match[1]}, action ${Number(match[2]) - 1}` : null;
}

function describePressure(receipt: DirectionalReturn) {
  const trial = receipt.explorationTrial?.pressure;
  if (!trial) return null;
  const measured = receipt.nativeCheck?.reason?.match(/^pressure_(placement|contrast)_(\d+)_(\d+)_(closed|open|unresolved)_(hypothesis|supported|verified|contradicted)$/);
  const [push, pull, plate] = trial.roleRefs.map(sourceAction);
  const sources = push && pull && plate ? `Push proof from ${push}. Pull proof from ${pull}. Pressure-plate proof from ${plate}.` : '';
  if (!measured) return { sources };
  const [, kind, held, active, gate, status] = measured;
  const total = trial.plates;
  const state = gate === 'open' ? 'The door opened a visible floor passage.'
    : gate === 'closed' ? kind === 'placement' ? 'The door stayed closed.' : 'The door returned to its closed appearance.'
    : 'The new door appearance did not establish a floor passage.';
  const verdict = status === 'verified' ? 'DRM verified the rule in this circuit. The door opened with every plate active and closed with each plate omitted in turn.'
    : status === 'supported' ? 'DRM supports the rule. The door was closed for a tested subset, and it opened with all plates active. The other omission still needs a check.'
    : status === 'contradicted' ? 'DRM rejected the rule for this circuit. The door disagreed with the predicted state.'
    : 'DRM is testing whether the door opens only when all matching plates are active.';
  const title = kind === 'contrast' ? 'Test the alternate plate configuration'
    : `Check the door after placing a movable object · ${held} of ${total} held`;
  return { sources, title, result: `${held} of ${total} plates held by movable objects · ${active} of ${total} active. ${state} ${verdict}` };
}

function statedReason(receipt: DirectionalReturn, plan: NativeResolution | null): string | undefined {
  const contact = plan?.frameContact, transfer = plan?.orderedTransfer;
  const access = plan?.resourceAccess;
  if (access) {
    const source = sourceAction(access.evidence);
    const prior = source ? `At ${source}, a matching movable object changed into a foothold on the blue surface. ` : '';
    if (access.phase === 'cross') return 'The reserved foothold has formed. Follow the route to check that the actor can actually reach the other side.';
    return prior + `Reserve this movable object to access the ${access.region} platform. The projected foothold connects the actor's bank to a new walkable region on the route toward the marked destinations. `
      + (access.phase === 'reserve' ? 'Placing the object where it opens no route would consume it without advancing that objective. ' : '')
      + (access.remaining ? `The rest of that route still has ${access.remaining} projected surface cell${access.remaining === 1 ? '' : 's'} to bridge.`
        : 'The projected route beyond this crossing reaches the marked destinations.');
  }
  if (contact) {
    return `The brightest highlight suggested the active actor. The marked sprite was ${contact.distance} cell away, in the ${contact.action} direction.`;
  }
  if (transfer) {
    const reference = `The visible reference marks support ${transfer.reference} as the destination. The plan has ${transfer.remaining} ${transfer.remaining === 1 ? 'transfer' : 'transfers'} left.`;
    return plan?.resolutionEvidence?.why ? `${reference} ${plan.resolutionEvidence.why}` : reference;
  }
  if (receipt.explorationTrial?.question) {
    const sources = describePressure(receipt)?.sources;
    return sources ? `${receipt.explorationTrial.question} ${sources}` : receipt.explorationTrial.question;
  }
  if (plan?.resolutionEvidence?.why) return plan.resolutionEvidence.why;
  const context = receipt.decision?.context;
  if (context?.entryStatus && context.entryActions.length) {
    return `${plain(context.entryStatus)}. Evidence from actions ${context.entryActions.join(', ')}.`;
  }
  return undefined;
}

function boardObservation(receipt: DirectionalReturn, measurement = false): string | undefined {
  const patch = receipt.changes?.totalPixels ? describeMeasuredPatch(receipt.changes) : undefined;
  if (receipt.translation) {
    const { from, to } = receipt.translation;
    const motion = measurement ? `A visible shape moved from ${boardPixelLocation(from[0], from[1])} to ${boardPixelLocation(to[0], to[1])}.`
      : `A visible shape moved from (${from[0]}, ${from[1]}) to (${to[0]}, ${to[1]}) in board pixels.`;
    return patch ? `${motion} ${patch}` : motion;
  }
  if (receipt.stationary) {
    const [x, y] = receipt.stationary.box;
    const motion = measurement ? `The tracked shape at ${boardPixelLocation(x, y)} stayed in place.` : 'The previously tracked shape stayed in place.';
    return patch ? `${motion} ${patch}` : motion;
  }
  if (patch) return patch;
  if (receipt.publicResponse?.commandsUnchanged) {
    return stationaryInputReport(`ACTION${receipt.command}`, receipt.clickPosition);
  }
  if (receipt.changes) return 'The settled board showed no visible change.';
  return undefined;
}

const gameOverObservation = 'The game reported game over after this action.';

function explainResult(receipt: DirectionalReturn, won: boolean, measurement: boolean): string {
  const opening = receipt.contactDiscoveries?.findings[0]?.observation;
  const check = receipt.nativeCheck, reason = check?.reason;
  const measured = check?.observed ?? opening ?? recordedExplorationOutcome(reason) ?? (reason ? checkDescriptions[reason] : undefined);
  if (won) return [measured, receipt.completionEvidence?.observation,
    measured || receipt.completionEvidence ? 'The game recorded another completed level.'
      : 'The game recorded another completed level after this action. The exact winning condition is still open.',
  ].filter(Boolean).join(' ');
  if (receipt.gameOver) return [measured, gameOverObservation].filter(Boolean).join(' ');
  if (measured) return measured;
  if (receipt.restart) return 'The command returned the board to an earlier arrangement.';
  if (reason === 'official_boundary') return 'The game returned a level or state boundary.';
  return boardObservation(receipt, measurement || reason === 'observe_response_to_available_input')
    ?? 'This action has no comparable board return in the summary.';
}

function describePublicResponse(response: DirectionalReturn['publicResponse']) {
  if (!response) return;
  const labels = (commands: readonly number[]) => commands.map(id => publicActionLabels['ACTION' + id] ?? `Action ${id}`).join(', ');
  const transient = response.transient;
  const patch = transient && describeMeasuredPatch(transient.changes);
  return [response.available.length ? `${labels(response.available)} became available.` : '',
    response.unavailable.length ? `${labels(response.unavailable)} became unavailable.` : '',
    transient && patch ? `The change in animation frame ${transient.frame} was temporary. ${patch}` : ''].filter(Boolean).join(' ');
}

// A translation may account for every changed pixel, leaving no residual sample.
// Recheck both patches on both public boards. The crop assigns no role to either patch.
function translatedPatternProof(receipt: DirectionalReturn, before?: NativeRows, after?: NativeRows) {
  const shift = receipt.translation, width = before?.[0]?.length;
  if (!shift || !before || !after || !width || before.length !== after.length
      || receipt.fromLevel !== receipt.toLevel || receipt.restart || receipt.gameOver
      || before.some(row => row.length !== width) || after.some(row => row.length !== width)) return;
  const { from, to, sprite, targetBefore } = shift;
  const fits = (box: NativeBox) => box.every(Number.isInteger)
    && box[0] >= 0 && box[1] >= 0 && box[2] >= box[0] && box[3] >= box[1]
    && box[2] < width && box[3] < before.length;
  if (!fits(from) || !fits(to)) return;
  const matches = (board: NativeRows, box: NativeBox, patch: NativeRows) =>
    patch.length === box[3] - box[1] + 1 && patch.every((row, y) => row.length === box[2] - box[0] + 1
      && row.every((pixel, x) => board[box[1] + y]![box[0] + x] === pixel));
  if (!matches(before, from, sprite) || !matches(before, to, targetBefore)
      || !matches(after, to, sprite) || !matches(after, from, targetBefore)
      || matches(before, to, sprite)) return;
  const area = encloseReturnRegions(from, [to]);
  return { label: 'Pattern comparison', before: cropReturn(before, area, 1), after: cropReturn(after, area, 1) };
}

// A sprite can stay still while two indicators swap, and a coarse preview can
// miss every changed pixel. Reframe the already measured pixel sites at 1:1.
// Cell indices are not pixels. Never use a planned site or the next level.
export function recropDifference(receipt: DirectionalReturn, reasoning: ResolutionReasoning | undefined,
  crop: { before: NativeRows; after: NativeRows | null }, before?: NativeRows, after?: NativeRows,
  feedback?: ResolutionEvidence['choice']) {
  const width = before?.[0]?.length, finding = reasoning?.finding;
  if (!width || !before || !after || !receipt.changes?.totalPixels || receipt.fromLevel !== receipt.toLevel
    || receipt.restart || receipt.gameOver || !reasoning?.findingCoversObservation || !finding || !crop.after
    || before.length !== after.length || before.some(row => row.length !== width) || after.some(row => row.length !== width)
    || (!feedback && JSON.stringify(crop.before) !== JSON.stringify(crop.after))) return;
  const points: NativeBox[] = [];
  function visit(value: unknown): void {
    if (!value || typeof value !== 'object') return;
    const site = value as Record<string, unknown>;
    if (site.kind === 'site' && site.unit === 'pixel') {
      const { column, row } = site;
      if (typeof column !== 'number' || typeof row !== 'number' || !Number.isFinite(column + row)) return;
      points.push([Math.floor(column - 1), Math.floor(row - 1), Math.ceil(column - 1), Math.ceil(row - 1)]);
    } else for (const child of Object.values(value)) visit(child);
  }
  visit(finding);
  // For a positional trial, the first sprite can be a palette that stays
  // unchanged or hides the newly filled slot. Keep every measured change,
  // including the returned marks, and the clicked tile for comparison.
  if (feedback && points.length) {
    let left = width, top = before.length, right = -1, bottom = -1, changes = 0;
    for (const [y, row] of before.entries()) {
      for (const [x, ink] of row.entries()) {
        if (ink === after[y]![x]) continue;
        left = Math.min(left, x); top = Math.min(top, y);
        right = Math.max(right, x); bottom = Math.max(bottom, y);
        changes++;
      }
    }
    if (changes !== receipt.changes.totalPixels) return;
    points.push([left, top, right, bottom]);
    const tile = feedback.facts.palettePoint;
    if (Array.isArray(tile) && tile.length === 2 && tile.every(Number.isSafeInteger)) {
      points.push([tile[0], tile[1], tile[0], tile[1]]);
    }
  }
  const [first, ...others] = points;
  if (!first || !others.length) return;
  const [x, y, right, bottom] = encloseReturnRegions(first, others);
  if (x < 0 || y < 0 || right >= width || bottom >= before.length) return;
  const area: NativeBox = [Math.max(0, x - 2), Math.max(0, y - 2), Math.min(width - 1, right + 2), Math.min(before.length - 1, bottom + 2)];
  const a = cropReturn(before, area, 1), b = cropReturn(after, area, 1);
  if (!a.some((row, i) => row.some((pixel, j) => pixel !== b[i]![j]))) return;
  return { label: 'Measured area', before: a, after: b,
    caption: 'Compare the same area before and after the action. The top left is pixel (' + (area[0] + 1) + ', ' + (area[1] + 1) + ').' };
}

function summarizeReturn(receipt: DirectionalReturn, plan: NativeResolution | null, won: boolean,
  before?: NativeRows, after?: NativeRows, frames?: readonly NativeRows[], entry?: NativeRows,
  previous?: { readonly board: NativeRows; readonly returnedRef: string; readonly decisionRef: string }) {
  const { nativeCheck: check, explorationTrial: trial, decision } = receipt;
  const transfer = plan?.orderedTransfer;
  const result = check?.reason, lastStep = trial && receipt.explorationStep === trial.steps.length - 1;
  const pressure = describePressure(receipt);
  const access = plan?.resourceAccess;
  const opening = receipt.contactDiscoveries?.findings[0];
  const why = statedReason(receipt, plan);
  const checkResult = recordedExplorationOutcome(result);
  const contradicted = check?.experimentVerdict === 'refuted' || check?.matched === false && check.experimentVerdict !== 'undecided';
  const evidence = plan?.resolutionEvidence;
  const reasoning = projectResolutionReasoning(receipt, plan, won, before && after ? { before, after, frames, entry, previous } : undefined);
  const boardFinding = observedBoardClause(receipt, won);
  const title = transfer ? `Transfer the exposed member from support ${transfer.from} to support ${transfer.to}`
    : won && trial?.pressure?.kind === 'exit' ? 'Reach the destinations through the open door'
    : pressure?.title ?? (
      trial?.pressure?.kind === 'select' && trial.label.startsWith('Hold') ? 'Reuse the learned push and pull capacities'
    : result === 'crate_formed_crossing_foothold' ? 'Build a crossing with movable objects'
      : trial?.alignment?.phase === 'position' && lastStep ? 'Align the sprite with the lower foothold'
    : trial?.label ?? evidence?.purpose ?? plan?.question ?? decision?.question
    ?? (isLevelCompletion(decision?.objective) ? 'Work toward level completion' : decision?.objective)
    ?? (won ? 'Complete the level' : 'Review the command return'));
  const beginsAlignment = trial?.alignment?.phase === 'select' && why?.includes('reposition the sprite');
  const verifiedFoothold = result === 'actor_observed_on_trial_cell' && trial?.id.startsWith('test_crossing:') && !trial.alignment;
  const roleReuse = trial?.pressure?.kind === 'select' && trial.label.startsWith('Hold');
  const response = describePublicResponse(receipt.publicResponse);
  const grade = Math.max(20, won ? 110 : 0, opening ? 100 : 0, pressure?.result ? 104 : 0, roleReuse ? 98 : 0,
    receipt.gameOver || result === 'reserved_support_formed' || result === 'reserved_access_reached' || result === sicObservedUnplannedMaterialLoss ? 106 : 0,
    access?.phase === 'reserve' ? 100 : 0,
    evidence?.revision ? 100 : 0, response ? 94 : 0,
    milestonePriorities[result ?? ''] ?? 0, reasoning && (plan?.reasoningContext?.transfer || plan?.reasoningContext?.crossing) ? 107 : 0,
    check?.experimentVerdict === 'supported' ? 99 : 0,
    trial?.alignment?.phase === 'position' && lastStep ? 96 : 0,
    beginsAlignment ? 93 : 0, result === 'crate_followed_retreating_actor' && !trial?.alignment ? 90 : 0,
    verifiedFoothold ? 89 : 0, receipt.restart || result === 'crossing_restored_start' ? 105 : 0, contradicted ? 75 : 0, checkResult && lastStep ? 55 : 0,
    why ? 45 : 0, check?.matched === true ? 35 : 0);
  const manipulation = receipt.manipulation?.evidence;
  const animation = opening?.evidence;
  const transient = receipt.publicResponse?.transient;
  const transientPatch = transient?.changes.samples[0];
  const crop = decision?.sprites.find(sprite => sprite.after) ?? receipt.changes?.samples[0];
  const completion = receipt.completionEvidence;
  const transitionNotice = won && receipt.fromLevel !== receipt.toLevel && receipt.frameCount === 1
    ? 'The only returned image shows the next level.' : undefined;
  const measured = [transitionNotice, pressure?.result, check?.observed ?? opening?.observation ?? checkResult, completion?.observation, response,
    receipt.gameOver ? gameOverObservation : undefined]
    .filter((value): value is string => !!value);
  const feedback = evidence?.choice?.criterion.startsWith('feedback.') ? evidence.choice : undefined;
  const proof = completion ? { label: 'Completion animation', beforeLabel: 'Board before the winning action',
    afterLabel: 'Animation frame ' + completion.animationFrame + ' before the score changed',
    before: completion.before, after: completion.after }
    : pressure?.result && receipt.pressureProof ? { label: 'Door', ...receipt.pressureProof }
    : access && receipt.accessProof ? { label: 'Foothold and landing', ...receipt.accessProof }
    : manipulation ? { label: 'Object and actor', ...manipulation }
    : animation?.[1] && animation[2] ? { label: 'Contact cell', before: animation[1].pixels, after: animation[2].pixels }
    : transient && transientPatch ? { label: 'Observed animation', beforeLabel: 'Before the tested action',
      afterLabel: `Animation frame ${transient.frame} from the tested action`, before: transientPatch.before, after: transientPatch.after }
      : crop ? (!won && recropDifference(receipt, reasoning, crop, before, after, feedback))
        || { label: 'label' in crop ? crop.label : 'Changed area', before: crop.before, after: crop.after }
      : won ? undefined : translatedPatternProof(receipt, before, after);
  const description = pressure?.result ?? explainResult(receipt, won, evidence?.mode === 'measurement');
  return { priority: grade, why, contradicted, measured,
    checked: Boolean(check && (check.matched !== null || checkResult
      || check.experimentVerdict === 'supported' || check.experimentVerdict === 'refuted')),
    step: { action: receipt.sequence, latest: receipt.sequence, count: 1, command: receipt.command,
      title: explanationText(title), ...(why ? { rationale: explanationText(why) } : {}),
      expected: evidence?.expected ?? (plan?.frameContact ? 'Check whether the actor overlaps the mark, moves it, stays outside it or triggers another visible effect.' : undefined),
      ...(evidence?.plannedTest ? { plannedTest: evidence.plannedTest } : {}),
      ...(evidence?.experiment ? { experiment: evidence.experiment } : {}),
      ...(reasoning ? { reasoning } : {}),
      ...(evidence?.choice ? { choice: evidence.choice } : {}),
      ...(boardFinding ? { boardFinding } : {}),
      ...(evidence?.experiment && check?.experimentReturn && check.experimentReturn.experimentId === evidence.experiment.id
        && check.experimentReturn.effect === evidence.experiment.effect ? { experimentReturn: check.experimentReturn } : {}),
      ...(check?.controlHoldingClaim ? { controlHoldingClaim: check.controlHoldingClaim } : {}),
      ...(evidence?.projectedPaths ? { projectedPaths: evidence.projectedPaths } : {}),
      ...(evidence?.mode === 'measurement' ? { measurement: true } : {}),
      evidence: evidence?.observations, revision: evidence?.revision, alternatives: evidence?.alternatives, execution: evidence?.execution,
      ...(opening ? { contactFindings: receipt.contactDiscoveries!.findings.slice(0, 3) } : {}),
      ...(check && (!won || result !== 'official_boundary') ? { check: {
        matched: check.matched, reason: check.reason, experimentVerdict: check.experimentVerdict,
      } } : {}),
      ...(won ? { completed: true as const } : {}),
      ...(completion ? { possibleWinningCondition: completion.possibleCondition } : {}),
      ...(receipt.restart || result === 'crossing_restored_start' ? { returnedToStart: true as const } : {}),
      ...(response ? { publicResponse: true as const } : {}),
      result: explanationText([response, transitionNotice, description].filter(Boolean).join(' ')),
      ...(proof ? { proof: { ...proof, action: receipt.sequence } } : {}) } };
}

const recoveryCause: Readonly<Record<string, string>> = {
  [sicObservedUnplannedMaterialLoss]: 'recover the movable material and try a different approach',
  [sicObservedGameOver]: 'resume from a playable state after the game reported game over',
  [sicObservedMotionCycle]: 'leave a repeated motion cycle that had stopped making progress',
  [sicObservedWeightShortage]: 'recover the movable weight needed at the gate',
  [sicObservedCoverageDeadlock]: 'recover pieces that could no longer reach the marked positions',
  [sicObservedTransportDeadlock]: 'recover a movable piece that could no longer reach its destination',
  [sicObservedRecoverableSupportRoute]: 'try the route from the level entrance based on the observed foothold effect',
  [sicObservedControlRecovery]: 'recover the transfer layout. The current model has no route with the moved reflector and predicts one from the level entrance',
};

const stopCause: Readonly<Record<string, string>> = {
  level_action_budget: 'SIC reached the action limit for this level.',
  level_active_time_budget: 'SIC reached the active reasoning time limit for this level.',
  session_action_budget: 'SIC reached the action limit for this run.',
  no_applicable_transferred_family: 'SIC found no applicable strategy for this board.',
  observed_fatal_choices_exhausted: 'The recorded choices on this board had already led to game over.',
  no_admissible_prefix: 'SIC found no command that met its current evidence requirements.',
  ...Object.fromEntries(Object.entries(recoveryCause).map(([reason, recovery]) =>
    [reason, `SIC stopped in a state where it needed to ${recovery}.`])),
};

function sameExecution(previous: ResolutionStep, next: ResolutionStep): boolean {
  return !!previous.execution && previous.execution.id === next.execution?.id
    && previous.latest + 1 === next.action && previous.execution.index + previous.count === next.execution.index
    && previous.title === next.title && previous.check?.matched === true && next.check?.matched === true
    && !previous.check.experimentVerdict && !next.check.experimentVerdict
    && !previous.completed && !next.completed && !previous.recovery && !next.recovery
    && !previous.projectedPaths && !next.projectedPaths && !previous.decisionBoard && !next.decisionBoard
    && previous.proof?.label !== 'Observed animation' && next.proof?.label !== 'Observed animation'
    && !previous.publicResponse && !next.publicResponse
    && previous.recordedEffect === next.recordedEffect && (!next.recordedEffect || previous.result === next.result)
    && !previous.returnedToStart && !next.returnedToStart;
}

function captureDecisionBoard(rows: NativeRows, supplied: NonNullable<ResolutionEvidence['boardFocus']>): ResolutionStep['decisionBoard'] {
  const width = rows[0]?.length ?? 0;
  const focus = supplied.filter(({ box: [left, top, right, bottom] }) => left >= 0 && top >= 0
    && right < width && bottom < rows.length && left <= right && top <= bottom);
  if (!focus.length) return;
  const [l, t, r, b] = encloseReturnRegions(focus[0]!.box, focus.slice(1).map(({ box }) => box));
  const window: NativeBox = [Math.max(l - 3, 0), Math.max(t - 3, 0), Math.min(r + 3, width - 1), Math.min(b + 3, rows.length - 1)];
  if (rows.slice(window[1], window[3] + 1).some(row => row.length <= window[2])) return;
  const [left, top] = window;
  return { rows: cropReturn(rows, window, 1), origin: [left, top], focus: focus.map(({ label, box: [x, y, endX, endY] }) => ({
    label, box: [x - left, y - top, endX - left, endY - top],
  })) };
}

function selectPhases(actions: readonly Landmark[]): readonly ResolutionStep[] {
  const grouped: Landmark[] = [];
  for (const item of actions) {
    const last = grouped.at(-1);
    if (last && sameExecution(last.step, item.step)) {
      const { step } = item;
      const reasoning = last.step.reasoning && step.reasoning ? { ...last.step.reasoning, evidenceRef: step.reasoning.evidenceRef,
        finding: action('match', { subject: count('return', last.step.count + 1), object: noun('position', { modifier: 'expected', plural: true }), tense: 'past' }) } : undefined;
      grouped[grouped.length - 1] = { priority: Math.max(last.priority, item.priority), step: {
        ...last.step, latest: step.action, count: last.step.count + 1, proof: step.proof ?? last.step.proof,
        reasoning,
        result: step.recordedEffect ? step.result : 'Each command matched its expected return. Open the full timeline for the individual checks.',
      } };
    } else grouped.push(item);
  }
  const critical = grouped.filter(({ step }, index) => index === 0 || index === grouped.length - 1
    || step.completed || step.recovery || step.returnedToStart || step.revision?.action === step.action - 1
    || step.check?.matched === false || step.check?.experimentVerdict === 'refuted');
  const selected = new Set(critical);
  const ranked = grouped.filter(item => !selected.has(item)).sort((a, b) => b.priority - a.priority || a.step.action - b.step.action);
  for (const item of ranked.slice(0, Math.max(0, maxPhases - selected.size))) selected.add(item);
  return grouped.filter(item => selected.has(item)).map(item => item.step);
}

function countRecentObjectives(actions: readonly Landmark[]) {
  const recent = actions.slice(-20);
  const counts = new Map<string, number>();
  for (const action of recent) if (action.decided) {
    const title = action.step.title;
    counts.set(title, (counts.get(title) ?? 0) + 1);
  }
  const repeated = [...counts].filter(([, count]) => count > 1).sort((a, b) => b[1] - a[1])
    .slice(0, 2).map(([title, count]) => ({ title, count }));
  return repeated.length ? { commands: recent.length, repeated } : undefined;
}

function findRepeatedReturns(actions: readonly Landmark[], recoveries: ReadonlyMap<number, Recovery>): ResolutionLevel['repeatedReturns'] {
  const recent = actions.slice(-96);
  const identities = recent.map(({ step, returnIdentity }) => recoveries.has(step.action) ? undefined : returnIdentity);
  let repeated: ResolutionLevel['repeatedReturns'];
  for (let period = 1; period * 3 <= recent.length; period++) {
    if (identities.slice(-period).some(identity => identity === undefined)) break;
    let first = recent.length - period;
    while (first > 0 && identities[first - 1] !== undefined && identities[first - 1] === identities[first - 1 + period]) first--;
    const actions = recent.length - first;
    if (actions >= 3 * period && (!repeated || actions > repeated.actions)) {
      repeated = { firstAction: recent[first]!.step.action, period, actions };
    }
  }
  if (!repeated) return undefined;
  const cycle = recent.slice(-repeated.actions);
  if (cycle.some(({ step }) => !waitingForTest(step))) return repeated;
  return { ...repeated, setupInputs: [...new Set(cycle.map(({ step }) => step.command))] };
}

function waitingForTest(step: ResolutionStep | undefined) {
  const test = step?.plannedTest;
  return step?.check?.matched === true && step.check.experimentVerdict !== 'refuted'
    && !step.recovery && !step.returnedToStart && test && (test.setupCommands > 0 || test.testPending) ? test : undefined;
}

/** Keep every executed command in order. Group only consecutive, checked steps of one released plan. */
export class ResolutionHistory {
  private session: string | null = null;
  private lastAction = 0;
  private readonly levels = new Map<number, MutableLevel>();
  private readonly returnedObservations = new Map<string, { readonly level: number; readonly action: number }>();
  private readonly decisionObservations = new Map<string, { readonly level: number; readonly beforeAction: number }>();

  observe(action: PublicAction, before?: NativeRows): void {
    if (action.sessionId !== this.session) {
      this.session = action.sessionId;
      this.lastAction = 0;
      this.levels.clear();
      this.returnedObservations.clear();
      this.decisionObservations.clear();
    }
    if (action.sequence <= this.lastAction) return;
    this.lastAction = action.sequence;
    const level: MutableLevel = this.levels.get(action.level) ?? { actions: 0, decisions: 0, reasons: 0, checks: 0, contradictions: 0,
      actionsByNumber: new Map(), recoveries: new Map(), recordedEffects: new Map() };
    // Reset can arrive before the deferred projection of the first return.
    // Keep one independent reference per level, before any recovery is possible.
    if (level.actions === 0 && before?.length) {
      level.entryBoard = structuredClone(before);
      level.entryAction = action.sequence;
    }
    // Projection may be deferred until after Undo. Bind the target to the command itself.
    level.lastCommandBoard = before;
    level.lastCommandAction = action.sequence;
    level.actions++;
    level.suspension = undefined;
    level.stop = undefined;
    level.stopCode = undefined;
    level.stopEvidenceAction = undefined;
    if (action.completed) level.completedAt = action.sequence;
    this.levels.set(action.level, level);
    const step: ResolutionStep = { action: action.sequence, latest: action.sequence, command: action.command, count: 1,
      title: action.completed ? 'Complete the level' : 'Review the command return',
      result: action.completed ? 'The game recorded another completed level.' : 'This command has no retained decision or board evidence.',
      ...(action.completed ? { completed: true as const, boardFinding: completedLevel(action.level) } : {}) };
    level.actionsByNumber.set(action.sequence, { priority: action.completed ? 110 : 0, step });
  }

  recordRecovery(sessionId: string, level: number, sequence: number, method: 'undo' | 'reset', reason: string,
    choice?: ResolutionEvidence['choice'], before?: NativeRows, after?: RecoveryPublicReturn,
    trace?:readonly unknown[]): ResolutionRecoveryEvent | undefined {
    const cause = recoveryCause[reason];
    const probe=reason===sicReversibleProbe||reason===sicProbeReset;
    if (sessionId !== this.session || (!cause && !probe)) return;
    const last=probe&&trace?[...trace].reverse().find(item=>item && typeof item==='object' && 'kind' in item && item.kind==='actual_outcome') as
      {action:number;returnReview?:ReturnReview;undoReview?:{arbitration?:ReturnReview}}|undefined:undefined;
    const review=last?.action===sequence?last.returnReview??last.undoReview?.arbitration:undefined;
    const returnReview=review?.chosen===method?review:undefined;
    const searchLimit = reason === sicObservedRecoverableSupportRoute ? ' The search from the current arrangement had reached its limit.' : '';
    const restart = action(method, { subject: such('SIC'), object: method === 'undo' ? noun('command') : reference('level', level), tense: 'past' });
    const alternatives=returnReview?.options.filter(p=>p.cost!==null&&!p.missing.length);
    const chosen=alternatives?.find(p=>p.method===method);
    const other=alternatives?.filter(p=>p.method!==method).sort((a,b)=>a.cost!-b.cost!)[0];
    const price=(p:NonNullable<typeof chosen>)=>action('cost',{subject:noun(p.method==='reset'?'reset':p.method==='route'?'route':'recovery'),object:count('command',p.cost!)});
    const comparison=chosen?(other?relate('while',price(chosen),price(other)):price(chosen)):undefined;
    const clause = comparison ? relate('because',restart,comparison) : reason === sicObservedGameOver ? relate('because', restart,
      action('end', { subject: noun('game'), object: noun('trial'), tense: 'past' })) : restart;
    const record = this.levels.get(level), entries = record?.recoveries;
    const immediate = record?.lastCommandAction === sequence ? record.lastCommandBoard : undefined;
    const target = method === 'reset' ? record?.entryBoard : immediate ??
      (record?.lastDecisionAction === sequence ? record.lastDecisionBoard : undefined);
    const targetAction = method === 'reset' ? record?.entryAction : sequence;
    const returnExpected = probe ? action('match', { subject: noun('board', { modifier: 'observed' }),
      object: noun('arrangement', { modifier: method === 'reset' ? 'initial' : 'earlier', of: reference('level', level) }),
      tense: 'should' }) : undefined;
    const result = describeRecoveryReturn(method, level, before, after, target);
    const outcome=probe?renderSentence(clause):`SIC ${method === 'undo' ? 'undid the command' : 'reset the level'} to ${cause}.`;
    const event: ResolutionRecoveryEvent = { method, reason, rationale: outcome + searchLimit,
      ...(probe?{returnClause:clause,returnExpected,returnReview}:{}),
      ...(choice ? { choice } : {}), ...(before ? { board: structuredClone(before) } : {}),
      ...(result ? { resultClause: result.clause, resultFacts: result.facts, afterBoard: structuredClone(after!.frame),
        ...(target ? { targetBoard: structuredClone(target), targetAction } : {}) } : {}) };
    entries?.set(sequence, { text: outcome + searchLimit, clause,
      events: [...entries.get(sequence)?.events ?? [], event] });
    return entries ? event : undefined;
  }

  recordStop(sessionId: string, level: number, reason: string, evidence?: ResolutionStopEvidence, suspension?: Dialogue): void {
    if (suspension?.suspended && sessionId && (!this.session || this.session === sessionId) && !this.levels.has(level)) {
      this.session = sessionId;
      this.levels.set(level, {actions:0, decisions:0, reasons:0, checks:0, contradictions:0,
        actionsByNumber:new Map(), recoveries:new Map(), recordedEffects:new Map()});
    }
    const current = this.levels.get(level);
    if (sessionId !== this.session || !current || current.completedAt) return;
    current.stop = evidence?.description ?? stopCause[reason] ?? reason;
    current.stopCode = reason;
    current.suspension = suspension?.suspended ? {...suspension} : undefined;
    const lossAction = evidence?.lossAction;
    current.stopEvidenceAction = lossAction !== undefined && current.actionsByNumber.has(lossAction) ? lossAction : undefined;
  }

  capture(receipt: DirectionalReturn, plan: NativeResolution | null, before?: NativeRows, after?: NativeRows, frames?: readonly NativeRows[], voice?: VoiceEntry): void {
    const level = this.levels.get(receipt.fromLevel);
    const entry = level?.actionsByNumber.get(receipt.sequence);
    if (!level || receipt.sessionId !== this.session || !entry || entry.captured) return;
    const previous = level.lastDecisionBoard && level.lastReceipt && level.lastDecisionAction === receipt.sequence - 1
      && !level.recoveries.has(receipt.sequence - 1) ? { board: level.lastDecisionBoard, ...level.lastReceipt } : undefined;
    if (before?.length) {
      if (!level.entryBoard) { level.entryBoard = structuredClone(before); level.entryAction = receipt.sequence; }
      level.lastDecisionBoard = structuredClone(before); level.lastDecisionAction = receipt.sequence;
    }
    const observationRef = receipt.nativeCheck?.observationRef;
    if (observationRef?.startsWith(`${receipt.sessionId}:epoch:`)) {
      this.returnedObservations.set(observationRef, { level: receipt.fromLevel, action: receipt.sequence });
    }
    // A missing first board cannot be replaced by the first later capture.
    const initial = level.entryAction === level.actionsByNumber.keys().next().value &&
      level.entryAction !== undefined && level.entryAction < receipt.sequence ? level.entryBoard : undefined;
    const { priority, step, why, checked, contradicted, measured } = summarizeReturn(receipt, plan,
      level.completedAt === receipt.sequence, before, after, frames, initial, previous);
    const evidence = plan?.resolutionEvidence;
    const choiceRef = evidence?.choice?.capturedAt.observationRef;
    level.lastReceipt = choiceRef && observationRef && before?.length
      ? { decisionRef: choiceRef, returnedRef: observationRef } : undefined;
    if (choiceRef) this.decisionObservations.set(choiceRef, { level: receipt.fromLevel, beforeAction: receipt.sequence });
    const focus = evidence?.boardFocus;
    const decisionFocus = focus?.length ? focus : evidence?.choice && before?.length && before[0]?.length
      ? [{ label: 'Observed board', box: [0, 0, before[0].length - 1, before.length - 1] as const }] : undefined;
    const decisionBoard = (evidence?.choice || step.completed || evidence?.retainDecisionBoard) && before && decisionFocus
      && (evidence?.choice || !isCompletionProof(step.proof?.label)) ? captureDecisionBoard(before, decisionFocus) : undefined;
    const passageProof = capturePassages(step, receipt, before, after);
    const focusByName = (name: string) => focus?.find(region => region.label === name)?.box;
    const square = step.controlHoldingClaim && focusByName('Marked square');
    const passage = step.controlHoldingClaim && focusByName('Passage');
    const reflector = step.controlHoldingClaim?.pull && focusByName('Reflector before the move');
    const controlSprites: ResolutionStep['controlSprites'] = before && after && square && passage ? [
      ['Actor before the move', cropReturn(before, square, 1)],
      ...(reflector ? [['Reflector before the move', cropReturn(before, reflector, 1)] as const] : []),
      ['Reflector on the marked square', cropReturn(after, square, 1)],
      ['Passage after the move', cropReturn(after, passage, 1)],
    ] : undefined;
    const decided = !!(receipt.decision || plan);
    if (decided) level.decisions++;
    if (step.reasoning?.why) level.reasons++;
    if (checked) level.checks++;
    if (contradicted) level.contradictions++;
    const fingerprint = receipt.nativeCheck?.boardFingerprint;
    const returnIdentity = fingerprint && decided && !step.returnedToStart && !step.completed && (receipt.command !== 6 || receipt.clickPosition)
      ? JSON.stringify([step.title, receipt.command, receipt.clickPosition, fingerprint]) : undefined;
    const family = receipt.nativeCheck?.family;
    const unchangedClick = fingerprint && family && receipt.command === 6 && receipt.clickPosition
        && receipt.publicResponse?.commandsUnchanged && !step.returnedToStart && !step.completed
      ? { family, fingerprint, position: receipt.clickPosition.join(',') } : undefined;
    const reading = captureReading(step.choice, receipt, before, after, frames);
    const bound = voice && voice.session === receipt.sessionId && voice.level === receipt.fromLevel
      && voice.action === receipt.sequence && voice.command === receipt.command && voice.selected === selectionReference(plan)
      && voice.returned === observationRef;
    level.actionsByNumber.set(receipt.sequence, { priority, step: { ...step, ...(bound && {voice}), ...(reading && { reading }), ...(decisionBoard ? { decisionBoard } : {}),
      ...(passageProof ? { passageProof } : {}), ...(controlSprites ? { controlSprites } : {}) },
      captured: true, measured, decided, returnIdentity, unchangedClick });
  }

  recordEffects(sessionId: string, returns: readonly RecordedResolutionReturn[], animation?: {
    readonly action: number; readonly before: NativeRows; readonly frames: readonly NativeRows[]; readonly settled?: NativeRows;
  }): void {
    if (sessionId !== this.session) return;
    for (const { level, action, effect, observationRef, completion, animation: observed } of returns) {
      const current = this.levels.get(level);
      if (current?.actionsByNumber.has(action) && !current.recordedEffects.has(action)) {
        if (observationRef?.startsWith(`${sessionId}:epoch:`)) this.returnedObservations.set(observationRef, { level, action });
        const proof = animation?.action === action ? (completion && current.completedAt === action
          ? cropCompletionWitness(completion, animation.before, animation.frames)
          : observed ? cropObservedAnimation(observed, animation.before, animation.frames, animation.settled) : undefined) : undefined;
        const supportingObservationRef = current.completedAt === action
          ? completion?.supportingObservationRef : observed?.supportingObservationRef;
        current.recordedEffects.set(action, { text: effect, ...(proof ? { proof: { action, ...proof } } : {}),
          ...(supportingObservationRef ? { supportingObservationRef } : {}) });
      }
    }
  }

  within(sessionId: string | null | undefined): readonly ResolutionLevel[] {
    if (!sessionId || sessionId !== this.session) return [];
    const resolveSource = (source: ResolutionEvidenceSource, action: number): ResolutionEvidenceSource => {
      if (!source.observationRef) return source;
      const known = this.returnedObservations.get(source.observationRef);
      const proof = { observationRef: source.observationRef, ...(source.primary ? { primary: true as const } : {}), ...(source.supportsReturn ? { supportsReturn: true as const } : {}) };
      if (known && known.action < action) return { ...known, ...proof };
      const before = this.decisionObservations.get(source.observationRef);
      return before && before.beforeAction <= action ? { ...before, ...proof, action: null }
        : { level: source.level, ...proof, action: null };
    };
    const resolveVoice = voiceLinks([...this.levels.values()].flatMap(record =>
      [...record.actionsByNumber.values()].map(item => item.step)));
    return [...this.levels].map(([level, record]) => {
      const history = [...record.actionsByNumber.values()];
      const entries = history.map(({ step: original, priority, measured }, index) => {
        const captured = original.voice ? {...original, voice:resolveVoice(original.voice)} : original;
        const effect = record.recordedEffects.get(captured.action);
        const evidence = new Map<string, ResolutionEvidenceSource>();
        for (const source of captured.evidence ?? []) {
          const resolved = resolveSource(source, captured.action), key = `${resolved.level}:${resolved.action}:${resolved.beforeAction ?? resolved.observationRef ?? ''}`;
          if (!evidence.has(key) || resolved.primary) evidence.set(key, resolved);
        }
        const support = effect?.supportingObservationRef && this.returnedObservations.get(effect.supportingObservationRef);
        if (support && support.level === level && support.action < captured.action) {
          const key = `${support.level}:${support.action}`;
          const primary = evidence.get(key)?.primary || ![...evidence.values()].some(source => source.primary);
          evidence.set(key, { ...support, supportsReturn: true, ...(primary ? { primary: true as const } : {}) });
        }
        const revision = captured.revision;
        const transferred = captured.experiment?.transferred?.map(fact => {
          const known = this.returnedObservations.get(fact.evidence);
          return known && known.action < captured.action && known.level < level ? { ...fact, source: known } : fact;
        });
        const step = evidence.size || revision || transferred ? { ...captured,
          ...(evidence.size ? { evidence: [...evidence.values()] } : {}),
          ...(transferred ? { experiment: { ...captured.experiment!, transferred } } : {}),
          ...(revision ? { revision: { explanation: revision.explanation + repeatedGroupClicks(history, index, revision),
            ...(revision.openQuestion ? { openQuestion: revision.openQuestion } : {}),
            ...resolveSource(revision, captured.action) } } : {}),
        } : captured;
        const recovered = record.recoveries.get(step.action);
        const recovery = recovered && { recovery: recovered.text, recoveryClause: recovered.clause,
          recoveryEvents: recovered.events.map(event => ({ ...event, ...(event.choice ? { evidence: event.choice.evidence.map(observationRef => {
            const epoch = /:epoch:(\d+):/.exec(observationRef);
            return resolveSource({ observationRef, level: epoch ? Number(epoch[1]) : level, action: null }, step.action + 1);
          }) } : {}) })) };
        if (!effect) return { priority, step: recovery ? { ...step, ...recovery } : step };
        const texts = [...(measured ?? []), effect.text];
        if (step.completed) texts.push('The game recorded another completed level.');
        return { priority: Math.max(priority, effect.proof ? 101 : 82), step: { ...step,
          ...recovery,
          ...(effect.proof ? { proof: effect.proof, ...(step.completed && !step.choice ? { decisionBoard: undefined } : {}) } : {}),
          recordedEffect: true as const,
          result: mergeReturnSentences(texts),
        } };
      });
      const { actions, decisions, reasons, checks, contradictions, completedAt, stop, stopCode, stopEvidenceAction } = record;
      const recentObjectives = stop ? countRecentObjectives(history) : undefined;
      const last = stop && history.at(-1)?.captured ? entries.at(-1)?.step : undefined;
      const plannedTest = waitingForTest(last);
      const stoppedAt = last ? { action: last.action, result: last.result, ...(plannedTest ? { plannedTest } : {}) } : undefined;
      const repeatedReturns = stop ? findRepeatedReturns(history, record.recoveries) : undefined;
      return { level, actions, decisions, reasons, checks, contradictions, completedAt, stop, stopCode, stopEvidenceAction, stoppedAt, repeatedReturns, recentObjectives,
        ...(record.suspension && {suspension:record.suspension}),
        phases: selectPhases(entries), timeline: entries.map(item => item.step), omitted: actions - decisions };
    });
  }
}
