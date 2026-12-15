import { adjudicate, type Trial } from './inner-voice-refutations.ts';
import { expectationFor } from './expected-coherences.ts';

// P23. Predictions have meaning only for the same subject and instant.
// An independent forecast is a rival model, not an observed control trial.
export type Reaction = {
  source: string;
  input: string;
  subject: string;
  conditional: string;
  independent: string | null;
};
export function distinguishReaction(r: Reaction) {
  const { source, input, subject, conditional, independent } = r;
  if (!source || !input || !subject || !conditional || !independent || independent === conditional) return;
  return expectationFor(
    'C13',
    source,
    ['disponible', input],
    ['prévoit', 'conditional/' + subject, input, conditional],
    ['prévoit', 'independent/' + subject, input, independent],
  );
}

// The caller has already excluded commands with worse preservation, gain
// or cost. An ambiguity in the command or either forecast gives no preference.
export function chooseReaction(source: string, eligible: readonly string[], candidates: readonly Reaction[]) {
  if (!source || !eligible.length || !eligible.every(Boolean) || new Set(eligible).size !== eligible.length)
    return;
  const options = eligible.map((input) => {
    const bySubject = new Map<string, Reaction | null>();
    for (const row of candidates) {
      if (row.source !== source || row.input !== input || !row.subject || !row.conditional) continue;
      bySubject.set(row.subject, bySubject.has(row.subject) ? null : row);
    }
    const tests = [...bySubject.values()].flatMap((row) =>
      row ? [{ ...row, contrast: !!distinguishReaction(row) }] : [],
    );
    return { input, tests, distinguishes: tests.filter((t) => t.contrast).length };
  });
  // Only a strict improvement over the default changes the command.
  let selected = options[0]!;
  for (const option of options.slice(1)) if (option.distinguishes > selected.distinguishes) selected = option;
  return { source, default: eligible[0]!, selected, options };
}

export function reviewReaction(
  r: Reaction,
  actual: Trial & { after: string; value: string | null },
  proposed: readonly string[] = [],
) {
  const predictions = [{ model: 'conditional', values: [r.conditional] }];
  if (r.independent) predictions.push({ model: 'independent', values: [r.independent] });
  if (proposed.length) predictions.push({ model: 'route', values: [...proposed] });
  return adjudicate({ ...r, predictions }, actual);
}

export function responseVerdict(review: NonNullable<ReturnType<typeof reviewReaction>>) {
  if (!review.observed) return 'unknown';
  const compatible = (model: string) =>
    review.answers.some((a) => a.model === model && a.status === 'compatible');
  const active = compatible('conditional'),
    passive = compatible('independent');
  if (!review.answers.some((a) => a.model === 'independent')) return active ? 'compatible' : 'contradicted';
  if (active && passive) return 'indistinguishable';
  return active ? 'conditional-only' : passive ? 'independent-only' : 'neither';
}

export function answerReaction(
  r: Reaction,
  source: string,
  input: string,
  subject: string,
  observed: string | null,
) {
  if (!source || !input || !subject || r.source !== source || r.input !== input || r.subject !== subject)
    return 'untested';
  if (!observed || !r.conditional) return 'unknown';
  if (!r.independent) return observed === r.conditional ? 'compatible' : 'contradicted';
  const active = observed === r.conditional,
    passive = observed === r.independent;
  if (active && passive) return 'indistinguishable';
  return active ? 'conditional-only' : passive ? 'independent-only' : 'neither';
}
