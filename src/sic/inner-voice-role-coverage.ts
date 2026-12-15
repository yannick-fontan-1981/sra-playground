import { commonGoal, goalCoverage } from './composed-questions.ts';
import { jointAssignments } from './inner-voice-joint-assignments.ts';
import { expectationFor } from './expected-coherences.ts';

// Each function needs a distinct provider at the same time. Candidate
// domains may overlap. Pairwise compatibility alone does not select a crew.
export function simultaneousRoles(
  source: string,
  goal: string,
  roles: { criterion: string; offers: number[] }[],
) {
  if (!roles.length || roles.some((r) => !r.offers.length)) return [];
  const names = roles.map((r) => r.criterion);
  if (roles.length > 1) {
    const parts = roles.flatMap((r) =>
      r.offers.map((id) => ({ criterion: r.criterion, contributor: String(id), variable: false })),
    );
    const cover = goalCoverage(source, goal, names, commonGoal(source, goal, parts));
    if (!cover.common || !cover.complementary) return [];
  }
  const answer = jointAssignments(
    roles.map((t) => t.offers),
    [],
    [{ id: goal, holds: (team) => new Set(team).size === team.length }],
    2048,
  );
  return answer.status === 'supported' ? answer.possible.map((t) => t.values) : [];
}
export function prerequisite(source: string, goal: string, need: string, operation: string) {
  return expectationFor(
    'C28',
    source,
    ['requiert', goal, need],
    ['manque', need],
    ['produit', operation, need],
  );
}
