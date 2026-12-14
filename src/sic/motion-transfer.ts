import type { NativeObservation, NativeRows } from '../logos-engine/v6-native-types.ts';
import { dependencyQuestion } from './control-questions.ts';
import {
  motionBoard,
  type MotionScene,
  type MotionTile,
  type MotionModel,
} from './visible-motion-experiments.ts';
import type { MotionStudy } from './motion-study.ts';
import type { RelayMotion, RelayState } from './observed-relay-plan.ts';

type Shape = MotionStudy['shape'];
export type MotionTransfer = {
  mask: string;
  commands: string;
  members: { appearance: string; model: MotionModel; proofs: string[] }[];
  pattern: string;
  controls: RelayMotion[];
  verified: string[];
  boundary: string;
  directions: string[];
};
const appearance = (o: NativeObservation, n: number) => o.palette?.[n] ?? String(n);
const signature = (s: Shape) => JSON.stringify([s.pitch, s.mask]);
const input = (o: NativeObservation) => [...o.available_action_refs].sort().join(',');
const pattern = (o: NativeObservation, p: readonly number[]) =>
  JSON.stringify(p.map((n) => appearance(o, n)));
export function preserveMotion(
  m: MotionStudy,
  b: NativeObservation,
  a: NativeObservation,
): MotionTransfer | undefined {
  if (
    m.suspended ||
    m.latest !== b.observation_ref ||
    a.levels_completed <= b.levels_completed ||
    m.candidates.some((cs, i) => cs.length !== 1 || !m.proofs[i]?.length)
  )
    return;
  const members = m.inks.map((ink, i) => ({
    appearance: appearance(b, ink),
    model: m.candidates[i]![0]!,
    proofs: [...m.proofs[i]!],
  }));
  if (new Set(members.map((r) => r.appearance)).size !== members.length) return;
  return {
    mask: signature(m.shape),
    commands: input(b),
    members,
    pattern: pattern(b, m.motif),
    controls: m.controls.map((c) => ({ ...c })),
    verified: [...m.verified],
    directions: [...m.directions],
    boundary: a.observation_ref,
  };
}
type GateTile = { gate: { accent: number; open: boolean } | null; plateAccent: number | null };
type Scene = Omit<MotionScene, 'tiles'> & { tiles: ReadonlyMap<string, GateTile & MotionTile> };
const site = (c: string) => {
  const [x, y] = c.split(',').map(Number);
  return x! + 64 * y!;
};
export type MotionGate = {
  cell: number;
  control: number;
  rim: number;
  accent: number;
  source: string;
  opened?: string;
  closed?: string;
};
export function transferMotion(
  memory: MotionTransfer,
  scene: Scene,
  shape: Shape,
  o: NativeObservation,
): MotionStudy | undefined {
  if (
    signature(shape) !== memory.mask ||
    memory.commands !== input(o) ||
    memory.members.length !== scene.actors.length
  )
    return;
  const roles = scene.actors.map((a) => memory.members.filter((m) => m.appearance === appearance(o, a.ink)));
  if (
    roles.some((rs) => rs.length !== 1 || !rs[0]!.proofs.length) ||
    new Set(roles.map((rs) => rs[0])).size !== roles.length
  )
    return;
  const tiles = [...scene.tiles];
  const gates = tiles.filter(([, t]) => t.gate);
  const plates = tiles.filter(([, t]) => t.plate && !t.gate);
  if (gates.length !== 1 || plates.length !== 1) return;
  const [key, gate] = gates[0]!,
    [pad, plate] = plates[0]!;
  const rim = gate.pixels[0],
    accent = gate.gate!.accent,
    edge = plate.pixels[(shape.pitch ** 2 - 1) / 2 - 1];
  if (rim === undefined || edge === undefined || gate.gate!.open || plate.plateAccent === null) return;
  const source = o.observation_ref;
  if (
    !dependencyQuestion(
      source,
      { site: pad, mark: [edge, plate.plateAccent].join('/') },
      { site: key, mark: [rim, accent].join('/') },
    )
  )
    return;
  const board = motionBoard(scene, shape, key);
  if (!board) return;
  const { state, base, active } = board;
  const first = state.loads[0]!,
    motif = [...scene.tiles.get([first % 64, first >> 6].join(','))!.pixels];
  if (pattern(o, motif) !== memory.pattern) return;
  const relation = { cell: site(key), control: site(pad), rim, accent, source };
  return {
    initial: source,
    latest: source,
    shape,
    inks: scene.actors.map((a) => a.ink),
    goals: base.goals,
    plates: [relation.control],
    floor: [...base.floor].filter((n) => !state.reflectors.includes(n)),
    water: [...base.water],
    motif,
    arms: base.arms.map((a) => [...a]),
    contour: null,
    position: { active, state },
    candidates: roles.map((rs) => [rs[0]!.model]),
    proofs: roles.map((rs) => [...rs[0]!.proofs]),
    controls: memory.controls.map((c) => ({ ...c })),
    verified: [...memory.verified],
    directions: [...memory.directions],
    rejected: [],
    gate: relation,
    inherited: memory.boundary,
  };
}
export const coveredMotionSite = (s: RelayState, n: number) => s.actors.includes(n) || s.loads.includes(n);
// Unknown if the effect itself is covered. Only a previously measured opening
// licenses entering that cell.
export function gateMatches(m: MotionStudy, p: RelayState, rows: NativeRows) {
  const gate = m.gate;
  if (!gate) return true;
  const weighted = coveredMotionSite(p, gate.control);
  if (coveredMotionSite(p, gate.cell)) return !!gate.opened && weighted;
  const { phase, pitch, floor } = m.shape;
  const x = phase[0] + (gate.cell % 64) * pitch,
    y = phase[1] + (gate.cell >> 6) * pitch;
  const mid = Math.floor(pitch / 2),
    at = (i: number, j: number) => rows[y + j]?.[x + i];
  if (at(mid, mid) === undefined) return false;
  if (![0, pitch - 1].every((i) => [0, pitch - 1].every((j) => at(i, j) === gate.rim))) return false;
  const sides = [at(mid - 1, mid), at(mid + 1, mid), at(mid, mid - 1), at(mid, mid + 1)];
  return (
    sides.filter((c) => c === gate.accent).length === 3 &&
    (weighted
      ? at(mid, mid) === floor && sides.includes(floor)
      : at(mid, mid) !== floor && at(mid, mid) !== gate.rim && sides.includes(gate.rim))
  );
}
