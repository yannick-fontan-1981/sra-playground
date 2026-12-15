import type { NativeObservation, NativeExecution } from '../logos-engine/v6-native-types.ts';
import type { MotionStudy } from './motion-study.ts';
import type { MotionTile } from './visible-motion-experiments.ts';
import type { MotionGate } from './motion-transfer.ts';
import type { MirrorProof } from './motion-allocation.ts';
import { appearance, type SurfaceProof } from './motion-surface.ts';
import { expectationFor } from './expected-coherences.ts';
import { minimumAssignment } from './minimum-assignment.ts';
import { findRelayPlan, type RelayModel, type RelayStep, type RelayState } from './observed-relay-plan.ts';
import { routeCost } from './motion-passage.ts';
import { pressureAssignments, weighted } from './pressure-hypotheses.ts';
import { review } from './inner-voice-common.ts';
const axes = [-64, 64, -1, 1];
const gap = (a: number, b: number) => Math.abs((a % 64) - (b % 64)) + Math.abs((a >> 6) - (b >> 6));
const site = (key: string) => {
  const [x, y] = key.split(',').map(Number);
  return x! + 64 * y!;
};

// Recover the underlying medium only when the unpainted pixels agree
// with the local neighbourhood. A marked water tile is not walkable.
export function readOverlays(
  tiles: [string, MotionTile][],
  base: RelayModel,
  g: MotionStudy['shape'],
  o: NativeObservation,
  mirror: MirrorProof,
  proof: SurfaceProof,
  gates: MotionGate[],
) {
  const p = g.pitch,
    mid = (p * p - 1) / 2;
  const byCell = new Map(tiles.map(([key, t]) => [site(key), t]));
  const outlines = new Map<number, number[]>(),
    channel: number[] = [];
  for (const [cell, t] of byCell) {
    if (
      base.floor.has(cell) ||
      base.water.has(cell) ||
      t.uniform ||
      t.gate ||
      t.object ||
      t.mirror ||
      t.plate ||
      t.pixels.length !== p * p
    )
      continue;
    const mark = t.pixels[mid]!;
    const beside = axes.map((a) => cell + a);
    if (
      mark !== g.floor &&
      mark !== g.backing &&
      t.pixels.every((v, i) => v === (g.mask.includes(i) ? mark : g.floor)) &&
      [...byCell].some(([pivot, tile]) =>
        tile.mirror?.some(([x, y]) => {
          const dx = (cell % 64) - (pivot % 64),
            dy = (cell >> 6) - (pivot >> 6);
          return dx * y === dy * x && dx * x + dy * y > 0;
        }),
      )
    ) {
      const group = outlines.get(mark) ?? [];
      group.push(cell);
      outlines.set(mark, group);
    }
    const linked = gates.find((gate) => gate.accent === mark && gate.group?.live.every((r) => r.inverse));
    if (!linked || !beside.some((n) => base.water.has(n))) continue;
    if (
      t.pixels.every(
        (v, i) => i === mid || (g.mask.includes(i) ? appearance(o, v) === proof.medium : v === linked.rim),
      )
    )
      channel.push(cell);
  }
  const possible = [...outlines.values()].filter((cells) => cells.length > 1);
  if (
    (!channel.length && possible.length !== 1) ||
    mirror.trigger !== proof.input ||
    !mirror.refs.includes(proof.after)
  )
    return;
  const floor = possible.length === 1 ? possible[0]! : [];
  if (
    !expectationFor(
      'C24',
      o.observation_ref,
      ['origine', 'overlay', proof.after],
      ['utilisation', mirror.trigger, 'overlay'],
    )
  )
    return;
  floor.forEach((n) => base.floor.add(n));
  channel.forEach((n) => base.water.add(n));
  return { floor, channel, source: o.observation_ref };
}

export type Crossing = {
  target: number;
  held: number[];
  refs: string[];
  route: RelayStep[];
  costs: number[];
  mandatory: string[];
};
function dryBank(model: RelayModel, from: number) {
  const region = new Set([from]);
  for (const n of region) for (const axis of axes) if (model.floor.has(n + axis)) region.add(n + axis);
  return region;
}

// Distinguish required sites (common to every surviving rule) from
// optional sites kept occupied so that a single trial suffices for all.
export function crossingQuestion(m: MotionStudy, model: RelayModel) {
  const state = m.position.state,
    source = m.latest;
  const answers = [];
  if (!m.rebound || !state.subjects?.length || !state.supports.length || !state.loads.length) return;
  for (const gate of m.gates ?? []) {
    const group = gate.group;
    if (
      !group ||
      group.open ||
      group.live.length < 2 ||
      group.live.some((r) => r.inverse || r.count !== r.sites.length)
    )
      continue;
    const joint = pressureAssignments(group);
    if (joint?.status !== 'supported' || joint.fixed.length !== 1 || joint.fixed[0]!.value !== 1) continue;
    const target = group.sites[joint.fixed[0]!.index]!;
    if (weighted(state, target)) continue;
    const filled = joint.possible.find((option) => option.values.every((v) => v === 1));
    if (!filled) continue;
    const held = group.sites.filter((c) => c !== target);
    if (
      held.length > state.subjects.length ||
      !held.every((n) => state.actors.includes(n)) ||
      !group.samples.some((s) => s.gate === 'closed' && held.every((n) => s.active.includes(n)))
    )
      continue;
    const bank = dryBank(model, target);
    if (
      !model.goals.every((n) => bank.has(n)) ||
      state.actors.some((n) => bank.has(n)) ||
      !state.loads.some((n) => bank.has(n))
    )
      continue;
    const req = 'pressure/' + target;
    if (
      !expectationFor(
        'C28',
        source,
        ['requiert', 'open/' + gate.cell, req],
        ['manque', req],
        ['produit', 'hold/' + target, req],
      ) ||
      !held.every((n) =>
        expectationFor(
          'C19',
          source,
          ['contact', String(n)],
          ['occupe', 'actor', String(n)],
          ['compatible', 'subject', String(n)],
        ),
      )
    )
      continue;
    const refs = [
      ...new Set([
        m.overlays?.source ?? m.initial,
        ...group.proofs,
        ...m.rebound.refs,
        ...(m.surfaceReading?.refs ?? []),
        source,
      ]),
    ];
    const mandatory = group.live.map((r) => r.id);
    const decision = review({
      premises: {
        documented: refs.every(Boolean) && group.samples.every((s) => group.proofs.includes(s.ref)),
        closed: group.samples.some(
          (t) => t.gate === 'closed' && held.every((n) => t.active.includes(n)) && !t.active.includes(target),
        ),
      },
      goal: 'joint',
      boundary: true,
      handled: false,
      claims: [{ id: 'joint', needs: ['documented', 'closed'], tested: true, witness: !filled.counter }],
    });
    if (!decision.propose.keep.includes('joint')) continue;
    answers.push({ target, held, refs, bank, mandatory });
  }
  if (answers.length === 1) return answers[0];
}

export async function prepareCrossing(
  m: MotionStudy,
  model: RelayModel,
  remaining: number,
  execution?: NativeExecution,
): Promise<Crossing | undefined> {
  const question = crossingQuestion(m, model);
  if (!question) return;
  const { target, held, refs, bank, mandatory } = question;
  const build = async (clearance: boolean): Promise<Crossing | undefined> => {
    const route: RelayStep[] = [],
      costs: number[] = [];
    let { state, active } = m.position;
    const extend = async (objective?: Parameters<typeof findRelayPlan>[2]['objective']) => {
      const leg = await findRelayPlan({ ...model, activeActor: active }, state, {
        objective,
        maxNodes: 32000,
        singleStep: true,
        yieldControl: execution?.yieldControl ?? (async () => {}),
        signal: execution?.signal,
      });
      if (!leg?.length) return false;
      costs.push(routeCost(leg, active));
      if (costs.reduce((a, b) => a + b, 0) > remaining) return false;
      route.push(...leg);
      state = leg.at(-1)!.after;
      active = leg.at(-1)!.actor;
      return true;
    };
    const penalties = held.map((c) => new Map([...model.floor].map((n) => [n, gap(c, n)])));
    const parked = (s: RelayState) => held.every((c) => s.subjects?.includes(c));
    if (
      !(await extend({
        accept: (s) =>
          parked(s) &&
          (!clearance ||
            s.actors.every((n, i) => {
              const range = model.jointMotion?.[i]?.peerReach;
              return (
                !range ||
                held.every(
                  (c) => Math.max(Math.abs((c >> 6) - (n >> 6)), Math.abs((c % 64) - (n % 64))) > range,
                )
              );
            })),
        admit: (s) => (s.subjects?.length ?? 0) >= held.length,
        rank: (s) =>
          5 * minimumAssignment(s.subjects!, penalties) +
          Math.min(...s.subjects!.flatMap((n) => s.actors.map((a) => gap(n, a)))),
      }))
    )
      return;
    const safe = (s: RelayState) => parked(s) && s.loads.some((n) => bank.has(n));
    const distance = new Map(
      [...model.floor, ...model.water].map((n) => [n, Math.min(...[...bank].map((t) => gap(n, t)))]),
    );
    const span = (s: RelayState) => s.supports.some((n) => axes.some((d) => s.supports.includes(n + d)));
    if (
      !(await extend({
        accept: (s) => s.actors.every((n) => bank.has(n)),
        admit: safe,
        rank: (s) =>
          3 *
            Math.min(
              ...s.supports.map((n) =>
                s.actors.reduce((r, a) => r + (bank.has(a) ? 0 : gap(a, n) + 2 * distance.get(a)!), 0),
              ),
            ) -
          (span(s) ? 30 : 0),
      }))
    ) {
      // If the approach leaves a carrier pulling a weight off its mark,
      // try a second placement outside the measured field before dispatch.
      if (!clearance && !execution?.signal?.aborted && model.jointMotion?.some((t) => t?.peerReach))
        return build(true);
      return;
    }
    const movers = m.candidates.flatMap((r, i) =>
      r.some((c) => ['field', 'collective', 'near', 'push', 'pull'].includes(c)) ? [i] : [],
    );
    if (!movers.length) return;
    if (
      !state.loads.includes(target) &&
      !(await extend({
        accept: (s) => s.loads.includes(target),
        admit: safe,
        rank: (s) =>
          Math.min(
            ...s.loads.map(
              (n) => 5 * gap(n, target) + 2 * Math.min(...movers.map((i) => gap(n, s.actors[i]!))),
            ),
          ),
      }))
    )
      return;
    if (!(await extend())) return;
    return { target, held, refs, route, costs, mandatory };
  };
  return build(false);
}
