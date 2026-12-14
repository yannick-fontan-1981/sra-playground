import type { Influence, InteractionQuestion } from './interaction-questions.ts';

type Option = { input: string; actor: string; projected: readonly Influence[] };
export type ResponseTrial = Influence & { source: string; inputs: string[] };
const samePair = (a: Influence, b: Influence) => a.from === b.from && a.to === b.to;

// Soliciting B does not by itself test B -> A. Keep each expectation, including
// those for which no available operation currently predicts a measurable return.
export function responseTrials(
  source: string,
  questions: readonly InteractionQuestion[],
  options: readonly Option[],
): ResponseTrial[] {
  const unique = new Map<string, Option | null>();
  for (const option of options) unique.set(option.input, unique.has(option.input) ? null : option);
  return questions.flatMap((q) => {
    if (q.id !== 'C16' || q.source !== source || q.status !== 'possible') return [];
    const [effect, from, to] = q.forecasts[0] ?? [];
    if (effect !== 'effet' || !from || !to || from === to || q.probe[1] !== from) return [];
    const inputs: string[] = [];
    for (const [input, option] of unique) {
      if (input && option?.actor === from && option.projected.some((p) => samePair(p, { from, to })))
        inputs.push(input);
    }
    return [{ source, from, to, inputs }];
  });
}

// Outcomes are scoped to one attempted transfer, never to the general law
// or to the identity of the object carried in either direction.
export function reviewResponses(
  source: string,
  trials: readonly ResponseTrial[],
  input: string,
  observed: readonly Influence[] | null,
) {
  return trials
    .filter((t) => t.source === source)
    .map((t) => ({
      from: t.from,
      to: t.to,
      status: !t.inputs.includes(input)
        ? 'untested'
        : observed === null
          ? 'unknown'
          : observed.some((p) => samePair(t, p))
            ? 'observed'
            : 'contradicted',
    }));
}
