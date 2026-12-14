// Each absent requirement has a known enabling operation. The same
// operation may satisfy several requirements. Unknown or incompatible
// effects are not a proof of readiness.
export type Requirement = { condition: string; present: boolean | null; producer?: string };
export function preparationOrder<T>(
  options: readonly T[],
  read: (item: T, index: number) => readonly Requirement[],
) {
  const viable = options.flatMap((option, index) => {
    const conditions = read(option, index);
    if (!conditions.length || new Set(conditions.map((x) => x.condition)).size !== conditions.length)
      return [];
    if (conditions.some((x) => !x.condition || x.present === null || (!x.present && !x.producer))) return [];
    const prerequisites = [...new Set(conditions.filter((x) => !x.present).map((x) => x.producer!))];
    return [{ option, index, conditions, prerequisites }];
  });
  viable.sort((a, b) => a.prerequisites.length - b.prerequisites.length || a.index - b.index);
  const chosen = viable[0];
  if (!chosen) return null;
  return {
    ...chosen,
    ties: viable.filter((x) => x.prerequisites.length === chosen.prerequisites.length).length,
  };
}
