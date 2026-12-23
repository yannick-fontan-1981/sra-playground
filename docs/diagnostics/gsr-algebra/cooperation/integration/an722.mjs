import assert from 'node:assert/strict';
import { unpack, store } from './an352-io.mjs';
import { publish } from './an316-io.mjs';
import { examples, fit, revise, score } from '../../../../../src/gsa/method-learning.mjs';
const games = unpack('AN721'),
  unseen = [0, 1, 2].flatMap((i) => unpack('AN710-' + i));
assert.ok(unseen.every((t) => !games.some((g) => g.fold === t.fold)));
const groups = [...Map.groupBy(games, (g) => g.fold).values()];
const train = groups.flatMap((g) => g.filter((_, i) => i % 3 !== 0)),
  test = groups.flatMap((g) => g.filter((_, i) => i % 3 === 0));
const rows = examples(train),
  control = examples(test),
  other = examples(unseen);
const { model, ledger } = revise(rows, control);
const scrambled = train.map((g) => ({
  steps: g.steps.map((t, i) => ({ ...t, role: g.steps[(i + 1) % g.steps.length].role })),
}));
const report = {};
for (const [name, m] of Object.entries({
  frequency: fit(rows, []),
  current: fit(rows, ['role']),
  learned: model,
  scrambled: fit(examples(scrambled), model.terms),
})) {
  report[name] = { validation: score(m, control), other: score(m, other) };
}
const byFold = [...Map.groupBy(unseen, (x) => x.fold)].map(([fold, paths]) => ({
  fold,
  before: score(fit(rows, []), examples(paths)),
  after: score(model, examples(paths)),
}));
publish('AN722.json', {
  digest: store('AN722', model),
  train: train.map((g) => g.code),
  validation: test.map((g) => g.code),
  terms: model.terms,
  ledger,
  report,
  byFold,
});
console.log(model.terms);
for (const [k, v] of Object.entries(report)) console.log(k, v.validation.loss, v.other.loss, v.other.goal);
