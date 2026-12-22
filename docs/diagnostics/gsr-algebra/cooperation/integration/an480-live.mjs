import { games, start, digest, progress, step, comparable } from './an469-native.mjs';
import { hash } from './an313-receipts.mjs';
import { read, publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { proposeOpening } from '../../../../../src/gsa/pair-opening.mjs';
import { outcome } from '../../../../../src/gsa/opening-laws.mjs';
import { equal } from '../../../../../src/gsa/learn-motion.mjs';
import assert from 'node:assert/strict';
const library = unpack('AN472'),
  dev = read('AN457.json').partitions.development;
const old = read('AN465b.json').fits,
  reactions = read('AN465c.json').fits;
const level = process.argv.includes('--fourth') ? 4 : 1;
const records = [],
  unavailable = [];
for (const g of games) {
  let s;
  try {
    s = await start(g.code, level, 'AN480/live/');
  } catch (e) {
    if (level === 1) throw e;
    unavailable.push([g.code, String(e.message).slice(0, 120)]);
    continue;
  }
  const { b, commands } = s;
  const pos = dev.indexOf(g.fold),
    fit = pos < 0 ? 0 : 1 + (pos % 2);
  const scene = hash(b.frame);
  const plan = proposeOpening(b.frame, b.availableActionIds, commands, {
    library,
    prior: old[fit],
    reaction: reactions[fit],
    excludedFamily: g.fold,
    scene,
  });
  const seal = hash(plan);
  assert.ok(!plan.guess?.donors.includes(g.fold));
  const arms = {};
  for (const i of new Set(Object.values(plan.first))) {
    const { d, end } = await s.run(commands[i]);
    const next = commands[plan.second];
    const follow = comparable(b, end) && end.availableActionIds.includes(next.id);
    const actual = i === plan.first.A && plan.guess ? outcome(b.frame, end.frame).get(plan.guess.role) : null;
    const final = follow ? await step(d, next) : end;
    arms[i] = {
      steps: follow ? 2 : 1,
      progress: progress(b, final),
      status: [final.level, final.levelsCompleted, final.state],
      digest: digest(final),
      exact: actual ? equal(actual, plan.guess.v) : null,
    };
  }
  assert.equal(hash(plan), seal);
  records.push({ code: g.code, split: g.split, fold: g.fold, scene, commands, plan, seal, arms });
}
// Only the scorer can open the old test results, after all native trials.
const previous = unpack(level === 1 ? 'AN474' : 'AN474-fourth');
const stats = {
  games: records.length,
  newScenes: records.filter((g) => !previous.some((s) => s.scene === g.scene)).length,
  results: Object.fromEntries(
    Object.keys(records[0].plan.first).map((k) => [
      k,
      records.filter((g) => g.arms[g.plan.first[k]].progress).map((g) => g.code),
    ]),
  ),
};
publish(level === 1 ? 'AN480-live.json' : 'AN480-live-fourth.json', { level, stats, unavailable, records });
console.log(JSON.stringify(stats));
