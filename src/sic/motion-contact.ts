import type { NativeObservation, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { MotionStudy } from './motion-study.ts';
import {
  indirectContact,
  distinguishContact,
  assessContact,
  type ContactLink,
} from './inner-voice-remote-contact.ts';
import { sameCorner, tile } from './motion-corner.ts';
import { relaySingleSteps, type RelayModel, type RelayStep, type RelayState } from './observed-relay-plan.ts';
import { weighted, pressureTest } from './pressure-hypotheses.ts';
import { visibleGate } from './motion-transfer.ts';
import { expectationFor } from './expected-coherences.ts';

export type ContactTrial = { link: ContactLink; refs: string[]; cost: number; gate: number; input: string };
export function contactRoute(
  m: MotionStudy,
  o: NativeObservation,
  rows: NativeRows,
  model: RelayModel,
  remaining: number,
) {
  const c = m.corner,
    { active, state } = m.position,
    source = o.observation_ref;
  if (
    !c ||
    m.contactResult ||
    !c.observed ||
    !c.source ||
    !sameCorner(m, rows, c) ||
    m.latest !== source ||
    state.reflectors.length !== 1 ||
    state.reflectors[0] !== c.pivot ||
    !m.proofs[active]?.length ||
    m.candidates[active]?.length !== 1
  )
    return;
  const gate = m.gates?.find((g) => g.cell === c.gate),
    g = gate?.group,
    sample = g?.samples.at(-1);
  if (
    !gate ||
    !g ||
    g.open ||
    !sample?.ref ||
    sample.ref !== g.proofs.at(-1) ||
    sample.gate !== 'closed' ||
    !g.sites.every((n) => sample.active.includes(n) === weighted(state, n)) ||
    !g.live.length ||
    !g.live.every((r) => r.count === r.sites.length && r.sites.includes(c.site))
  )
    return;
  const patch = (cell: number) => ({ cell, pixels: tile(m, rows, cell) });
  const contacts = g.sites.map((n) => ({ ...patch(n), occupied: weighted(state, n) }));
  const link = indirectContact({
    source,
    group: String(gate.cell),
    contacts,
    body: patch(c.pivot),
    neighbors: [1, -1, 64, -64].map((d) => c.pivot + d),
    background: [m.shape.floor, m.shape.backing],
    controls: m.floor
      .filter((n) => !weighted(state, n) && !m.plates.includes(n) && !state.reflectors.includes(n))
      .map(patch),
  });
  if (!link || link.gap.cell !== c.site) return;
  // Search only the slice in which the actor moves alone and the controls
  // remain unchanged. Reuse the ordinary transition model including rays.
  const routes = new Map<number, RelayStep[]>([[state.actors[active]!, []]]);
  const fixed = [...m.plates, ...m.goals, ...(m.surfaces ?? []).map((s) => s.control)];
  const local = {
    ...model,
    trigger: '',
    controls: model.controls.map((list, i) => (i === active ? list : [])),
  };
  for (const [n, path] of routes) {
    if (n === link.control.cell) break;
    if (path.length >= remaining) continue;
    for (const step of relaySingleSteps(local, path.at(-1)?.after ?? state)) {
      const dest = step.after.actors[active]!;
      if (
        routes.has(dest) ||
        step.actor !== active ||
        !m.verified.includes(step.action) ||
        !o.available_action_refs.includes(step.action) ||
        step.after.loads.join() !== state.loads.join() ||
        step.after.supports.join() !== state.supports.join() ||
        step.after.reflectors.join() !== state.reflectors.join() ||
        state.actors.some((v, i) => i !== active && step.after.actors[i] !== v) ||
        fixed.some((v) => weighted(state, v) !== weighted(step.after, v))
      )
        continue;
      routes.set(dest, [...path, step]);
    }
  }
  const route = routes.get(link.control.cell),
    last = route?.at(-1);
  if (!route || !last || !distinguishContact(link, last.action, route.length, remaining)) return;
  const refs = [...new Set([c.source, c.observed, sample.ref, ...m.proofs[active]!])];
  if (
    !refs.every(
      (ref) =>
        !!ref &&
        expectationFor('C24', source, ['origine', 'contact', ref], ['utilisation', last.action, 'contact']),
    )
  )
    return;
  return { route, trial: { link, refs, cost: route.length, gate: c.gate, input: last.action } };
}
export function stillAvailable(m: MotionStudy, t: ContactTrial, rows: NativeRows) {
  return [t.link.control, t.link.body, t.link.gap].every(
    (p) => tile(m, rows, p.cell).join() === p.pixels.join(),
  );
}

// Final images are enough to check the physical forecast. Only the returned
// animation can additionally establish the order and continuity of motion.
export function contactOutcome(m: MotionStudy, t: ContactTrial, actor: number, rows: NativeRows) {
  if (t.cost !== 1 || m.latest !== t.link.source) return;
  const { body, gap, control } = t.link;
  return assessContact(
    t.link,
    actor,
    tile(m, rows, body.cell),
    tile(m, rows, gap.cell),
    tile(m, rows, control.cell),
  );
}
export function contactPressure(
  m: MotionStudy,
  t: ContactTrial,
  actor: number,
  rows: NativeRows,
  p: RelayState,
) {
  if (p.actors[actor] !== t.link.control.cell || !t.link.preserved.every((n) => weighted(p, n))) return;
  const gate = m.gates?.find((g) => g.cell === t.gate);
  if (!gate?.group || visibleGate(m, gate, rows) !== true) return;
  const site = t.link.gap.cell;
  const after = { ...p, reflectors: [site], seated: site };
  const test = pressureTest(gate.group, t.gate, m.latest, {
    actor,
    action: t.input,
    before: m.position.state,
    after,
    projected: [],
  });
  if (test?.site === site && test.active) return { after, test };
}
export function traceContact(
  m: MotionStudy,
  t: ContactTrial,
  frames: readonly NativeRows[],
  after: string,
  settled: NativeRows,
) {
  const { link } = t,
    { body, gap, mask } = link,
    p = m.shape.pitch;
  const dx = (gap.cell % 64) - (body.cell % 64),
    dy = (gap.cell >> 6) - (body.cell >> 6);
  if (Math.abs(dx) + Math.abs(dy) !== 1) return;
  let advance = 0;
  for (const [i, rows] of frames.entries()) {
    const a = tile(m, rows, body.cell),
      b = tile(m, rows, gap.cell);
    if (
      !mask.every((k) => {
        const x = (k % p) + dx * advance,
          y = Math.floor(k / p) + dy * advance;
        return (
          (x < 0 || y < 0 || x >= p || y >= p ? b : a)[((y + p) % p) * p + ((x + p) % p)] === body.pixels[k]
        );
      })
    )
      continue;
    if (tile(m, rows, link.control.cell).join() !== tile(m, settled, link.control.cell).join()) continue;
    if (advance++ === p) {
      const interval = m.latest + '/' + after;
      if (
        expectationFor(
          'C11',
          after,
          ['intervention', t.input + '@' + link.control.cell, interval],
          ['changement', body.cell + '>' + gap.cell, interval],
        )
      )
        return { index: i, steps: p };
    }
  }
}
