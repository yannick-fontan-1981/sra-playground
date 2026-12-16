import type { NativeObservation } from '../logos-engine/v6-native-types.ts';
import { expectationFor } from './expected-coherences.ts';
import { relaySingleSteps, type RelayModel, type RelayState, type RelayStep } from './observed-relay-plan.ts';

type Kind = 'exchange' | 'joint' | 'disappearance';
export type SubjectProof = { kind: Kind; role: string; input: string; before: string; after: string };
export type SubjectMemory = { appearance: string; proofs: SubjectProof[] };
export type SubjectStudy = SubjectMemory & { pixels: number[]; target: number; cells: number[] };
export type SubjectTrial = Omit<SubjectProof, 'after'> & { prediction: number[]; alternative: number[] };

const appearance = (o: NativeObservation, pixels: number[]) =>
  JSON.stringify(pixels.map((n) => o.palette?.[n] ?? String(n)));
const gap = (a: number, b: number) => Math.abs((a % 64) - (b % 64)) + Math.abs((a >> 6) - (b >> 6));

// A single movable support can bridge two dry regions only where adding
// its cell connects the actors to their goals. Refuse ambiguous shortcuts.
export function singleBridge(model: RelayModel, state: RelayState) {
  const first = state.actors[0];
  if (first === undefined || state.supports.length !== 1 || !model.goals.length) return;
  return uniqueConnector(model.floor,model.water,first,[...model.goals,...state.actors],state.reflectors);
}

export function uniqueConnector(floor:ReadonlySet<number>, candidates:ReadonlySet<number>, first:number,
  targets:readonly number[], blocked:readonly number[] = []) {
  function connects(extra?: number) {
    const reached = new Set([first!]);
    for (const n of reached)
      for (const d of [-64, 64, -1, 1]) {
        const next = n + d;
        if ((floor.has(next) || extra === next) && !blocked.includes(next)) reached.add(next);
      }
    return targets.every((n) => reached.has(n));
  }
  if (connects()) return;
  const links = [...candidates].filter((n) => connects(n));
  if (links.length === 1) return links[0];
}
export function subjectModel(model: RelayModel, cells: number[]): RelayModel {
  return {
    ...model,
    floor: new Set([...model.floor, ...cells]),
    trialSubjectMotion: true,
    sinkingSubjects: true,
    cancelAdjacentSubjects: true,
  };
}
export function subjectAccess(
  model: RelayModel,
  state: RelayState,
  o: NativeObservation,
  samples: { cell: number; pixels: number[] }[],
  cargo: number[],
  background: number[],
  prior?: SubjectMemory,
) {
  const source = o.observation_ref,
    first = samples[0];
  if (
    !first ||
    samples.length < 2 ||
    !model.exchanges?.some((e) => e?.cargo) ||
    !model.goals.length ||
    !state.loads.length ||
    !cargo.length ||
    !state.supports.length
  )
    return;
  const pixels = first.pixels,
    cells = samples.map((t) => t.cell);
  if (
    new Set(cells).size !== cells.length ||
    new Set(pixels).size < 2 ||
    pixels.length !== cargo.length ||
    samples.some(
      (t) => t.pixels.join() !== pixels.join() || model.floor.has(t.cell) || model.water.has(t.cell),
    ) ||
    [...cargo, ...pixels].some((n) => background.includes(n))
  )
    return;
  const extended = subjectModel(model, cells),
    target = singleBridge(extended, state);
  if (target === undefined || state.supports.includes(target) || singleBridge(model, state) === target)
    return;
  const carriers = (extended.mobileSupports ?? []).flatMap((radius, actor) =>
    radius === undefined ? [] : [{ radius, actor }],
  );
  if (carriers.length !== 1) return;
  const { actor, radius } = carriers[0]!;
  const surface = 'solid/' + pixels.length,
    slot = 'support/' + target;
  if (
    !expectationFor(
      'C20',
      source,
      ['forme', 'cargo', cargo.join()],
      ['forme', 'unknown', pixels.join()],
      ['interface', 'cargo', surface],
      ['interface', 'unknown', surface],
    ) ||
    !expectationFor(
      'C28',
      source,
      ['requiert', 'cross', slot],
      ['manque', slot],
      ['produit', 'slide/' + actor, slot],
    )
  )
    return;
  const key = appearance(o, pixels);
  const study: SubjectStudy = {
    pixels,
    cells,
    target,
    appearance: key,
    proofs:
      prior?.appearance === key
        ? prior.proofs.filter(
            (t) => t.before && t.after && t.before !== t.after && o.available_action_refs.includes(t.input),
          )
        : [],
  };
  const rank = (p: RelayState) => {
    const at = p.actors[actor]!,
      support = p.supports[0]!;
    const reach = Math.max(Math.abs((at % 64) - (support % 64)), Math.abs((at >> 6) - (support >> 6)));
    return (
      8 * gap(support, target) +
      6 * Math.max(0, reach - radius) +
      2 * p.actors.reduce((cost, a) => cost + Math.min(...model.goals.map((n) => gap(n, a))), 0)
    );
  };
  return {
    study,
    extended,
    state: { ...state, subjects: [...cells].sort((a, b) => a - b) },
    rank,
    accept: (p: RelayState) => model.goals.every((n) => p.actors.includes(n)),
  };
}

// Keep each assertion separate. A successful exchange need not imply that
// a nearby controller can move the same subject, or that two will vanish.
export function subjectChange(t: RelayStep) {
  const a = t.before.subjects ?? [],
    b = t.after.subjects ?? [];
  if (a.join() === b.join()) return;
  if (a.length > b.length) return 'disappearance';
  if (a.includes(t.after.actors[t.actor]!) && b.includes(t.before.actors[t.actor]!)) return 'exchange';
  return 'joint';
}
export function compareSubject(
  model: RelayModel,
  study: SubjectStudy,
  source: string,
  role: string,
  t: RelayStep,
): SubjectTrial | false | undefined {
  const kind = subjectChange(t);
  if (!kind) return;
  const known = study.proofs.find((p) => p.kind === kind && p.role === role);
  if (known)
    return [known.before, known.after].every((ref) =>
      expectationFor('C24', source, ['origine', kind, ref], ['utilisation', t.action, kind]),
    )
      ? undefined
      : false;
  const variant = {
    ...model,
    trigger: '',
    controls: model.controls.map((list, i) =>
      i === t.actor ? list.filter((c) => c.action === t.action) : [],
    ),
  };
  if (kind === 'exchange') variant.sinkingSubjects = false;
  if (kind === 'joint') variant.trialSubjectMotion = false;
  if (kind === 'disappearance') variant.cancelAdjacentSubjects = false;
  const rival = relaySingleSteps(variant, t.before)[0]?.after ?? t.before;
  const prediction = t.after.subjects!,
    alternative = rival.subjects ?? [];
  if (
    !expectationFor(
      'C13',
      source,
      ['disponible', t.action],
      ['prévoit', kind, t.action, JSON.stringify(prediction)],
      ['prévoit', 'unchanged-law', t.action, JSON.stringify(alternative)],
    )
  )
    return false;
  return { kind, role, input: t.action, before: source, prediction, alternative };
}
