import type { NativeBox, NativeFamily, NativeObservation, NativeProposal, NativeRows } from '../logos-engine/v6-native-types.ts';
import { cropReturn } from '../logos-engine/v6-public-return-visuals.ts';
import { inferFrameRoleGrid, proposeFrameRoles } from './frame-role-hypotheses.ts';
import { sicNeedId } from './need-identity.ts';

export const frameContactTrialId = 'sic_test_opening_sprite_contact';
const aim = 'Test contact between the suspected active actor and the adjacent marked object';
const directions = [
  { action_ref: 'ACTION1', dx: 0, dy: -1 }, { action_ref: 'ACTION2', dx: 0, dy: 1 },
  { action_ref: 'ACTION3', dx: -1, dy: 0 }, { action_ref: 'ACTION4', dx: 1, dy: 0 },
] as const;
const alternatives = ['Actor overlaps the object', 'Actor pushes the object into the next cell', 'Actor stays in place', 'Another visible effect'] as const;

export interface FrameContactTrial {
  readonly actor: NativeBox;
  readonly target: NativeBox;
  readonly highlight: number;
  readonly targetColors: readonly number[];
  readonly distance: number;
  readonly alternatives: typeof alternatives;
  readonly actionRef: typeof directions[number]['action_ref'];
  readonly floor: number;
  readonly dx: number;
  readonly dy: number;
}

function shifted([l, t, r, b]: NativeBox, dx: number, dy: number): NativeBox { return [l + dx, t + dy, r + dx, b + dy]; }
function fits(rows: NativeRows, [l, t, r, b]: NativeBox): boolean {
  return l >= 0 && t >= 0 && b < rows.length && r < (rows[0]?.length ?? 0);
}

export function findFrameContactTrial(rows: NativeRows, palette: readonly string[], allowed: readonly string[]): FrameContactTrial | null {
  const grid = inferFrameRoleGrid(rows);
  const roles = grid && proposeFrameRoles(rows, palette, grid);
  if (!grid || !roles || !roles.cursor || !roles.floor) return null;
  const { floor, cursor } = roles;
  const [x, y] = cursor.motif.position;
  const actor: NativeBox = [x, y, x + grid.cellWidthPx - 1, y + grid.cellHeightPx - 1];
  const neighbours = directions.flatMap(({ action_ref, dx, dy }) => {
    const moveX = dx * grid.cellWidthPx, moveY = dy * grid.cellHeightPx;
    const target = shifted(actor, moveX, moveY);
    if (!fits(rows, target)) return [];
    const pixels = cropReturn(rows, target, 1).flat();
    const colors = [...new Set(pixels.filter(color => color !== floor.color))];
    if (!pixels.includes(floor.color) || !colors.length || colors.every(color => color === roles.wall?.color)) return [];
    return [{ actor, target, highlight: cursor.highlight, targetColors: colors, distance: 1, alternatives,
      actionRef: action_ref, floor: floor.color, dx: moveX, dy: moveY }];
  });
  const [candidate] = neighbours;
  return candidate && neighbours.length === 1 && allowed.includes(candidate.actionRef) ? candidate : null;
}

function outcome(trial: FrameContactTrial, before: NativeRows, after: NativeRows): string {
  const sample = (rows: NativeRows, box: NativeBox) => cropReturn(rows, box, 1).flat();
  const same = (a: readonly number[], b: readonly number[]) => a.length === b.length && a.every((color, i) => color === b[i]);
  const actorBefore = sample(before, trial.actor), actorAfter = sample(after, trial.actor);
  const targetBefore = sample(before, trial.target), targetAfter = sample(after, trial.target);
  const beyond = shifted(trial.target, trial.dx, trial.dy);
  const moved = fits(after, trial.target) && actorBefore.filter(color => color !== trial.floor).every(color => targetAfter.includes(color));
  if (moved && !same(actorBefore, actorAfter)) {
    if (fits(after, beyond) && !same(targetBefore, sample(before, beyond)) && same(targetBefore, sample(after, beyond))) return 'target_pattern_displaced_one_cell';
    return 'actor_pattern_at_target_cell';
  }
  return same(actorBefore, actorAfter) && same(targetBefore, targetAfter) ? 'actor_and_target_patterns_stayed_in_place' : 'other_visible_contact_return';
}

export function createFrameContactTrial(): NativeFamily<NativeProposal & { frameContactTrial: FrameContactTrial }> {
  return {
    id: frameContactTrialId,
    propose(observation: NativeObservation, rows, _inputs, remaining) {
      if (observation.revision !== 1 || remaining < 1 || !observation.palette) return null;
      const trial = findFrameContactTrial(rows, observation.palette, observation.available_action_refs);
      if (!trial) return null;
      const ref = observation.observation_ref;
      const action = { action_ref: trial.actionRef, data: {} };
      const objective = { kind: 'measure_adjacent_sprite_contact', scope: ref.split(':revision:', 1)[0]!,
        subjects: ['suspected_active_actor', 'adjacent_marked_object'], parentObjective: 'G_official_completion',
        satisfactionContract: 'observe_the_effect_of_one_directional_contact_probe' };
      const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence: [ref] };
      const id = `opening-contact:${need.id}`;
      return { status: 'proposed', kind: frameContactTrialId, frameContactTrial: trial, needId: need.id, actions: [action],
        steps: [{ action, expected_after: null }], binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        question: { reason: aim, hypothesis_refs: [ref] }, route_refs: [ref],
        sicLocalDecision: { strategy: 'P05', objective: { id, label: aim, parent: 'G_official_completion' }, need },
        sicSituationCard: { strategy: 'P05', mode: 'exploration', situation: aim, need: aim, evidence: [ref], agenda: [], members: [trial.actor, trial.target] },
        compositions: [{ id, observed: false, open_question: aim, relations: ['contributes_to:G_official_completion'] }],
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: 'G_official_completion', purpose: aim,
          preconditions: {}, preserve_refs: [], evidence: [ref], actions: [action], outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, _packet, observation) {
      const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref;
      return { admitted, reason: admitted ? 'bright_actor_and_adjacent_mark_bound_on_current_frame' : 'opening_contact_observation_changed' };
    },
    after(proposal, _index, before, after, rows, next) {
      const reason = before.level_epoch === after.level_epoch ? outcome(proposal.frameContactTrial, rows, next) : 'official_boundary';
      return { matched: null, seal_prefix: true, reason };
    },
    record(before, after, _command, rows, next, proposal) {
      const result = before.level_epoch === after.level_epoch ? outcome(proposal.frameContactTrial, rows, next) : 'official_boundary';
      return { events: [{ kind: 'observed_opening_sprite_contact', before: before.observation_ref, after: after.observation_ref, result }] };
    },
    state: () => ({}),
    restore() {},
  };
}
