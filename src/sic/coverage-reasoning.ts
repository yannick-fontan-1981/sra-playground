// Complementary observation path. It constructs questions and never produces
// an action. Hypotheses about empty space are not requirements.
export type Mark = { subject: string; sign: string; source: string };
export type CoverageScope = { reader: string; domain: string; property: string; at: string };
type Interval = { start: number; end: number };
export type CoverageWitness = CoverageScope & {
  visibility: 'covered' | 'partial' | 'occluded' | 'outside';
  interval?: Interval;
  source: string;
};
export type Requirement = {
  role: string;
  source: string;
  origin: 'public' | 'learned' | 'plan' | 'conjecture';
  due: number;
  purpose?: { capacity: string; source: string };
};
export type CoverageQuestion = {
  scope: CoverageScope;
  now: number;
  interval?: Interval;
  schema: { source: string; members: readonly string[]; requirements: readonly Requirement[] };
  witness?: CoverageWitness;
  observations: readonly { role: string; status: 'present' | 'absent'; source: string }[];
};
export type CoverageInput = {
  at: string;
  marks: readonly Mark[];
  questions: readonly CoverageQuestion[];
  spaces?: readonly {
    site: string;
    source: string;
    passageWitness?: {
      site: string;
      before: string;
      after: string;
      predictedBlockedAt: string;
      openBefore: boolean;
      openAfter: boolean;
    };
  }[];
};

function matches(marks: readonly Mark[]) {
  const bySign = new Map<string, Map<string, string>>();
  for (const { subject, sign, source } of marks) {
    if (!subject || !sign.trim() || !source) continue;
    let group = bySign.get(sign);
    if (!group) bySign.set(sign, (group = new Map()));
    group.set(subject, source);
  }
  // Keep compatible associations together. Do not enumerate pairs or assume a bijection.
  return [...bySign].flatMap(([sign, group]) =>
    group.size < 2
      ? []
      : [
          {
            sign,
            subjects: [...group.keys()],
            sources: [...new Set(group.values())],
          },
        ],
  );
}
function covers(q: CoverageQuestion) {
  const w = q.witness;
  if (
    !w?.source ||
    w.visibility !== 'covered' ||
    w.at !== q.scope.at ||
    w.domain !== q.scope.domain ||
    w.reader !== q.scope.reader ||
    w.property !== q.scope.property
  )
    return false;
  if (!q.interval) return true;
  // A sample, even at the deadline, cannot establish absence throughout a window.
  return (
    !!w.interval &&
    w.interval.start <= q.interval.start &&
    q.interval.start <= q.interval.end &&
    q.interval.end <= w.interval.end &&
    q.interval.end <= q.now
  );
}
function examine(q: CoverageQuestion) {
  const members = new Set(q.schema.members);
  if (
    !q.schema.source ||
    members.size === 0 ||
    members.has('') ||
    !Number.isFinite(q.now) ||
    Object.values(q.scope).some((x) => !x) ||
    q.schema.requirements.some((r) => !members.has(r.role) || !r.source || !Number.isFinite(r.due))
  )
    return;
  const covered = covers(q);
  const requirements = q.schema.requirements.map((r) => {
    const actual = q.observations.filter((o) => o.role === r.role && o.source);
    const positive = actual.some((o) => o.status === 'present');
    const negative = actual.some((o) => o.status === 'absent');
    const evidence = [...new Set(actual.map((o) => o.source))];
    const supported =
      r.origin !== 'conjecture' && !evidence.includes(r.source) && r.source !== q.witness?.source;
    const roots = [
      ...new Set([
        q.schema.source,
        r.source,
        ...evidence,
        ...(q.witness?.source && covered ? [q.witness.source] : []),
      ]),
    ];
    const state =
      q.now < r.due
        ? 'pending'
        : positive && negative
          ? 'ambiguous'
          : positive
            ? 'satisfied'
            : !negative || !covered
              ? 'unknown'
              : !supported
                ? 'conjecture'
                : r.purpose?.source && r.purpose.capacity && !evidence.includes(r.purpose.source)
                  ? 'functional-gap'
                  : 'conditional-gap';
    if (state === 'functional-gap' && !roots.includes(r.purpose!.source)) roots.push(r.purpose!.source);
    return {
      role: r.role,
      origin: r.origin,
      source: r.source,
      due: r.due,
      state,
      supported,
      roots,
      ...(state === 'functional-gap' ? { capacity: r.purpose!.capacity } : {}),
    };
  });
  return {
    scope: q.scope,
    window: q.interval ?? 'instant',
    covered,
    requirements,
    complete: requirements.length > 0 && requirements.every((r) => r.state === 'satisfied'),
  };
}
export function reviewCoverage(input: CoverageInput) {
  const correspondences = matches(input.marks);
  const coverage = input.questions.flatMap((q) => {
    const result = q.scope.at === input.at ? examine(q) : undefined;
    return result ? [result] : [];
  });
  const spaces = (input.spaces ?? [])
    .filter((x) => x.site && x.source)
    .map((x) => ({
      ...x,
      fillingWouldBlock:
        !!x.passageWitness &&
        x.site === x.passageWitness.site &&
        x.passageWitness.before === x.source &&
        x.passageWitness.before !== x.passageWitness.after &&
        x.passageWitness.predictedBlockedAt === x.source &&
        x.passageWitness.after === input.at &&
        x.passageWitness.openBefore &&
        !x.passageWitness.openAfter,
      alternatives: [
        'optional',
        'passage',
        'accidental',
        'informative-asymmetry',
        'unfinished',
        'missing',
        'unknown',
      ],
    }));
  return { version: 'coverage-v1', at: input.at, C01: correspondences, C02: coverage, spaces };
}
