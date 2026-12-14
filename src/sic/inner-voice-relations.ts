import { qualifyPrediction, type Reading } from './inner-voice-experiment.ts';

// C03 keeps distinct transformations matching the anchors. A fit on the
// anchors is descriptive. Functional use requires an independent experiment.
export function symmetryCandidates(
  anchors: readonly { from: number; to: number }[],
  roleDifference?: string,
) {
  const first = anchors[0];
  if (!first || anchors.some((a) => !Number.isFinite(a.from) || !Number.isFinite(a.to))) return;
  const viable = ([1, -1] as const).flatMap((sign) => {
    const offset = first.to - sign * first.from;
    return anchors.every((a) => a.to === sign * a.from + offset) ? [{ sign, offset }] : [];
  });
  return {
    viable,
    ambiguous: viable.length !== 1,
    distinctAnchors: new Set(anchors.map((a) => a.from)).size,
    roleDifference,
    repairAuthorized: false,
    descriptionParameters: viable.length ? 1 : 0,
  };
}

type Bound = Parameters<typeof qualifyPrediction>[0];
export type Intervention = 'A' | 'B' | 'together' | 'B-then-A' | 'forward' | 'reverse';
export type Trial = {
  bound: Bound;
  reading: Reading;
  // Established by an external matched-start and protocol check.
  comparability?: {
    scope: string;
    phase: string;
    window: string;
    criterion: string;
    positive: string;
    negative: string;
    inputs: Partial<Record<Intervention, string>>;
  };
  intervention: Intervention;
};
// Each argument refers to a separate, executed intervention. The test must
// have predicted the same positive criterion before its own return.
function accepted(t: Trial) {
  const c = t.comparability,
    p = t.bound.sealed.probe;
  if (
    !c ||
    !c.scope ||
    !c.phase ||
    !c.window ||
    !c.criterion ||
    c.inputs[t.intervention] !== t.bound.ticket.command ||
    !c.positive ||
    !c.negative ||
    c.negative === c.positive ||
    c.positive !== p.expected ||
    ![c.positive, c.negative].includes(t.reading.outcome ?? '')
  )
    return;
  const v = qualifyPrediction(t.bound, t.reading);
  if (v.verdict !== 'confirmed' && v.verdict !== 'contradicted') return;
  return {
    root: JSON.stringify([p.stamp.session, p.stamp.episodeNonce, t.bound.ticket.id]),
    positive: v.verdict === 'confirmed',
    scope: c.scope,
    phase: c.phase,
    window: c.window,
    criterion: c.criterion,
    protocol: JSON.stringify([c.positive, c.negative, Object.entries(c.inputs).sort()]),
    guard: p.guard,
    binding: p.binding,
    duration: p.deadline! - t.bound.ticket.order,
  };
}
function matched(trials: readonly Trial[]) {
  const proofs = trials.map(accepted),
    a = proofs[0];
  if (
    !a ||
    proofs.some(
      (p) =>
        !p ||
        p.protocol !== a.protocol ||
        p.scope !== a.scope ||
        p.guard !== a.guard ||
        p.binding !== a.binding ||
        p.phase !== a.phase ||
        p.window !== a.window ||
        p.duration !== a.duration ||
        p.criterion !== a.criterion,
    ) ||
    new Set(proofs.map((p) => p?.root)).size !== trials.length ||
    new Set(trials.map((t) => t.intervention)).size !== trials.length
  )
    return;
  return {
    roots: proofs.map((p) => p!.root),
    scope: a.scope,
    phase: a.phase,
    window: a.window,
    observed: new Map(trials.map((t, i) => [t.intervention, proofs[i]!.positive])),
  };
}
export function complementarity(trials: readonly Trial[]) {
  const g = matched(trials);
  if (!g) return { status: 'suspended' } as const;
  const a = g.observed.get('A'),
    b = g.observed.get('B'),
    both = g.observed.get('together');
  const status =
    both === true && a === false && b === false
      ? 'joint-contribution'
      : both === true && a === true
        ? 'A-sufficient'
        : both === true && b === true
          ? 'B-sufficient'
          : both === false && g.observed.get('B-then-A') === true
            ? 'simultaneous-refuted-order-or-timing-open'
            : 'suspended';
  return { ...g, status };
}
export function reciprocity(forward: Trial, reverse?: Trial) {
  const g =
    reverse && forward.intervention === 'forward' && reverse.intervention === 'reverse'
      ? matched([forward, reverse])
      : undefined;
  if (!g || !g.observed.get('forward')) return { status: 'unresolved' } as const;
  return {
    ...g,
    forwardSupported: true,
    status: g.observed.get('reverse') ? 'conditional-candidate' : 'reverse-contradicted',
  };
}
export type Benefit = {
  goal: string;
  before: readonly string[];
  after: readonly string[];
  verified: readonly string[];
};
export function usefulness(
  conformity: ReturnType<typeof qualifyPrediction>['verdict'],
  credit: boolean,
  views: readonly Benefit[],
) {
  return {
    conformity,
    credit,
    byGoal: views.map((v) => {
      const usable = new Set(v.verified);
      return {
        goal: v.goal,
        gained: [...new Set(v.after.filter((k) => usable.has(k) && !v.before.includes(k)))],
        lost: [...new Set(v.before.filter((k) => usable.has(k) && !v.after.includes(k)))],
      };
    }),
  };
}
