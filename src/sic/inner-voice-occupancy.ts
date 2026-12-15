import type { Coherence } from './coherence-library.ts';
import { expectationFor } from './expected-coherences.ts';
import { jointAssignments } from './inner-voice-joint-assignments.ts';
import { anticipateUse } from './inner-voice-prerequisite.ts';
import { adjudicate } from './inner-voice-refutations.ts';

export type Occupation = { role: string; kind: string; site: string };
type Preparation = { input: string; proof: string; after: Occupation[]; cost: number };
type Scope = {
  source: string;
  command: string;
  supports: string[];
  demands: Occupation[];
  occupants: Occupation[];
  compatible: readonly (readonly [string, string])[];
  proof: string;
  alternatives: Preparation[];
  failed?: string;
};

// C06 is a defeasible prediction. Known co-occupancies and the moving
// part itself are excluded before considering scarcity at a particular site.
export function clearForUse(s: Scope) {
  if (!s.proof || !s.source || !s.command || !s.demands.length) return;
  const rival = (a: Occupation, b: Occupation) =>
    a.role !== b.role &&
    a.site === b.site &&
    !s.compatible.some(([x, y]) => (x === a.kind && y === b.kind) || (x === b.kind && y === a.kind));
  const clashes = s.demands.flatMap((a) => s.occupants.filter((b) => rival(a, b)).map((b) => ({ a, b })));
  if (!clashes.length) return;
  const questions = clashes.map(({ a, b }) =>
    expectationFor(
      'C06',
      s.source,
      ['vise', a.role, a.site],
      ['vise', b.role, a.site],
      ['ressourceDélimitée', a.site],
    ),
  );
  if (questions.some((q) => !q)) return;
  const uncertain = expectationFor(
    'C13',
    s.source,
    ['disponible', s.command],
    ['prévoit', 'exclusion', s.command, 'unchanged'],
    ['prévoit', 'coexistence', s.command, 'change'],
  );
  if (!uncertain) return;
  const [left, right] = [...new Set(s.supports)];
  const together =
    left && right
      ? expectationFor(
          'C23',
          s.source,
          ['condition', s.command, left],
          ['condition', s.command, right],
          ['variable', left],
          ['variable', right],
        )
      : undefined;
  // Protect even unoccupied projected sites. A repair may create another
  // conflict on the same command.
  const choices = s.alternatives.filter(
    (x) =>
      x.proof &&
      x.input &&
      x.after.length === s.occupants.length &&
      s.occupants.every((before) => x.after.some((o) => o.role === before.role && o.kind === before.kind)),
  );
  if (!choices.length) return;
  const feasible = jointAssignments(
    [choices.map((_, i) => i)],
    [],
    s.demands.map((a, k) => ({
      id: 'needed/' + k,
      holds: ([i]) => !choices[i!]!.after.some((b) => rival(a, b)),
    })),
    512,
  );
  if (feasible.status !== 'supported') return;
  const ranked = feasible.possible.map((x) => choices[x.values[0]!]!).sort((a, b) => a.cost - b.cost);
  const best = ranked[0];
  if (!best || ranked[1]?.cost === best.cost) return;
  const T = best.input,
    U = s.command,
    X = JSON.stringify(clashes.map((x) => x.a.site));
  const access =
    s.failed && expectationFor('C26', s.source, ['bloqué', U], ['commande', T], ['indiceLien', T, U]);
  if (s.failed && !access) return;
  const produce = ['produit', T, X],
    require = ['requiert', U, X];
  const compose = expectationFor('C21', s.source, produce, require);
  const sequence = expectationFor('C28', s.source, require, ['manque', X], produce);
  if (!compose || !sequence) return;
  const links = [compose, sequence].map((q) => ({
    id: q.id,
    contexte: s.source,
    roles: { T, X, U },
    attendu: [...q.forecasts[0]!],
    sources: [
      q.evidence.map((f) =>
        f.terms[0] === 'produit' ? best.proof : f.terms[0] === 'requiert' ? s.proof : s.source,
      ),
    ],
  }));
  const use = anticipateUse(
    { scope: s.source, start: s.source, producer: T, consumer: U, condition: X },
    links,
  );
  if (!use?.priorMissing) return;
  return {
    index: s.alternatives.indexOf(best),
    use,
    joint: !!together,
    questions: [...questions, uncertain, together, access, compose, sequence].flatMap((q) =>
      q ? [q.id as Coherence] : [],
    ),
  };
}
export type Clearance = NonNullable<ReturnType<typeof clearForUse>>;

// A partial return opposes a shared veto. It does not erase the individual
// transformation witnessed elsewhere. Missing observations settle nothing.
export function reviewEffects(
  source: string,
  after: string,
  input: string,
  changes: readonly (boolean | null)[],
) {
  if (!changes.length) return;
  const value = changes.includes(null)
    ? null
    : changes.every(Boolean)
      ? 'all'
      : changes.some(Boolean)
        ? 'partial'
        : 'none';
  const trial = { source, subject: 'command-effects', input };
  return adjudicate(
    {
      ...trial,
      predictions: [
        { model: 'inactive', values: ['none'] },
        { model: 'shared', values: ['none', 'all'] },
        { model: 'individual', values: ['all', 'partial', 'none'] },
      ],
    },
    { ...trial, after, value },
  );
}
