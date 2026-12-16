import type { NativeObservation, NativeRows, NativeExecution } from '../logos-engine/v6-native-types.ts';
import type { MotionStudy, MotionInstruction } from './motion-study.ts';
import { compareAllocations } from './inner-voice-allocation.ts';
import { expectationFor } from './expected-coherences.ts';
import { tile } from './motion-corner.ts';
import { pattern } from './motion-surface.ts';
import { routeCost } from './motion-passage.ts';
import { motionOutcome } from './visible-motion-experiments.ts';
import { pressureTest } from './pressure-hypotheses.ts';
import { visibleGate, type MotionGate } from './motion-transfer.ts';
import {
  findRelayPlan,
  projectRelayReflection,
  type RelayStep,
  type RelayModel,
  type RelayState,
} from './observed-relay-plan.ts';

const axes = [-64, 64, -1, 1];
export type MirrorProof = { pattern: string; arms: number[]; trigger: string; refs: string[] };
export function rememberMirror(m: MotionStudy, o: NativeObservation): MirrorProof | undefined {
  const d = m.phase?.mirror,
    proof = m.surfaceProof;
  if (
    !d ||
    !proof ||
    !d.gate.inverse ||
    !m.reflection ||
    proof.input !== d.trigger ||
    d.axis !== d.pivot - d.gate.cell ||
    !m.phase!.refs.includes(proof.after) ||
    !m.phase!.refs.includes(proof.before)
  )
    return m.mirrorProof;
  return {
    pattern: pattern(o, d.pixels),
    arms: [...d.arms],
    trigger: d.trigger,
    refs: [...new Set(m.phase!.refs)],
  };
}
type Pair = {
  free: number;
  cell: number;
  axis: number;
  seat: number;
  isolated: number;
  pad: number;
  origin: number;
  release: number;
  rim: number;
  accent: number;
  other: number;
  group: number;
  trigger: string;
  mirror: number[];
  masked: number[];
  refs: string[];
};
export type Assignment = {
  pair: Pair;
  choice: NonNullable<ReturnType<typeof compareAllocations>>;
  route: RelayStep[];
  projected?: string;
  released?: string;
};
export function projectionPairs(m: MotionStudy, o: NativeObservation, rows: NativeRows) {
  const answers: Pair[] = [];
  const mirror = m.mirrorProof,
    proof = m.surfaceProof,
    source = m.latest;
  if (
    !mirror ||
    !proof ||
    !proof.before ||
    !proof.after ||
    proof.before === proof.after ||
    source !== o.observation_ref ||
    mirror.arms.length !== 2 ||
    !mirror.refs.includes(proof.before) ||
    !mirror.refs.includes(proof.after) ||
    proof.input !== mirror.trigger ||
    !o.available_action_refs.includes(proof.input) ||
    m.position.state.reflectors.length !== 1 ||
    m.position.state.loads.length !== 1 ||
    !mirror.refs.every(
      (ref) =>
        ref &&
        expectationFor(
          'C24',
          source,
          ['origine', 'projection', ref],
          ['utilisation', proof.input, 'projection'],
        ),
    )
  )
    return answers;
  const { pitch: p, floor } = m.shape,
    mid = (p * p - 1) / 2;
  const known = new Set([...m.floor, ...m.water, ...m.position.state.reflectors]);
  const frontier = new Set(m.floor.flatMap((n) => axes.map((a) => n + a)).filter((n) => !known.has(n)));
  const sides = [-p, p, -1, 1];
  const sourceFor = (pivot: number, target: number) => {
    for (const [i, arm] of mirror.arms.entries()) {
      const span = (target - pivot) / arm,
        other = mirror.arms[1 - i]!;
      if (
        Number.isInteger(span) &&
        span > 0 &&
        span < 64 &&
        (Math.abs(arm) !== 1 || target >> 6 === pivot >> 6)
      ) {
        const from = pivot + span * other;
        if ((Math.abs(other) !== 1 || from >> 6 === pivot >> 6) && m.floor.includes(from)) return from;
      }
    }
  };
  const free = m.position.state.reflectors[0]!,
    drawing = tile(m, rows, free);
  if (pattern(o, drawing) !== mirror.pattern || m.arms[0]?.join() !== mirror.arms.join()) return answers;
  for (const cell of frontier) {
    const pixels = tile(m, rows, cell);
    if (pixels.length !== p * p || !drawing.every((v, i) => v === floor || pixels[i] === v)) continue;
    const holes = sides.flatMap((d, i) => (pixels[mid + d] === floor ? [axes[i]!] : []));
    if (holes.length !== 1) continue;
    const axis = -holes[0]!,
      seat = cell + axis;
    const group = m.gates?.find((g) => g.group?.sites.length === 2 && g.group.sites.includes(seat));
    if (
      !group?.group ||
      group.group.open ||
      !group.group.samples.some((s) => s.gate === 'closed' && s.active.includes(seat))
    )
      continue;
    const isolated = group.group.sites.find((c) => c !== seat)!;
    if (axes.some((a) => m.floor.includes(isolated + a) || m.position.state.supports.includes(isolated + a)))
      continue;
    const pad = sourceFor(cell, isolated);
    const other = m.gates?.find((g) => !g.group && !g.inverse && g.control === pad);
    if (!other || pad === undefined) continue;
    for (const release of m.floor) {
      const glyph = tile(m, rows, release),
        accent = glyph[mid],
        rim = glyph[mid - 1];
      if (
        m.plates.includes(release) ||
        accent === undefined ||
        rim === undefined ||
        accent === rim ||
        accent === floor ||
        rim === floor ||
        !sides.every((d) => glyph[mid + d] === rim) ||
        !pixels.includes(accent) ||
        !pixels.includes(rim)
      )
        continue;
      const origin = sourceFor(free, release);
      if (origin === undefined || !m.position.state.loads.includes(origin)) continue;
      const mark = rim + '/' + accent;
      if (
        !expectationFor(
          'C08',
          source,
          ['commande', String(release)],
          ['variable', String(cell)],
          ['marque', String(release), mark],
          ['marque', String(cell), mark],
        ) ||
        !expectationFor(
          'C22',
          source,
          ['impulsionPossible', 'closing/' + cell, String(axis)],
          ['contactOrienté', 'closing/' + cell, 'mirror/' + cell, String(axis)],
        ) ||
        !expectationFor(
          'C07',
          source,
          ['partie', 'open', String(isolated)],
          ['partie', 'open', String(seat)],
          ['offre', 'projection', String(isolated)],
          ['offre', 'translation', String(seat)],
        )
      )
        continue;
      answers.push({
        free,
        cell,
        axis,
        seat,
        isolated,
        pad,
        origin,
        release,
        rim,
        accent,
        other: other.cell,
        group: group.cell,
        trigger: proof.input,
        mirror: drawing,
        masked: pixels,
        refs: [...new Set([...mirror.refs, ...group.group.proofs, source])],
      });
    }
  }
  return answers;
}

function project(model: RelayModel, state: RelayState, pair: Pair, actor: number) {
  const { cell, trigger, isolated, release } = pair;
  const step = projectRelayReflection(
    { ...model, trigger, arms: [...model.arms, model.arms[0]!], floor: new Set([...model.floor, cell]) },
    { ...state, reflectors: [...state.reflectors, cell] },
    actor,
  );
  if (!step || step.projected.length !== 2 || ![isolated, release].every((n) => step.projected.includes(n)))
    return;
  return step;
}
const gap = (a: number, b: number) => Math.abs((a % 64) - (b % 64)) + Math.abs((a >> 6) - (b >> 6));
export async function assignProjection(
  m: MotionStudy,
  o: NativeObservation,
  rows: NativeRows,
  model: RelayModel,
  remaining: number,
  execution?: NativeExecution,
): Promise<Assignment | undefined> {
  const pairs = projectionPairs(m, o, rows);
  if (pairs.length !== 1) return;
  const pair = pairs[0]!,
    { pad, origin, isolated, release } = pair;
  const { active, state } = m.position;
  const choices = [];
  for (const occupant of ['actor', 'load'] as const) {
    const load = occupant === 'load' ? pad : origin,
      actor = occupant === 'load' ? origin : pad;
    const route = await findRelayPlan(model, state, {
      maxNodes: 48000,
      singleStep: true,
      yieldControl: execution?.yieldControl ?? (async () => {}),
      signal: execution?.signal,
      objective: {
        accept: (s) => s.loads.includes(load) && s.actors.includes(actor),
        admit: (s) => s.loads.length === 1,
        rank: (s) =>
          5 * gap(s.loads[0]!, load) +
          3 * Math.min(...s.actors.map((n) => gap(n, actor))) +
          2 * Math.min(...s.actors.map((n) => gap(n, s.loads[0]!))),
      },
    });
    if (!route?.length) return;
    const last = route.at(-1)!,
      step = project(model, last.after, pair, last.actor);
    if (
      !step ||
      !step.after.loads.includes(occupant === 'load' ? isolated : release) ||
      !step.after.actors.includes(occupant === 'load' ? release : isolated)
    )
      return;
    const available = step.after.actors.filter(
      (n) =>
        model.goals.includes(n) ||
        axes.some((a) => model.floor.has(n + a) || step.after.supports.includes(n + a)),
    ).length;
    choices.push({ occupant, available, cost: routeCost(route, active) + 1, route });
  }
  const choice = compareAllocations(
    m.latest,
    isolated,
    m.goals.length,
    remaining,
    choices.map(({ route, ...rest }) => rest),
    [m.shape.mask.join(), m.motif.join()],
  );
  // This composition validates the landing of an agent on the release
  // control. Leave the opposite assignment to ordinary planning.
  if (choice?.chosen !== 'load') return;
  return { choice, pair, route: choices.find((c) => c.occupant === choice.chosen)!.route };
}
export function coveredGate(pair: Pair, source: string): MotionGate {
  return {
    cell: pair.cell,
    control: pair.release,
    rim: pair.rim,
    accent: pair.accent,
    inverse: true,
    source,
  };
}
export function jointProjection(
  m: MotionStudy,
  model: RelayModel,
  rows: NativeRows,
): MotionInstruction | undefined {
  const assignment = m.assignment!;
  const { pair } = assignment,
    { active, state } = m.position;
  const { free, cell, pad, group, origin, seat, trigger, isolated, release } = pair;
  const gate = m.gates?.find((g) => g.cell === group);
  if (
    !gate?.group ||
    !state.loads.includes(pad) ||
    !state.actors.includes(origin) ||
    tile(m, rows, cell).join() !== pair.masked.join() ||
    tile(m, rows, free).join() !== pair.mirror.join() ||
    !expectationFor(
      'C21',
      m.latest,
      ['produit', 'project', String(release)],
      ['requiert', 'close', String(release)],
    )
  )
    return;
  const step = project(model, state, pair, active);
  if (!step || !step.after.loads.includes(isolated) || !step.after.actors.includes(release)) return;
  step.after.reflectors = [free, seat];
  step.after.seated = seat;
  const pressure = pressureTest(gate.group, gate.cell, m.latest, step, true);
  const before = motionOutcome(state, active),
    expected = motionOutcome(step.after, active);
  if (
    !pressure ||
    !expectationFor(
      'C13',
      m.latest,
      ['disponible', trigger],
      ['prévoit', 'inert', trigger, before],
      ['prévoit', 'reflect', trigger, expected],
    )
  )
    return;
  const patches = step.projected.map((n) => tile(m, rows, n));
  const mark = patches[0]![m.shape.mask[0]!]!;
  if (
    mark === undefined ||
    mark === m.shape.floor ||
    mark === m.shape.backing ||
    m.inks.includes(mark) ||
    !patches.every((p) => m.shape.mask.filter((k) => p[k] === mark).length >= m.shape.mask.length - 1)
  )
    return;
  return {
    actor: active,
    input: trigger,
    before,
    expected,
    pressure,
    combined: { source: m.latest, mark },
    forecasts: [
      { model: 'inert', outcome: before },
      { model: 'reflect', outcome: expected },
    ],
    contrast: true,
    selection: false,
    targets: step.projected,
    from: state.actors[active]!,
    to: step.after.actors[active]!,
  };
}
export function seatVisible(m: MotionStudy, rows: NativeRows, pair: Pick<Pair,'seat'|'mirror'|'rim'>) {
  const { pitch: p } = m.shape;
  const pixels = tile(m, rows, pair.seat);

  // A pressure symbol may replace background pixels only.
  return (
    pixels.length === p * p &&
    pair.mirror.every((v, i) => v === pixels[i] || v === m.shape.floor) &&
    pixels.some((v, i) => v === pair.rim && pair.mirror[i] === m.shape.floor)
  );
}
export function combinedReturn(m: MotionStudy, rows: NativeRows, s: MotionInstruction, p: RelayState) {
  const pair = m.assignment?.pair;
  if (
    !pair ||
    s.combined?.source !== m.latest ||
    !p.loads.includes(pair.isolated) ||
    !p.actors.includes(pair.release) ||
    !seatVisible(m, rows, pair) ||
    visibleGate(m, coveredGate(pair, m.latest), rows) !== false ||
    tile(m, rows, pair.free).join() !== pair.mirror.join()
  )
    return false;
  p.reflectors = [pair.free, pair.seat];
  p.seated = pair.seat;
  return true;
}
