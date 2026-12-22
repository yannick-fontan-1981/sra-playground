import { clockLibrary, behindScreen } from '../../../../../src/gsa/response-memory.mjs';
import { unpack, store } from './an352-io.mjs';
import { publish } from './an316-io.mjs';
import assert from 'node:assert/strict';
const games = unpack('AN474');
const training = games.map(({ fold, split, rows }) => ({
  fold,
  split,
  events: rows.flatMap((r) =>
    r.same && r.after ? [{ p: r.c.id, q: rows[r.probe].c.id, changed: r.after !== rows[r.probe].next }] : [],
  ),
}));
const trials = [],
  checks = [];
const common = unpack('AN478');
for (const [n, g] of games.entries()) {
  const { rows, fold, code, split } = g;
  const source = clockLibrary(training, fold);
  const { lock, pairs, code: id } = common[n];
  assert.equal(code, id);
  assert.ok(source.every((r) => !r.families.includes(fold)));
  const publicPairs = rows.map((r, i) => ({ r, i })).filter(({ r, i }) => r.same && pairs[i]);
  const unique = new Set(publicPairs.map(({ i }) => pairs[i].after));
  const direct = rows[lock].next;
  const choices = {};
  for (const k of ['A', 'B', 'G', 'reaction', 'uniform']) {
    const index = rows.reduce((a, r, i) => {
      const rank = (t) => (k === 'reaction' ? t.p : (t[k]?.p ?? -1));
      return rank(r) > rank(rows[a]) ? i : a;
    }, 0);
    choices[k] =
      k === 'uniform'
        ? pairs.filter((r) => r?.progress).length / pairs.length
        : Number(!!pairs[index]?.progress);
  }
  checks.push({
    code,
    fold,
    split,
    choices,
    actions: pairs.length,
    available: pairs.filter(Boolean).length,
    aliases: publicPairs.length,
    different: publicPairs.filter(({ i }) => pairs[i].after !== direct).length,
    outputs: unique.size,
    successes: pairs.filter((r) => r?.progress).length,
  });
  for (const { r, i } of publicPairs) {
    if (r.probe === lock) continue; // old pair, not a test
    const examples = rows.flatMap((a, j) =>
      j !== i && a.probe !== lock && a.same && a.after
        ? [{ p: a.c.id, q: rows[a.probe].c.id, changed: a.after !== rows[a.probe].next }]
        : [],
    );
    const p = r.c.id,
      q = rows[lock].c.id;
    const model = behindScreen(source, examples, p, q);
    trials.push({
      code,
      fold,
      split,
      i,
      lock,
      examples: examples.length,
      source,
      model,
      any: examples.some((e) => e.changed),
      changed: pairs[i].after !== direct,
    });
  }
}
const sum = (items, f) => items.reduce((t, r) => t + Number(f(r)), 0);
function assess(items) {
  const counts = (fn) => ({
    tp: sum(items, (t) => fn(t) === true && t.changed),
    fp: sum(items, (t) => fn(t) === true && !t.changed),
    tn: sum(items, (t) => fn(t) === false && !t.changed),
    fn: sum(items, (t) => fn(t) === false && t.changed),
    unknown: sum(items, (t) => fn(t) == null),
  });
  return {
    n: items.length,
    positives: sum(items, (t) => t.changed),
    games: new Set(items.map((t) => t.code)).size,
    families: new Set(items.map((t) => t.fold)).size,
    model: counts((t) => t.model.prediction),
    allAgree: counts((t) => (t.model.certain ? t.model.prediction : null)),
    any: counts((t) => t.any),
  };
}
const stats = {
  actions: sum(checks, (g) => g.available),
  different: sum(checks, (g) => g.different),
  multiple: checks.filter((g) => g.outputs > 1).map((g) => g.code),
  all: assess(trials),
  reserved: assess(trials.filter((t) => t.split !== 'development')),
  progress: Object.fromEntries(
    Object.keys(checks[0].choices).map((k) => [k, sum(checks, (g) => g.choices[k])]),
  ),
};
publish('AN479.json', { digest: store('AN479', trials), stats, checks });
console.log(JSON.stringify(stats.all), stats.actions);
console.log(stats.progress, stats.multiple);
