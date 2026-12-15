import { appearance, pattern } from './motion-surface.ts';
import { measuredDirections } from './inner-voice-passage.ts';
import { motionBoard, type MotionScene } from './visible-motion-experiments.ts';
import type { MotionTransfer } from './motion-transfer.ts';
import type { NativeObservation } from '../logos-engine/v6-native-types.ts';
import { expectationFor } from './expected-coherences.ts';

type Glyph = { pixels: readonly number[]; plate: boolean; gate: unknown; mirror: unknown };
type Geometry = { pitch: number; mask: number[]; floor: number; backing: number; inks: number[] };

// Look for a visible control, a superposition carrying the same two
// pigments and a distinct third inscription. The last one is a candidate
// output only. Its initial image cannot establish that it is a gate.
export function sharedMark<K>(tiles: ReadonlyMap<K, Glyph>, shape: Geometry, peer: number) {
  const { pitch: p, floor, mask } = shape,
    mid = (p * p - 1) / 2;
  const corners = [0, p - 1, p * p - p, p * p - 1];
  if (
    !mask.includes(mid) ||
    mask.some((i) => corners.includes(i)) ||
    mask.length < 3 ||
    shape.inks.includes(peer)
  )
    return;
  const entries = [...tiles].filter(([, t]) => !t.gate && !t.mirror && t.pixels.length === p * p);
  const candidates = [];
  for (const [free, t] of entries) {
    if (!t.plate) continue;
    const arm = mask.find((i) => i !== mid)!;
    const accent = t.pixels[mid]!,
      rim = t.pixels[arm]!;
    if (
      new Set([accent, rim, peer, floor]).size !== 4 ||
      !t.pixels.every((c, i) => c === (i === mid ? accent : mask.includes(i) ? rim : floor))
    )
      continue;
    const covered = entries.filter(([, u]) => {
      const values = corners.map((i) => u.pixels[i]);
      return (
        values.filter((c) => c === rim).length === 3 &&
        values.includes(accent) &&
        u.pixels.every((c, i) => corners.includes(i) || c === (mask.includes(i) ? peer : floor))
      );
    });
    const outputs = entries.filter(([, u]) => {
      const inner = u.pixels[arm]!;
      return (
        ![rim, accent, floor, peer].includes(inner) &&
        u.pixels.every((c, i) => c === (i === mid ? accent : mask.includes(i) ? inner : rim))
      );
    });
    if (covered.length === 1 && outputs.length === 1) {
      const [output, symbol] = outputs[0]!;
      candidates.push({ free, covered: covered[0]![0], output, accent, rim, initial: [...symbol.pixels] });
    }
  }
  if (candidates.length === 1) return candidates[0];
}

export type VisibleSignal = {
  sites: number[];
  output: number;
  accent: number;
  rim: number;
  initial: number[];
};
export function bindMarkedMotion(
  scene: MotionScene,
  shape: Geometry,
  memory: MotionTransfer,
  o: NativeObservation,
  signal: VisibleSignal,
  select: string,
  trigger: string,
  encode: (c: string) => number,
) {
  const source = o.observation_ref;
  if (
    memory.mask !== JSON.stringify([shape.pitch, shape.mask]) ||
    memory.commands !== [...o.available_action_refs].sort().join(',') ||
    !trigger ||
    !o.available_action_refs.includes(trigger) ||
    trigger === select ||
    !o.available_action_refs.includes(select) ||
    scene.actors.length !== memory.members.length ||
    new Set(memory.members.map((m) => m.appearance)).size !== memory.members.length
  )
    return;
  const roles = shape.inks.map((i) => memory.members.find((r) => r.appearance === appearance(o, i)));
  if (roles.some((r) => !r?.proofs.length || r.proofs.some((ref) => !ref))) return;
  const directions = measuredDirections(
    source,
    o.available_action_refs,
    memory.controls,
    memory.verified,
    memory.directions,
  );
  if (directions?.length !== 4 || directions.some((d) => d.action === select || d.action === trigger)) return;
  const body = motionBoard(
    { ...scene, actors: shape.inks.map((i) => scene.actors.find((a) => a.ink === i)!) },
    shape,
  );
  if (!body || body.base.floor.has(signal.output) || body.base.water.has(signal.output)) return;
  const { base, state, active } = body;
  const known = [...scene.tiles].find(([, t]) => t.object && pattern(o, t.pixels) === memory.pattern)?.[1]
    .pixels;
  if (!known || !state.loads.length) return;
  const mid = (known.length - 1) / 2;
  const cargo = [[...known]];
  const questions = [];
  for (const [cell, t] of scene.tiles) {
    const id = encode(cell);
    if (t.uniform || base.floor.has(id) || id === signal.output) continue;
    const hue = t.pixels[mid]!;
    if (
      [shape.backing, shape.floor, known[mid]!].includes(hue) ||
      !t.pixels.every((v, i) => v === (i !== mid && shape.mask.includes(i) ? known[mid] : hue))
    )
      return;
    // A common contact mark licenses a test, not a permanent assignment.
    const tag = 'contact/' + known[mid],
      name = 'candidate/' + id;
    const q = expectationFor(
      'C20',
      source,
      ['forme', 'load', known.join()],
      ['forme', name, t.pixels.join()],
      ['interface', 'load', tag],
      ['interface', name, tag],
    );
    if (!q) return;
    questions.push(q);
    if (!cargo.some((g) => g.join() === t.pixels.join())) cargo.push([...t.pixels]);
    base.floor.add(id);
    state.loads.push(id);
  }
  state.loads.sort((a, b) => a - b);
  const operator = { roles: roles.map((r) => r!.model), directions, trigger, cargo };
  const evidence = [...roles.flatMap((r) => r!.proofs), ...memory.directions];
  return { base, state, active, operator, evidence, questions };
}
