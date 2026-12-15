import type { NativeObservation, NativeRows, NativeExecution } from '../logos-engine/v6-native-types.ts';
import type { MotionStudy } from './motion-study.ts';
import { subjectAccess, type SubjectStudy, type SubjectTrial } from './motion-subjects.ts';
import { tile } from './motion-corner.ts';
import { expectationFor } from './expected-coherences.ts';
import { findRelayPlan, relaySingleSteps, type RelayModel, type RelayStep } from './observed-relay-plan.ts';
import { weighted } from './pressure-hypotheses.ts';
import {
  nearerBank,
  measuredDirections,
  explainHandover,
  type MeasuredDirection,
} from './inner-voice-passage.ts';

export type Passage = {
  source: string;
  refs: string[];
  directions: MeasuredDirection[];
  sites: number[];
  depth: number;
  route: RelayStep[];
  uncertain: number[];
  subjects?: SubjectStudy;
};
export type PassageUse = Pick<Passage, 'source' | 'refs'> & {
  supports: number[];
  beforeSubjects?: number[];
  afterSubjects?: number[];
  probe?: SubjectTrial;
  handover: NonNullable<ReturnType<typeof explainHandover>>;
};

// Do not label an unexplained repeated glyph as a load. Ask whether treating
// it as exchangeable would change the landing of a planned command.
export function repeatedOutside(m: MotionStudy, rows: NativeRows, model: RelayModel) {
  const {
    pitch,
    phase: [x, y],
    backing,
  } = m.shape;
  const byShape = new Map<string, number[]>();
  for (let j = 0; y + (j + 1) * pitch <= rows.length; j++)
    for (let i = 0; x + (i + 1) * pitch <= (rows[0]?.length ?? 0); i++) {
      const n = i + 64 * j;
      if (model.floor.has(n) || model.water.has(n)) continue;
      const pixels = tile(m, rows, n);
      if (pixels.includes(backing) || new Set(pixels).size < 2) continue;
      const key = pixels.join();
      byShape.set(key, [...(byShape.get(key) ?? []), n]);
    }
  return [...byShape.values()].filter((c) => c.length > 1).flat();
}
export function stableLandings(model: RelayModel, unknown: number[]) {
  const extended = { ...model, floor: new Set([...model.floor, ...unknown]) };
  return (step: RelayStep) => {
    const { actor, action, before, after } = step;
    if (!unknown.length || !model.exchanges?.[actor]) return true;
    const alternative = relaySingleSteps(
      {
        ...extended,
        controls: model.controls.map((list, i) =>
          i === actor ? list.filter((c) => c.action === action) : [],
        ),
      },
      { ...before, loads: [...before.loads, ...unknown] },
    )[0];
    return alternative?.after.actors[actor] === after.actors[actor];
  };
}
export function routeCost(route: RelayStep[], active: number) {
  let count = route.length;
  for (const t of route) {
    if (active !== t.actor) count++;
    active = t.actor;
  }
  return count;
}
export async function preparePassage(
  m: MotionStudy,
  o: NativeObservation,
  rows: NativeRows,
  remaining: number,
  model: RelayModel,
  execution?: NativeExecution,
  prior: MeasuredDirection[] = [],
): Promise<Passage | undefined> {
  const { active, state } = m.position,
    source = o.observation_ref;
  const gates = m.gates?.filter((g) => g.group?.open);
  if (
    !gates?.length ||
    m.latest !== source ||
    m.suspended ||
    m.pending ||
    remaining < 2 ||
    !m.water.length ||
    !m.candidates.every((cs, i) => cs.length === 1 && m.proofs[i]?.length) ||
    !model.mobileSupports?.some((r) => r !== undefined) ||
    m.gates?.some((g) => g.group && !g.group.open)
  )
    return;
  const bank = nearerBank(model.floor, model.water, model.goals, state.actors);
  const uncertain = repeatedOutside(m, rows, model);
  const access =
    !bank && state.supports.length === 1
      ? subjectAccess(
          model,
          state,
          o,
          uncertain.map((cell) => ({ cell, pixels: tile(m, rows, cell) })),
          m.motif,
          [m.shape.floor, m.shape.backing],
          m.subjectMemory,
        )
      : undefined;
  if (!bank && !access) return;
  const directions = measuredDirections(
    source,
    o.available_action_refs,
    m.controls,
    m.verified,
    m.directions,
    prior,
  );
  if (!directions?.length) return;
  const sites: number[] = [],
    refs = [source, ...directions.map((d) => d.evidence), ...m.proofs.flat()];
  const required = gates.map((g) => model.gates.find((t) => t.cell === g.cell));
  for (const gate of gates) {
    const group = gate.group!,
      sample = group.samples.at(-1);
    if (
      !sample?.ref ||
      sample.ref !== group.proofs.at(-1) ||
      sample.gate !== 'open' ||
      !group.sites.every((n) => sample.active.includes(n) === weighted(state, n)) ||
      !expectationFor(
        'C10',
        source,
        ['acquis', 'reach', 'open/' + gate.cell],
        ['reste', 'reach', 'cross/' + (bank?.depth ?? access!.study.target)],
      )
    )
      return;
    refs.push(sample.ref);
    sites.push(...sample.active);
  }
  const admit = (p: typeof state) => required.every((g) => g?.opensWhen?.(p));
  if (!admit(state)) return;
  const local = {
    ...model,
    trigger: '',
    controls: model.controls.map((list) =>
      list.filter((c) => directions.some((d) => d.action === c.action && d.axis === c.axis)),
    ),
  };
  if (access) {
    const trial = { ...access.extended, trigger: '', controls: local.controls };
    const route = await findRelayPlan(trial, access.state, {
      objective: { accept: access.accept, rank: access.rank, admit },
      maxNodes: 25000,
      singleStep: true,
      signal: execution?.signal,
      yieldControl: execution?.yieldControl ?? (async () => {}),
    });
    if (
      !route?.length ||
      routeCost(route, active) > remaining ||
      (route.some((t) => t.actor !== active) && !o.available_action_refs.includes('ACTION6'))
    )
      return;
    refs.push(...access.study.proofs.flatMap((t) => [t.before, t.after]));
    return {
      source,
      depth: 1,
      route,
      refs: [...new Set(refs)],
      sites,
      directions,
      uncertain,
      subjects: access.study,
    };
  }
  if (!bank) return;
  const route = await findRelayPlan(local, state, {
    objective: { accept: bank.accept, rank: bank.rank, admit, allowsStep: stableLandings(local, uncertain) },
    maxNodes: 12000,
    singleStep: true,
    signal: execution?.signal,
    yieldControl: execution?.yieldControl ?? (async () => {}),
  });
  if (
    !route?.length ||
    routeCost(route, active) > remaining ||
    (route.some((s) => s.actor !== active) && !o.available_action_refs.includes('ACTION6'))
  )
    return;
  const crossing = route.find((t) => model.water.has(t.after.actors[t.actor]!));
  if (!crossing) return;
  const site = crossing.after.actors[crossing.actor]!;
  const supplied = route.find((t) => t.after.supports.includes(site) && !t.before.supports.includes(site));
  if (
    !state.supports.includes(site) &&
    (!supplied ||
      !expectationFor(
        'C21',
        source,
        ['produit', 'move/' + supplied.actor + '/' + supplied.action, 'support/' + site],
        ['requiert', 'enter/' + crossing.actor + '/' + crossing.action, 'support/' + site],
      ))
  )
    return;
  return { source, depth: bank.depth, route, refs: [...new Set(refs)], sites, directions, uncertain };
}
