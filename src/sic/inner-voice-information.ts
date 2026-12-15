import { review } from './inner-voice-common.ts';

import { expectationFor } from './expected-coherences.ts';

// A preparation can distinguish two effects and still have no use within
// the horizon. Only reject it when all its declared uses have been ruled out.
// Null denotes an unresolved prerequisite, not evidence of impossibility.
export type TrialUse = {
  id: string;
  cost: number;
  feasible: boolean | null;
  forecasts: readonly { model: string; effect: string }[];
};
export function usefulExperiment(
  source: string,
  input: string,
  remaining: number,
  uses: readonly TrialUse[],
) {
  if (!source || !input || !uses.length || !Number.isSafeInteger(remaining)) return 'unknown';
  let unresolved = false;
  for (const use of uses) {
    if (use.feasible === false) continue;
    if (!use.id || !Number.isSafeInteger(use.cost) || use.cost < 1) {
      unresolved = true;
      continue;
    }
    if (use.cost > remaining) continue;
    if (
      use.feasible === null ||
      use.forecasts.length < 2 ||
      use.forecasts.some((f) => !f.model || !f.effect) ||
      new Set(use.forecasts.map((f) => f.model)).size !== use.forecasts.length
    ) {
      unresolved = true;
      continue;
    }
    const question = expectationFor(
      'C13',
      source,
      ['disponible', input],
      ...use.forecasts.map((f) => ['prévoit', f.model, input, f.effect]),
    );
    if (question) return { use: use.id, cost: use.cost, question };
  }
  return unresolved ? 'unknown' : 'no-use';
}

type Outcome = { wins: number; cost: number };

// Scores refer to the same possible worlds, counted once each, with the same
// horizon. Cost includes preparation, observation, restoration and completion.
// A guaranteed common suffix may also prove that a detour has no use at all.
export function valueInformation(worlds: number, common: Outcome, conditional: Outcome) {
  const valid = (p: Outcome) =>
    Number.isSafeInteger(p.wins) &&
    p.wins >= 0 &&
    p.wins <= worlds &&
    Number.isSafeInteger(p.cost) &&
    p.cost >= 0;
  const premises = {
    alternatives: Number.isSafeInteger(worlds) && worlds > 1,
    comparable: valid(common) && valid(conditional),
  };
  const rescued = conditional.wins - common.wins;
  const saved = common.cost - conditional.cost;
  const result = review({
    premises,
    claims: [
      {
        id: 'invest',
        needs: Object.keys(premises),
        tested: true,
        witness: rescued > 0 || (rescued === 0 && saved > 0 && conditional.wins > 0),
      },
    ],
    goal: 'invest',
    boundary: true,
    handled: false,
  });
  const verdict = result.verdicts.invest;
  return {
    worlds,
    common: { wins: common.wins, cost: common.cost },
    conditional: { wins: conditional.wins, cost: conditional.cost },
    rescued,
    saved,
    decision:
      verdict === 'confirmed'
        ? ('invest' as const)
        : verdict === 'contradicted'
          ? ('common' as const)
          : ('unknown' as const),
  };
}

/** One direct command can finish one remaining world. With an uninformative
 * preparation and a mandatory final command, even perfect tests can finish
 * at most b^(t - preparation - 1) worlds by time t. Capacity jumps only at
 * these ranks. The sum of earliest ranks is a bound, not a feasible tree. */
export function searchCoverage(worlds: number, preparation: number, outcomes: number) {
  if (
    ![worlds, preparation, outcomes].every(Number.isSafeInteger) ||
    worlds < 2 ||
    preparation < 0 ||
    outcomes < 2
  )
    return null;
  const direct = (worlds * (worlds + 1)) / 2;
  if (!Number.isSafeInteger(direct)) return null;
  let covered = 0,
    capacity = 1,
    time = preparation,
    bound = 0;
  let firstDeficit: number | null = null;
  while (covered < worlds) {
    time++;
    const next = Math.min(worlds, capacity);
    if (next > time && firstDeficit === null) firstDeficit = time;
    bound += (next - covered) * time;
    covered = next;
    capacity = Math.min(worlds, capacity * outcomes);
  }
  if (!Number.isSafeInteger(bound)) return null;
  const value = valueInformation(worlds, { wins: worlds, cost: direct }, { wins: worlds, cost: bound });
  return {
    worlds,
    preparation,
    outcomes,
    direct,
    bound,
    earliestFull: time,
    firstDeficit,
    dominates: firstDeficit === null && value.decision === 'common' && value.saved < 0,
  };
}

export type SearchEvidence = {
  excluded?: string;
  confirmed?: string;
};
export type SearchComparison = {
  coverage: NonNullable<ReturnType<typeof searchCoverage>>;
  sources: { excluded: string; confirmed: string; preparation: string };
};

/** Update the two premises independently of any move or level identity.
 * A contradictory or unclassifiable direct return suspends this model. */
export function updateSearchEvidence(
  prior: SearchEvidence | undefined,
  result: 'excluded' | 'confirmed' | 'unresolved',
  ref: string,
): SearchEvidence {
  return result === 'unresolved' || !ref ? {} : { ...prior, [result]: ref };
}

export function compareSearchAccess(input: {
  worlds: number;
  available: number;
  preparation: number;
  outcomes: number;
  evidence?: SearchEvidence;
  access?: string;
  now: string;
}): SearchComparison | undefined {
  const { excluded, confirmed } = input.evidence ?? {};
  const { access, now } = input;
  if (!excluded || !confirmed || !access || input.available !== input.worlds) return;
  const sources = { excluded, confirmed, preparation: access };
  const pattern = /^(.*):epoch:(\d+):revision:(\d+):frame:([a-f0-9]+)$/;
  const current = pattern.exec(now);
  const refs = Object.values(sources);
  if (
    !current ||
    new Set(refs).size !== refs.length ||
    !refs.every((ref) => {
      const past = pattern.exec(ref);
      return (
        past &&
        past[1] === current[1] &&
        Number(past[2]) <= Number(current[2]) &&
        (Number(past[3]) < Number(current[3]) || ref === now)
      );
    })
  )
    return;
  const coverage = searchCoverage(input.worlds, input.preparation, input.outcomes);
  if (coverage) return { coverage, sources };
}
