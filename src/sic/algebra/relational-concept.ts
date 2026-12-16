import { induce, predict, type Condition } from './conditions.ts';
import { episodes } from './episodes.ts';
import type { Scalar } from './terms.ts';

// Compare corresponding parts of a visible object, never absolute coordinates
// or ink IDs. Keep alternative minimal expressions until a new example splits them.
export type Parts = Record<string, readonly number[]>;
export function relations(sample: readonly Scalar[], reference: readonly Scalar[], parts: Parts) {
  const facts: Record<string, boolean> = {};
  if (sample.length !== reference.length) return facts;
  for (const [key, indices] of Object.entries(parts)) {
    if (!indices.length || indices.some((i) => sample[i] === undefined)) continue;
    const matches = indices.filter((i) => sample[i] === reference[i]).length;
    facts[key + '.all'] = matches === indices.length;
    if (indices.length > 1) facts[key + '.any'] = matches > 0;
  }
  return facts;
}

export type Example = { source: string; facts: Record<string, boolean>; outcome: boolean };
export function inventRelation(examples: readonly Example[]) {
  if (examples.length > 16 || new Set(examples.map((e) => e.outcome)).size !== 2) return;
  const question = { scope: 'contrast', command: 'classify', role: 'candidate', asOf: examples.length };
  const memory = episodes(
    examples.map(({ source, facts, outcome }, revision) => ({
      ...question,
      revision: revision + 1,
      source,
      before: facts,
      outcome,
    })),
  );
  const result = induce(memory, question, { maxColumns: 12, maxFeatures: 3, nodes: 256, pairs: 128 });
  if (result.status === 'complete' && result.models.length) return result.models;
}

export function agrees(models: readonly Condition[], example: Example) {
  const result = predict(models, example.facts);
  return result.status === 'common' && 'outcome' in result && result.outcome === example.outcome;
}
