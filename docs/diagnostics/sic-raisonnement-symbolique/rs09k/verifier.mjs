import assert from 'node:assert/strict';
import { compareReturns, rankChoices, freshBelief } from '../../../../src/sic/conditional-choice.ts';
import { issuedConsensus } from '../../../../src/sic/inner-voice-continuations.ts';
import { read, save } from './archive.mjs';
import { example } from './cartes.mjs';

function derive(scene) {
  const controls = scene.offers.map((t) => t.box);
  const target = scene.capacity;
  // Enumerate all physical orders under each law with the public counters.
  function step(v, i, m) {
    return v.map(
      (value, j) => (value + scene.offers[i].effects[m].filter((k) => k === j).length) % (target[j] + 1),
    );
  }
  const finishes = (first, m) => {
    const forecasts = step(scene.values, first, m),
      paths = [];
    function visit(values, path) {
      if (values.every((v, k) => v === target[k])) {
        paths.push(path);
        return;
      }
      if (path.length >= scene.energy) return;
      for (const i of controls.keys()) if (!path.includes(i)) visit(step(values, i, m), [...path, i]);
    }
    visit(forecasts, [first]);
    return { forecasts, paths, seconds: [...new Set(paths.map((t) => t[1]))] };
  };
  return controls.map((box, index) => {
    const [x, y, r, b] = box;
    const action = 'ACTION6:' + Math.floor((x + r) / 2) + ',' + Math.floor((y + b) / 2);
    const laws = [0, 1].map((m) => finishes(index, m));
    return { index, action, laws };
  });
}

const cases = read('combinaisons');
assert.deepEqual(
  cases.map((t) => [t.stats.states, t.stats.candidates, t.stats.blocked, t.stats.necessarySplit]),
  [
    [6561, 19683, 288, 0],
    [979776, 2939328, 9000, 18720],
  ],
);
const games = read('parcours');
assert.deepEqual(
  games.map((t) => [t.code, t.actions, t.C15.executed]),
  [
    ['RLAI', 16, 5],
    ['RSRV', 18, 5],
    ['GMAP', 69, 0],
  ],
);
const rows = [];
for (const g of games) {
  assert.deepEqual(g.current, g.prior);
  assert.deepEqual(
    [g.mode, g.target, g.parallelWorkers, g.reason, g.recoveries],
    ['sic', 6, 1, 'target_levels_completed', { reset: 0, undo: 0 }],
  );
  assert.ok(g.current.levels.every((l) => l.won && l.actions <= l.limit));
  let consensus = 0;
  for (const p of g.decisions) {
    const table = p.viability;
    assert.equal(table.history, p.at);
    assert.equal(g.commands[p.order - 1], p.command);
    assert.equal(p.index, 0);
    assert.ok(p.after && p.after !== p.at);
    const take = table.rows.find((r) => r.command === p.command);
    assert.ok(take.admitted);
    if (issuedConsensus(table, p.at, p.command)) consensus++;
    for (const r of table.rows) {
      assert.equal(r.admitted, r.policy !== false && !r.veto.length);
      if (r.question) assert.equal(r.question.probe[1], r.command);
    }
    rows.push(...table.rows);
  }
  assert.equal(consensus, g.C15.executed);
  assert.equal(g.C15.decisive, 0);
  assert.equal(g.C15.compared, 0);
}
const used = games.flatMap((t) => t.decisions).filter((p) => issuedConsensus(p.viability, p.at, p.command));
assert.deepEqual([used.length, used.filter((t) => t.contrast?.selected && t.answer).length], [10, 9]);
const delayed = used.find((p) => !p.contrast?.selected);
const split = games[1].contrasts.find((t) => t.at === delayed.after);
assert.deepEqual([delayed.level, delayed.order, split.order, split.answer.after], [5, 11, 12, split.after]);
const map = games[2].decisions[0];
assert.deepEqual([map.level, map.order, map.viability.common, map.credit], [1, 5, ['ACTION4'], true]);
const reserve = games[1],
  p = reserve.decisions.find((t) => t.level === 3);
const { before, after, scene, observed } = read('reserve');
assert.deepEqual([before, after], [p.at, p.after]);
const ranking = rankChoices(scene, freshBelief(), 'reversible', 80, before);
assert.deepEqual(ranking.viability, p.viability);
const plans = derive(scene);
for (const [i, r] of p.viability.rows.entries()) {
  assert.equal(plans[i].action, r.command);
  assert.deepEqual(
    r.support,
    plans[i].laws.flatMap((w, m) => (w.paths.length ? [String(m)] : [])),
  );
}
const stalled = plans.find(
  (t) => t.action === p.viability.rows.find((c) => !c.veto.length && !c.admitted).command,
);
assert.ok(stalled);
const [a, b] = stalled.laws;
assert.deepEqual(a.forecasts, b.forecasts);
assert.deepEqual([a.paths.length, b.paths.length], [2, 4]);
assert.ok(!a.seconds.some((i) => b.seconds.includes(i)));
const selected = plans.find((t) => t.action === p.command);
assert.equal(selected.index, ranking.chosen.index);
assert.notDeepEqual(selected.laws[0].forecasts, selected.laws[1].forecasts);
const verdict = compareReturns(scene, selected.index, freshBelief(), observed, before, after);
assert.deepEqual(verdict.belief.models, [1]);
assert.equal(p.answer.outcome, observed.values[p.contrast.selected.pivot]);
assert.equal(p.answer.after, after);
const actual = reserve.commands
  .slice(p.order - 1, p.order + 2)
  .map((cmd) => plans.find((t) => t.action === cmd).index);
assert.ok(selected.laws[1].paths.some((row) => row.join() === actual.join()));
const cards = [];
for (const [variant, expected] of ['ACTION4', 'ACTION2', 'ACTION3'].entries()) {
  const main = await example(variant),
    reversed = await example(variant, { reverse: true });
  assert.notDeepEqual(main.primary[0][0], main.primary[1][0]);
  assert.deepEqual(reversed.primary[0][0], reversed.primary[1][0]);
  for (const t of [main, reversed]) {
    assert.equal(t.proposal, expected);
    assert.ok(issuedConsensus(t.advice, t.obs.observation_ref, expected));
    assert.ok(t.family.before(t.p, 0, { frame_rows: t.rows }, t.obs).admitted);
    assert.ok(
      !t.family.before(t.p, 0, { frame_rows: t.rows }, { ...t.obs, observation_ref: 'expired' }).admitted,
    );
    assert.equal(t.p.local.positions.length, 2);
    assert.deepEqual(t.advice.common, [expected]);
  }
  for (const opts of [
    { cut: true },
    { limit: 3 },
    { available: [1, 2, 3, 4].filter((i) => 'ACTION' + i !== expected) },
  ]) {
    const candidate = await example(variant, opts);
    assert.equal(candidate.proposal, null);
  }
  cards.push({
    variant,
    primary: main.primary,
    reverse: reversed.primary,
    command: expected,
    before: null,
    advice: main.advice,
  });
}
const counts = {
  proposals: games.reduce((s, g) => s + g.decisions.length, 0),
  options: rows.length,
  admitted: rows.filter((t) => t.admitted).length,
  vetoed: rows.filter((t) => t.veto.length).length,
  blocked: rows.filter((t) => !t.admitted && !t.veto.length).length,
};
const result = { counts, cards, reserve: { stalled, selected, observed: observed.values, verdict, actual } };
if (process.argv.includes('--save')) save('preuves', result);
else assert.deepEqual(read('preuves'), result);
console.log(counts, actual, selected.action, stalled.action);
