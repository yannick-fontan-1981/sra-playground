import { start } from './an469-native.mjs';
import { readPrefix } from './an577-prefix.mjs';
import { follow } from './an565-native.mjs';
import { read, publish } from './an316-io.mjs';
import { unpack, store } from './an352-io.mjs';
import assert from 'node:assert/strict';
const archive = new Map(unpack('AN505').map((g) => [g.code, g]));
const winners = read('AN576-replay.json').checks;
const shard = Number(process.argv.find((t) => t.startsWith('--part='))?.slice(7));
assert.ok([0, 1, 2].includes(shard));
const games = [];
for (const g of unpack('AN566-' + shard)) {
  const { code } = g,
    trial = await start(code, 1),
    { split, fold, commands } = archive.get(code);
  assert.deepEqual(commands, trial.commands);
  const train = [],
    validation = [];
  let calls = 0;
  for (const r of winners.filter((t) => t.code === code)) {
    const path = r.commands.map((c) => commands.findIndex((d) => JSON.stringify(d) === JSON.stringify(c)));
    const last = path.pop(),
      ctx = await readPrefix(trial, path);
    calls += path.length;
    const answers = [];
    for (const [i, c] of commands.entries()) {
      if (!ctx.legal.includes(c.id)) continue;
      const reply = await follow(trial, [...path, i]);
      calls += reply.edges.length;
      assert.equal(reply.edges.at(-1).before, ctx.state);
      const { n, pass } = reply.edges.at(-1);
      answers.push({ i, n, pass });
    }
    assert.ok(answers.find((t) => t.i === last).pass);
    train.push({ ...ctx, answers });
  }
  if (g.tests.length)
    for (const [k, edges] of g.paths.entries()) {
      const path = edges.map((e) => e.i),
        ctx = await readPrefix(trial, path);
      calls += path.length;
      assert.equal(ctx.state, edges.at(-1).after);
      const answers = g.tests.map((t) => {
        const { before, i, n, pass } = t.edges[k];
        assert.equal(before, ctx.state);
        return { i, n, pass };
      });
      validation.push({ ...ctx, answers });
    }
  games.push({ code, fold, split, calls, train, validation });
}
const id = 'AN577-' + shard;
publish(id + '.json', { games: games.length, digest: store(id, games) });
console.log(
  id,
  games.length,
  games.reduce((n, g) => n + g.calls, 0),
);
