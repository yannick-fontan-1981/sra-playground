// Offline only. No choice, win or typed world fact can be credited to a replay.
import { createReadStream, readFileSync, writeFileSync } from 'node:fs';
import { createBrotliDecompress } from 'node:zlib';
import { createInterface } from 'node:readline';
import assert from 'node:assert/strict';
import { KnowledgeTree } from '../../../../../src/gsa/knowledge-tree.mjs';
import { relationPath } from '../../../../../src/gsa/relational-path.mjs';
import { scenes } from '../../../../../src/gsa/world-families.mjs';
import { questionFor } from '../../../../../src/gsa/world-contrast.mjs';
import registry from './AN217-registre.json' with { type: 'json' };
import native from './AN228c.json' with { type: 'json' };
const file = (n) => new URL(n, import.meta.url);
const save = (name, x) => {
  const body = JSON.stringify(x) + '\n';
  if (process.argv.includes('--write')) writeFileSync(file(name), body);
  assert.equal(readFileSync(file(name), 'utf8').trim(), body.trim(), name);
};
const inputs = new Map(),
  links = Object.fromEntries(registry.coherences.map((c) => [c.id, questionFor(c).alternatives]));
assert(Object.values(links).every((x) => x.length));
for await (const line of createInterface({
  input: createReadStream(file('AN228c-native.br')).pipe(createBrotliDecompress()),
})) {
  const [name, data] = JSON.parse(line);
  const match = name.match(/([^/]+)\.active\.(json|2\.gz)$/);
  if (match) {
    const row = inputs.get(match[1]) ?? {};
    row[match[2] === 'json' ? 'meta' : 'events'] = data;
    inputs.set(match[1], row);
  }
}
assert.equal(inputs.size, 137);
const totals = Object.fromEntries(
  Object.keys(scenes).map((id) => [id, { games: new Set(), opportunities: 0, issued: 0, readable: 0 }]),
);
const cases = [],
  games = [],
  modes = {},
  counts = {},
  samples = {};
for (const [code, { meta, events }] of [...inputs].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) {
  const m = JSON.parse(meta);
  assert.equal(m.code, code);
  assert(Number.isInteger(m.fold));
  const game = { code, fold: m.fold, steps: 0, questions: 0, families: new Set(), tests: 0, readable: 0 };
  let pending;
  for (const line of events.trim().split('\n')) {
    const [type, v] = JSON.parse(line);
    if (type === 'pilot') {
      assert(!pending);
      game.steps++;
      const plan = v.library.agenda.plan;
      pending = { ticket: v.ticket, planned: new Map() };
      for (const p of plan) {
        const q = questionFor(p);
        assert(q.alternatives.length);
        game.questions++;
        modes[q.mode] = (modes[q.mode] ?? 0) + 1;
        for (const key of q.alternatives) {
          totals[key].games.add(code);
          game.families.add(key);
          totals[key].opportunities++;
        }
        counts[p.id] = (counts[p.id] ?? 0) + 1;
        samples[p.id] ??= { code, ticket: v.ticket, ...q };
        if (!p.issued) continue;
        assert.equal(q.control, v.command);
        const [group, id, shared, action] = relationPath(p, plan, v.command);
        const peers = shared === 'alone' ? [] : shared.split('+');
        const semantic = [...new Set(peers.flatMap((k) => links[k]))].sort().join('+') || 'alone';
        pending.planned.set(id, { code, fold: m.fold, group, id, shared, semantic, action });
      }
    }
    if (type === 'result') {
      assert.equal(v.ticket, pending.ticket);
      const summary = v.validation.agenda.experiments.summary;
      assert.equal(Object.keys(summary).length, pending.planned.size);
      for (const [id, item] of pending.planned) {
        game.tests++;
        const { support, against } = summary[id];
        const readable = Boolean(support) !== Boolean(against);
        for (const key of links[id]) {
          totals[key].issued++;
          totals[key].readable += +readable;
        }
        if (!readable) continue;
        game.readable++;
        cases.push({ ...item, y: +!!support });
      }
      pending = null;
    }
  }
  assert(!pending);
  games.push({ ...game, families: [...game.families].sort() });
}
const sum = (k) => games.reduce((s, g) => s + g[k], 0);
assert.equal(sum('steps'), native.active.summary.actions);
for (const r of native.agenda.coverage) assert.equal(counts[r.id], r.trigger);
// Learn one family vote at a time. Never construct features from the result.
// Fit an inner split before choosing whether context adds value for each predicate.
const folds = [...new Set(games.map((g) => g.fold))].sort((a, b) => a - b);
const kinds = ['plain', 'interface', 'shared', 'semantic'];
const keys = (x, k) => [
  x.group,
  x.id,
  ...(k === 'plain' ? [] : k === 'interface' ? [x.action] : [x.action, x[k]]),
];
function train(rows, fold, k, shuffle = false) {
  const source = rows.filter((x) => x.fold !== fold);
  const contexts = {};
  if (shuffle) for (const x of source) (contexts[x.id + x.action] ??= []).push(x);
  const pos = {};
  const records = source.map((x) => {
    let other = x;
    if (shuffle) {
      const xs = contexts[x.id + x.action],
        i = pos[x.id + x.action] ?? 0;
      other = xs[(i + Math.ceil(xs.length / 2)) % xs.length];
      pos[x.id + x.action] = i + 1;
    }
    return [keys(other, k).join('/'), x.fold, x.y, 1 - x.y];
  });
  const tree = new KnowledgeTree(fold, true, records);
  return (x) => (1 + tree.rank(tree.echo(keys(x, k)))) / 2;
}
const loss = (p, x) => (p - x.y) ** 2;
const scores = {},
  choices = {},
  byGame = {},
  byCoherence = {};
for (const target of folds) {
  const training = cases.filter((x) => x.fold !== target);
  const inner = folds.filter((f) => f !== target);
  const split = new Set(inner.filter((_, i) => i % 4 === 0));
  const fit = training.filter((x) => !split.has(x.fold)),
    validation = training.filter((x) => split.has(x.fold));
  const errors = {},
    selected = {};
  for (const k of kinds) {
    const predict = train(fit, target, k);
    for (const x of validation) {
      const err = (errors[x.id] ??= {});
      err[k] = (err[k] ?? 0) + loss(predict(x), x);
    }
  }
  for (const [id, e] of Object.entries(errors)) {
    const best = kinds.reduce((a, b) => (e[a] <= e[b] ? a : b));
    selected[id] = e[best] + 1 < e.plain ? best : 'plain';
  }
  choices[target] = selected;
  const models = Object.fromEntries(kinds.map((k) => [k, train(training, target, k)]));
  const prevalence = (training.reduce((s, x) => s + x.y, 0) + 1) / (training.length + 2);
  const methods = {
    neutral: () => 0.5,
    prevalence: () => prevalence,
    ...models,
    permuted: train(training, target, 'semantic', true),
    learned: (x) => models[selected[x.id] ?? 'plain'](x),
  };
  for (const x of cases.filter((x) => x.fold === target)) {
    const row = (byGame[x.code] ??= { n: 0 });
    const co = (byCoherence[x.id] ??= { n: 0, positive: 0 });
    co.n++;
    co.positive += x.y;
    row.n++;
    for (const [k, f] of Object.entries(methods)) {
      const l = loss(f(x), x);
      scores[k] = (scores[k] ?? 0) + l;
      co[k] = (co[k] ?? 0) + l;
      row[k] = (row[k] ?? 0) + l;
    }
  }
}
for (const k of Object.keys(scores)) scores[k] /= cases.length;
const familyCoverage = Object.fromEntries(
  Object.entries(totals).map(([k, v]) => [k, { ...v, games: v.games.size }]),
);
const contracts = registry.contracts.map((c) => {
  const t = native.capabilities.find((x) => x.id === c.id);
  assert(t && t.method === c.method);
  return {
    ...c,
    before: t.before,
    feedback: t.feedback,
    review: t.forecastOrReview,
    games: t.games,
    associated: t.divergences,
    gap: t.before
      ? 'causal attribution'
      : t.forecastOrReview || t.feedback
        ? 'before decision'
        : t.routed
          ? 'execution'
          : t.compatible
            ? 'routing'
            : 'binding',
  };
});
assert.equal(contracts.length, 443);
const summary = {
  games: games.length,
  folds: folds.length,
  steps: sum('steps'),
  questions: sum('questions'),
  tests: sum('tests'),
  readable: cases.length,
  positive: cases.filter((x) => x.y).length,
  scoredGames: Object.keys(byGame).length,
  modes,
  scores,
};
save('AN288-transfer.json', {
  source: native.source,
  summary,
  familyCoverage,
  samples,
  games,
  choices,
  byGame,
  byCoherence,
});
save('AN288-contracts.json', { source: native.source, modules: registry.modules, contracts });
console.log(summary);
