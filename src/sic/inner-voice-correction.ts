import { expectationFor } from './expected-coherences.ts';

type Contribution = { member: string; at: string | null };
export type CorrectionProblem = {
  source: string;
  goal: string;
  required: readonly string[];
  occupants: readonly Contribution[];
  fixed: readonly string[];
  // Null consumes one command, with no predicted change of contribution.
  changes: readonly (Contribution | null)[];
  remaining: number;
};
export type Restoration = {
  role: string;
  left: number;
  due: number;
  from: string;
  by: string;
  alternative: string;
};
export type Correction = {
  source: string;
  goal: string;
  held: string[];
  missing: string[];
  fixed: string[];
  deadline: number;
  gaps: Restoration[];
};
const distinct = (xs: readonly string[]) => xs.every(Boolean) && new Set(xs).size === xs.length;

// Protect the relation rather than the appearance of its current bearer.
// The route supplies conditional effects. No restoration is observed here.
export function forecastCorrection(p: CorrectionProblem): Correction | null {
  const { source, goal, required, occupants, fixed, changes, remaining } = p;
  const targets = new Set(required);
  const owners = new Map(occupants.map(({ member, at }) => [member, at]));
  const held = occupants.flatMap(({ at }) => (at === null ? [] : [at]));
  const initial = new Set(held);
  const missing = required.filter((t) => !initial.has(t));
  if (
    !source ||
    !goal ||
    !distinct(required) ||
    !distinct(occupants.map((x) => x.member)) ||
    !distinct(held) ||
    !distinct(fixed) ||
    fixed.some((t) => !initial.has(t)) ||
    held.some((t) => !targets.has(t)) ||
    !held.length ||
    !missing.length ||
    !changes.length ||
    !Number.isSafeInteger(remaining) ||
    changes.length > remaining
  )
    return null;

  const defect = missing[0]!;
  for (const role of held) {
    if (!expectationFor('C27', source, ['satisfaite', goal, role], ['insatisfaite', goal, defect]))
      return null;
  }
  const open = new Map<string, { left: number; from: string }>();
  const gaps: Restoration[] = [];
  const entries: { tick: number; member: string }[] = [];
  const occupied = new Set(held);
  for (const [index, change] of changes.entries()) {
    if (change === null) continue;
    const { member, at } = change;
    const prior = owners.get(member);
    if (prior === undefined || (at !== null && !targets.has(at))) return null;
    if (prior === at) continue;
    if (prior !== null) {
      if (fixed.includes(prior)) return null;
      occupied.delete(prior);
      if (initial.has(prior)) open.set(prior, { left: index + 1, from: member });
    }
    owners.set(member, at);
    if (at === null) continue;
    if (occupied.has(at)) return null;
    occupied.add(at);
    entries.push({ tick: index + 1, member });
    const interrupted = open.get(at);
    if (!interrupted) continue;
    // Only an incoming contribution during this interruption can compensate.
    // Another member that simply stayed in place is not a replacement.
    const alternative =
      member !== interrupted.from
        ? member
        : entries.find((e) => e.tick > interrupted.left && e.member !== member)?.member;
    if (
      !alternative ||
      !expectationFor(
        'C18',
        source,
        ['contribue', interrupted.from, goal],
        ['contribue', alternative, goal],
        ['borne', goal],
        ['variable', interrupted.from],
      )
    )
      return null;
    gaps.push({ role: at, ...interrupted, due: index + 1, by: member, alternative });
    open.delete(at);
  }
  if (open.size || occupied.size !== required.length) return null;
  // A preservation question is local. To license a temporary loss, also
  // require the distinct question of continued progress on the same goal.
  for (const role of new Set(gaps.map((g) => g.role))) {
    if (!expectationFor('C10', source, ['acquis', goal, role], ['reste', goal, defect])) return null;
  }
  return { source, goal, held, missing, fixed: [...fixed], gaps, deadline: changes.length };
}

export function reviewCorrection(
  plan: Correction,
  tick: number,
  observation: {
    source: string;
    goal: string;
    present: readonly string[];
  } | null,
) {
  if (
    !observation ||
    !observation.source ||
    observation.source === plan.source ||
    observation.goal !== plan.goal ||
    !Number.isSafeInteger(tick) ||
    tick < 1 ||
    tick > plan.deadline ||
    !distinct(observation.present)
  )
    return null;
  const present = new Set(observation.present);
  const due = plan.gaps.filter((g) => g.due === tick).map((g) => g.role);
  const protectedNow = plan.held.filter(
    (role) => !plan.gaps.some((g) => g.role === role && g.left <= tick && tick < g.due),
  );
  if (tick === plan.deadline) protectedNow.push(...plan.missing);
  const lost = protectedNow.filter((role) => !present.has(role));
  return {
    source: observation.source,
    due,
    restored: due.filter((role) => present.has(role)),
    lost,
    matched: !lost.length,
  };
}
