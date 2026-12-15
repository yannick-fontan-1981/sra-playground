import { jointAssignments } from './inner-voice-joint-assignments.ts';
import { expectationFor } from './expected-coherences.ts';

type GateRule = { feeds: readonly number[]; truth: number };
const binary = [0, 1] as const;

// Gates without a model, or a bounded search, leave the exploratory ranker
// available. No proof can be extracted from untested completions.
export function projectCascade(
  controls: number,
  models: readonly (readonly GateRule[])[],
  terminals: readonly number[],
  budget = 32768,
) {
  if (
    !Number.isInteger(controls) ||
    controls < 1 ||
    controls > 8 ||
    !terminals.length ||
    models.length > 12 ||
    new Set(terminals).size !== terminals.length ||
    terminals.some((g) => !Number.isInteger(g) || !models[g]) ||
    models.some(
      (rules, g) =>
        !rules.length ||
        rules.some(
          (r) => !r.feeds.length || r.feeds.some((i) => !Number.isInteger(i) || i < 0 || i >= controls + g),
        ),
    )
  )
    return;
  const gates = models.map((rules) => (state: readonly number[]) => {
    let mask = 0;
    for (const rule of rules) {
      let count = 0;
      for (const feed of rule.feeds) count += state[feed]!;
      mask |= 1 << ((rule.truth >> count) & 1);
      if (mask === 3) return binary;
    }
    return mask === 1 ? [0] : [1];
  });
  const answer = jointAssignments(
    Array.from({ length: controls }, () => binary),
    gates,
    terminals.map((g) => ({ id: 'output/' + g, holds: (s) => s[controls + g] === 1 })),
    budget,
  );
  if (answer.status !== 'supported') return answer;
  const assignments = new Map(
    answer.possible.map((option) => [option.values.reduce((s, v, i) => s | (v << i), 0), option]),
  );
  return { status: answer.status, assignments, fixed: answer.fixed };
}

export function jointControls(
  projection: ReturnType<typeof projectCascade>,
  source: string,
  current: number,
  blocked: readonly string[],
) {
  if (projection?.status !== 'supported') return;
  const required = projection.fixed
    .filter(({ index, value }) => {
      if (((current >> index) & 1) === value || blocked.includes(current + ':' + index)) return false;
      const condition = 'switch/' + index + '/' + value;
      return !!expectationFor(
        'C28',
        source,
        ['requiert', 'activate/outputs', condition],
        ['manque', condition],
        ['produit', 'toggle/' + index, condition],
      );
    })
    .map((t) => t.index);
  return { required, assignments: projection.assignments, fixed: projection.fixed };
}
