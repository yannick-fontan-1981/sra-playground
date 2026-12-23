import { grammar, testConcept } from './concept-invention.mjs';
export const modality = (m) =>
  m.area !== undefined ? 'pointer' : m.heading !== undefined ? 'axis' : 'other';
// A missing measurement cannot falsify a precondition or warrant credit.
export function applies(rule, m) {
  if (modality(m) !== rule.kind) return null;
  let unknown = false;
  for (const t of rule.terms) {
    const v = testConcept(t, m);
    if (v === null) unknown = true;
    else if (v !== t.value) return false;
  }
  return unknown ? null : true;
}
// Cover failures by one or two literals satisfied in every training success.
// Prefer the smaller program on ties. Require witnesses on both axes.
export function invent(g) {
  const kind = modality(g.examples[0].measures);
  const train = g.examples.filter(
    (t) => ['reference', 'replace', 'last'].includes(t.method) && modality(t.measures) === kind,
  );
  const pos = train.filter((t) => t.pass),
    neg = train.filter((t) => !t.pass);
  const terms = [];
  for (const t of grammar(train.map((t) => t.measures))) {
    const value = testConcept(t, pos[0].measures);
    if (value === null || pos.some((r) => testConcept(t, r.measures) !== value)) continue;
    const term = { ...t, value };
    const mask = neg.map((r) => applies({ kind, terms: [term] }, r.measures) === false);
    if (mask.some(Boolean)) terms.push({ term, mask });
  }
  let best = null;
  for (const [i, t] of terms.entries())
    for (const u of [null, ...terms.slice(i + 1)]) {
      const covered = neg.filter((_, j) => t.mask[j] || u?.mask[j]);
      if (!['replace', 'last'].every((k) => covered.some((t) => t.method === k))) continue;
      const clauses = u ? [t.term, u.term] : [t.term];
      if (
        !best ||
        covered.length > best.covered ||
        (covered.length === best.covered && clauses.length < best.terms.length)
      )
        best = {
          fold: g.fold,
          kind,
          terms: clauses,
          covered: covered.length,
          negatives: neg.length,
          positives: pos.length,
        };
    }
  return best;
}
// Give a family at most one vote. Contradictory source programs cancel.
export function support(rules, m) {
  const votes = new Map();
  for (const rule of rules) {
    const v = applies(rule, m);
    if (v === null) continue;
    const sign = v ? 1 : -1;
    votes.set(rule.fold, !votes.has(rule.fold) || votes.get(rule.fold) === sign ? sign : 0);
  }
  const from = [...votes].filter(([, v]) => v !== 0).map(([id]) => id);
  return { from, score: from.length ? [...votes.values()].reduce((a, b) => a + b, 0) / from.length : 0 };
}
