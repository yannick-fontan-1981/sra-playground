import { expectationFor } from './expected-coherences.ts';
import {
  generalizeProof,
  transferProof,
  type Schema,
  type Observation,
} from './inner-voice-proof-transfer.ts';

export type Appearance = { subject: string; shape: string; port: string; mark?: string };
type Use = { input: string; subject: string; site: string };
const goal = ({ input, subject, site }: Use) => ['try', input, subject, site];

// Only the relations available before the witnessed effect are lifted.
// A new binding licenses a trial, never the outcome of that trial.
export function learnRole(before: string, use: Use, relations: string[][]) {
  const leaves = relations.map(
    (atom, i) => ['r' + i, { atom, source: before, time: 0, parents: [] }] as const,
  );
  return generalizeProof(
    {
      ...Object.fromEntries(leaves),
      trial: { atom: goal(use), time: 1, parents: leaves.map(([key]) => key) },
    },
    'trial',
  );
}

export function roleQuestion(source: string, a: Appearance, b: Appearance) {
  // Equal extents alone establish neither identity nor equivalence.
  // Only readers supplying independent, exact marks can use C01 here.
  if (a.shape === b.shape) {
    if (!a.shape || !a.mark || !b.mark || !a.port || a.port !== b.port) return;
    return expectationFor('C01', source, ['marque', a.subject, a.mark], ['marque', b.subject, b.mark]);
  }
  return expectationFor(
    'C20',
    source,
    ['forme', a.subject, a.shape],
    ['forme', b.subject, b.shape],
    ['interface', a.subject, a.port],
    ['interface', b.subject, b.port],
  );
}

export function transferRole(
  learned: { rule: Schema; before: string; after: string; appearance: Appearance },
  current: {
    source: string;
    input: string;
    site: string;
    appearance: Appearance;
    relations: string[][];
    opposed?: Observation[];
  },
  support: readonly { fact: string; ref: string }[] = [],
) {
  const { rule, before, after } = learned;
  const { source, input, site, appearance, relations } = current;
  if (
    !before ||
    !after ||
    before === after ||
    !source ||
    !input ||
    !site ||
    rule.needs.some((leaf) => leaf.source !== before) ||
    !roleQuestion(source, learned.appearance, appearance)
  )
    return;
  const facts = relations.map((atom) => ({ atom, source, time: 0, truth: true }));
  const result = transferProof(rule, [...facts, ...(current.opposed ?? [])], 0);
  if (
    result.status !== 'supported' ||
    JSON.stringify(result.answers[0]?.atom) !==
      JSON.stringify(goal({ input, subject: appearance.subject, site }))
  )
    return;
  const refs = new Set<string>();
  for (const { fact, ref } of [
    { fact: 'observed/' + learned.appearance.subject, ref: before },
    { fact: 'responded/' + learned.appearance.subject, ref: after },
    ...support,
  ]) {
    if (!expectationFor('C24', source, ['origine', fact, ref], ['utilisation', input, fact])) return;
    refs.add(ref);
  }
  return [...refs];
}
