import type { NativeObservation, NativeRows } from '../logos-engine/v6-native-types.ts';
import { expectationFor } from './expected-coherences.ts';
import { confirmRemoteBarrier, type RemotePhaseSample } from './remote-phase-barrier.ts';
import { visibleGate, type MotionGate } from './motion-transfer.ts';
import { diagonalAperture } from './visible-reflection.ts';
import { tile } from './motion-corner.ts';
import { weighted } from './pressure-hypotheses.ts';
import type { MotionStudy } from './motion-study.ts';
import {
  projectRelayReflection,
  relaySingleSteps,
  type RelayState,
  type RelayModel,
  type RelayStep,
} from './observed-relay-plan.ts';

const axes = [-64, 64, -1, 1];
type Drawing = { cell: number; pixels: number[]; empty: number[] };
type Displaced = { gate: MotionGate; pivot: number; axis: number; arms: number[]; pixels: number[] };
export type PhaseEvidence = {
  refs: string[];
  confirmed: number[];
  pending?: { sample: RemotePhaseSample; actor: number; origin: number; displaced?: Displaced };
  mirror?: Displaced & { trigger: string; transparent: number[] };
};
export type PhaseTest = { cell: number; before: string; source: string; nearby: Drawing[] };

// A controller can paint its reach on the bare background of the mirror.
// Require the complete diagonal and the other filled half to stay intact.
export function mirrorVisible(m: MotionStudy, rows: NativeRows, pivot: number, actors: number[]) {
  const mirror = m.phase?.mirror;
  if (!mirror) return false;
  const drawn = tile(m, rows, pivot);
  if (drawn.length !== mirror.pixels.length) return false;
  return mirror.pixels.every((v, i) => {
    if (drawn[i] === v) return true;
    const actor = m.inks.indexOf(drawn[i]!);
    if (v !== m.shape.floor || actor < 0) return false;
    const role = m.candidates[actor]?.[0],
      at = actors[actor]!;
    const radius = role === 'near' ? 1 : role === 'collective' || role === 'field' ? 2 : 0;
    return (
      radius > 0 &&
      Math.max(Math.abs((at % 64) - (pivot % 64)), Math.abs((at >> 6) - (pivot >> 6))) === radius
    );
  });
}

function unknown(m: MotionStudy, rows: NativeRows) {
  const known = new Set([...m.floor, ...m.water, ...m.position.state.reflectors]);
  const fringe = new Set(m.floor.flatMap((n) => axes.map((d) => n + d)).filter((n) => !known.has(n)));
  return [...fringe].flatMap((cell) => {
    const pixels = tile(m, rows, cell);
    return new Set(pixels).size > 1
      ? [
          {
            cell,
            pixels,
            empty: axes
              .map((d) => cell + d)
              .filter((n) => m.floor.includes(n) && tile(m, rows, n).every((v) => v === m.shape.floor)),
          },
        ]
      : [];
  });
}

// An inverse relation starts as a prediction. It must change twice before
// enabling a second mechanism that depends on this control.
export function phaseStep(m: MotionStudy, model: RelayModel) {
  const phase = m.phase;
  if (!phase || phase.mirror) return;
  const pending = phase.pending;
  const choices = relaySingleSteps({ ...model, trigger: '' }, m.position.state);
  if (pending)
    return choices.find(
      (t) =>
        t.actor === pending.actor &&
        t.after.actors[t.actor] === pending.origin &&
        !weighted(t.after, pending.sample.control),
    );
  const controls =
    m.gates?.filter((g) => g.inverse && !phase.confirmed.includes(g.cell)).map((g) => g.control) ?? [];
  return choices
    .filter(
      (t) =>
        controls.includes(t.after.actors[t.actor]!) &&
        !weighted(t.before, t.after.actors[t.actor]!) &&
        t.after.loads.join() === t.before.loads.join() &&
        t.before.actors.every((n, i) => i === t.actor || n === t.after.actors[i]),
    )
    .sort((a, b) => Number(b.actor === m.position.active) - Number(a.actor === m.position.active))[0];
}

export function phaseTest(m: MotionStudy, gate: MotionGate, rows: NativeRows, step: RelayStep) {
  const source = m.latest;
  const open = visibleGate(m, gate, rows);
  if (
    open === undefined ||
    weighted(step.after, gate.cell) ||
    !expectationFor(
      'C13',
      source,
      ['disponible', step.action],
      ['prévoit', 'inverted', step.action, String(!open)],
      ['prévoit', 'fixed', step.action, String(open)],
    )
  )
    return;
  return {
    cell: gate.cell,
    before: tile(m, rows, gate.cell).join(),
    source,
    nearby: open ? unknown(m, rows) : [],
  };
}

// Match the newly visible aperture to the patch previously on the closing
// gate. Require a unique translation, not just the presence of a mirror.
function displaced(m: MotionStudy, gate: MotionGate, records: Drawing[], rows: NativeRows) {
  const options: Displaced[] = [];
  for (const { cell, pixels: before, empty } of records) {
    const revealed = { ...gate, cell };
    if (
      visibleGate(m, revealed, rows) !== false ||
      !before.includes(gate.rim) ||
      !before.includes(gate.accent)
    )
      continue;
    for (const axis of axes) {
      const pivot = cell + axis;
      if (!empty.includes(pivot)) continue;
      const pixels = tile(m, rows, pivot);
      const aperture = diagonalAperture(pixels, m.shape.pitch, m.shape.floor);
      if (!aperture || !pixels.every((n, i) => n === m.shape.floor || before[i] === n)) continue;
      const arms = aperture.map(([x, y]) => x + 64 * y);
      options.push({ gate: revealed, pivot, axis, pixels, arms });
    }
  }
  return options.length === 1 ? options[0] : undefined;
}
function expose(m: MotionStudy, rows: NativeRows, observed: RelayState, d: Displaced, o: NativeObservation) {
  if (
    visibleGate(m, d.gate, rows) !== true ||
    tile(m, rows, d.pivot).join() !== d.pixels.join() ||
    observed.reflectors.length ||
    !m.water.length
  )
    return;
  const triggers = o.available_action_refs.filter(
    (a) => a !== 'ACTION6' && !m.controls.some((c) => c.action === a),
  );
  if (triggers.length !== 1) return;
  // A contour is evidence for a ray over the intervening marked tiles.
  // It does not imply that these tiles support the actor.
  const mid = (m.shape.pitch ** 2 - 1) / 2;
  const transparent = unknown(m, rows)
    .filter(
      (t) =>
        t.pixels[mid] === d.gate.accent &&
        t.pixels[0] === d.gate.rim &&
        m.water.some((n) => tile(m, rows, n)[mid] === t.pixels[mid - 1]),
    )
    .map((t) => t.cell);
  const options = [];
  for (const load of observed.loads)
    for (const from of d.arms) {
      const span = (load - d.pivot) / from;
      if (!Number.isInteger(span) || span < 1 || span >= 64) continue;
      const to = d.arms.find((n) => n !== from)!;
      const target = d.pivot + span * to;
      if (!m.water.includes(target)) continue;
      const patch = tile(m, rows, target),
        contour = patch[0];
      if (
        contour === undefined ||
        contour === patch[mid] ||
        !patch.every((v, i) => i === mid || v === contour)
      )
        continue;
      options.push(contour);
    }
  if (options.length !== 1) return;
  const trigger = triggers[0]!;
  m.phase!.mirror = { ...d, transparent, trigger };
  m.gates!.push({ ...d.gate, opened: o.observation_ref });
  m.floor.push(d.gate.cell);
  m.arms = [d.arms];
  observed.reflectors = [d.pivot];
  m.contour = options[0]!;
}
export function recordPhase(
  m: MotionStudy,
  probe: PhaseTest,
  actor: number,
  p: RelayState,
  rows: NativeRows,
  o: NativeObservation,
) {
  const phase = m.phase,
    gate = m.gates?.find((g) => g.cell === probe.cell);
  if (!phase || !gate?.inverse || m.latest !== probe.source) return false;
  const open = visibleGate(m, gate, rows);
  if (open === undefined) return false;
  const pressed = weighted(p, gate.control);
  const sample = {
    control: gate.control,
    cell: gate.cell,
    solid: !open,
    pressed,
    before: probe.before,
    after: tile(m, rows, gate.cell).join(),
    from: m.latest,
    to: o.observation_ref,
  };
  if (pressed) {
    const d = displaced(m, gate, probe.nearby, rows);
    phase.pending = {
      sample,
      actor,
      origin: m.position.state.actors[actor]!,
      ...(d ? { displaced: d } : {}),
    };
    phase.refs.push(m.latest, o.observation_ref);
    return true;
  }
  const pending = phase.pending;
  if (!pending || pending.actor !== actor || pending.sample.to !== m.latest) return false;
  const law = confirmRemoteBarrier(pending.sample, sample);
  if (!law?.closedWhenPressed) return false;
  phase.confirmed.push(gate.cell);
  phase.refs = [...new Set([...phase.refs, ...law.evidence])];
  delete phase.pending;
  if (pending.displaced) expose(m, rows, p, pending.displaced, o);
  return true;
}
export function dispatchPhaseModel(m: MotionStudy, model: RelayModel, planning: boolean) {
  const d = m.phase?.mirror;
  if (!d) return;
  model.rayTransparent = new Set(d.transparent);
  if (planning) model.trigger = d.trigger;
  if (!m.reflection) return;
  model.observedPistons = { [d.gate.cell]: d.axis };
  model.actorPiston = true;
  model.transmitToReflector = true;
}
export function phaseProjection(m: MotionStudy, model: RelayModel) {
  const mirror = m.phase?.mirror;
  if (!mirror || m.reflection) return;
  const t = projectRelayReflection(model, m.position.state, m.position.active);
  if (t && t.projected.length === 1 && t.after.supports.length > t.before.supports.length) return t;
}
export function phaseObjective(m: MotionStudy) {
  const d = m.phase?.mirror;
  if (!d || !m.reflection || m.position.state.reflectors[0] !== d.pivot) return;
  const { cell, control } = d.gate;
  const gap = (a: number, b: number) => Math.abs((a % 64) - (b % 64)) + Math.abs((a >> 6) - (b >> 6));
  return {
    accept: (p: RelayState) => p.reflectors[0] === d.pivot + d.axis,
    rank: (p: RelayState) =>
      4 *
      Math.min(
        ...p.actors.flatMap((a, i) =>
          p.actors.flatMap((b, j) => (i === j ? [] : [gap(a, cell) + gap(b, control)])),
        ),
      ),
  };
}
export function testImpulse(m: MotionStudy, step: RelayStep) {
  const d = m.phase?.mirror;
  if (
    !d ||
    !m.reflection ||
    step.before.reflectors[0] !== d.pivot ||
    step.after.reflectors[0] !== d.pivot + d.axis ||
    !step.before.actors.includes(d.gate.cell) ||
    !m.phase!.refs.every((ref) =>
      expectationFor('C24', m.latest, ['origine', 'pressure', ref], ['utilisation', step.action, 'pressure']),
    )
  )
    return false;
  const from = String(d.gate.cell),
    axis = String(d.axis);
  return !!expectationFor(
    'C22',
    m.latest,
    ['impulsionPossible', from, axis],
    ['contactOrienté', from, String(d.pivot), axis],
  );
}
