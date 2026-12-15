import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { repairRecommendations } from '../../../../src/sic/repair-recommendations.ts';
const [dir, base] = process.argv.slice(2);
const read = (folder, code) => JSON.parse(readFileSync(join(folder, code + '.jsonl')));
const step = (s) => Number(s.split(':revision:')[1].split(':')[0]);
const games = [];
for (const code of ['SYME', 'DNOI']) {
  const run = read(dir, code),
    ref = read(base, code);
  for (const k of ['trace', 'effects', 'series', 'recoveries', 'actions', 'levels', 'authority'])
    assert.deepEqual(run[k], ref[k]);
  assert.equal(run.reason, 'target_levels_completed');
  assert.equal(run.authority, run.actions);
  assert.ok(
    run.levelStats.every(
      (l, i) =>
        l.won &&
        l.activeMs <= l.budget.activeTimeMs &&
        l.actions <= l.budget.actions &&
        l.prefixHash === ref.levelStats[i].prefixHash,
    ),
  );
  const choices = run.experiment.choices;
  assert.equal(choices.length, ref.experiment.corrections.length);
  let aliases = 0,
    agree = 0,
    projected = 0,
    plural = 0;
  const restricted = [];
  for (const [index, c] of choices.entries()) {
    const previous = ref.experiment.corrections[index];
    assert.equal(c.index, previous.projected);
    assert.equal(
      c.keys.length,
      previous.log.reduce((s, l) => s + l.kept, 0),
    );
    const alternatives = c.proofs.map(
      (p) => new Map(p.map(([key, before, sources]) => [key, { before, sources }])),
    );
    const recomputed = repairRecommendations(c.source, alternatives);
    assert.equal(recomputed.supports, c.supports);
    assert.deepEqual(recomputed.shared, c.shared);
    assert.deepEqual(
      c.shared,
      c.keys[0].filter((k) => c.keys.every((keys) => keys.includes(k))),
    );
    assert.ok(c.shared.includes(c.key));
    const [[x, y], [w, h]] = JSON.parse(c.key),
      [id, input] = run.effects[step(c.source) - 1];
    assert.equal(id, 6);
    assert.ok(input.x >= x && input.x < x + w && input.y >= y && input.y < y + h);
    const witnesses = new Set(
      c.proofs.map((p) =>
        JSON.stringify(
          p
            .find(([k]) => k === c.key)[2]
            .map((s) => s.point.join(','))
            .sort(),
        ),
      ),
    );
    assert.equal(witnesses.size, c.supports);
    if (c.keys.length > c.supports) aliases++;
    if (c.supports > 1) {
      agree++;
      if (c.index) projected++;
      if (c.shared.length > 1) plural++;
    }
    const total = new Set(c.keys.flat()).size;
    if (total > c.shared.length)
      restricted.push({ step: step(c.source), total, first: c.keys[0].length, shared: c.shared.length });
  }
  games.push({
    code,
    trace: run.trace,
    levels: run.levels,
    actions: run.actions,
    corrections: choices.length,
    aliases,
    agree,
    projected,
    plural,
    restricted,
  });
}
assert.deepEqual(
  games.map((g) => [g.aliases, g.agree, g.projected, g.plural]),
  [
    [42, 0, 0, 0],
    [0, 27, 4, 22],
  ],
);
assert.deepEqual(
  games[1].restricted.map((c) => c.step),
  [1, 2, 59],
);
const ref = read(dir, 'DNOI'),
  tests = [];
for (const policy of ['first', 'silence']) {
  const r = read(dir, policy);
  assert.equal(r.reason, 'target_levels_completed');
  assert.equal(r.levels, 6);
  assert.equal(r.actions, r.authority);
  assert.deepEqual(r.effects.slice(0, 58), ref.effects.slice(0, 58));
  assert.ok(
    r.levelStats.every((l) => l.won && l.activeMs <= l.budget.activeTimeMs && l.actions <= l.budget.actions),
  );
  const [cut] = r.experiment.withdrawals;
  assert.equal(r.experiment.withdrawals.length, 1);
  assert.equal(step(cut.source), 59);
  assert.equal(cut.policy, policy);
  assert.equal(cut.allowed.length, policy === 'first' ? 17 : 0);
  assert.deepEqual(r.effects.at(-1).slice(0, 6), ref.effects.at(-1).slice(0, 6));
  if (policy === 'first') {
    assert.equal(r.actions, 61);
    assert.deepEqual(r.effects[58].slice(0, 6), r.effects[59].slice(0, 6));
    assert.notDeepEqual(r.effects[58][1], ref.effects[58][1]);
  } else {
    assert.equal(r.actions, 59);
    assert.equal(r.effects[58][7], 'sic_learn_correspondence');
  }
  tests.push({
    policy,
    trace: r.trace,
    actions: r.actions,
    steps: r.effects
      .slice(58)
      .map(([id, click, pixels, , , credits, , family]) => ({ id, click, pixels, credits, family })),
  });
}
console.log(JSON.stringify({ games, tests }, null, 2));
