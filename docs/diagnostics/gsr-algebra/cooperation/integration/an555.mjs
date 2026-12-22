import { unpack } from './an352-io.mjs';
import { read, publish } from './an316-io.mjs';
import { start, digest, step, comparable } from './an469-native.mjs';
import { scene, edits, signature, signedContrast } from '../../../../../src/gsa/effect-laws.mjs';
import { basis, context, compareActions } from '../../../../../src/gsa/intervention-effects.mjs';
import { fromCalibration } from '../../../../../src/gsa/rival-effects.mjs';
import { hash } from './an313-receipts.mjs';
import assert from 'node:assert/strict';
const calibration = new Map(unpack('AN505').map((g) => [g.code, g]));
const rows = [];
for (const { code, split, state, prefix, i, order, fresh, unprobed } of read('AN553.json').games) {
  const { commands, blocks } = calibration.get(code),
    trial = await start(code, 1);
  assert.deepEqual(trial.commands, commands);
  const model = fromCalibration(blocks);
  let calls = 0;
  async function reset(train) {
    let d,
      b = trial.b;
    for (const [t, k] of prefix.entries()) {
      const before = scene(b.frame),
        key = digest(b),
        h = prefix.slice(0, t);
      const q = train ? model.predict(before, k, key, h) : null;
      if (!d) {
        const launch = await trial.run(commands[k]);
        d = launch.d;
        b = launch.end;
      } else b = await step(d, commands[k]);
      calls++;
      if (train) model.train(before, k, scene(b.frame), key, h, q);
    }
    assert.equal(digest(b), state);
    return { b, d };
  }
  const first = await reset(true);
  const s = scene(first.b.frame),
    j = order.find((k) => first.b.availableActionIds.includes(commands[k].id));
  const row = { code, split, fresh, unprobed, i, j, state };
  rows.push(row);
  if (j == null) continue;
  assert.notDeepEqual(commands[i], commands[j]);
  const block = context(blocks.map(basis), state, prefix);
  const pair = compareActions(block, s, i, j);
  const old = [i, j].map((k) => model.predict(s, k, state, prefix)?.best);
  if (!pair || !old.every(Boolean)) {
    row.abstain = true;
    continue;
  }
  const preds = { ...pair, images: signedContrast(...old, s) };
  row.seal = hash(Object.values(preds).map(signature));
  async function act({ b, d }, k) {
    calls++;
    assert.ok(b.availableActionIds.includes(commands[k].id));
    return d ? step(d, commands[k]) : (await trial.run(commands[k])).end;
  }
  const a = await act(first, i),
    b = await act(await reset(false), j),
    replay = await act(await reset(false), i);
  assert.equal(digest(a), digest(replay));
  Object.assign(row, { calls, outcomes: [digest(a), digest(b)] });
  if (![a, b].every((r) => comparable(trial.b, r))) {
    row.terminal = true;
    continue;
  }
  const [x, y] = [a, b].map((r) => edits(s, scene(r.frame)));
  const truth = signedContrast(x, y, s);
  row.difference = truth.size;
  row.common = [...x].filter(([k, v]) => y.get(k) === v).length;
  row.scores = Object.fromEntries(
    Object.entries(preds).map(([name, v]) => {
      const hits = [...v].filter(([k, [l, r]]) => truth.get(k)?.[0] === l && truth.get(k)?.[1] === r).length;
      return [name, { exact: signature(v) === signature(truth), size: v.size, hits }];
    }),
  );
}
function count(data) {
  const valid = data.filter((r) => r.scores);
  return {
    games: data.length,
    pairs: data.filter((r) => r.outcomes).length,
    calls: data.reduce((n, r) => n + (r.calls ?? 0), 0),
    valid: valid.length,
    common: valid.filter((r) => r.common).length,
    different: valid.filter((r) => r.difference).length,
    methods: Object.fromEntries(
      Object.keys(valid[0].scores).map((k) => [
        k,
        {
          exact: valid.filter((r) => r.scores[k].exact).length,
          nonempty: valid.filter((r) => r.difference && r.scores[k].exact).length,
          missed: valid.filter((r) => r.difference && !r.scores[k].size).length,
          falseAlarm: valid.filter((r) => !r.difference && r.scores[k].size).length,
          macro:
            valid
              .filter((r) => r.difference)
              .reduce((n, r) => n + (2 * r.scores[k].hits) / (r.scores[k].size + r.difference), 0) /
            valid.filter((r) => r.difference).length,
        },
      ]),
    ),
  };
}
const data = rows.filter((r) => r.fresh && r.unprobed);
const total = count(rows),
  held = count(data),
  reserve = count(data.filter((t) => t.split !== 'development'));
publish('AN555.json', { total, held, reserve, rows });
console.log(JSON.stringify(held));
