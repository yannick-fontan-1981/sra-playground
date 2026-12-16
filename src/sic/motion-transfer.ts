import { coveredAperture, gatePhase } from './observed-gate-phase.ts';
import { readOverlays } from './motion-bank.ts';
import { rememberMirror, type MirrorProof } from './motion-allocation.ts';
import { closesOnPress } from './remote-phase-barrier.ts';
import { expectationFor } from './expected-coherences.ts';
import type { SubjectMemory } from './motion-subjects.ts';
import {
  groupFor,
  weighted,
  pressureOccupant,
  agreedOpen,
  revisePressure,
  type PressureGroup,
  type PressureTest,
} from './pressure-hypotheses.ts';
import type { NativeObservation, NativeRows } from '../logos-engine/v6-native-types.ts';
import { dependencyQuestion, releaseQuestion, measureRelease } from './control-questions.ts';
import {
  motionBoard,
  motionModels,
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
  surfaceProof?: SurfaceProof;
  mirrorProof?: MirrorProof;
};
import { appearance, pattern, recoverSurfaces, type SurfaceProof } from './motion-surface.ts';
const signature = (s: Shape) => JSON.stringify([s.pitch, s.mask]);
const input = (o: NativeObservation) => [...o.available_action_refs].sort().join(',');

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
  const mirrorProof = rememberMirror(m, b);
  const surfaceProof = m.surfaceProof ?? (m.conversion && m.conversion.proof.concept?.confirmations.length
    ? m.conversion.proof : undefined);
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
    ...(mirrorProof ? { mirrorProof } : {}),
    ...(surfaceProof ? { surfaceProof } : {}),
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
  inverse?: true;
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
  const prior = { memory, roles: roles.map((rs) => rs[0]!) };
  const ordinary = readControlledScene(scene, shape, o, memory.controls, memory.pattern, prior);
  if (ordinary) return ordinary;
  const alternate = partitionControls(scene, shape, o, memory.pattern);
  return alternate && readControlledScene(alternate, shape, o, memory.controls, memory.pattern, prior);
}

// A framed body need not be another instance of the learned load. A novel
// rim repeated on an unbound figure suggests a testable remote dependency.
// Keep the original observations intact. The next pressure change must
// actually change the distant aperture before crossing is admissible.
export function partitionControls(scene: Scene, shape: Shape, o: NativeObservation, motif: string) {
  const tiles = new Map(scene.tiles);
  const items = [...tiles].filter(([, t]) => t.object && !t.gate);
  if (!items.some(([, t]) => pattern(o, t.pixels) === motif)) return;
  const foreign = items.filter(([, t]) => pattern(o, t.pixels) !== motif);
  if (!foreign.length) return;
  const mid = (shape.pitch ** 2 - 1) / 2;
  const occupied = new Set([...scene.actors.map(a => a.cell), ...scene.goals]);
  for (const [key, t] of foreign) {
    const accent = t.pixels[0];
    if (accent === undefined || accent === shape.floor || occupied.has(key) ||
      t.pixels[mid] === shape.floor || t.pixels[mid] === accent ||
      !t.pixels.every((v,i) => i === mid || v === accent) ||
      items.filter(([, a]) => a.pixels[0] === accent).length !== 1) return;
    const controls = [...tiles].filter(([k, p]) => !occupied.has(k) && !p.gate && !p.object && !p.mirror &&
      p.pixels.every((v,i) => v === (shape.mask.includes(i) ? accent : shape.floor)));
    if (controls.length !== 1) return;
    const [pad, mark] = controls[0]!;
    tiles.set(key, { ...t, object: false, gate: { accent, open: false } });
    tiles.set(pad, { ...mark, plate: true, plateAccent: accent });
  }
  return { ...scene, tiles };
}

// A compatible mark is a reason to test a dependency. It provides no
// evidence about an actor's movement, a direction or a prior level.
export function unfamiliarMotion(
  scene: Scene,
  shape: Shape,
  o: NativeObservation,
  controls: RelayMotion[],
): MotionStudy | undefined {
  const tiles = [...scene.tiles.values()];
  const available = o.available_action_refs;
  if (
    !o.observation_ref ||
    !tiles.some((t) => t.gate) ||
    !available.includes('ACTION6') ||
    !controls.length ||
    controls.some((c) => !available.includes(c.action))
  )
    return;
  const motifs = new Set(tiles.filter((t) => t.object).map((t) => pattern(o, t.pixels)));
  if (motifs.size !== 1) return;
  return readControlledScene(scene, shape, o, controls, [...motifs][0]!);
}

function readControlledScene(
  scene: Scene,
  shape: Shape,
  o: NativeObservation,
  controls: RelayMotion[],
  motifKey: string,
  prior?: { memory: MotionTransfer; roles: MotionTransfer['members'] },
): MotionStudy | undefined {
  const memory = prior?.memory;
  const tiles = [...scene.tiles];
  const gates = tiles.filter(([, t]) => t.gate);
  if (!gates.length && !motionBoard(scene, shape)?.plain) return;
  const source = o.observation_ref;
  const relations: MotionGate[] = [];
  const p = shape.pitch;
  const corners = [0, p - 1, p * (p - 1), p * p - 1];
  const cargo = tiles.find(([, t]) => t.object && pattern(o, t.pixels) === motifKey)?.[1];
  if (!cargo) return;
  // A load may already be holding an open passage. Require the learned
  // interior as well as the full pressure mark, independently of polarity.
  const plates = tiles.flatMap(([key, t]) => {
    if (t.gate) return [];
    if (t.plateAccent !== null) return [[key, t] as const];
    if (
      t.mirror ||
      t.uniform ||
      t.object ||
      scene.actors.some((a) => a.cell === key) ||
      !cargo.pixels.every((c, i) => corners.includes(i) || t.pixels[i] === c)
    )
      return [];
    const colors = corners.map((i) => t.pixels[i]);
    const marks = new Set(
      gates.flatMap(([, g]) =>
        g.pixels[0] !== g.gate!.accent &&
        colors.filter((v) => v === g.pixels[0]).length === 3 &&
        colors.includes(g.gate!.accent)
          ? [g.gate!.accent]
          : [],
      ),
    );
    if (marks.size !== 1) return [];
    return [[key, { ...t, plateAccent: [...marks][0]! }] as const];
  });
  if (gates.length > plates.length) return;
  const normalized = new Map(tiles);
  const reserved = new Set<number>();
  const candidates = [];
  for (const [key, gate] of gates) {
    const rim = gate.pixels[0],
      { accent, open } = gate.gate!;
    if (rim === undefined) return;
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
    // A common sign permits shared inputs. It says nothing yet about
    // whether two outputs will agree after the next intervention.
    for (const other of candidates) {
      if (!controls.some((n) => other.controls.includes(n))) continue;
      if (
        controls.length < 2 ||
        other.controls.join() !== controls.join() ||
        !expectationFor(
          'C23',
          source,
          ...controls.flatMap((n) => [
            ['condition', key, String(n)],
            ['variable', String(n)],
          ]),
        )
      )
        return;
    }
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
        pattern(o, x.pixels) !== motifKey &&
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
    const inverse = controls.length === 1 && closesOnPress(open, coveredMotionSite(state, control));
    // An initially covered control can obscure its occupant. Do not infer
    // a reversed relation from a closed passage and an ambiguous weight.
    if ((inverse && !open) || (controls.length > 1 && !group)) return;
    relations.push({
      cell,
      control,
      rim,
      accent,
      source,
      ...(open ? { initiallyOpen: true as const } : {}),
      ...(inverse ? { inverse: true as const } : {}),
      ...(group ? { group } : {}),
    });
  }
  const motif = [...cargo.pixels];
  let rebound: MotionStudy['rebound'];
  const memoryOfBodies = memory?.subjects;
  if (memoryOfBodies) {
    const bodies = tiles.filter(([, t]) => pattern(o, t.pixels) === memoryOfBodies.appearance);
    if (bodies.length) {
      const cells = bodies.map(([key]) => site(key));
      if (
        cells.some(
          (n) =>
            base.floor.has(n) || base.water.has(n) || ![-1, 1, 64, -64].some((d) => base.floor.has(n + d)),
        )
      )
        return;
      const proofs = memoryOfBodies.proofs.filter(
        (t) =>
          t.before &&
          t.after &&
          t.before !== t.after &&
          o.available_action_refs.includes(t.input) &&
          prior?.roles.some((r) => r.model === t.role),
      );
      const required = ['joint', 'exchange', 'disappearance'];
      if (
        !required.every((kind) =>
          proofs.some(
            (t) =>
              t.kind === kind &&
              [t.before, t.after].every((ref) =>
                expectationFor('C24', source, ['origine', kind, ref], ['utilisation', t.input, kind]),
              ),
          ),
        )
      )
        return;
      rebound = {
        pixels: [...bodies[0]![1].pixels],
        cells,
        refs: proofs.flatMap((t) => [t.before, t.after]),
      };
      for (const n of cells) base.floor.add(n);
      state.subjects = [...cells].sort((a, b) => a - b);
    }
  }
  const surfaceReading = memory?.surfaceProof && recoverSurfaces(memory.surfaceProof, scene, base, state, o, {motif,mask:shape.mask});
  const overlays =
    memory?.mirrorProof && memory.surfaceProof
      ? readOverlays(tiles, base, shape, o, memory.mirrorProof, memory.surfaceProof, relations)
      : undefined;
  return {
    ...(overlays ? { overlays } : {}),
    ...(memory?.mirrorProof ? { mirrorProof: memory.mirrorProof } : {}),
    ...(memory?.surfaceProof ? { surfaceProof: memory.surfaceProof } : {}),
    ...(surfaceReading ? { surfaceReading } : {}),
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
    candidates: prior ? prior.roles.map((r) => [r.model]) : state.actors.map(() => [...motionModels]),
    ...(board.plain ? { jointDestinations: { route: [] } } : {}),
    proofs: prior ? prior.roles.map((r) => [...r.proofs]) : state.actors.map(() => []),
    controls: controls.map((c) => ({ ...c })),
    verified: [...(memory?.verified ?? [])],
    directions: [...(memory?.directions ?? [])],
    rejected: [],
    gates: relations,
    ...(relations.some((g) => g.inverse) ? { phase: { refs: [source], confirmed: [] } } : {}),
    ...(surfaces.length ? { surfaces } : {}),
    ...(memory ? { inherited: memory.boundary } : {}),
    ...(memory?.subjects ? { subjectMemory: memory.subjects } : {}),
    ...(rebound ? { rebound } : {}),
  };
}
export const coveredMotionSite = weighted;
export function gateMatches(m: MotionStudy, p: RelayState, rows: NativeRows, probe?: PressureTest) {
  return (m.gates ?? []).every((gate) => {
    if (gate.group) {
      const g = gate.group;
      const test = probe?.cell === gate.cell ? probe : probe?.peers?.find((t) => t.cell === gate.cell);
      const changed = g.sites.filter((n) => weighted(m.position.state, n) !== weighted(p, n));
      if (changed.length) {
        if (
          !test ||
          (test.joint
            ? changed.join() !== test.joint.join() || !changed.every((n) => weighted(p, n))
            : changed.length !== 1) ||
          test.site !== changed[0] ||
          test.input !== probe?.input ||
          test.source !== m.latest ||
          test.active !== weighted(p, test.site) ||
          weighted(p, gate.cell)
        )
          return false;
        const open = visibleGate(m, gate, rows);
        return open !== undefined && test.forecasts.some((f) => f.outcome === (open ? 'open' : 'closed'));
      }
      if (test) return false;
      if (weighted(p, gate.cell)) return g.open && agreedOpen(g, p);
      return visibleGate(m, gate, rows) === g.open;
    }
    const held = coveredMotionSite(p, gate.control) !== !!gate.inverse;
    if (coveredMotionSite(p, gate.cell))
      return held && !!(gate.opened || (gate.initiallyOpen && !gate.closed));
    const reading = visibleGate(m, gate, rows);
    if (reading === undefined && held && gate.opened && gate.rim === gate.accent && m.projectionInquiry)
      return coveredAperture(m.shape,gate,rows,m.contour,m.inks);
    return reading === held;
  });
}
export function recordPressure(
  m: MotionStudy,
  test: PressureTest,
  p: RelayState,
  rows: NativeRows,
  after: string,
) {
  const tests = [test, ...(test.peers ?? [])];
  const targets = m.gates?.filter((g) => g.group?.sites.includes(test.site)) ?? [];
  if (!targets.length || targets.length !== tests.length) return false;
  const pending = [];
  for (const gate of targets) {
    const t = tests.find((t) => t.cell === gate.cell);
    if (!t || t.site !== test.site || t.input !== test.input) return false;
    const revised = revisePressure(gate.group!, t, m.latest, after, p, visibleGate(m, gate, rows));
    if (!revised?.live.length) return false;
    pending.push({ gate, revised });
  }
  for (const { gate, revised } of pending) {
    gate.group = revised;
    if (revised.open) gate.opened = after;
    else {
      gate.closed = after;
      delete gate.opened;
    }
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
  const gate = gates.find(
    (g) =>
      String(g.cell) === trial.question.forecasts[0]?.[1] &&
      (g.group ? g.group.sites.includes(control) : g.control === control),
  );
  if (!gate || trial.question.source !== m.latest || coveredMotionSite(p, gate.cell)) return;
  const changed = m.plates.filter((n) => weighted(m.position.state, n) !== weighted(p, n));
  const measured = measureRelease(trial, {
    before: m.latest,
    after,
    sites: m.plates.map((n) => ({
      site: String(n),
      before: pressureOccupant(m.position.state, n),
      after: pressureOccupant(p, n),
    })),
    released: changed.filter((n) => !weighted(p, n)).map(String),
    activated: changed.filter((n) => weighted(p, n)).map(String),
    effect: String(gate.cell),
    active: visibleGate(m, gate, rows),
  });
  if (measured) return { before: m.latest, after, control, cell: gate.cell, outcome: measured[0]! };
}
export function visibleGate(m: MotionStudy, gate: MotionGate, rows: NativeRows) {
  return gatePhase(m.shape, gate, rows);
}
