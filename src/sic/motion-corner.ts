import type { NativeObservation, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { MotionStudy, MotionInstruction } from './motion-study.ts';
import { outlinedAperture } from './visible-reflection.ts';
import { expectationFor } from './expected-coherences.ts';
import {
  projectRelayReflection,
  relaySingleSteps,
  type RelayModel,
  type RelayStep,
} from './observed-relay-plan.ts';
import { weighted, pressureTest } from './pressure-hypotheses.ts';
import { motionOutcome } from './visible-motion-experiments.ts';

export type Corner = {
  gate: number;
  site: number;
  pivot: number;
  arms: number[];
  pixels: number[];
  contour: number;
  trigger: string;
  origin: string;
  support: string;
  source: string;
};
export type CornerStudy = Corner & { observed: string; tested?: string; exchange?: number };
export type CornerTest = { kind: 'image' | 'turn'; corner: Corner; refs: string[] };

const neighbors = [-64, 64, -1, 1];
export function tile(m: MotionStudy, rows: NativeRows, n: number) {
  const { phase, pitch } = m.shape;
  const x = phase[0] + (n % 64) * pitch,
    y = phase[1] + (n >> 6) * pitch;
  if (n < 0 || x + pitch > (rows[0]?.length ?? 0) || y + pitch > rows.length) return [];
  return rows.slice(y, y + pitch).flatMap((row) => row.slice(x, x + pitch));
}
export function sameCorner(m: MotionStudy, rows: NativeRows, c: Corner) {
  const current = tile(m, rows, c.pivot);
  return current.length === c.pixels.length && c.pixels.every((v, i) => current[i] === v);
}
function provenance(source: string, input: string, fact: string, ref: string) {
  return !!ref && !!expectationFor('C24', source, ['origine', fact, ref], ['utilisation', input, fact]);
}
function propose(
  m: MotionStudy,
  o: NativeObservation,
  test: CornerTest,
  step: RelayStep,
  alternative?: RelayStep,
): MotionInstruction | undefined {
  const { actor, action: input, before, after } = step;
  const source = o.observation_ref;
  const from = before.actors[actor]!,
    to = after.actors[actor]!;
  const outcome = motionOutcome(after, actor);
  const forecasts = [
    { model: 'ordinary', outcome: motionOutcome(alternative?.after ?? before, actor) },
    { model: test.kind, outcome },
  ];
  if (
    from === to ||
    !o.available_action_refs.includes(input) ||
    !expectationFor(
      'C13',
      source,
      ['disponible', input],
      ...forecasts.map((f) => ['prévoit', f.model, input, f.outcome]),
    )
  )
    return;
  const changes = (m.gates ?? []).filter((g) =>
    (g.group?.sites ?? [g.control]).some((n) => weighted(before, n) !== weighted(after, n)),
  );
  const gate = changes[0];
  if (changes.length > 1 || (gate && (!gate.group || gate.group.open || alternative))) return;
  const pressure = gate?.group && pressureTest(gate.group, gate.cell, source, step);
  if (gate && (!pressure || test.kind !== 'image')) return;
  return {
    actor,
    input,
    before: motionOutcome(before, actor),
    expected: outcome,
    selection: false,
    contrast: true,
    forecasts,
    from,
    to,
    targets: step.projected,
    corner: test,
    ...(pressure ? { pressure } : {}),
  };
}

// Look for an indirect interaction only when ordinary planning has failed.
// The colour link, closed return and outline do not establish the same fact.
export function challengeAccess(
  m: MotionStudy,
  o: NativeObservation,
  rows: NativeRows,
  model: RelayModel,
  trigger: string,
) {
  const { active, state } = m.position;
  const source = o.observation_ref;
  if (
    m.corner ||
    state.reflectors.length ||
    source !== m.latest ||
    !source ||
    !o.available_action_refs.includes(trigger)
  )
    return;
  const options: { corner: Corner; step: RelayStep }[] = [];
  for (const gate of m.gates ?? []) {
    const g = gate.group;
    if (!g || g.open || !g.live.length || !gate.source || g.proofs[0] !== gate.source) continue;
    const missing = g.sites.filter((n) => !weighted(state, n));
    const site = missing[0];
    if (
      missing.length !== 1 ||
      site === undefined ||
      !g.live.every((r) => r.count === r.sites.length && r.sites.includes(site))
    )
      continue;
    const sample = g.samples.at(-1);
    if (
      !sample ||
      sample.gate !== 'closed' ||
      !sample.ref ||
      sample.ref !== g.proofs.at(-1) ||
      sample.active.length !== g.sites.length - 1 ||
      !g.sites.every((n) => sample.active.includes(n) === weighted(state, n))
    )
      continue;
    if (!gate.closed || gate.closed !== sample.ref) continue;
    const adjacent = neighbors.map((axis) => site + axis);
    if (adjacent.some((c) => model.floor.has(c) || model.water.has(c))) continue;
    for (const pivot of adjacent) {
      const pixels = tile(m, rows, pivot);
      const axes = outlinedAperture(pixels, m.shape.pitch, m.shape.floor);
      if (!axes) continue;
      const arms = axes.map(([x, y]) => x + y * 64);
      const trial = projectRelayReflection(
        { ...model, floor: new Set([...model.floor, pivot]), arms: [arms], trigger },
        { ...state, reflectors: [pivot] },
        active,
      );
      if (!trial || trial.projected.length !== 1 || trial.after.actors[active] !== trial.projected[0])
        continue;
      const stencil = tile(m, rows, trial.projected[0]!);
      const contour = stencil[m.shape.mask[0]!];
      if (
        contour === undefined ||
        contour === m.shape.floor ||
        contour === m.shape.backing ||
        m.inks.includes(contour) ||
        !stencil.every((v, i) => (m.shape.mask.includes(i) ? v === contour : v === m.shape.floor))
      )
        continue;
      options.push({
        corner: {
          gate: gate.cell,
          site,
          pivot,
          pixels,
          arms,
          contour,
          trigger,
          source,
          origin: gate.source,
          support: sample.ref,
        },
        step: trial,
      });
    }
  }
  if (options.length !== 1) return;
  const { corner, step } = options[0]!;
  const axis = String(corner.pivot);
  if (
    !provenance(source, trigger, 'link/' + corner.gate + '/' + corner.site, corner.origin) ||
    !provenance(source, trigger, 'closed/' + corner.gate, corner.support) ||
    !expectationFor('C03', source, ['axe', axis], ['horsAxe', String(state.actors[active]), axis])
  )
    return;

  return propose(m, o, { kind: 'image', corner, refs: [corner.origin, corner.support] }, step);
}

export function withBend(model: RelayModel, actor: number): RelayModel {
  return {
    ...model,
    exchanges: model.exchanges?.map((e, i) => (i === actor && e ? { ...e, bent: 'tested' } : e)),
  };
}

// A successful projection identifies the pivot, not the exchange law.
// Compare both predictions on the first interaction that separates them.
export function challengeExchange(m: MotionStudy, o: NativeObservation, rows: NativeRows, model: RelayModel) {
  const c = m.corner;
  const { active, state } = m.position;
  const source = o.observation_ref;
  const proofs = m.proofs[active];
  if (
    !c ||
    c.tested ||
    !c.source ||
    !c.origin ||
    !c.support ||
    c.observed !== m.reflection ||
    !c.observed ||
    c.source === c.observed ||
    source !== m.latest ||
    !sameCorner(m, rows, c) ||
    !proofs?.length ||
    m.candidates[active]?.length !== 1 ||
    !model.exchanges?.[active]
  )
    return;
  const ordinary = relaySingleSteps({ ...model, trigger: '' }, state);
  const candidates = relaySingleSteps(withBend({ ...model, trigger: '' }, active), state).filter(
    (s) =>
      s.actor === active &&
      m.verified.includes(s.action) &&
      !ordinary.some(
        (t) =>
          t.actor === active &&
          t.action === s.action &&
          motionOutcome(t.after, active) === motionOutcome(s.after, active),
      ),
  );
  if (candidates.length !== 1) return;
  const step = candidates[0]!;
  const input = step.action;
  if (
    !provenance(source, input, 'outline/' + c.pivot, c.source) ||
    !provenance(source, input, 'pivot/' + c.pivot, c.observed) ||
    !proofs.every((t) => provenance(source, input, 'exchange/' + active, t))
  )
    return;
  return propose(
    m,
    o,
    { kind: 'turn', corner: c, refs: [c.source, c.observed, ...proofs] },
    step,
    ordinary.find((t) => t.actor === active && t.action === input),
  );
}
