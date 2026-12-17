// Evaluator side only. The caller describes the complete graph, including
// aliases / derived sources. Do not inspect scores until after the split.
import { createHash } from 'node:crypto';
const digest = (value) => createHash('sha256').update(JSON.stringify(value)).digest('hex');

export function heldSources({ catalogue, target, origins, exclude = 'family' }) {
  if (!['game', 'family'].includes(exclude)) throw new Error('Unknown split');
  const lookup = (key) => {
    if (!Object.hasOwn(catalogue, key)) throw new Error('Unknown origin');
    const entry = catalogue[key];
    if (!entry?.game || !entry.family) throw new Error('Incomplete provenance');
    return entry;
  };
  const held = lookup(target);
  const index = new Map();
  for (const origin of origins) {
    if (!origin.id || index.has(origin.id)) throw new Error('Missing or duplicate origin');
    index.set(origin.id, origin);
  }
  const ancestors = new Map(),
    visiting = new Set();
  function trace(id) {
    if (ancestors.has(id)) return ancestors.get(id);
    if (visiting.has(id) || !index.has(id)) throw new Error('Unresolved lineage');
    visiting.add(id);
    const { source, parents = [] } = index.get(id);
    const keys = new Set(source ? [source] : []);
    for (const parent of parents) for (const key of trace(parent)) keys.add(key);
    if (!keys.size) throw new Error('Unknown lineage');
    for (const key of keys) lookup(key);
    ancestors.set(id, keys);
    visiting.delete(id);
    return keys;
  }
  for (const id of index.keys()) trace(id);
  const included = [],
    excluded = [];
  for (const origin of origins) {
    const lineage = [...trace(origin.id)].map(lookup);
    if (lineage.some((t) => t.game === held.game || (exclude === 'family' && t.family === held.family))) {
      excluded.push(origin.id);
      continue;
    }
    // Separate proofs for distinct contexts. Replanning or duplicating a
    // single episode must not manufacture independent games.
    const group = digest([...new Set(lineage.map((t) => t.game))].sort());
    included.push({ origin, group, families: [...new Set(lineage.map((t) => digest(t.family)))].sort() });
  }
  return { included, excluded };
}

export function heldMethods(config, extract) {
  const { included, excluded } = heldSources(config);
  const cases = [];
  for (const { origin, group } of included) {
    for (const row of extract(origin)) {
      const { facts, role, limit, attempts, proof } = row;
      if (!proof) throw new Error('Missing receipt');
      cases.push({
        group,
        receipt: digest([group, proof]),
        role,
        facts,
        limit,
        attempts: attempts.map(({ method, expanded, length }) => ({ method, expanded, length })),
      });
    }
  }
  return { cases, excluded };
}
