import type { SubjectMemory } from './motion-subjects.ts';
import {
  groupFor,
  weighted,
  agreedOpen,
  revisePressure,
  type PressureGroup,
  type PressureTest,
} from './pressure-hypotheses.ts';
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
  geometry?: Shape;
  mask: string;
  commands: string;
  members: { appearance: string; model: MotionModel; proofs: string[] }[];
  pattern: string;
  controls: RelayMotion[];
  verified: string[];
  boundary: string;
  directions: string[];
  subjects?: SubjectMemory;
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
    geometry: {
      pitch: m.shape.pitch,
      phase: [...m.shape.phase],
      mask: [...m.shape.mask],
      floor: m.shape.floor,
      backing: m.shape.backing,
    },
    mask: signature(m.shape),
    commands: input(b),
    members,
    pattern: pattern(b, m.motif),
    controls: m.controls.map((c) => ({ ...c })),
    verified: [...m.verified],
    directions: [...m.directions],
    boundary: a.observation_ref,
    ...(m.subjectMemory ? { subjects: m.subjectMemory } : {}),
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
  group?: PressureGroup;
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
  if (!gates.length || gates.length > plates.length) return;
  const source = o.observation_ref;
  const relations: MotionGate[] = [];
  const p = shape.pitch;
  const corners = [0, p - 1, p * (p - 1), p * p - 1];
  const cargo = tiles.find(([, t]) => t.object && pattern(o, t.pixels) === memory.pattern)?.[1];
  if (!cargo) return;
  const normalized = new Map(tiles);
  const reserved = new Set<number>();
  const candidates = [];
  for (const [key, gate] of gates) {
    const rim = gate.pixels[0],
      { accent, open } = gate.gate!;
    if (rim === undefined || rim === accent) return;
    const controls: number[] = [];
    for (const [pad, plate] of plates) {
      if (plate.plateAccent !== accent) continue;
      if (plate.plate) {
        if (plate.pixels[(p * p - 1) / 2 - 1] !== rim) continue;
      } else {
        const colors = corners.map((i) => plate.pixels[i]);
        if (colors.filter((n) => n === rim).length !== 3 || !colors.includes(accent)) continue;
        if (!scene.actors.some((a) => a.cell === pad)) {
          // A pressure glyph can replace only the four corners of a known
          // load. Verify every other pixel before accounting for its mass.
          if (!cargo.pixels.every((v, i) => corners.includes(i) || plate.pixels[i] === v)) return;
          normalized.set(pad, { ...plate, pixels: cargo.pixels, object: true });
        }
      }
      if (reserved.has(site(pad))) return;
      if (
        !dependencyQuestion(
          source,
          { site: pad, mark: [rim, plate.plateAccent].join('/') },
          { site: key, mark: [rim, accent].join('/') },
        )
      )
        return;
      reserved.add(site(pad));
      controls.push(site(pad));
    }
    if (!controls.length) return;
    candidates.push({ controls, cell: site(key), rim, accent, open });
  }
  const surfaces: NonNullable<MotionStudy['surfaces']> = [];
  for (const [pad, t] of plates) {
    const control = site(pad);
    if (reserved.has(control) || t.plate || !scene.actors.some((a) => a.cell === pad)) continue;
    const colors = corners.map((i) => t.pixels[i]);
    const rim = colors.find((c) => c !== undefined && colors.filter((x) => x === c).length === 3);
    if (rim === undefined || !colors.includes(t.plateAccent!)) return;
    const marked = tiles.filter(
      ([, x]) =>
        x.object &&
        pattern(o, x.pixels) !== memory.pattern &&
        x.pixels.every((v, i) => v === (i === (p * p - 1) / 2 ? t.plateAccent : rim)),
    );
    if (marked.length !== 1) return;
    const [key, tile] = marked[0]!;
    const mark = [rim, t.plateAccent].join('/');
    // A uniform frame lacks an open/closed indicator. Test whether it
    // supports passage while the corresponding mark is held.
    if (
      surfaces.some((s) => s.cell === site(key)) ||
      !dependencyQuestion(source, { site: pad, mark }, { site: key, mark })
    )
      return;
    surfaces.push({ cell: site(key), control, source, pixels: [...tile.pixels] });
    reserved.add(control);
    normalized.set(key, { ...tile, object: false, plate: true });
  }
  if (!candidates.some((c) => c.controls.length > 1) && reserved.size !== plates.length) return;
  const board = motionBoard({ ...scene, tiles: normalized }, shape, new Set(gates.map(([k]) => k)));
  if (!board) return;
  const { state, base, active } = board;
  for (const { controls, cell, rim, accent, open } of candidates) {
    const control = controls[0]!;
    const group = controls.length > 1 ? groupFor(controls, state, open, source) : undefined;
    if (controls.length === 1 ? open !== coveredMotionSite(state, control) : !group) return;
    relations.push({
      cell,
      control,
      rim,
      accent,
      source,
      ...(open ? { initiallyOpen: true as const } : {}),
      ...(group ? { group } : {}),
    });
  }
  const motif = [...cargo.pixels];
  return {
    initial: source,
    latest: source,
    shape,
    inks: scene.actors.map((a) => a.ink),
    goals: base.goals,
    plates: [...reserved],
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
    ...(surfaces.length ? { surfaces } : {}),
    inherited: memory.boundary,
    ...(memory.subjects ? { subjectMemory: memory.subjects } : {}),
  };
}
export const coveredMotionSite = weighted;
export function gateMatches(m: MotionStudy, p: RelayState, rows: NativeRows, probe?: PressureTest) {
  return (m.gates ?? []).every((gate) => {
    if (gate.group) {
      const g = gate.group;
      const changed = g.sites.filter((n) => weighted(m.position.state, n) !== weighted(p, n));
      if (changed.length) {
        if (
          changed.length !== 1 ||
          !probe ||
          probe.site !== changed[0] ||
          probe.cell !== gate.cell ||
          probe.source !== m.latest ||
          probe.active !== weighted(p, probe.site) ||
          weighted(p, gate.cell)
        )
          return false;
        const open = visibleGate(m, gate, rows);
        return open !== undefined && probe.forecasts.some((f) => f.outcome === (open ? 'open' : 'closed'));
      }
      if (probe?.cell === gate.cell) return false;
      if (weighted(p, gate.cell)) return g.open && agreedOpen(g, p);
      return visibleGate(m, gate, rows) === g.open;
    }
    const held = coveredMotionSite(p, gate.control);
    if (coveredMotionSite(p, gate.cell))
      return held && !!(gate.opened || (gate.initiallyOpen && !gate.closed));
    return visibleGate(m, gate, rows) === held;
  });
}
export function recordPressure(
  m: MotionStudy,
  test: PressureTest,
  p: RelayState,
  rows: NativeRows,
  after: string,
) {
  const gate = m.gates?.find((g) => g.cell === test.cell);
  if (!gate?.group) return false;
  const revised = revisePressure(gate.group, test, m.latest, after, p, visibleGate(m, gate, rows));
  if (!revised || !revised.live.length) return false;
  gate.group = revised;
  if (revised.open) gate.opened = after;
  else {
    gate.closed = after;
    delete gate.opened;
  }
  return true;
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
  const control = Number(trial.question.probe[1]);
  const gate = gates.find((g) => (g.group ? g.group.sites.includes(control) : g.control === control));
  if (!gate || trial.question.source !== m.latest || coveredMotionSite(p, gate.cell)) return;
  const changed = m.plates.filter((n) => weighted(m.position.state, n) !== weighted(p, n));
  const measured = measureRelease(trial, {
    before: m.latest,
    after,
    released: changed.filter((n) => !weighted(p, n)).map(String),
    activated: changed.filter((n) => weighted(p, n)).map(String),
    effect: String(gate.cell),
    active: visibleGate(m, gate, rows),
  });
  if (measured) return { before: m.latest, after, control, cell: gate.cell, outcome: measured[0]! };
}
export function visibleGate(m: MotionStudy, gate: MotionGate, rows: NativeRows) {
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
