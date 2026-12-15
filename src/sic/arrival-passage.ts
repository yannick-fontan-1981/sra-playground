import {
  configuredDistances,
  configuredVariants,
  type ConfiguredScene,
} from '../logos-engine/v6-configured-arrivals.ts';
import { expectationFor } from './expected-coherences.ts';
import { learnRole } from './inner-voice-role-transfer.ts';
import { traceReadings } from './inner-voice-lineage.ts';
import { transferProof, type Schema } from './inner-voice-proof-transfer.ts';
import { alignGroup, type Group, type Alignment } from './inner-voice-joint-arrival.ts';

type Point = [number, number];
type Switch = { before: string; after: string; open: string; closed: string; rule: Schema };
type Pair = { before: string; after: string };
export type PassageRole = Switch & { applied: string; credited: string };
export type PassageSeries = {
  role: PassageRole;
  verified?: Pair;
  refs: string[];
  plan: Alignment;
  sites: Point[];
};
export function routeSteps(
  scene: ConfiguredScene,
  open: readonly string[] = [],
  close: readonly string[] = [],
) {
  const nodes = new Set([...scene.base, ...open]);
  for (const id of close) nodes.delete(id);
  const d = configuredDistances(nodes, scene.target, scene.grid[0]);
  return scene.actors.map(([, x, y]) => d.get(String([x, y])) ?? -1);
}
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
function face(scene: ConfiguredScene, id: string) {
  const patch = scene.cells.get(id)?.patch as number[][] | undefined;
  if (!patch || patch.length !== 3 || patch.some((r) => r.length !== 3)) return;
  const canonical = configuredVariants(patch, patch)
    .map(([piece]) => JSON.stringify(piece))
    .sort()[0];
  return JSON.stringify([scene.grid[0], scene.floor, canonical]);
}
const roleOf = (p: string, mark: string) => ({
  input: 'point/' + p,
  site: 'passage/' + p,
  subject: 'mark/' + mark,
});
function relations(use: ReturnType<typeof roleOf>) {
  return [
    ['addresses', use.input, use.site],
    ['marked', use.site, use.subject],
    ['on-network', use.site],
  ];
}
export function routeChange(
  first: ConfiguredScene,
  second: ConfiguredScene,
  point: Point,
  before: string,
  after: string,
) {
  const id = String(point);
  if (
    !before ||
    !after ||
    before === after ||
    !same(first.grid, second.grid) ||
    !same(first.target, second.target) ||
    first.floor !== second.floor ||
    !same(first.actors, second.actors) ||
    ![first, second].every((scene) => scene.candidates.filter((p) => String(p) === id).length === 1) ||
    first.base.has(id) === second.base.has(id)
  )
    return;
  for (const other of new Set([...first.base, ...second.base]))
    if (other !== id && first.base.has(other) !== second.base.has(other)) return;
  for (const other of new Set([...first.candidates, ...second.candidates].map(String)))
    if (other !== id && !same(first.cells.get(other)?.patch, second.cells.get(other)?.patch)) return;
  const left = face(first, id),
    right = face(second, id);
  if (!left || !right || left === right) return;
  const interval = JSON.stringify([before, after]);
  const question = expectationFor(
    'C11',
    after,
    ['intervention', 'point/' + id, interval],
    ['changement', 'passage/' + id, interval],
  );
  if (!question) return;
  const use = roleOf(id, left);
  const opening = second.base.has(id);
  return {
    opening,
    change: {
      before,
      after,
      open: opening ? right : left,
      closed: opening ? left : right,
      rule: learnRole(before, use, relations(use)),
    },
  };
}

function genuine(role: PassageRole, source: string, proof?: Pair, withdraw?: string) {
  if (
    !source ||
    role.before === role.after ||
    role.applied === role.credited ||
    role.open === role.closed ||
    role.rule.needs.some((n) => n.source !== role.before) ||
    (proof && proof.before === proof.after)
  )
    return;
  const endpoints = [
    role.before,
    role.after,
    role.applied,
    role.credited,
    ...(proof ? [proof.before, proof.after] : []),
  ];
  const uses = endpoints.map((source, i) => ({
    claim: ['operation', 'change', 'application', 'credit', 'attempt', 'opening'][i]!,
    source,
  }));
  const graph = traceReadings(source, uses, withdraw);
  if (!graph.unresolved.length) return graph.evidence.map((e) => e.source);
}

// One control can be tried at several *identified* sites. A prior closure
// predicts no reopening by itself. Every blocked site is a distinct C26 test.
export function relatePassage(source: string, scene: ConfiguredScene, point: Point, role: PassageRole) {
  const id = String(point),
    mark = face(scene, id);
  if (!mark || scene.base.has(id) || scene.candidates.filter((p) => String(p) === id).length !== 1) return;
  if (
    !expectationFor(
      'C01',
      source,
      ['marque', 'observed/' + role.after, role.closed],
      ['marque', 'visible/' + id, mark],
    )
  )
    return;
  const use = roleOf(id, mark);
  const projection = transferProof(
    role.rule,
    relations(use).map((atom) => ({ atom, source, time: 0, truth: true })),
    0,
  );
  if (
    projection.status !== 'supported' ||
    !same(projection.answers[0]?.atom, ['try', use.input, use.subject, use.site])
  )
    return;
  return expectationFor(
    'C26',
    source,
    ['bloqué', use.site],
    ['commande', use.input],
    ['indiceLien', use.input, use.site],
  );
}

export function arrangePassages(
  scene: ConfiguredScene,
  group: Group,
  role: PassageRole,
  verified: Pair | undefined,
  excluded: readonly string[],
  remaining: number,
  interrupted: () => boolean,
  withdraw?: string,
): PassageSeries | undefined {
  const refs = genuine(role, group.source, verified, withdraw);
  if (!refs || !group.complete) return;
  const candidates = scene.candidates.filter(
    (p) => !excluded.includes(String(p)) && relatePassage(group.source, scene, p, role),
  );
  if (!candidates.length) return;
  const plan = alignGroup(
    group,
    candidates.map(String),
    (opened) => routeSteps(scene, opened),
    remaining,
    interrupted,
  );
  if (!plan?.steps.length) return;
  const sites = plan.steps.map((s) => candidates.find((p) => String(p) === s.input)!);
  return { role, refs, plan, sites, ...(verified ? { verified } : {}) };
}

export function checkPassage(
  series: PassageSeries,
  index: number,
  first: ConfiguredScene,
  second: ConfiguredScene,
  before: string,
  after: string,
) {
  const point = series.sites[index];
  if (!point) return false;
  const observed = routeChange(first, second, point, before, after);
  return (
    !!observed?.opening &&
    observed.change.closed === series.role.closed &&
    observed.change.open === series.role.open &&
    same(routeSteps(first), index ? series.plan.steps[index - 1]?.times : series.plan.current) &&
    same(routeSteps(second), series.plan.steps[index]?.times)
  );
}
