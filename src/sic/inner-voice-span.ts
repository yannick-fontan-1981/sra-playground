import { expectationFor } from './expected-coherences.ts';
import { compareExperiments, reviseModels, type Split } from './inner-voice-experiment-choice.ts';

export type Span = { class: string; distance: number; gap: number };
export type SpanReceipt = Span & {
  before: string;
  after: string;
  control: string;
  action: string;
  medium: string | null;
  surface?: string;
};
type Limit = 'distance' | 'gap' | 'open';
type Model = { id: string; bounds: Record<string, Limit>; pooled: boolean };
type Bounds = { distance: number; gap: number };
export type SpanInquiry = {
  source: string;
  bounds: Record<string, Bounds>;
  hypotheses: Model[];
  evidence: string[];
  domain: string[];
};
export type SpanTest = Split & Span & { key: string; linked: boolean };
type Candidate = { id: string; cost: number; tests: SpanTest[] };
const valid = (s: Span) =>
  !!s.class &&
  Number.isSafeInteger(s.distance) &&
  s.distance > 0 &&
  Number.isSafeInteger(s.gap) &&
  s.gap >= 0 &&
  s.gap < s.distance;
const attested = (s: SpanReceipt) =>
  valid(s) &&
  !!s.before &&
  !!s.after &&
  s.before !== s.after &&
  !!s.action &&
  !!s.control &&
  (s.gap ? !!s.medium : s.medium === null) &&
  (!('surface' in s) || !!s.surface);

// Non-dominated, directly measured lower bounds. A pair of maxima does not
// imply that their conjunction was ever seen. Keep the original receipts.
export function rememberSpan(history: SpanReceipt[], newer: SpanReceipt) {
  if (!attested(newer) || history.some((s) => s.after === newer.after)) return history;
  const covers = (a: SpanReceipt, b: SpanReceipt) =>
    a.class === b.class &&
    a.medium === b.medium &&
    !!a.surface === !!b.surface &&
    a.distance >= b.distance &&
    a.gap >= b.gap;
  if (history.some((s) => covers(s, newer))) return history;
  return [...history.filter((s) => !covers(newer, s)), newer];
}

// The two most conservative extrapolations hypothesize saturation at the
// greatest measured distance or amount of unsupported terrain. Both can be
// falsified. A candidate without either ceiling is only a third hypothesis.
export function calibrateSpans(
  source: string,
  history: SpanReceipt[],
  classes: readonly [string, string],
  medium: string,
  generalize: boolean,
) {
  if (!source || !medium || new Set(classes).size !== 2 || classes.some((x) => !x)) return;
  const facts = history.filter((s) => classes.includes(s.class) && (!s.medium || s.medium === medium));
  if (!facts.every(attested) || new Set(facts.map((s) => s.after)).size !== facts.length) return;
  const bounds: Record<string, Bounds> = {};
  for (const kind of classes) {
    const records = facts.filter((s) => s.class === kind);
    if (!records.length) return;
    bounds[kind] = {
      distance: Math.max(...records.map((s) => s.distance)),
      gap: Math.max(...records.map((s) => s.gap)),
    };
  }
  const hypotheses: Model[] = [];
  const limits: Limit[] = ['distance', 'gap', 'open'];
  const [a, b] = classes;
  for (const left of limits)
    for (const right of limits)
      hypotheses.push({ id: left + '/' + right, bounds: { [a]: left, [b]: right }, pooled: false });
  if (generalize)
    for (const limit of ['distance', 'gap'] as const)
      if (bounds[a]![limit] !== bounds[b]![limit])
        hypotheses.push({ id: 'shared/' + limit, bounds: { [a]: limit, [b]: limit }, pooled: true });
  const evidence = [
    ...new Set(facts.flatMap((s) => [s.before, s.after, s.control, ...(s.surface ? [s.surface] : [])])),
  ];
  return { source, bounds, hypotheses, evidence, domain: hypotheses.map((h) => h.id) } satisfies SpanInquiry;
}

export function predictSpan(
  q: SpanInquiry,
  span: Span,
  at: number,
  key: string,
  source = q.source,
): SpanTest | undefined {
  if (
    !valid(span) ||
    !Object.hasOwn(q.bounds, span.class) ||
    !Number.isSafeInteger(at) ||
    at < 1 ||
    !key ||
    !source
  )
    return;
  const yes: string[] = [],
    no: string[] = [];
  for (const id of q.domain) {
    const h = q.hypotheses.find((m) => m.id === id);
    const limit = h?.bounds[span.class];
    if (!limit || !h) return;
    const max =
      limit === 'open'
        ? Infinity
        : h.pooled
          ? Math.max(...Object.values(q.bounds).map((t) => t[limit]))
          : q.bounds[span.class]![limit];
    (limit === 'open' || span[limit] <= max ? yes : no).push(id);
  }
  const linked = !!(
    yes.length &&
    no.length &&
    expectationFor(
      'C13',
      source,
      ['prévoit', yes[0]!, key, 'permutation'],
      ['prévoit', no[0]!, key, 'sansPermutation'],
      ['disponible', key],
    )
  );
  return { ...span, at, key, yes, no, linked };
}

export function preferSpan(q: SpanInquiry, candidates: Candidate[]) {
  const hasSplit = candidates.some((r) => r.tests.some((t) => t.linked));
  const usable = candidates.every((r) => r.tests.every((t) => !t.yes.length || !t.no.length || t.linked));
  const informed = compareExperiments(q.domain, candidates, hasSplit && usable);
  return {
    ...informed,
    direct: compareExperiments(q.domain, candidates, false, false).selected,
    deliberated: hasSplit && usable,
  };
}

// A distinct but uninterpretable frame cannot eliminate a model. A negative
// observation only tests the announced effect. It does not license a suffix.
export function reviseSpan(
  q: SpanInquiry,
  test: SpanTest,
  origin: string,
  returned: string,
  swap: boolean | null,
) {
  const result = reviseModels(q.domain, test, origin, returned, swap);
  if (result.measured) q.domain = result.remaining;
  return { ...result, proceed: result.measured && swap === true && result.remaining.length > 0 };
}
