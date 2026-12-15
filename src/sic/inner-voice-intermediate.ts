import { preparation, opportunity } from './access-questions.ts';
import { forecastCorrection, type Correction, type CorrectionProblem } from './inner-voice-correction.ts';

type Release = {
  role: string;
  left: number;
  target: string;
  useAt: number;
  conflicts: string[];
  producer: string;
  consumer: string;
  condition: string;
};
export type AccessDebt = { role: string; created: string; access?: Release };
export type Intermediate = {
  offers: Release[];
  trials: { target: string; at: number; openedBy: string[] }[];
};

function sameTask(a: CorrectionProblem, b: CorrectionProblem) {
  const relevant = (p: CorrectionProblem) => [
    p.source,
    p.goal,
    p.required,
    p.fixed,
    p.occupants.map((x) => [x.member, x.at]),
    p.remaining,
  ];
  return JSON.stringify(relevant(a)) === JSON.stringify(relevant(b));
}

// A complete witness can refute necessity even when its cost makes it
// unattractive. An unsuccessful bounded search only leaves an open question.
export function comparePreservation(current: CorrectionProblem, alternative?: CorrectionProblem | null) {
  const original = forecastCorrection(current);
  const stable = alternative && sameTask(current, alternative) ? forecastCorrection(alternative) : null;
  if (!original?.gaps.length || !stable || stable.gaps.length) return;
  return {
    source: current.source,
    original: original.deadline,
    alternative: stable.deadline,
    interruptions: original.gaps.length,
    preferAlternative: stable.deadline <= original.deadline,
  };
}

// Conflicts identify the relations that exclude a new arrival. They belong
// to the reader's measured surface, never to an action or a game name.
export function intermediateAccess(
  p: CorrectionProblem,
  correction: Correction | undefined,
  conflicts: ReadonlyMap<string, readonly string[]>,
  outstanding: readonly AccessDebt[],
  through: number,
): Intermediate | null {
  if (!Number.isSafeInteger(through) || through < 1 || through > p.changes.length) return null;
  const held = p.occupants.flatMap((t) => (t.at === null ? [] : [t.at]));
  const offers: Release[] = [];
  if (correction && (correction.source !== p.source || correction.goal !== p.goal)) return null;
  for (const gap of correction?.gaps ?? []) {
    if (gap.left > through) continue;
    const entry = p.changes.findIndex(
      (change, i) =>
        i + 1 > gap.left && i + 1 <= gap.due && change?.member === gap.alternative && change.at !== null,
    );
    const target = p.changes[entry]?.at;
    if (!target) continue;
    const excluded = conflicts.get(target);
    if (!excluded?.includes(gap.role)) continue;
    if (!held.includes(gap.role) || p.changes[gap.left - 1]?.member !== gap.from) return null;
    const producer = JSON.stringify(['release', gap.role, gap.left]);
    const consumer = JSON.stringify(['receive', target, entry + 1]);
    const condition = JSON.stringify(['absent', p.goal, gap.role]);
    const question = preparation(p.source, consumer, condition, false, { producer, produces: condition });
    if (!question.use?.priorMissing) return null;
    offers.push({
      role: gap.role,
      left: gap.left,
      target,
      useAt: entry + 1,
      conflicts: [...excluded],
      producer,
      consumer,
      condition,
    });
  }
  const trials: Intermediate['trials'] = [];
  for (const debt of outstanding) {
    const access = debt.access;
    if (!access) continue;
    const { target, role } = access;
    const index = p.changes.findIndex((c) => c?.at === target);
    if (index < 0 || index >= through) continue;
    const excluded = conflicts.get(target);
    if (
      !debt.created ||
      debt.role !== role ||
      !excluded?.includes(role) ||
      JSON.stringify(excluded) !== JSON.stringify(access.conflicts) ||
      held.includes(target) ||
      excluded.some((r) => held.includes(r))
    )
      return null;
    const previous = trials.find((t) => t.target === target && t.at === index + 1);
    if (previous) {
      if (!previous.openedBy.includes(debt.created)) previous.openedBy.push(debt.created);
      continue;
    }
    const site = JSON.stringify([p.goal, target]);
    const action = JSON.stringify(['receive', p.changes[index]!.member, target]);
    if (!opportunity(p.source, [site], [[action, site]]).some((q) => q.id === 'C09')) return null;
    trials.push({ target, at: index + 1, openedBy: [debt.created] });
  }
  return { offers, trials };
}

export function observedUse(
  steps: Intermediate | undefined,
  tick: number,
  change: { prior: string[]; present: string[] } | null,
  open: readonly AccessDebt[],
) {
  if (!change) return [];
  return (
    steps?.trials.filter(
      (t) =>
        t.at === tick &&
        !change.prior.includes(t.target) &&
        change.present.includes(t.target) &&
        t.openedBy.length &&
        t.openedBy.every((ref) => open.some((d) => d.created === ref && d.access?.target === t.target)),
    ) ?? []
  );
}
