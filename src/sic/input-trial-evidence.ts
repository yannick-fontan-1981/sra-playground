import type { Coherence } from './coherence-library.ts';
import type { ObservedCommandChoice } from './observed-command-frontier.ts';

type Test = NonNullable<ObservedCommandChoice['discrimination']>;
type Reader = (actual: boolean) => Test | undefined;
export type TrialSource = {
  before: string;
  after: string;
  command: string;
  credit: boolean;
  controlOwner?: string;
  rules: Coherence[];
};
export type InputTrial = {
  at: string;
  action: string;
  original: string;
  candidates: number;
  rules: Coherence[];
  sources: TrialSource[];
  without: Partial<Record<Coherence, string>>;
  questions?: import('./visible-relations.ts').RoleTest['questions'];
  predictions: { model: string; outcome: string }[];
};

function reasons(t: Test): Coherence[] {
  if ('shift' in t) return [...t.relations, t.rule];
  if ('extension' in t) return ['C02', t.rule];
  if ('analogy' in t) return [t.analogy, 'C24', t.rule];
  return [t.rule];
}

// Readers are pure and ordered. Withdrawing a condition can expose another
// eligible reader, or a peer relation with the same action as the first one.
export function rankInputTrials(
  tied: readonly string[],
  peer: string | undefined,
  readers: readonly Reader[],
  record?: (evidence: Omit<InputTrial, 'at'>) => void,
) {
  const tried: (Test | undefined)[] = [];
  function read(without?: Coherence) {
    for (const [i, reader] of readers.entries()) {
      if (i === tried.length) tried.push(reader(!without));
      const t = tried[i];
      if (t && (!without || !reasons(t).includes(without))) return t;
    }
  }
  const chosen = read();
  if (!chosen || !record || !tied.includes(chosen.action) || chosen.original !== tied[0]) return chosen;
  const rules = reasons(chosen);
  const fallback = peer && tied.includes(peer) ? peer : tied[0]!;
  const without: InputTrial['without'] = {};
  for (const rule of rules) {
    const other = rule === 'C13' ? undefined : read(rule);
    without[rule] = other && tied.includes(other.action) ? other.action : fallback;
  }
  const sources: TrialSource[] = [
    {
      before: chosen.ref,
      after: chosen.evidence,
      command: chosen.actionTested,
      credit: 'shift' in chosen,
      ...('controlBank' in chosen ? { controlOwner: chosen.producer } : {}),
      rules: 'shift' in chosen ? [chosen.relations[0], 'C13'] : rules,
    },
  ];
  if ('shift' in chosen) {
    const { before, after, contact } = chosen.shift;
    sources.push({ before, after, command: contact, credit: false, rules: [chosen.relations[1], 'C13'] });
  }
  record({
    action: chosen.action,
    original: chosen.original,
    candidates: tied.length,
    rules,
    sources,
    without,
    ...('shift' in chosen ? {questions:chosen.questions} : {}),
    predictions: chosen.predictions.map(({ model, outcome }) => ({ model, outcome })),
  });
  return chosen;
}
