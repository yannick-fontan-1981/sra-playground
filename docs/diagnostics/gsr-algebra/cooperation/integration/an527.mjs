import { unpack } from './an352-io.mjs';
import { publish, read } from './an316-io.mjs';
import assert from 'node:assert/strict';
const load = (name) => new Map([0, 1, 2].flatMap((j) => unpack(name + '-' + j)).map((g) => [g.code, g]));
const ablations = load('AN527'),
  recall = load('AN527-recall'),
  main = load('AN526'),
  programs = unpack('AN513');
assert.equal(ablations.size, 137);
assert.equal(recall.size, 137);
const rows = [];
for (const { code, split, fold, plans } of programs) {
  const variants = {
    ...main.get(code).branches,
    ...ablations.get(code).branches,
    ...recall.get(code).branches,
  };
  const paths = {},
    common = new Map();
  for (const [k, { runs }] of Object.entries(variants)) {
    assert.equal(runs.length, 3);
    for (const [j, { events }] of runs.entries()) {
      const prefix = [];
      assert.equal(events[0].i, plans.causal[j].path[0]);
      assert.ok(events.length <= 8);
      for (const event of events) {
        prefix.push(event.i);
        const key = prefix.join('/');
        if (common.has(key)) assert.equal(common.get(key), event.after);
        common.set(key, event.after);
      }
    }
    paths[k] = {
      pass: runs.some((r) => r.pass),
      actions: runs.reduce((s, r) => s + r.events.length, 0),
      paths: runs.map((r) => r.events.map((e) => e.i).join('/')),
    };
  }
  rows.push({ code, split, fold, paths });
}
function summary(games) {
  return Object.fromEntries(
    Object.keys(games[0].paths).map((k) => {
      const names = games.filter((g) => g.paths[k].pass).map((g) => g.code);
      const changed = games.filter((g) => g.paths[k].paths.some((p, i) => p !== g.paths.revision.paths[i]));
      const lost = games.filter((g) => !g.paths[k].pass && g.paths.revision.pass).map((g) => g.code);
      const added = games.filter((g) => g.paths[k].pass && !g.paths.revision.pass).map((g) => g.code);
      return [
        k,
        {
          wins: names,
          actions: games.reduce((n, g) => n + g.paths[k].actions, 0),
          changed: changed.length,
          lost,
          added,
        },
      ];
    }),
  );
}
const total = summary(rows),
  reserved = summary(rows.filter((t) => t.split !== 'development'));
const counterfactuals = read('AN528-swaps.json').checks.flatMap((g) =>
  g.steps.filter((t) => t.revision).map((t) => ({ code: g.code, ...t, alternatives: undefined })),
);
publish('AN527.json', { total, reserved, counterfactuals, rows });
for (const [k, t] of Object.entries(total)) console.log(k, t.actions, t.changed, t.wins.join(','));
