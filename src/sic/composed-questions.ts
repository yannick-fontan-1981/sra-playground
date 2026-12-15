import { bindingPair, groupViability } from './inner-voice-group-viability.ts';
import { expectedCoherences } from './expected-coherences.ts';

type Component = { criterion: string; contributor?: string; variable: boolean };
function questions(source: string, facts: string[][]) {
  return [
    ...expectedCoherences(
      source,
      facts.map((terms) => ({ source, terms })),
    ),
  ];
}

export function commonGoal(source: string, goal: string, parts: readonly Component[]) {
  const facts: string[][] = [];
  for (const { criterion, contributor, variable } of parts) {
    facts.push(['critère', goal, criterion], ['partie', goal, criterion], ['condition', goal, criterion]);
    if (contributor) facts.push(['offre', contributor, criterion]);
    if (variable) facts.push(['variable', criterion]);
  }
  return questions(source, facts);
}

// A pair opens a question. A joint application requires support for each
// pair of distinct criteria in the same observation and for the same goal.
// Both orientations of one relation provide only one witness.
export function goalCoverage(
  source: string,
  goal: string,
  criteria: readonly string[],
  joint: ReturnType<typeof commonGoal>,
) {
  const scope = new Set(criteria);
  const assignments = new Set<string>();
  const offers = new Map<string, Set<string>>(criteria.map((c) => [c, new Set<string>()]));
  const pairs = { C14: new Set<string>(), C07: new Set<string>(), C23: new Set<string>() };
  for (const q of joint) {
    const id = q.id;
    if (q.source !== source || (id !== 'C14' && id !== 'C07' && id !== 'C23')) continue;
    if (q.status !== 'possible' || q.evidence.some((e) => e.source !== source)) continue;
    const rebuilt = expectedCoherences(source, q.evidence, id).next().value;
    if (
      !rebuilt ||
      q.evidence.length !== rebuilt.evidence.length ||
      JSON.stringify(q.probe) !== JSON.stringify(rebuilt.probe) ||
      JSON.stringify(q.forecasts) !== JSON.stringify(rebuilt.forecasts)
    )
      continue;
    const role = id === 'C14' ? 'critère' : id === 'C07' ? 'partie' : 'condition';
    const [a, b] = q.evidence
      .filter((e) => e.source === source && e.terms[0] === role && e.terms[1] === goal)
      .map((e) => e.terms[2]);
    if (!a || !b || a === b || !scope.has(a) || !scope.has(b)) continue;
    if (id === 'C07') {
      const grants = q.evidence.filter((e) => e.terms[0] === 'offre');
      const x = grants.find((e) => e.terms[2] === a)?.terms[1];
      const y = grants.find((e) => e.terms[2] === b)?.terms[1];
      if (!x || !y || x === y) continue;
      assignments.add(bindingPair({ criterion: a, contributor: x }, { criterion: b, contributor: y }));
      offers.get(a)!.add(x);
      offers.get(b)!.add(y);
    }
    pairs[id].add(JSON.stringify([a, b].sort()));
  }
  const needed = (scope.size * (scope.size - 1)) / 2;
  const complete = (p: Set<string>) => needed > 0 && criteria.length === scope.size && p.size === needed;
  // Here the caller requires simultaneous presence. Pairwise possibility
  // alone does not guarantee a consistent assignment of the whole group.
  const feasible =
    complete(pairs.C07) &&
    groupViability(
      source,
      criteria.map((criterion) => ({ criterion, candidates: [...offers.get(criterion)!] })),
      assignments,
    ).status === 'witness';
  return {
    possible: pairs.C14.size > 0,
    common: complete(pairs.C14),
    complementary: feasible,
    variable: complete(pairs.C23),
  };
}

export type Advice = { history: string; model: string; allowed: readonly string[] };
export function agreements(source: string, views: readonly Advice[]) {
  return questions(
    source,
    views.flatMap((v) => (v.history === source ? v.allowed.map((c) => ['recommande', v.model, c]) : [])),
  );
}

// Compare intervals on the same track. Record the first instant at which
// each duration has two independent witnesses. Later samples cannot
// retroactively justify an earlier expectation.
export function recurrentIntervals(
  source: string,
  tracks: ReadonlyMap<number, readonly [readonly (readonly [number, number])[], readonly number[]]>,
  pitch: number,
  terminal?: readonly [number, number],
) {
  const counts = new Map<number, number>();
  const openings = [];
  for (const [id, [path, times]] of tracks) {
    if (times.length !== path.length || pitch <= 0) continue;
    const first = new Map<number, string>();
    const opened = new Set<number>();
    for (let i = 1; i < times.length; i++) {
      const a = path[i - 1]!,
        b = path[i]!,
        dt = times[i]! - times[i - 1]!;
      // A reader may append an inferred receiver time after disappearance.
      // Even a plausible endpoint cannot witness an observed cadence.
      if (terminal && b[0] === terminal[0] && b[1] === terminal[1]) continue;
      if (!Number.isSafeInteger(dt) || dt < 1 || Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) !== pitch)
        continue;
      counts.set(dt, (counts.get(dt) ?? 0) + 1);
      const interval = times[i - 1] + '-' + times[i];
      const prior = first.get(dt);
      if (!prior) {
        first.set(dt, interval);
        continue;
      }
      if (opened.has(dt)) continue;
      const facts = [prior, interval].map((w) => ['succession', 'at/' + id, 'advance/' + id, String(dt), w]);
      const q = questions(source, facts)[0];
      if (q) {
        openings.push({ id, index: i, dt, q });
        opened.add(dt);
      }
    }
  }
  const supported = new Set(openings.map((o) => o.dt));
  const baseline = [...counts]
    .filter(([d]) => supported.has(d))
    .sort((a, b) => b[1] - a[1] || a[0] - b[0])[0]?.[0];
  return { openings, baseline };
}
