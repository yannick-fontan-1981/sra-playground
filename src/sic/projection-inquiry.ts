import { projectionProgress, type ProjectionReview } from './gsa-projection.ts';
import type { NativeExecution, NativeObservation, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { MotionStudy, MotionInstruction } from './motion-study.ts';
import { tile } from './motion-corner.ts';
import { routeCost } from './motion-passage.ts';
import { findRelayPlan, relayAxes, type RelayModel, type RelayState } from './observed-relay-plan.ts';
import { diagonalAperture, outlinedAperture } from './visible-reflection.ts';
import { weighted } from './pressure-hypotheses.ts';
import { seatVisible } from './motion-allocation.ts';

// A candidate trigger is permission to simulate, never evidence of a transfer.
// Only the caller can issue a command, after reading the actual destination.
export async function planProjectionInquiry(
  m: MotionStudy,
  model: RelayModel,
  o: NativeObservation,
  remaining: number,
  execution?: NativeExecution,
  progress?: (review: ProjectionReview) => void,
) {
  const { state, active } = m.position;
  if (
    !m.gates?.length ||
    m.inherited ||
    m.reflection ||
    m.phase ||
    m.corner ||
    m.passage ||
    m.assignment ||
    m.rebound ||
    m.crossing ||
    m.mirrorProof ||
    state.reflectors.length !== 1 ||
    m.latest === m.initial ||
    m.latest !== o.observation_ref ||
    remaining < 1 ||
    !m.candidates.every((rs, i) => rs.length && m.proofs[i]?.length) ||
    !m.controls.every((c) => m.verified.includes(c.action))
  )
    return;
  const triggers = o.available_action_refs.filter(
    (a) => a !== 'ACTION6' && !m.controls.some((c) => c.action === a),
  );
  if (triggers.length !== 1) return;
  const trigger = triggers[0]!;
  // Equal-cost branches compete for a finite budget. Break ties by the observed
  // direction, keeping the learned command attached and the evidence in place.
  const controls = model.controls.map((group) =>
    [...group].sort((a, b) => relayAxes.indexOf(a.axis) - relayAxes.indexOf(b.axis)),
  );
  const hypothesis = { ...model, controls, trigger, requireExposedProjection: true };
  const route = await findRelayPlan(hypothesis, state, {
    maxNodes: 24000,
    singleStep: true,
    yieldControl: execution?.yieldControl ?? (async () => {}),
    signal: execution?.signal,
  });
  if (!route?.some((t) => t.projected.length)) return;
  const review = progress && projectionProgress(o.observation_ref, hypothesis, route, active, remaining);
  if (review) progress!(review);
  if (routeCost(route, active) > remaining && !review?.useful) return;
  return { route, trigger };
}

// A partial outline may maintain a previously identified pivot in place.
// A displaced pivot needs an unambiguous, complete observation of its arms.
export function visiblePivot(m: MotionStudy, rows: NativeRows) {
  const old = m.position.state.reflectors[0];
  const { pitch, floor } = m.shape;
  if (old === undefined || m.arms.length !== 1) return;
  const candidates = m.floor.filter((n) => {
    const p = tile(m, rows, n);
    if (p.length !== pitch * pitch) return false;
    const mirror = m.projectionInquiry?.mirror;
    const gate = mirror && m.gates?.find(g => g.control === n);
    if (mirror && gate && seatVisible(m, rows, {seat:n,mirror,rim:gate.rim})) return true;
    const arms = diagonalAperture(p, pitch, floor) ?? (old === n ? outlinedAperture(p, pitch, floor) : null);
    return arms?.map(([x, y]) => x + 64 * y).join() === m.arms[0]!.join();
  });
  return candidates.length === 1 ? candidates[0] : undefined;
}

// A load can mask a support. The support must have been observed earlier,
// and the visible load must independently match its entire learned motif.
export function loadsOnSupports(
  m: MotionStudy,
  rows: NativeRows,
  actors: number[],
  supports: number[],
  missing: number,
) {
  if (missing <= 0) return [];
  const known = m.position.state.supports;
  const matches = supports.filter(
    (n) => known.includes(n) && !actors.includes(n) && tile(m, rows, n).join() === m.motif.join(),
  );
  return matches.length === missing ? matches : [];
}

export function visibleTransferMark(m: MotionStudy, rows: NativeRows, targets: number[]) {
  const patches = targets.map((n) => tile(m, rows, n));
  const { mask, pitch, floor, backing } = m.shape;
  const mark = patches[0]?.[mask[0]!];
  if (mark === undefined || mark === floor || mark === backing || m.inks.includes(mark)) return;
  if (
    patches.every(
      (p) => p.length === pitch ** 2 && p.every((v, i) => v === (mask.includes(i) ? mark : floor)),
    )
  )
    return mark;
}

const adjacent = (a: number, b: number) =>
  Math.abs((a % 64) - (b % 64)) + Math.abs((a >> 6) - (b >> 6)) === 1;

// Preserve independently observed roles when pressing a control coincides
// with one extra movement elsewhere. The actual forecast still fails and
// its route is discarded. This does not infer that the control caused it.
export function separateReturn(m: MotionStudy, s: MotionInstruction, observed: RelayState) {
  const step = m.shortened?.[0];
  if (
    !m.projectionInquiry ||
    !step ||
    s.selection ||
    s.targets.length ||
    s.actor !== step.actor ||
    s.input !== step.action
  )
    return false;
  const { before, after } = step;
  const actor = before.actors[s.actor]!;
  const end = after.actors[s.actor]!;
  if (
    actor === end ||
    after.actors.join() !== observed.actors.join() ||
    after.reflectors.join() !== observed.reflectors.join() ||
    !m.plates.some((n) => weighted(before, n) !== weighted(observed, n))
  )
    return false;
  const bodies = (p: RelayState) => [...p.loads, ...p.supports];
  const expected = bodies(after),
    actual = bodies(observed);
  const gone = expected.filter((n) => !actual.includes(n));
  const added = actual.filter((n) => !expected.includes(n));
  if (gone.length !== 1 || added.length !== 1 || !adjacent(gone[0]!, added[0]!)) return false;
  const start = bodies(before);
  return (
    start.includes(gone[0]!) &&
    !start.includes(added[0]!) &&
    [actor, end].every((n) => !adjacent(n, gone[0]!) && !adjacent(n, added[0]!))
  );
}
