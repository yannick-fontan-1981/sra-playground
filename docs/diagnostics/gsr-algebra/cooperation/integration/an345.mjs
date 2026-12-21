import assert from 'node:assert/strict';
import { arbitration, prerequisites } from '../../../../../src/gsa/model-arbitration.mjs';
import { AdaptiveMotion } from '../../../../../src/gsa/revisable-world.mjs';
import { equal } from '../../../../../src/gsa/learn-motion.mjs';
import { games, read, publish } from './an316-io.mjs';
const registry = read('AN306-register.json');
const { programs } = read('AN318.json'),
  tree = read('AN324.json').found.ranked[0].tree;
const expression = programs[tree.id],
  calls = {},
  cases = [];
const omissions = [...Object.keys(prerequisites), 'concept'];
for (const g of games().filter((g) => g.split === 'development')) {
  const engine = new AdaptiveMotion(programs, tree, true),
    seen = new Map();
  for (const r of g.rows) {
    const p = engine.forecast(r);
    if (p.revise) {
      const keys = engine.leaves.get(p.scope).evidence.map(([key]) => key);
      const previous = keys.map((k) => seen.get(k));
      assert.ok(previous.every((t) => t.i < r.i));
      const request = { expression, fields: r.fields, step: r.step, previous };
      const answer = arbitration(request);
      for (const k of answer.calls) calls[k] = (calls[k] ?? 0) + 1;
      const without = omissions.map(
        (k) => arbitration(k === 'concept' ? { ...request, fields: {} } : request, k).prediction,
      );
      const bypass = omissions.map((k) => arbitration(request, 'bypass:' + k).prediction);
      const parent = p.parent ? [0, 0] : r.step;
      cases.push({
        code: g.code,
        ref: r.key,
        keys,
        answer,
        without,
        bypass,
        parent,
        changed: !!answer.prediction && !equal(parent, answer.prediction),
        hit: answer.prediction ? equal(r.actual, answer.prediction) : null,
        priorHit: equal(parent, r.actual),
      });
    }
    engine.observe(r, p);
    if (r.key && !seen.has(r.key)) seen.set(r.key, r);
  }
}
const ports = new Set([
  'Appel',
  'Requis',
  'Fourni',
  'Modèle',
  'Observé',
  'Défini',
  'Permis',
  'Mieux',
  'domain',
]);
const contracts = registry.contracts.map((c) => {
  const linked = calls[c.id] ?? 0;
  const missing = c.inputs.filter((p) => !p.optional && !ports.has(p.role)).map((p) => p.role);
  return {
    id: c.id,
    prior: c.gap,
    method: c.method,
    linked,
    missing,
    status: linked
      ? 'graph replay only'
      : c.gap === 'routing'
        ? 'unrouted'
        : c.gap === 'binding'
          ? missing.length
            ? 'missing input'
            : 'meaning unverified'
          : 'historical only',
  };
});
assert.equal(new Set(contracts.map((c) => c.id)).size, 443);
assert.ok(cases.some((c) => c.changed && c.hit));
const metrics = {
  attempts: cases.length,
  answers: cases.filter((c) => c.answer.chosen).length,
  changed: cases.filter((c) => c.changed).length,
  corrected: cases.filter((c) => c.changed && c.hit && !c.priorHit).length,
  broken: cases.filter((c) => c.changed && !c.hit && c.priorHit).length,
  changedByBypass: omissions.map((k, i) => [
    k,
    cases.filter((c) => JSON.stringify(c.bypass[i]) !== JSON.stringify(c.answer.prediction)).length,
  ]),
  retainedByRemoval: omissions.map((k, i) => [k, cases.filter((c) => c.without[i]).length]),
  calls,
};
publish('AN345.json', {
  prerequisites,
  contracts,
  metrics,
  cases,
  gate: 'D must beat A, B, C on validation and confirmation with no group or moving loss and evidence of net utility for a goal. Otherwise observation only.',
});
console.log(JSON.stringify(metrics));
