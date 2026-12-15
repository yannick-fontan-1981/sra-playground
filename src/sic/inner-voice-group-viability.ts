import { expectationFor } from './expected-coherences.ts';
import { viableSuffix } from './inner-voice-viability.ts';
import { minimumAssignment } from './minimum-assignment.ts';

export type OfferSet = { criterion: string; candidates: readonly string[] };
export type Binding = { criterion: string; contributor: string };
export function bindingPair(a: Binding, b: Binding) {
  const encode = (t: Binding) => [t.criterion, t.contributor];
  return JSON.stringify(a.criterion < b.criterion ? [encode(a), encode(b)] : [encode(b), encode(a)]);
}

// P11 for simultaneous, exclusive roles. The reader decides whether one
// contributor can cover several criteria. This calculation applies only
// when it cannot. A depth step assigns a role, never a game gesture.
export function groupViability(
  source: string,
  roles: readonly OfferSet[],
  allowed?: ReadonlySet<string>,
  bound = 4096,
) {
  const empty: Binding[] = [];
  if (
    !source ||
    !roles.length ||
    new Set(roles.map((r) => r.criterion)).size !== roles.length ||
    roles.some((r) => !r.criterion || !r.candidates.length || r.candidates.some((c) => !c))
  )
    return { status: 'missing' as const, assignment: empty, expanded: 0 };
  const ordered = roles
    .map((r) => ({ criterion: r.criterion, candidates: [...new Set(r.candidates)] }))
    .sort((a, b) => a.candidates.length - b.candidates.length);
  const owners = new Map<string, string>();
  let competition: ReturnType<typeof expectationFor>;
  for (const { criterion, candidates } of ordered)
    for (const id of candidates) {
      const other = owners.get(id);
      if (other && !competition)
        competition = expectationFor(
          'C06',
          source,
          ['vise', other, id],
          ['vise', criterion, id],
          ['ressourceDélimitée', id],
        );
      owners.set(id, criterion);
    }
  const ids = new Map([...owners.keys()].map((id, i) => [id, i]));
  // The cost matrix proves only that distinct representatives exist.
  // In a relational problem each actual pair must also have been witnessed.
  function assignable(from: number, taken: ReadonlySet<string>) {
    const positions = [...ids].filter(([id]) => !taken.has(id)).map(([, i]) => i);
    return Number.isFinite(
      minimumAssignment(
        positions,
        ordered.slice(from).map((r) => new Map(r.candidates.map((id) => [ids.get(id)!, 0]))),
      ),
    );
  }
  if (!assignable(0, new Set()))
    return { status: 'conflict' as const, assignment: empty, expanded: 0, competition };
  const result = viableSuffix<Binding[], Binding>(
    [],
    {
      goal: (s) => s.length === ordered.length,
      key: (s) => JSON.stringify(s.map((t) => t.contributor)),
      rank: () => 0,
      expand: function* (s) {
        const role = ordered[s.length]!;
        const used = new Set(s.map((t) => t.contributor));
        for (const contributor of role.candidates) {
          if (used.has(contributor)) continue;
          const binding = { criterion: role.criterion, contributor };
          if (allowed && s.some((t) => !allowed.has(bindingPair(t, binding)))) continue;
          if (!assignable(s.length + 1, new Set([...used, contributor]))) continue;
          yield { command: binding, cost: 1, after: [...s, binding] };
          // Without extra pair constraints the matrix has proved a suffix.
          if (!allowed) return;
        }
      },
    },
    { gestures: roles.length, nodes: bound, width: bound },
  );
  // Empty expansion is a conflict only in this finite closed projection.
  const status = result.status === 'unknown' ? ('conflict' as const) : result.status;
  return { status, assignment: result.path.map((p) => p.command), competition, expanded: result.expanded };
}
