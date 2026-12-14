import { expectationFor } from './expected-coherences.ts';

// A witnessed change of eligibility is weaker than a causal law. In
// particular, it says nothing about the outcome of using the new option.
export type CreatedAccess = { before: string; after: string; producer: string; role: string };
export function createdAccess(
  before: string,
  after: string,
  producer: string,
  prior: readonly string[],
  next: readonly string[],
): CreatedAccess | undefined {
  if (!before || !after || before === after || !producer) return;
  const added = next.filter((role) => role && !prior.includes(role));
  if (added.length !== 1) return;
  return { before, after, producer, role: added[0]! };
}

// A delayed consumer must re-establish the same effect from its receipt.
// Require a fresh, unambiguous reading
// of the role in the consumer's own view. A missing premise leaves the
// ordinary choice available to the caller.
export function useCreatedAccess(
  access: CreatedAccess | undefined,
  source: string,
  live: readonly string[],
  input: string,
  reobserved?: { role: string; learnedAt: string },
) {
  if (
    !access ||
    !source ||
    !access.after ||
    access.before === access.after ||
    (source !== access.after &&
      (reobserved?.learnedAt !== access.after || reobserved.role !== access.role)) ||
    !access.before ||
    access.before === source ||
    !access.producer ||
    !access.role ||
    !input ||
    live.filter((x) => x === access.role).length !== 1
  )
    return;
  const { role, before, after, producer } = access;
  if (!expectationFor('C09', source, ['nouvelAccès', role], ['interaction', input, role])) return;
  for (const [fact, ref] of [
    ['absent/' + role, before],
    ['available/' + role, after],
  ] as const) {
    if (!expectationFor('C24', source, ['origine', fact, ref], ['utilisation', input, fact])) return;
  }
  return { role, producer, input, refs: [before, after] };
}

// A single intervention may join two disjoint reachable regions. A
// compatible mark alone does not imply that the passage can be opened.
export function uniqueOpening<T>(
  source: string,
  from: ReadonlySet<T>,
  to: ReadonlySet<T>,
  links: readonly { input: string; ends: readonly [T, T] }[],
) {
  if (!from.size || !to.size || [...from].some((n) => to.has(n))) return;
  const possible = links.filter(
    ({ ends: [a, b] }) => (from.has(a) && to.has(b)) || (from.has(b) && to.has(a)),
  );
  if (possible.length !== 1) return;
  const { input, ends } = possible[0]!;
  const point = 'link/' + JSON.stringify(ends);
  if (expectationFor('C26', source, ['bloqué', point], ['commande', input], ['indiceLien', input, point]))
    return input;
}
