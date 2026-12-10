import { coverageMovementChoice, pullCircuitChoice } from './choice-transport-rationales.ts';
import type { NativeBox, NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { firstSceneChange, observedCompletionFrame } from './completion-evidence.ts';
import type { CoverageMovementStep, CoveragePullSeries } from './observed-coverage.ts';
import { matchesPullCircuit, type PullCircuitBinding, type PullCircuitPlan } from './observed-pull-circuits.ts';

type Pose = PullCircuitPlan['start'];
type Field = PullCircuitPlan['field'];

const count = (n: number, label: string) => `${n} ${label}${n === 1 ? '' : 's'}`;
const held = (pose: Pose, cell: string) => pose.actor === cell || pose.bodies.includes(cell);
const controls = (field: Field) => [...new Set(field.gates.flatMap(gate => gate.marks))];

function square(cell: string, grid: PullCircuitPlan['roles']['grid']) {
  const [x, y] = cell.split(',').map(Number);
  return `row ${(y! - grid.phase[1]) / grid.pitch + 1}, column ${(x! - grid.phase[0]) / grid.pitch + 1}`;
}

function squares(cells: readonly string[], grid: PullCircuitPlan['roles']['grid']) {
  return cells.map(cell => square(cell, grid)).join(' and ');
}

function box(cell: string, pitch: number): NativeBox {
  const [x, y] = cell.split(',').map(Number) as [number, number];
  return [x, y, x + pitch - 1, y + pitch - 1];
}

function changes(field: Field, before: Pose, after: Pose) {
  const marks = controls(field);
  return {
    bodies: after.bodies.filter(cell => !before.bodies.includes(cell)),
    vacatedBodies: before.bodies.filter(cell => !after.bodies.includes(cell)),
    pressed: marks.filter(cell => !held(before, cell) && held(after, cell)),
    released: marks.filter(cell => held(before, cell) && !held(after, cell)),
    opened: field.gates.filter((_, i) => before.closed[i] && !after.closed[i]),
    closed: field.gates.filter((_, i) => !before.closed[i] && after.closed[i]),
  };
}

export function explainCoverageMovementStep(steps: readonly CoverageMovementStep[], motion: 'push' | 'pull', index: number, marks: string[],
  grid: PullCircuitPlan['roles']['grid'], evidence: string[]) {
  const step = steps[index]!, prior = step.before.arrangement.split(';'), returned = step.after.arrangement.split(';');
  const gained = marks.filter(mark => returned.includes(mark) && !prior.includes(mark));
  const moved = returned.find(cell => !prior.includes(cell)), origin = prior.find(cell => !returned.includes(cell));
  const future = steps.slice(index + 1).find(next => next.before.arrangement !== next.after.arrangement);
  const futureBody = future?.before.arrangement.split(';').find(cell => !future.after.arrangement.split(';').includes(cell));
  let purpose = 'Approach the next position in the placement route';
  let why = future ? `This walk prepares the next ${motion} from ${square(future.before.actor, grid)}${futureBody
    ? ` to move the piece at ${square(futureBody, grid)}` : ''}.`
    : `The route uses ${square(step.after.actor, grid)} while the placed pieces hold their positions.`;
  if (gained.length) {
    purpose = 'Leave a piece on a marked control';
    why = `This ${motion} places a piece on the control at ${square(gained[0]!, grid)}. It can hold the control when the moving piece leaves.`;
  } else if (moved && origin) {
    purpose = motion === 'pull' ? 'Pull a piece toward its placement' : 'Push a piece toward its placement';
    why = `The measured ${motion} repositions the piece from ${square(origin, grid)} to ${square(moved, grid)} for a later placement on the marks.`;
  }
  const current = marks.filter(mark => returned.includes(mark)).length;
  const approach = future && step.before.arrangement === step.after.arrangement ? steps.slice(index, steps.indexOf(future)) : undefined;
  const path = approach?.length ? [step.before.actor, ...approach.map(move => move.after.actor)].map((cell): NativePoint => {
    const half = Math.floor(grid.pitch / 2);
    const [x, y] = cell.split(',').map(Number);
    return [x! + half, y! + half];
  }) : undefined;
  return { purpose, why, choice: coverageMovementChoice(steps, motion, index, marks, evidence), expected: `The controlled piece should reach ${square(step.after.actor, grid)}. ${current} of the ${marks.length} marked controls should hold a movable piece.`,
    evidence, ...(path && future ? {
      projectedPaths: { destination: `the next ${motion} position at ${square(future.before.actor, grid)}`, paths: [path] },
      boardFocus: [{ label: `Position for the next ${motion}`, box: box(future.before.actor, grid.pitch) },
        ...(futureBody ? [{ label: `Movable piece for the next ${motion}`, box: box(futureBody, grid.pitch) }] : [])],
    } : {}) };
}

export function describeCoveragePullReturn(step: CoverageMovementStep, marks: string[],
  grid: PullCircuitPlan['roles']['grid']) {
  const previous = step.before.arrangement.split(';'), current = step.after.arrangement.split(';');
  const from = previous.find(cell => !current.includes(cell)), to = current.find(cell => !previous.includes(cell));
  const heldMarks = marks.filter(mark => current.includes(mark)).length;
  const movement = from && to ? `A movable piece followed from ${square(from, grid)} to ${square(to, grid)}.`
    : 'The movable pieces kept their positions.';
  const placement = marks.length ? ` ${heldMarks} of the ${marks.length} marked controls hold a movable piece.` : '';
  return `The controlled piece reached ${square(step.after.actor, grid)}. ${movement}${placement}`;
}

function gateEffects(effect: ReturnType<typeof changes>, grid: PullCircuitPlan['roles']['grid'], observed: boolean) {
  return [effect.opened.length ? effect.opened.length === 1
    ? `The barrier at ${square(effect.opened[0]!.at, grid)} ${observed ? 'opened' : 'should open'}.`
    : `${count(effect.opened.length, 'barrier')} ${observed ? 'opened' : 'should open'}.` : '',
  effect.closed.length ? effect.closed.length === 1
    ? `The barrier at ${square(effect.closed[0]!.at, grid)} ${observed ? 'closed' : 'should close'}.`
    : `${count(effect.closed.length, 'barrier')} ${observed ? 'closed' : 'should close'}.` : ''].filter(Boolean).join(' ');
}

function revealedGate(plan: PullCircuitPlan, witnessed: PullCircuitBinding) {
  const alternatives = plan.revelation;
  if (!alternatives) return undefined;
  return witnessed.field.gates.find(gate => 'delta' in gate
    && new Set(alternatives.map(outcome => {
      const candidate = outcome.field.gates.find(other => other.at === gate.at);
      return candidate && 'delta' in candidate ? candidate.delta.join(',') : null;
    })).size > 1);
}

export function explainPullCircuitStep(plan: PullCircuitPlan, index: number, evidence: string[]) {
  const { field, roles: { grid }, routeEvidence } = plan;
  const step = plan.steps[index]!;
  const before = plan.steps[index - 1]?.after ?? plan.start;
  const after = step.after, effect = changes(field, before, after);
  if (plan.revelation) return {
    choice: pullCircuitChoice(plan, index, effect, evidence),
    purpose: 'Uncover the barrier to test its direction',
    why: `An occupant hides the barrier’s direction. This command can uncover it under all ${plan.revelation.length} projected orientations.`,
    expected: 'Read the newly visible barrier and check which orientation agrees with the returned board.',
    evidence,
  };

  let purpose = 'Walk to the next position on the route';
  const approach = plan.steps.findIndex((next, nextIndex) => {
    if (nextIndex <= index) return false;
    const prior = plan.steps[nextIndex - 1]!.after;
    return next.after.bodies.some(cell => !prior.bodies.includes(cell))
      || next.after.closed.some((closed, i) => closed !== prior.closed[i]);
  });
  const remaining = plan.steps.length - index - 1;
  const exitRoute = routeEvidence?.reachesExit || plan.steps.at(-1)?.after.actor === field.goal;
  let why = exitRoute
    ? `This step goes through ${square(after.actor, grid)} on a route projected to reach the exit at ${square(field.goal, grid)}.${remaining ? ` The current segment has ${count(remaining, 'move')} left after this step.` : ''}`
    : `The route goes through ${square(after.actor, grid)} while the other pieces keep their positions.`;
  if (approach > 0) {
    const stance = plan.steps[approach - 1]!.after, nextStep = plan.steps[approach]!, next = nextStep.after;
    const upcoming = changes(field, stance, next);
    const control = [...upcoming.pressed, ...upcoming.released][0];
    const marks = controls(field);
    const placements = upcoming.bodies.filter(cell => marks.includes(cell));
    const from = upcoming.vacatedBodies.length === 1 && upcoming.bodies.length === 1
      ? ` from ${square(upcoming.vacatedBodies[0]!, grid)}` : '';
    purpose = nextStep.actuated ? 'Prepare a barrier to shift a piece'
      : upcoming.bodies.length ? 'Prepare a pull' : 'Approach a control that changes a barrier';
    const interaction = upcoming.bodies.length
      ? `From ${square(stance.actor, grid)}, the next interaction is projected to move ${upcoming.bodies.length === 1 ? 'a movable piece' : 'movable pieces'}${from} to ${squares(upcoming.bodies, grid)}.`
      : `From ${square(stance.actor, grid)}, the next step can ${control
        ? `${upcoming.pressed.includes(control) ? 'press' : 'release'} the control at ${square(control, grid)}`
        : 'test the projected barrier change'}.`;
    const nextGate = gateEffects(upcoming, grid, false);
    const later = nextGate ? -1 : plan.steps.findIndex(({ after }, at) => at > approach
      && after.closed.some((closed, gate) => closed !== plan.steps[at - 1]!.after.closed[gate]));
    const laterEffect = later < 0 ? undefined : changes(field, plan.steps[later - 1]!.after, plan.steps[later]!.after);
    const laterGate = laterEffect && gateEffects(laterEffect, grid, false);
    const linkedGate = laterEffect && [...laterEffect.opened, ...laterEffect.closed];
    const changedMarks = laterEffect && linkedGate?.length === 1
      ? [...laterEffect.pressed, ...laterEffect.released].filter(mark => linkedGate[0]!.marks.includes(mark)) : [];
    const changedMark = changedMarks.length === 1 ? changedMarks[0] : undefined;
    const linkedControl = changedMark && laterEffect?.pressed.includes(changedMark) ? 'occupies' : 'releases';
    const consequence = laterGate && changedMark
      ? `Later the route ${linkedControl} the linked control at ${square(changedMark, grid)}. ${laterGate}`
      : laterGate ? `A later step is projected to change the barrier. ${laterGate}` : '';
    why = [`This move takes the controlled piece to ${square(after.actor, grid)} on the approach.`,
      interaction, placements.length ? 'A movable piece can keep its control held after the controlled piece walks away.' : '',
      nextGate, consequence]
      .filter(Boolean).join(' ');
  }
  if (after.actor === field.goal) {
    purpose = 'Reach the exit identified earlier';
    why = 'The measured movement and current barrier positions allow one last step into the square that matches the exit seen at an earlier completion.';
  } else if (step.actuated) {
    purpose = 'Use a barrier’s motion to shift a piece';
    why = 'The route changes the paired controls because a closing barrier can displace a piece that occupies it. The projected displacement helps continue the route.';
  } else if (effect.pressed.length && (effect.opened.length || effect.closed.length)) {
    purpose = 'Press the matched control to change the passage';
    why = 'The route uses this contact because occupying the matched control changes its barrier’s state.';
  } else if (effect.released.length && (effect.opened.length || effect.closed.length)) {
    purpose = 'Release a matched control to change the passage';
    why = 'The passage changes when the control is released. This movement frees the mark while preserving the projected route.';
  } else if (effect.pressed.some(cell => after.bodies.includes(cell))) {
    purpose = 'Place a movable piece on a marked control';
    why = 'A movable piece can hold the control after the actor walks away. The selected movement brings a piece onto that mark.';
  } else if (effect.bodies.length) {
    purpose = 'Pull a movable piece into position';
    why = effect.bodies.length === 1 && effect.vacatedBodies.length === 1
      ? `The measured pull moves the piece from ${square(effect.vacatedBodies[0]!, grid)} to ${square(effect.bodies[0]!, grid)}${effect.bodies[0] === before.actor ? ', the square the controlled piece leaves' : ''}.`
      : `The projected pull leaves movable pieces at ${effect.bodies.map(cell => square(cell, grid)).join(' and ')}.`;
  }
  const route = index === 0 && routeEvidence ? routeEvidence.retained
    ? `The previous return supports continuing the projected route with ${count(routeEvidence.commands, 'command')} left.`
    : routeEvidence.reachesExit ? `The model found an exit route of ${count(routeEvidence.commands, 'command')} before committing this segment.`
      : `The model found a preparation of ${count(routeEvidence.commands, 'command')} to test before planning further.` : '';
  const movement = effect.bodies.length ? `Check for movable pieces at ${squares(effect.bodies, grid)}.`
    : step.actuated ? 'Check where the moving barrier leaves the affected pieces.'
      : 'Check that the movable pieces stay in place.';
  const forecast = after.actor === field.goal ? 'Check that the controlled piece reaches the exit and that the game records completion.'
    : `The controlled piece should reach ${square(after.actor, grid)}. ${movement}`;
  return { purpose, why: [why, route].filter(Boolean).join(' '), choice: pullCircuitChoice(plan, index, effect, evidence),
    expected: [forecast, gateEffects(effect, grid, false)].filter(Boolean).join(' '), evidence };
}

export function describePullCircuitReturn(plan: PullCircuitPlan, index: number, witnessed: PullCircuitBinding) {
  const { field, pose: after } = witnessed, { grid } = plan.roles;
  if (plan.revelation) {
    const gate = revealedGate(plan, witnessed);
    if (!gate || !('delta' in gate)) return 'The barrier is visible now. Exactly one projected orientation agrees with the returned board.';
    const [x, y] = gate.delta, direction = x ? x < 0 ? 'left' : 'right' : y < 0 ? 'up' : 'down';
    return `The barrier at ${square(gate.at, grid)} is visible now. Exactly one projected orientation agrees. If it closes, it is expected to move an occupant ${direction}.`;
  }
  const before = plan.steps[index - 1]?.after ?? plan.start;
  const effect = changes(field, before, after);
  const bodies = effect.bodies.length ? `${effect.bodies.length === 1 ? 'A movable piece now occupies' : 'Movable pieces now occupy'} ${squares(effect.bodies, grid)}.`
    : 'The movable pieces kept their positions.';
  const pressed = effect.pressed.length ? `The marked ${effect.pressed.length === 1 ? 'control' : 'controls'} at ${squares(effect.pressed, grid)} became occupied.` : '';
  const released = effect.released.length ? `The marked ${effect.released.length === 1 ? 'control' : 'controls'} at ${squares(effect.released, grid)} became free.` : '';
  const shift = plan.steps[index]!.actuated ? 'The return includes the extra displacement predicted for the closing barrier.' : '';
  return [`The controlled piece reached ${square(after.actor, grid)}.`, bodies, pressed, released, gateEffects(effect, grid, true), shift]
    .filter(Boolean).join(' ');
}

export function observePullCircuitCompletion(plan: PullCircuitPlan, index: number, before: NativeRows, frames: readonly NativeRows[]) {
  const { roles, field } = plan, pose = plan.steps[index]!.after;
  if (pose.actor !== field.goal) return undefined;
  const prior = plan.steps[index - 1]?.after ?? plan.start;
  const heldMarks = controls(field).filter(cell => pose.bodies.includes(cell));
  const bounds = encloseReturnRegions(box(prior.actor, roles.grid.pitch),
    [field.goal, ...heldMarks].map(cell => box(cell, roles.grid.pitch)));
  const boundary = firstSceneChange(before, frames);
  const proof = observedCompletionFrame(boundary < 0 ? frames : frames.slice(0, boundary), bounds,
    rows => matchesPullCircuit(roles, field, pose, rows));
  if (!proof) return undefined;
  const remaining = heldMarks.length ? ` Movable pieces still hold ${count(heldMarks.length, 'marked control')} in that frame.` : '';
  return { resolutionCompletion: proof,
    reviewEvidence: `The animation shows the controlled piece reach the previously identified exit.${remaining}` };
}

export function observePullCircuitInteraction(plan: PullCircuitPlan, index: number, witnessed: PullCircuitBinding,
  settled: NativeRows, frames: readonly NativeRows[]) {
  const prior = plan.steps[index - 1]?.after ?? plan.start;
  const effect = changes(witnessed.field, prior, witnessed.pose), grid = plan.roles.grid;
  const gates = [...effect.opened, ...effect.closed].map(gate => gate.at);
  const uncovered = revealedGate(plan, witnessed);
  if (uncovered) gates.push(uncovered.at);
  if (!gates.length) return undefined;
  const sites = [witnessed.pose.actor, ...gates, ...effect.pressed, ...effect.released, ...effect.bodies, ...effect.vacatedBodies];
  const bounds = encloseReturnRegions(box(prior.actor, grid.pitch), sites.map(cell => box(cell, grid.pitch)));
  const [left, top, right, bottom] = bounds;
  const proof = observedCompletionFrame(frames, bounds, rows => {
    for (let y = top; y <= bottom; y++) for (let x = left; x <= right; x++) {
      if (rows[y]?.[x] !== settled[y]?.[x]) return false;
    }
    return true;
  });
  return proof?.frameIndex == null ? undefined : { resolutionAnimation: { frameIndex: proof.frameIndex, bounds } };
}
