// Retain replayable commands and public return digests, never the native internals.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync, gzipSync } from 'node:zlib';
import { read } from './an316-io.mjs';
import { hash } from './an313-receipts.mjs';
import { fileURLToPath } from 'node:url';
const [root, name = 'AN741'] = process.argv.slice(2);
const here = fileURLToPath(new URL('.', import.meta.url));
const prior =
  name === 'AN741'
    ? readFileSync(new URL('../../../../../docs/hid/HID-12/results.json', import.meta.url), 'utf8')
    : null;
const ref = prior
  ? JSON.parse(prior).games.map((g) => ({ code: g.code, ...g.runs.full }))
  : JSON.parse(gunzipSync(readFileSync(join(here, 'AN741.json.gz')))).games;
const games = read('AN741-panel.json').map(({ code, levels, budgets, fold }) => {
  const {
    source,
    configuration,
    receipt: r,
    sha256,
  } = JSON.parse(gunzipSync(readFileSync(join(root, code + '.json.gz'))));
  assert.equal(hash(r), sha256);
  const s = r.summary,
    won = s.levels,
    complete = won === levels,
    steps = s.actions;
  assert.equal(s.mode, 'gsa-only');
  assert.equal(s.authority, 0);
  assert.equal(r.code, code);
  assert.equal(r.fold, fold);
  assert.deepEqual(r.budgets, budgets);
  assert.equal(r.steps.length, steps);
  assert.equal(s.levelStats.length, Math.min(won + 1, levels));
  assert.equal(complete, r.state === 'WIN');
  for (const [i, l] of s.levelStats.entries()) {
    assert.equal(l.won, i < won);
    assert.equal(l.level, i + 1);
    assert.equal(l.budget.actions, budgets[i]);
    assert.equal(r.steps.filter((x) => x.level === i + 1).length, l.actions);
    assert.ok(l.actions <= budgets[i]);
  }
  const digest = hash(r.steps),
    old = ref.find((t) => t.code === code);
  if (prior && old) {
    assert.equal(old.won, won);
    assert.equal(old.hash, digest);
  }
  const gained = won - (old?.won ?? 0);
  return {
    code,
    levels,
    won,
    complete,
    gained,
    steps,
    hash: digest,
    source,
    configuration,
    opening: r.opening,
    state: r.state,
    reason: s.reason,
    native: s.levelStats.map((l) => l.actions),
    methods: r.methods,
    ...(r.simulations ? { simulations: r.simulations } : {}),
    controls: r.steps,
  };
});
assert.equal(games.length, 138);
assert.equal(new Set(games.map((g) => g.source)).size, 1);
assert.equal(new Set(games.map((g) => JSON.stringify(g.configuration))).size, 1);
assert.equal(ref.length, prior ? 137 : 138);
const sum = (f) => games.reduce((a, b) => a + Number(f(b)), 0);
const codes = (f) => games.filter(f).map((g) => g.code);
const total = {
  n: games.length,
  levels: sum((g) => g.levels),
  won: sum((g) => g.won),
  complete: sum((g) => g.complete),
  steps: sum((g) => g.steps),
  additional: codes((g) => g.complete && g.gained > 0),
  lost: codes((g) => g.won - g.gained === g.levels && g.gained < 0),
  gain: sum((g) => Math.max(g.gained, 0)),
  loss: sum((g) => Math.max(-g.gained, 0)),
  regressions: codes((g) => g.gained < 0),
};
console.log(total);
writeFileSync(join(here, name + '.json.gz'), gzipSync(JSON.stringify({ total, games }), { level: 9 }));
