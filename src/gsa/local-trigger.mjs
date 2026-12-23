import { relations } from './objective-relations.mjs';
// Local vocabulary. A trigger is a precondition for one fixed command.
// Negated facts are evaluated only in the same world.
export function describe(s) {
  const out = relations(s).facts;
  for (const [c, v] of s.colors) out.add('count/' + c + '/' + v.length);
  return [...out].sort();
}
export function applies(need, facts) {
  return (
    need !== null && need.every((k) => (k.startsWith('!') ? !facts.includes(k.slice(1)) : facts.includes(k)))
  );
}
// Shortest separating conjunction in a bounded language (0, 1 or 2 literals).
export function trigger(positive, negatives) {
  if (!negatives.length) return null;
  const lits = [
    ...positive,
    ...[...new Set(negatives.flat())].filter((k) => !positive.includes(k)).map((k) => '!' + k),
  ];
  const order = (k) => Number(k.includes('count/')) * 2 + Number(k.startsWith('!'));
  lits.sort((a, b) => order(a) - order(b));
  const separates = (need) => negatives.every((n) => !applies(need, n));
  for (const a of lits) if (separates([a])) return [a];
  for (const [i, a] of lits.entries())
    for (const b of lits.slice(i + 1)) if (separates([a, b])) return [a, b];
  return null;
}
