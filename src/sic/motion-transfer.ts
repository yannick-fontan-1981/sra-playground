import type { NativeObservation, NativeRows } from '../logos-engine/v6-native-types.ts';
import { dependencyQuestion, releaseQuestion, measureRelease } from './control-questions.ts';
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
  initiallyOpen?: true;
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
  const plates = tiles.filter(([, t]) => !t.gate && t.plateAccent !== null);
  if (!gates.length || gates.length !== plates.length) return;
  const source = o.observation_ref;
  const relations: MotionGate[] = [];
  const p = shape.pitch;
  for (const [key, gate] of gates) {
    const rim = gate.pixels[0],
      { accent, open } = gate.gate!;
    if (rim === undefined || rim === accent) return;
    const matches = plates.filter(([pad, plate]) => {
      if (plate.plateAccent !== accent) return false;
      if (plate.plate) return plate.pixels[(p * p - 1) / 2 - 1] === rim;
      if (!scene.actors.some((a) => a.cell === pad)) return false;
      const corners = [0, p - 1, p * (p - 1), p * p - 1].map((i) => plate.pixels[i]);
      return corners.filter((n) => n === rim).length === 3 && corners.includes(accent);
    });
    if (matches.length !== 1) return;
    const [pad, plate] = matches[0]!;
    if (open === plate.plate || relations.some((g) => g.control === site(pad))) return;
    if (
      !dependencyQuestion(
        source,
        { site: pad, mark: [rim, plate.plateAccent].join('/') },
        { site: key, mark: [rim, accent].join('/') },
      )
    )
      return;
    relations.push({
      cell: site(key),
      control: site(pad),
      rim,
      accent,
      source,
      ...(open ? { initiallyOpen: true as const } : {}),
    });
  }
  const board = motionBoard(scene, shape, new Set(gates.map(([k]) => k)));
  if (!board) return;
  const { state, base, active } = board;
  const first = state.loads[0]!,
    motif = [...scene.tiles.get([first % 64, first >> 6].join(','))!.pixels];
  if (pattern(o, motif) !== memory.pattern) return;
  return {
    initial: source,
    latest: source,
    shape,
    inks: scene.actors.map((a) => a.ink),
    goals: base.goals,
    plates: relations.map((g) => g.control),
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
    gates: relations,
    inherited: memory.boundary,
  };
}
export const coveredMotionSite = (s: RelayState, n: number) => s.actors.includes(n) || s.loads.includes(n);
export function gateMatches(m: MotionStudy, p: RelayState, rows: NativeRows) {
  return (m.gates ?? []).every((gate) => {
    const weighted = coveredMotionSite(p, gate.control);
    if (coveredMotionSite(p, gate.cell))
      return weighted && !!(gate.opened || (gate.initiallyOpen && !gate.closed));
    return visibleGate(m, gate, rows) === weighted;
  });
}
export function releaseTrial(m: MotionStudy, gate: MotionGate, operation: string) {
  const source = m.latest,
    control = String(gate.control),
    effect = String(gate.cell);
  if (!(gate.opened || (gate.initiallyOpen && !gate.closed))) return;
  return releaseQuestion(
    source,
    { site: control, active: coveredMotionSite(m.position.state, gate.control) },
    { site: effect, active: !coveredMotionSite(m.position.state, gate.cell) },
    { source, control, effect },
    { source, site: control, operation },
  );
}
export type ReleaseTrial = NonNullable<ReturnType<typeof releaseTrial>>;
export function observeRelease(
  m: MotionStudy,
  trial: ReleaseTrial,
  p: RelayState,
  rows: NativeRows,
  after: string,
) {
  const gates = m.gates ?? [];
  const gate = gates.find((g) => String(g.control) === trial.question.probe[1]);
  if (!gate || trial.question.source !== m.latest || coveredMotionSite(p, gate.cell)) return;
  const changed = gates.filter(
    (g) => coveredMotionSite(m.position.state, g.control) !== coveredMotionSite(p, g.control),
  );
  const measured = measureRelease(trial, {
    before: m.latest,
    after,
    released: changed.filter((g) => !coveredMotionSite(p, g.control)).map((g) => String(g.control)),
    activated: changed.filter((g) => coveredMotionSite(p, g.control)).map((g) => String(g.control)),
    effect: String(gate.cell),
    active: visibleGate(m, gate, rows),
  });
  if (measured)
    return { before: m.latest, after, control: gate.control, cell: gate.cell, outcome: measured[0]! };
}
function visibleGate(m: MotionStudy, gate: MotionGate, rows: NativeRows) {
  const { phase, pitch, floor } = m.shape;
  const x = phase[0] + (gate.cell % 64) * pitch,
    y = phase[1] + (gate.cell >> 6) * pitch;
  const mid = Math.floor(pitch / 2),
    at = (i: number, j: number) => rows[y + j]?.[x + i];
  if (at(mid, mid) === undefined) return;
  if (![0, pitch - 1].every((i) => [0, pitch - 1].every((j) => at(i, j) === gate.rim))) return;
  const sides = [at(mid - 1, mid), at(mid + 1, mid), at(mid, mid - 1), at(mid, mid + 1)];
  if (sides.includes(undefined) || sides.filter((c) => c === gate.accent).length !== 3) return;
  if (at(mid, mid) === floor && sides.includes(floor)) return true;
  if (at(mid, mid) !== floor && at(mid, mid) !== gate.rim && sides.includes(gate.rim)) return false;
}
