import type { NativeRows } from '../logos-engine/v6-native-types.ts';
import { sicObservedUnplannedMaterialLoss } from '../logos-engine/v6-native-types.ts';
import type { DirectionalReturn } from './directional-return.ts';
import type { NativeResolution } from './native-resolution.ts';
import { isLevelCompletion } from './recovery.ts';

export interface ResolutionStep {
  readonly action: number;
  readonly latest: number;
  readonly count: number;
  readonly command: number;
  readonly title: string;
  readonly rationale?: string;
  readonly result: string;
  readonly proof?: { readonly action: number; readonly label: string; readonly before: NativeRows; readonly after: NativeRows | null };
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
  readonly omitted: number;
}

type PublicAction = { readonly sessionId: string; readonly level: number; readonly sequence: number;
  readonly command: number; readonly completed: boolean };
type Landmark = { readonly priority: number; readonly step: ResolutionStep };
type MutableLevel = { actions: number; decisions: number; reasons: number; checks: number; contradictions: number; completedAt?: number;
  readonly landmarks: Map<string, Landmark>; readonly recoveries: Map<number, string>; first?: Landmark; lastProjected: number };

export function recordedExplorationOutcome(reason: string | null | undefined): string | null {
  switch (reason) {
    case 'reserved_support_formed': return 'The crate changed into the predicted foothold at the reserved water cell.';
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
    case 'crate_displaced_by_contact': return 'The crate moved to the projected cell after contact.';
    case 'crate_followed_retreating_actor': return 'The crate followed the retreating actor.';
    case 'crate_formed_crossing_foothold': return 'A crate formed a foothold in the blue area.';
    case 'aligned_actor_reached_goal': return 'Space from the aligned foothold moved the actor onto a yellow cell.';
    case 'aligned_command_produced_visible_effect': return 'Space from the aligned foothold changed the board.';
    case 'aligned_command_produced_no_effect': return 'Space from this alignment produced no visible effect.';
    case 'no_crate_displacement_observed': return 'The crate did not move to the projected cell.';
    case 'projected_floor_route_diverged': return 'The approach changed before the test could be completed.';
    default: return null;
  }
}

const plain = (value: string) => value.replace(/_/g, ' ').replace(/\s+/g, ' ').trim();
const maxPhases = 9;
const checkDescriptions: Readonly<Record<string, string>> = {
  walk_confirmed: 'The actor arrived at the expected position.',
  walk_observation_changed: 'The returned position differed from the planned walk.',
  push_pose_confirmed: 'The actor reached the predicted pushing position.',
  approach_pose_confirmed: 'The actor reached the predicted approach position.',
  check_transfer_selection: 'The click selected the expected exposed member.',
  check_ordered_transfer: 'The resulting support configuration matched the transfer predicted by SRA.',
};
const milestonePriorities: Readonly<Record<string, number>> = {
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
    : `Check the door after crate placement · ${held} of ${total} held`;
  return { sources, title, result: `${held} of ${total} plates held by crates · ${active} of ${total} active. ${state} ${verdict}`,
    key: `pressure:${kind}:${held}:${active}:${gate}:${status}` };
}

function statedReason(receipt: DirectionalReturn, plan: NativeResolution | null): string | undefined {
  const contact = plan?.frameContact, transfer = plan?.orderedTransfer;
  const access = plan?.resourceAccess;
  if (access) {
    const source = sourceAction(access.evidence);
    const prior = source ? `At ${source}, a matching crate changed into a foothold in water. ` : '';
    if (access.phase === 'cross') return 'The reserved foothold has formed. Follow the route to check that the actor can actually reach the other side.';
    return prior + `Use this crate for the ${access.region} platform. The projected foothold connects the actor's bank to a new walkable region on the route toward the marked destinations. `
      + (access.phase === 'reserve' ? 'Placing the crate where it opens no route would consume it without advancing that objective. ' : '')
      + (access.remaining ? `The rest of that route still has ${access.remaining} projected water cell${access.remaining === 1 ? '' : 's'} to bridge.`
        : 'The projected route beyond this crossing reaches the marked destinations.');
  }
  if (contact) {
    return `The brightest highlight suggested the active actor. The marked sprite was ${contact.distance} cell away, in the ${contact.action} direction.`;
  }
  if (transfer) {
    return `The visible reference marks support ${transfer.reference} as the target. SRA planned this transfer first in a sequence of ${transfer.remaining}.`;
  }
  if (receipt.explorationTrial?.question) {
    const sources = describePressure(receipt)?.sources;
    return sources ? `${receipt.explorationTrial.question} ${sources}` : receipt.explorationTrial.question;
  }
  const context = receipt.decision?.context, card = receipt.decision?.situationCard;
  if (context?.entryStatus && context.entryActions.length) {
    return `${plain(context.entryStatus)}. Evidence from actions ${context.entryActions.join(', ')}.`;
  }
  if (card?.predictionSupport?.actions.length) {
    const { compatibleRelations, actions } = card.predictionSupport;
    return `SRA cited ${compatibleRelations} compatible relations from actions ${actions.join(', ')}.`;
  }
  return undefined;
}

function explainResult(receipt: DirectionalReturn, won: boolean): string {
  if (won) return 'The game increased the number of completed levels.';
  const opening = receipt.contactDiscoveries?.findings[0]?.observation;
  if (opening) return opening;
  if (receipt.restart) return 'The game returned to an earlier board after this command.';
  const check = receipt.nativeCheck, reason = check?.reason;
  const observed = recordedExplorationOutcome(reason);
  if (observed) return observed;
  if (reason === 'official_boundary') return 'The game returned a level or state boundary.';
  if (reason && (check?.matched === true || reason === 'walk_observation_changed') && checkDescriptions[reason]) return checkDescriptions[reason]!;
  if (check?.matched === true) return `The native check matched${reason ? ` · ${plain(reason)}` : ''}.`;
  if (check?.matched === false) return `The native check differed from the prediction${reason ? ` · ${plain(reason)}` : ''}.`;
  if (receipt.changes?.totalPixels) return `The settled board changed in ${receipt.changes.totalPixels} pixels.`;
  if (receipt.changes) return 'The settled board showed no visible change.';
  return 'A command return was recorded.';
}

function summarizeReturn(receipt: DirectionalReturn, plan: NativeResolution | null, won: boolean) {
  const { nativeCheck: check, explorationTrial: trial, decision } = receipt;
  const transfer = plan?.orderedTransfer;
  const result = check?.reason, lastStep = trial && receipt.explorationStep === trial.steps.length - 1;
  const pressure = describePressure(receipt);
  const access = plan?.resourceAccess;
  const opening = receipt.contactDiscoveries?.findings[0];
  const why = statedReason(receipt, plan);
  const checkResult = recordedExplorationOutcome(result);
  const title = transfer ? `${won ? 'Complete the level with a transfer' : 'Transfer the exposed member'} from support ${transfer.from} to support ${transfer.to}`
    : won ? trial?.pressure?.kind === 'exit' ? 'Reach the destinations through the open door' : 'Complete the level'
    : pressure?.title ?? (
      trial?.pressure?.kind === 'select' && trial.label.startsWith('Hold') ? 'Reuse the learned push and pull capacities'
    : result === 'crate_formed_crossing_foothold' ? 'Build the crossing with crate footholds'
      : trial?.alignment?.phase === 'position' && lastStep ? 'Align the sprite with the lower foothold'
    : trial?.label ?? plan?.question ?? decision?.question
    ?? (isLevelCompletion(decision?.objective) ? 'Work toward level completion' : decision?.objective) ?? 'Review the command return');
  const beginsAlignment = trial?.alignment?.phase === 'select' && why?.includes('reposition the sprite');
  const verifiedFoothold = result === 'actor_observed_on_trial_cell' && trial?.id.startsWith('test_crossing:') && !trial.alignment;
  const roleReuse = trial?.pressure?.kind === 'select' && trial.label.startsWith('Hold');
  const keyAccess = access && `access:${access.phase}:${access.footing.join(',')}`;
  const grade = Math.max(20, won ? 110 : 0, opening ? 100 : 0, pressure?.result ? 104 : 0, roleReuse ? 98 : 0,
    result === 'reserved_support_formed' || result === 'reserved_access_reached' || result === sicObservedUnplannedMaterialLoss ? 106 : 0,
    access?.phase === 'reserve' ? 100 : 0,
    milestonePriorities[result ?? ''] ?? 0,
    trial?.alignment?.phase === 'position' && lastStep ? 96 : 0,
    beginsAlignment ? 93 : 0, result === 'crate_followed_retreating_actor' && !trial?.alignment ? 90 : 0,
    verifiedFoothold ? 89 : 0, receipt.restart ? 84 : 0, check?.matched === false ? 75 : 0, checkResult && lastStep ? 55 : 0,
    why ? 45 : 0, check?.matched === true ? 35 : 0);
  const manipulation = receipt.manipulation?.evidence;
  const animation = opening?.evidence;
  const crop = decision?.sprites.find(sprite => sprite.after) ?? receipt.changes?.samples[0];
  const proof = pressure?.result && receipt.pressureProof ? { label: 'Door', ...receipt.pressureProof }
    : access && receipt.accessProof ? { label: 'Foothold and landing', ...receipt.accessProof }
    : manipulation ? { label: 'Object and actor', ...manipulation }
    : animation?.[1] && animation[2] ? { label: 'Contact cell', before: animation[1].pixels, after: animation[2].pixels }
      : crop ? { label: 'label' in crop ? crop.label : 'Changed area', before: crop.before, after: crop.after } : undefined;
  const key = won ? 'completion' : opening ? 'opening'
    : pressure?.key ?? (result === sicObservedUnplannedMaterialLoss ? `loss:${receipt.sequence}`
    : keyAccess ? result === 'reserved_support_formed' || result === 'reserved_access_reached' ? `${keyAccess}:verified` : keyAccess
    : roleReuse ? 'pressure:learned_roles'
    : trial?.pressure && result === 'crate_followed_retreating_actor' ? 'pressure:pull'
    : trial?.pressure && result === 'crate_displaced_by_contact' ? 'pressure:push'
    : transfer ? `transfer:${receipt.sequence - (decision?.stepIndex ?? 0)}`
      : result === 'crate_formed_crossing_foothold' ? result
      : beginsAlignment ? 'begin_alignment' : `${trial?.alignment?.phase ?? trial?.id ?? decision?.family ?? 'public'}:${result ?? check?.matched ?? 'return'}:${grade < 75 ? title : ''}`);
  return { priority: grade, key, why, transfer: Boolean(transfer), checked: Boolean(check && (check.matched !== null || checkResult)),
    step: { action: receipt.sequence, latest: receipt.sequence, count: 1, command: receipt.command,
      title: plain(title), ...(why ? { rationale: why } : {}), result: pressure?.result ?? explainResult(receipt, won),
      ...(proof ? { proof: { ...proof, action: receipt.sequence } } : {}) } };
}

/** Keep exact public counts and a small set of receipt-backed phases for each level in a native session. */
export class ResolutionHistory {
  private session: string | null = null;
  private lastAction = 0;
  private readonly levels = new Map<number, MutableLevel>();

  observe(action: PublicAction): void {
    if (action.sessionId !== this.session) {
      this.session = action.sessionId;
      this.lastAction = 0;
      this.levels.clear();
    }
    if (action.sequence <= this.lastAction) return;
    this.lastAction = action.sequence;
    const level: MutableLevel = this.levels.get(action.level) ?? { actions: 0, decisions: 0, reasons: 0, checks: 0, contradictions: 0,
      landmarks: new Map(), recoveries: new Map(), lastProjected: 0 };
    level.actions++;
    if (action.completed) level.completedAt = action.sequence;
    this.levels.set(action.level, level);
    if (action.completed) {
      const step = { action: action.sequence, latest: action.sequence, command: action.command, count: 1,
        title: 'Complete the level', result: 'The game increased the number of completed levels.' };
      level.landmarks.set('completion', { priority: 110, step });
    }
  }

  recordRecovery(sessionId: string, level: number, sequence: number, method: 'undo' | 'reset', reason: string): void {
    if (sessionId !== this.session || reason !== sicObservedUnplannedMaterialLoss) return;
    this.levels.get(level)?.recoveries.set(sequence, method === 'undo'
      ? 'SIC undid the command to recover the material and try a different approach.'
      : 'SIC reset the level to recover the material and try a different approach.');
  }

  capture(receipt: DirectionalReturn, plan: NativeResolution | null): void {
    const level = this.levels.get(receipt.fromLevel);
    if (!level || receipt.sessionId !== this.session || receipt.sequence <= level.lastProjected) return;
    level.lastProjected = receipt.sequence;
    const { key, priority, step, why, checked, transfer } = summarizeReturn(receipt, plan, level.completedAt === receipt.sequence);
    if (receipt.decision || plan) level.decisions++;
    if (why) level.reasons++;
    if (checked) level.checks++;
    if (receipt.nativeCheck?.matched === false) level.contradictions++;
    const old = level.landmarks.get(key);
    const landmark = { priority, step };
    level.first ??= landmark;
    if (old && key !== 'completion') {
      level.landmarks.set(key, { priority: Math.max(old.priority, priority), step: { ...old.step,
        latest: step.action, count: old.step.count + 1, ...(transfer ? { result: step.result, proof: step.proof ?? old.step.proof } : {}) } });
      return;
    }
    level.landmarks.set(key, landmark);
    if (level.landmarks.size > 2 * maxPhases) {
      const lowest = [...level.landmarks].sort((a, b) => a[1].priority - b[1].priority || a[1].step.action - b[1].step.action)[0]!;
      level.landmarks.delete(lowest[0]);
    }
  }

  within(sessionId: string | null | undefined): readonly ResolutionLevel[] {
    if (!sessionId || sessionId !== this.session) return [];
    return [...this.levels].map(([level, record]) => {
      const ranked = [...record.landmarks.values()].sort((a, b) => b.priority - a.priority || a.step.action - b.step.action);
      const phases = [...new Map([...(record.first ? [record.first] : []), ...ranked].map(item => [item.step.action, item.step]))
        .values()].slice(0, maxPhases).sort((a, b) => a.action - b.action)
        .map(step => record.recoveries.has(step.action) ? { ...step, result: `${step.result} ${record.recoveries.get(step.action)}` } : step);
      const { actions, decisions, reasons, checks, contradictions, completedAt } = record;
      return { level, actions, decisions, reasons, checks, contradictions, completedAt, phases,
        omitted: Math.max(0, actions - decisions) };
    });
  }
}
