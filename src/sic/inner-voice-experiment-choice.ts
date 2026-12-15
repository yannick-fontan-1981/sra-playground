import { review } from './inner-voice-common.ts';
export type Split = { at: number; yes: string[]; no: string[] };
export type Prospect = { id: string; cost: number; tests: Split[] };
function check(domain: string[], test: Split) {
  const all = [...test.yes, ...test.no];
  if (
    !Number.isSafeInteger(test.at) ||
    test.at < 1 ||
    all.length !== domain.length ||
    new Set(all).size !== domain.length ||
    domain.some((m) => !all.includes(m))
  )
    throw Error('Incomplete prediction partition');
}
// Price each model up to the point when it would refute the proposed path.
// No claim is made about the cost of recovering from that refutation.
export function compareExperiments(domain: string[], routes: Prospect[], evidence = true, judgment = true) {
  if (
    !domain.length ||
    new Set(domain).size !== domain.length ||
    new Set(routes.map((r) => r.id)).size !== routes.length
  )
    throw Error('Ambiguous comparison');
  const scored = routes.map((r) => {
    if (!Number.isSafeInteger(r.cost) || r.cost < 1) throw Error('Invalid route cost');
    const refused = new Map<string, number>();
    let previous = 0,
      identified: number | null = null;
    for (const test of r.tests) {
      check(domain, test);
      if (test.at <= previous || test.at > r.cost) throw Error('Non-chronological tests');
      previous = test.at;
      for (const id of test.no) if (!refused.has(id)) refused.set(id, test.at);
      if (domain.length - refused.size === 1 && identified === null) identified = test.at;
    }
    const prices = domain.map((id) => refused.get(id) ?? r.cost);
    return {
      id: r.id,
      viable: refused.size < domain.length,
      cost: r.cost,
      prices,
      identified,
      exposure: prices.reduce((a, b) => a + b, 0),
    };
  });
  const use = evidence && judgment;
  const chosen = scored
    .filter((c) => !use || c.viable)
    .sort((a, b) => (use ? a.exposure - b.exposure : 0) || a.cost - b.cost)[0];
  return { scored, selected: chosen?.id };
}
export function reviseModels(
  domain: string[],
  test: Split,
  before: string,
  after: string,
  observed: boolean | null,
  source = true,
) {
  check(domain, test);
  const measured = observed !== null && !!before && !!after && before !== after && source;
  const { verdicts } = review({
    premises: { source: !!before && source, returned: !!after && after !== before },
    claims: domain.map((id) => ({
      id,
      needs: ['source', 'returned'],
      tested: observed !== null,
      witness: observed === null ? null : test.yes.includes(id) === observed,
    })),
    goal: domain[0]!,
    boundary: true,
    handled: false,
  });
  return { verdicts, remaining: domain.filter((id) => verdicts[id] !== 'contradicted'), measured };
}
// For stationary tests with a restored start, solve the decision tree
// exactly. Never use a hypothetical branch as if it had been observed.
export function designTests(domain: string[], tests: Split[]) {
  if (!domain.length || domain.length > 14 || new Set(domain).size !== domain.length)
    throw Error('Invalid model set');
  for (const test of tests) check(domain, test);
  const memo = new Map<string, { cost: number; index: number }>();
  function solve(ids: string[]): { cost: number; index: number } {
    if (ids.length === 1) return { cost: 0, index: -1 };
    const k = JSON.stringify(ids),
      known = memo.get(k);
    if (known) return known;
    let best = { cost: Infinity, index: -1 };
    tests.forEach((t, index) => {
      const yes = ids.filter((x) => t.yes.includes(x)),
        no = ids.filter((x) => t.no.includes(x));
      if (!yes.length || !no.length) return;
      const cost = t.at * ids.length + solve(yes).cost + solve(no).cost;
      if (cost < best.cost) best = { cost, index };
    });
    memo.set(k, best);
    return best;
  }
  return solve(domain);
}
