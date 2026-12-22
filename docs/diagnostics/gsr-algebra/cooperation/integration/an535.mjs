import { start, step, digest, comparable } from './an469-native.mjs';
import { hash } from './an313-receipts.mjs';
import { unpack } from './an352-io.mjs';
import { publish } from './an316-io.mjs';
import { fromCalibration, rival } from '../../../../../src/gsa/rival-effects.mjs';
import { scene, signedContrast, edits, signature } from '../../../../../src/gsa/effect-laws.mjs';
import assert from 'node:assert/strict';
const refs = new Map(
  [0, 1, 2]
    .flatMap((j) => unpack('AN527-recall-' + j))
    .map((g) => [g.code, g.branches.recall.runs[0].events]),
);
const rows = [];
for (const { code, blocks, commands, split } of unpack('AN505')) {
  const trial = await start(code, 1);
  assert.deepEqual(trial.commands, commands);
  const events = refs.get(code);
  const baseline = new Set(blocks.map((t) => t.origin.digest));
  const j = events.findIndex((e) => !baseline.has(e.state));
  const k = j === -1 ? Math.min(1, events.length - 1) : j;
  const prefix = events.slice(0, k).map((e) => e.i);
  const model = fromCalibration(blocks);
  let calls = 0;
  async function replay(learn) {
    let d,
      b = trial.b;
    for (const [t, i] of prefix.entries()) {
      const before = scene(b.frame);
      const state = digest(b),
        h = prefix.slice(0, t);
      const q = learn ? model.predict(before, i, state, h) : null;
      if (!t) {
        const run = await trial.run(commands[i]);
        d = run.d;
        b = run.end;
      } else b = await step(d, commands[i]);
      calls++;
      assert.equal(digest(b), events[t].after);
      if (learn) model.train(before, i, scene(b.frame), state, h, q);
    }
    assert.equal(digest(b), events[k].state);
    return { d, b };
  }
  const first = await replay(true);
  const state = events[k].state,
    s = scene(first.b.frame);
  const options = commands
    .flatMap((c, i) =>
      first.b.availableActionIds.includes(c.id) ? [model.predict(s, i, state, prefix)] : [],
    )
    .filter(Boolean);
  const a = options.find((t) => t.i === events[k].i),
    b = a && rival(a, options);
  const row = {
    code,
    split,
    prefix,
    novel: j >= 0,
    newFrame: blocks.every((t) => hash(t.origin.frame) !== hash(first.b.frame)),
    state,
  };
  rows.push(row);
  if (!a || !b) {
    row.missing = true;
    continue;
  }
  assert.notDeepEqual(commands[a.i], commands[b.i]);
  const keys = ['best', ...Object.keys(a.variants)];
  const result = (t, key) => (key === 'best' ? t.best : t.variants[key]);
  const predicted = Object.fromEntries(
    keys.map((key) => [key, signature(signedContrast(result(a, key), result(b, key), s))]),
  );
  const seal = hash(predicted);
  async function run({ d, b }, i) {
    assert.ok(b.availableActionIds.includes(commands[i].id));
    calls++;
    return d ? step(d, commands[i]) : (await trial.run(commands[i])).end;
  }
  const x = await run(first, a.i),
    y = await run(await replay(false), b.i),
    z = await run(await replay(false), a.i);
  assert.equal(digest(x), digest(z));
  assert.equal(digest(x), events[k].after);
  Object.assign(row, {
    calls,
    seal,
    commands: [a.i, b.i],
    sources: [a.source, b.source],
    choice: [a.choice, b.choice],
    outcomes: [digest(x), digest(y)],
    splitModels: [a, b].some((t) => t.uncertainty > 0),
  });
  if (![x, y].every((t) => comparable(trial.b, t) && t.frame.length === s.h && t.frame[0].length === s.w)) {
    row.terminal = true;
    continue;
  }
  const effects = [x, y].map((t) => edits(s, scene(t.frame)));
  const actual = signedContrast(...effects, s);
  row.sites = actual.size;
  row.outcome = hash(signature(actual));
  row.scores = Object.fromEntries(
    keys.map((key) => [
      key,
      {
        contrast: predicted[key] === signature(actual),
        nonempty: predicted[key] !== '[]',
        exact: [a, b].filter((t, i) => signature(result(t, key)) === signature(effects[i])).length,
      },
    ]),
  );
}
function count(rows) {
  const valid = rows.filter((r) => r.scores);
  const different = valid.filter((r) => r.sites);
  const scores = Object.fromEntries(
    Object.keys(valid[0]?.scores ?? {}).map((k) => [
      k,
      {
        exact: valid.reduce((n, r) => n + r.scores[k].exact, 0),
        predicted: valid.filter((r) => r.scores[k].nonempty).length,
        hits: valid.filter((r) => r.scores[k].contrast).length,
        nonemptyHits: different.filter((r) => r.scores[k].contrast).length,
      },
    ]),
  );
  return {
    n: rows.length,
    paired: rows.filter((r) => r.outcomes).length,
    valid: valid.length,
    different: different.length,
    splitModels: valid.filter((r) => r.splitModels).length,
    scores,
  };
}
assert.equal(rows.length, 137);
const fresh = rows.filter((r) => r.novel && r.newFrame);
const total = count(rows),
  novel = count(fresh),
  reserve = count(fresh.filter((g) => g.split !== 'development'));
publish('AN535.json', { total, novel, reserve, rows });
console.log(JSON.stringify(total));
console.log(JSON.stringify(novel));
console.log(JSON.stringify(reserve));
