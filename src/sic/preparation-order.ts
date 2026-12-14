import { preparation, type AccessRule } from './access-questions.ts';

// Each absent requirement has a known enabling operation. The same
// operation may satisfy several requirements. Unknown or incompatible
// effects are not a proof of readiness.
export type Requirement = {
  condition: string;
  present: boolean | null;
  producer?: string;
  produces?: string;
  consumer?: string;
};
export function preparationOrder<T>(
  options: readonly T[],
  read: (item: T, index: number) => readonly Requirement[],
  source = 'comparison',
  without?: AccessRule,
) {
  const viable = options.flatMap((option, index) => {
    const conditions = read(option, index);
    if (!conditions.length || new Set(conditions.map((x) => x.condition)).size !== conditions.length)
      return [];
    const readings = conditions.map((c) =>
      preparation(
        source,
        c.consumer ?? 'use/' + index,
        c.condition,
        c.present,
        c.producer ? { producer: c.producer, produces: c.produces ?? c.condition } : undefined,
        without,
      ),
    );
    if (
      conditions.some(
        (c, i) => !c.condition || c.present === null || (!c.present && !readings[i]!.use?.priorMissing),
      )
    )
      return [];
    const prerequisites = [
      ...new Set(readings.flatMap((r) => (r.use?.priorMissing ? [r.use.producer] : []))),
    ];
    const questions = readings.flatMap((r) => r.questions);
    return [{ option, index, conditions, prerequisites, questions }];
  });
  viable.sort((a, b) => a.prerequisites.length - b.prerequisites.length || a.index - b.index);
  const chosen = viable[0];
  if (!chosen) return null;
  return {
    ...chosen,
    ties: viable.filter((x) => x.prerequisites.length === chosen.prerequisites.length).length,
  };
}
