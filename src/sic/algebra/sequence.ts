// Re-plan after every receipt. Public observations select a branch, never a
// private state of the simulator. Each model must predict the whole prefix.
import { contingentPlan } from './contingent.ts';
import { contributions, type Objective, type Outcome } from './causal-contribution.ts';
import type { Word } from './behavior.ts';
type Trace = { word: Word; outputs: Word };
type Predictor = (word: Word) => Word | undefined;
export type Task = {
  goal: Objective;
  start: Trace;
  inputs: Word;
  models: ReadonlyMap<string, Predictor>;
  measure: (trace: Trace) => Outcome['values'];
  safe: (trace: Trace) => boolean;
};
const agrees = (trace: Trace, prediction: Word) => trace.outputs.every((value, i) => value === prediction[i]);
function possible(q: Task) {
  const { word, outputs } = q.start;
  if (
    word.length !== outputs.length ||
    !q.models.size ||
    q.models.size > 32 ||
    !q.inputs.length ||
    q.inputs.length > 64 ||
    !q.goal.criteria.length ||
    !q.safe(q.start)
  )
    return;
  const survivors: string[] = [];
  for (const [id, predict] of q.models) {
    const answer = word.length ? predict(word) : [];
    // An unreadable history cannot refute a competitor.
    if (!answer || answer.length !== word.length) return;
    if (agrees(q.start, answer)) survivors.push(id);
  }
  return survivors;
}
function after(trace: Trace, suffix: Word, predict: Predictor) {
  if (!suffix.length) return trace;
  const word = [...trace.word, ...suffix],
    outputs = predict(word);
  if (!outputs || outputs.length !== word.length || !agrees(trace, outputs)) return;
  return { word, outputs };
}

export function nextExperiment(q: Task, remaining: number, limit: number) {
  const ids = possible(q);
  if (!ids) return { status: 'unknown' } as const;
  if (!ids.length) return { status: 'refuted' } as const;
  const plan = contingentPlan<Trace>({
    source: q.goal.source,
    subject: JSON.stringify(q.goal.criteria),
    models: ids,
    start: q.start,
    key: (s) => JSON.stringify([s.word, s.outputs]),
    available: () => q.inputs,
    remaining,
    limit,
    project: (s, id, input) => {
      const state = after(s, [input], q.models.get(id)!);
      if (state && q.safe(state) && state.outputs.at(-1)) return { value: state.outputs.at(-1)!, state };
    },
    achieved: (s) => {
      const values = q.measure(s);
      return q.goal.criteria.every((c) => values[c] === true);
    },
  });
  return plan;
}

// Compare deletions, substitutions and pairs at the same starting point.
// A masked observation or disagreement is not a failed attempt.
export function assessSequence(q: Task, word: Word, budget: number) {
  const ids = possible(q);
  if (!ids?.length || !word.length || word.length > budget || word.some((a) => !q.inputs.includes(a))) return;
  const edits = word.length * q.inputs.length + (word.length * (word.length - 1)) / 2;
  if (edits * q.goal.criteria.length > 4096 || edits * ids.length * word.length > 100000) return;
  const measure = (suffix: Word): Outcome => {
    const answers = ids.map((id) => {
      const state = after(q.start, suffix, q.models.get(id)!);
      if (!state) return;
      for (let i = q.start.word.length + 1; i <= state.word.length; i++) {
        if (!q.safe({ word: state.word.slice(0, i), outputs: state.outputs.slice(0, i) })) return;
      }
      return q.measure(state);
    });
    const values = Object.fromEntries(
      q.goal.criteria.map((c) => {
        const value = answers[0]?.[c];
        return [c, typeof value === 'boolean' && answers.every((a) => a?.[c] === value) ? value : null];
      }),
    );
    return { source: q.goal.source, cost: suffix.length, values };
  };
  const editsList: { omit: number[]; replacement?: string; withheld: Outcome }[] = [];
  for (const [i, input] of word.entries()) {
    const omit = [i];
    editsList.push({ omit, withheld: measure(word.filter((_, n) => n !== i)) });
    for (const replacement of q.inputs)
      if (replacement !== input)
        editsList.push({
          omit,
          replacement,
          withheld: measure(word.map((a, n) => (n === i ? replacement : a))),
        });
    for (let j = 0; j < i; j++)
      editsList.push({ omit: [j, i], withheld: measure(word.filter((_, n) => n !== j && n !== i)) });
  }
  const applied = measure(word);
  const scores = contributions(
    q.goal,
    measure([]),
    editsList.map(({ withheld }, n) => ({ input: String(n), applied, withheld })),
    budget,
  );
  if (!scores) return;
  const singles = new Map(
    editsList.flatMap((edit, i) =>
      edit.omit.length === 1 && !edit.replacement ? [[edit.omit[0]!, scores[i]!.score] as const] : [],
    ),
  );
  return editsList.map(({ omit, replacement }, i) => {
    const { input: _, ...row } = scores[i]!;
    const a = singles.get(omit[0]!),
      b = singles.get(omit[1]!);
    // f(AB) - f(A) - f(B) + f(empty), holding all other inputs fixed.
    const interaction = a != null && b != null && row.score != null ? a + b - row.score : null;
    return { omit, replacement, ...row, interaction };
  });
}
