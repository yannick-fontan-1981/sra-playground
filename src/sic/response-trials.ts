import { chooseReaction, answerReaction, reviewReaction, responseVerdict } from './inner-voice-reactions.ts';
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

// Pair identity is part of the question. One operation can test several
// pairs, but a possible reversal on another arm cannot answer this one.
export function compareResponseTrials(
  source: string,
  tests: readonly ResponseTrial[],
  eligible: readonly string[],
  independent: readonly Influence[] | null,
) {
  const alternatives = tests
    .filter((t) => t.source === source && t.from && t.to && t.from !== t.to)
    .flatMap((test) =>
      test.inputs.map((input) => ({
        source,
        input,
        subject: JSON.stringify([test.from, test.to]),
        conditional: 'transfer',
        independent:
          independent === null ? null : independent.some((t) => samePair(test, t)) ? 'transfer' : 'absent',
      })),
    );
  return chooseReaction(source, eligible, alternatives);
}
export function reviewReactionTrials(
  selection: ReturnType<typeof compareResponseTrials>,
  source: string,
  input: string,
  returns: ReturnType<typeof reviewResponses>,
  after?: string,
) {
  if (!selection || selection.source !== source || selection.selected.input !== input) return [];
  return selection.selected.tests.map((test) => {
    const observed = returns.find((t) => JSON.stringify([t.from, t.to]) === test.subject);
    if (!observed || observed.status === 'untested')
      return { subject: test.subject, result: 'untested' as const };
    const value =
      observed.status === 'observed' ? 'transfer' : observed.status === 'contradicted' ? 'absent' : null;
    const review = after
      ? reviewReaction(test, { source, input, subject: test.subject, after, value })
      : undefined;
    const result = after
      ? review
        ? responseVerdict(review)
        : ('untested' as const)
      : answerReaction(test, source, input, test.subject, value);
    return { subject: test.subject, result, ...(review ? { review } : {}) };
  });
}
