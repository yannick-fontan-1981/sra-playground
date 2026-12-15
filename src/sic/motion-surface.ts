import type { NativeObservation, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { MotionStudy, MotionInstruction } from './motion-study.ts';
import { tile } from './motion-corner.ts';
import type { MotionScene } from './visible-motion-experiments.ts';
import { relaySingleSteps, type RelayModel, type RelayState } from './observed-relay-plan.ts';
import { motionOutcome } from './visible-motion-experiments.ts';
import { expectationFor } from './expected-coherences.ts';

export type SurfaceProof = {
  appearance: string;
  medium: string;
  input: string;
  before: string;
  after: string;
};
export type SurfaceReading = { pixels: number[]; pending: number[]; fixed: number[]; refs: string[] };
export type SurfaceProbe = { source: string; from: number; to: number; stationary: string };
export const appearance = (o: NativeObservation, n: number) => o.palette?.[n] ?? String(n);
export const pattern = (o: NativeObservation, p: readonly number[]) =>
  JSON.stringify(p.map((n) => appearance(o, n)));

// Only the observed conversion travels. The position and mobility of an
// instance in the next scene are separate questions.
export function rememberSurface(
  m: MotionStudy,
  s: MotionInstruction,
  p: RelayState,
  rows: NativeRows,
  a: NativeObservation,
) {
  const old = m.position.state,
    after = a.observation_ref,
    before = m.latest;
  const added = p.supports.filter((n) => !old.supports.includes(n));
  const n = added[0];
  if (
    n === undefined ||
    added.length !== 1 ||
    p.supports.length !== old.supports.length + 1 ||
    p.loads.length !== old.loads.length - 1 ||
    s.targets.length !== 1 ||
    s.targets[0] !== n ||
    !m.water.includes(n) ||
    p.actors.includes(n) ||
    !before ||
    !after ||
    before === after
  )
    return;
  const pixels = tile(m, rows, n);
  const medium = new Set(
    m.water
      .filter((c) => !p.supports.includes(c))
      .flatMap((c) => {
        const patch = tile(m, rows, c);
        return patch.length === m.shape.pitch ** 2 && new Set(patch).size === 1
          ? [appearance(a, patch[0]!)]
          : [];
      }),
  );
  if (medium.size !== 1 || pixels.length !== m.shape.pitch ** 2 || new Set(pixels).size < 2) return;
  const drawing = pattern(a, pixels),
    change = before + '/' + after;
  if (
    !expectationFor(
      'C11',
      after,
      ['intervention', s.input, change],
      ['changement', 'support/' + drawing, change],
    )
  )
    return;
  m.surfaceProof = { appearance: drawing, medium: [...medium][0]!, input: s.input, before, after };
}

export function recoverSurfaces(
  proof: SurfaceProof,
  scene: MotionScene,
  base: RelayModel,
  state: RelayState,
  o: NativeObservation,
): SurfaceReading | undefined {
  const refs = [proof.before, proof.after];
  if (
    !proof.medium ||
    proof.before === proof.after ||
    !o.available_action_refs.includes(proof.input) ||
    !refs.every(
      (ref) =>
        ref &&
        expectationFor(
          'C24',
          o.observation_ref,
          ['origine', 'support', ref],
          ['utilisation', proof.input, 'support'],
        ),
    )
  )
    return;
  const pending: number[] = [];
  let pixels: number[] = [];
  for (const [key, t] of scene.tiles) {
    if (t.uniform || t.object || t.plate || t.gate || t.mirror || pattern(o, t.pixels) !== proof.appearance)
      continue;
    const [x, y] = key.split(',').map(Number),
      n = x! + 64 * y!;
    if (base.floor.has(n) || base.water.has(n)) continue;
    const neighbors = [-64, 64, -1, 1].map((d) => n + d).filter((c) => base.water.has(c));
    if (
      !neighbors.length ||
      !neighbors.every((c) => {
        const v = scene.tiles.get([c % 64, c >> 6].join(','));
        return v?.uniform && appearance(o, v.pixels[0]!) === proof.medium;
      })
    )
      continue;
    pending.push(n);
    pixels = [...t.pixels];
  }
  if (!pending.length) return;
  for (const n of pending) base.water.add(n);
  state.supports.push(...pending);
  state.supports.sort((a, b) => a - b);
  return { pixels, pending, fixed: [], refs };
}

// Hold just the candidate fixed while keeping every other role unchanged.
// A joint displacement of several unknowns cannot isolate one association.
export function surfaceContrast(
  m: MotionStudy,
  model: RelayModel,
  actor: number,
  input: string,
  before: RelayState,
  after: RelayState,
): SurfaceProbe | false | undefined {
  const reading = m.surfaceReading;
  if (!reading) return;
  const changed = reading.pending.filter((n) => before.supports.includes(n) && !after.supports.includes(n));
  if (!changed.length) return;
  const from = changed[0]!,
    axis = m.controls.find((t) => t.action === input)?.axis;
  if (changed.length !== 1 || axis === undefined || !after.supports.includes(from + axis)) return false;
  const held = relaySingleSteps(
    {
      ...model,
      trigger: '',
      fixedSupports: new Set([...reading.fixed, from]),
      controls: model.controls.map((cs, i) => (i === actor ? cs.filter((c) => c.action === input) : [])),
    },
    before,
  )[0];
  const stationary = motionOutcome(held?.after ?? before, actor);
  if (stationary === motionOutcome(after, actor)) return false;
  return { source: m.latest, from, to: from + axis, stationary };
}
