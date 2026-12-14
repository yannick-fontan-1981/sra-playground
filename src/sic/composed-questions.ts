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
