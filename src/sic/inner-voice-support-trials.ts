import { jointAssignments } from './inner-voice-joint-assignments.ts';
import type { PressureGroup } from './pressure-hypotheses.ts';
import { expectationFor } from './expected-coherences.ts';

export type Holder = {
  id: number;
  kind: string;
  at: number;
  canHold: (role: number) => boolean;
  cost: (role: number) => number;
};
export type Allocation = { roles: number[]; ids: number[]; omitted?: number };
// Plan the same holders for each counterfactual. A trial without a role
// is useful only when every remaining role can still have its final holder.
// Prefer releasing a mobile observer to displacing a load twice.
export function supportTrials(group: PressureGroup, resources: Holder[], source: string) {
  const roles = group.sites;
  if (
    !source ||
    !roles.length ||
    !group.live.length ||
    new Set(resources.map((r) => r.id)).size !== resources.length
  )
    return [];
  const assignment = jointAssignments(
    roles.map((n) => resources.filter((r) => r.canHold(n)).map((r) => r.id)),
    [],
    [{ id: 'simultaneous', holds: (ids) => new Set(ids).size === ids.length }],
    2048,
  );
  if (assignment.status !== 'supported') return [];
  const proposals = [];
  for (const { values: ids } of assignment.possible) {
    const holders = ids.map((id) => resources.find((r) => r.id === id)!);
    const facts = roles.flatMap((n, i) => [
      ['partie', 'sustain', String(n)],
      ['offre', String(ids[i]), String(n)],
    ]);
    if (!expectationFor('C07', source, ...facts)) continue;
    const missing = roles.filter(
      (n) =>
        !group.samples.some(
          (t) =>
            t.gate === 'closed' &&
            t.active.length === roles.length - 1 &&
            roles.every((k, i) =>
              k === n ? !t.active.includes(k) : t.active.includes(k) && t.occupants?.[k] === holders[i]!.kind,
            ),
        ),
    );
    const cost = roles.reduce((sum, n, i) => sum + holders[i]!.cost(n), 0);
    for (const omitted of missing.length ? missing : [undefined]) {
      const work = roles.reduce(
        (sum, n, i) =>
          sum +
          (n !== omitted && holders[i]!.kind === 'weight' && holders[i]!.at !== n ? holders[i]!.cost(n) : 0),
        0,
      );
      proposals.push({ cost, work, roles, ids, omitted });
    }
  }
  return proposals.sort((a, b) => a.cost - b.cost || a.work - b.work);
}
