// Read-only queries over dated, scoped facts. No solver import.
export type EpisodeFact = {
  scope: string;
  at: number;
  subject: string;
  relation: string;
  value: string;
  source: string;
  kind: 'observed' | 'declared' | 'hypothesis' | 'conditional';
  requires?: string[];
};
export type Question = {
  scope: string;
  through: number;
  subject?: string;
  relation: string;
  withdraw?: string[];
};
export function consultEpisode(memory: readonly EpisodeFact[], q: Question) {
  if (!q.scope || !Number.isSafeInteger(q.through) || q.through < 0) throw Error('Missing query boundary');
  const prior = memory.filter(
    (f) => f.scope === q.scope && f.at <= q.through && f.source && !q.withdraw?.includes(f.source),
  );
  // A derived fact cannot bootstrap itself or use a later premise.
  const usable: EpisodeFact[] = [];
  for (const f of prior.sort((a, b) => a.at - b.at)) {
    if (f.requires?.every((s) => usable.some((u) => u.source === s && u.at < f.at)) ?? true) usable.push(f);
  }
  const candidates = usable.filter(
    (f) => f.relation === q.relation && (!q.subject || f.subject === q.subject),
  );
  const subjects = [...new Set(candidates.map((f) => f.subject))];
  if (subjects.length > 1 && new Set(candidates.map((c) => c.value)).size > 1)
    return { status: 'clarify', subjects, answers: [] };
  const answers = candidates.map((f) => ({
    subject: f.subject,
    value: f.value,
    at: f.at,
    kind: f.kind,
    source: f.source,
    requires: f.requires ?? [],
  }));
  const latest = answers.filter((a) => a.kind === 'observed').at(-1)?.at;
  const settled = answers.filter((a) => (a.kind === 'observed' && a.at === latest) || a.kind === 'declared');
  const status = !answers.length
    ? 'unknown'
    : new Set(settled.map((f) => f.value)).size > 1
      ? 'disagreement'
      : settled.length
        ? 'grounded'
        : 'tentative';
  return { status, subjects, answers };
}
export function correctReference(
  memory: readonly EpisodeFact[],
  questions: Question[],
  scope: string,
  from: string,
  to: string,
) {
  return questions.flatMap((q, index) => {
    if (q.scope !== scope || q.subject !== from) return [];
    const corrected = { ...q, subject: to };
    return [
      {
        index,
        before: consultEpisode(memory, q),
        question: corrected,
        after: consultEpisode(memory, corrected),
      },
    ];
  });
}
// Closed vocabulary for the French acceptance questions. Keep the parser
// separate from the evidence ledger and reject unknown intents.
export function interpretEpisode(text: string) {
  const s = text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  const at = s.match(/\b(?:t|geste\s+)(\d+)\b/);
  const through = at ? Number(at[1]) : undefined;
  const relation = /gagn|credit|termine|reussi/.test(s)
    ? 'credit'
    : /autre|seconde/.test(s)
      ? 'correction'
      : /si |suppos/.test(s)
        ? 'counterfactual'
        : /distance|portee|eloign/.test(s)
          ? 'cause'
          : /arriere|annul|undo|proteg/.test(s)
            ? 'protection'
            : /pourquoi|motif/.test(s)
              ? 'why'
              : /attendu|prevoi|verifi/.test(s)
                ? 'check'
                : /observ|effet|passe/.test(s)
                  ? 'observed'
                  : undefined;
  return { through, relation };
}
