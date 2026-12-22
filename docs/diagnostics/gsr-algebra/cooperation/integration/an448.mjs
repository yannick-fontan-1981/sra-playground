import { read, publish } from './an316-io.mjs';
import { store, unpack } from './an352-io.mjs';
import { examples, learnDifferences, chooseDifference } from '../../../../../src/gsa/contrast-transfer.mjs';
import { equal } from '../../../../../src/gsa/learn-motion.mjs';
import assert from 'node:assert/strict';
const games = unpack('AN447'),
  dev = read('AN445.json').partitions.development;
const training = examples(games);
const model = learnDifferences(training);
const panels = [0, 1].map((i) => learnDifferences(training.filter((e) => dev.indexOf(e.f) % 2 !== i)));
const removed = dev.map((f) => learnDifferences(training.filter((e) => e.f !== f)));
const features = Object.keys(training[0].t);
const devScores = {};
for (const g of games) {
  const m = panels[dev.indexOf(g.fold) % 2];
  for (const { actual, ...r } of g.rows) {
    const pred = chooseDifference(r, m);
    for (const k of ['E', 'K', 'U', 'T', 'S', 'P']) {
      const a = (devScores[k] ??= { corrected: 0, harmed: 0, mobile: 0 });
      const d = Number(equal(pred[k], actual)) - Number(equal(r.L, actual));
      a.corrected += +(d > 0);
      a.harmed += +(d < 0);
      if (actual.some(Boolean)) a.mobile += d;
    }
  }
}
const summarize = (t) => (t.test ? [...summarize(t.no), ...summarize(t.yes)] : [t]);
const leaves = summarize(model.tree);
const digest = store('AN448', { removed });
publish('AN448.json', { digest, model, panels, features, devScores, rows: training.length });
console.log(model.probes, leaves.length, JSON.stringify(devScores));
for (const t of leaves.filter((t) => t.credit.value > 0))
  console.log(
    JSON.stringify(t.path),
    t.credit.positive,
    t.credit.negative,
    t.credit.events,
    t.credit.worst.toFixed(3),
  );
