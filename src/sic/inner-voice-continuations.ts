import { traceReadings } from './inner-voice-lineage.ts';
import type { Advice } from './composed-questions.ts';
import { expectationFor } from './expected-coherences.ts';

// A model can admit a command without having a separate explanation for it.
// Each ground identifies a premise of the recommendation, never a score.
export type SupportedAdvice = Advice & {
  observation?: string;
  grounds?: ReadonlyMap<string, readonly string[]>;
};
function corroboration(history: string, command: string, voices: readonly SupportedAdvice[]) {
  for (const [i, a] of voices.entries()) {
    const left = a.grounds?.get(command);
    if (!left?.length || left.some((t) => !t)) continue;
    const roots = new Set(left);
    for (const b of voices.slice(i + 1)) {
      const right = b.grounds?.get(command);
      if (!right?.length || right.some((t) => !t || roots.has(t))) continue;
      const question = expectationFor(
        'C15',
        history,
        ['recommande', a.model, command],
        ['recommande', b.model, command],
      );
      if (question) return { question, grounds: [[...roots], [...new Set(right)]] };
    }
  }
}

// P02. Intersect eligible first moves before committing to an explanation.
// Disjoint derivations can raise C15 even if a third model vetoes the move.
// When supplied, joint identifies moves with a continuation that only uses
// observations available at the time each later choice is made.
export function compareContinuations(
  history: string,
  models: readonly string[],
  available: readonly string[],
  views: readonly SupportedAdvice[],
  joint?: readonly string[],
) {
  const pending = new Set(models),
    commands = new Set(available);
  if (
    !history ||
    !pending.size ||
    pending.has('') ||
    pending.size !== models.length ||
    views.length !== models.length ||
    commands.has('') ||
    commands.size !== available.length ||
    joint?.some((t) => !commands.has(t))
  )
    return;
  for (const view of views) {
    if (view.history !== history || !pending.delete(view.model) || view.allowed.some((c) => !commands.has(c)))
      return;
  }
  const permitted = views.map((t) => new Set(t.allowed));
  const rows = available.map((command) => {
    const support = views.filter((_, i) => permitted[i]!.has(command));
    const veto = views.filter((_, i) => !permitted[i]!.has(command)).map((v) => v.model);
    const paired = corroboration(history, command, support);
    // A model-specific derivation may read exactly the same frame as its rival.
    const lineage =
      support.length > 1
        ? traceReadings(
            history,
            support.map((v) => ({
              claim: v.model,
              source: v.observation === history ? history : null,
            })),
          )
        : undefined;
    const policy = joint?.includes(command) ?? null;
    return {
      command,
      support: support.map((v) => v.model),
      veto,
      policy,
      admitted: !veto.length && policy !== false,
      ...(paired ?? {}),
      ...(lineage ? { lineage } : {}),
    };
  });
  return { history, rows, common: rows.filter((r) => r.admitted).map((r) => r.command) };
}
export type Viability = NonNullable<ReturnType<typeof compareContinuations>>;

// A shared prediction is not enough. Check the proposed recommendation,
// its two distinct grounds and the command that actually left this reader.
export function issuedConsensus(table: Viability, source: string, command: string) {
  if (!source || source !== table.history || !table.common.includes(command)) return false;
  const selected = table.rows.filter((r) => r.command === command);
  if (selected.length !== 1) return false;
  const row = selected[0]!,
    q = row.question,
    [a, b] = row.grounds ?? [];
  if (
    !row.admitted ||
    row.veto.length ||
    row.policy === false ||
    q?.source !== source ||
    q.id !== 'C15' ||
    !a?.length ||
    !b?.length ||
    a.some((t) => !t || b.includes(t)) ||
    b.some((t) => !t)
  )
    return false;
  const facts = q.evidence;
  return (
    q.probe[1] === command &&
    facts.length === 2 &&
    facts[0]!.terms[1] !== facts[1]!.terms[1] &&
    facts.every(
      ({ source: at, terms }) =>
        at === source && terms[0] === 'recommande' && row.support.includes(terms[1]!) && terms[2] === command,
    )
  );
}
