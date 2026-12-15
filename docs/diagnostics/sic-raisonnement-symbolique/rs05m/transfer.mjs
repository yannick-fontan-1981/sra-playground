// One probe per restored scene. We compare all policies with identical
// candidate sets, response functions, costs and resets. The selector has
// access to the partition but cannot query the hidden function.
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { générer, départager } from '../rs04/hypotheses/départager.mjs';
import { designTests, reviseModels } from '../../../../src/sic/inner-voice-experiment-choice.ts';
const hook = registerHooks({
  load(url, c, next) {
    const r = next(url, c);
    if (decodeURI(url).endsWith('/hypotheses/contre-épreuves.mjs')) {
      const s = String(r.source).split('const résultats = [];');
      assert.equal(s.length, 2);
      r.source = s[0] + 'export {lois,banc,axes};';
    }
    return r;
  },
});
const { lois, banc, axes } = await import('../rs04/hypotheses/contre-épreuves.mjs');
hook.deregister();
const rows = [];
function choose(ids, tests, mode) {
  const options = tests
    .map(({ at, yes, no, ...t }) => ({
      ...t,
      at,
      yes: yes.filter((x) => ids.includes(x)),
      no: no.filter((x) => ids.includes(x)),
    }))
    .filter((t) => t.yes.length && t.no.length);
  if (mode === 'tree') return options[designTests(ids, options).index];
  const score = (t) => (mode === 'ratio' ? (t.yes.length * t.no.length) / t.at : 1 / t.at);
  return options.sort((a, b) => score(b) - score(a) || a.at - b.at || b.distance - a.distance)[0];
}
function run(family, scene, tests, worlds) {
  const domain = Object.keys(worlds),
    start = rows.length;
  const optimal = designTests(domain, tests).cost;
  for (const [truth, reply] of Object.entries(worlds)) {
    for (const mode of ['tree', 'ratio', 'cheap']) {
      let ids = domain;
      const history = [];
      while (ids.length > 1) {
        const question = choose(ids, tests, mode);
        if (!question) break;
        const answer = reply(question);
        const ref = scene + '/' + history.length;
        const update = reviseModels(ids, question, ref, ref + '/return', answer);
        assert.ok(update.measured && update.remaining.length < ids.length);
        assert.ok(update.remaining.includes(truth));
        ids = update.remaining;
        history.push([question.action, question.distance, question.at, answer, ids.length]);
      }
      assert.deepEqual(ids, [truth]);
      rows.push({
        family,
        scene,
        truth,
        mode,
        cost: history.reduce((n, h) => n + h[2], 0),
        restores: history.length - 1,
        history,
      });
    }
  }
  assert.equal(
    rows
      .slice(start)
      .filter((x) => x.mode === 'tree')
      .reduce((n, t) => n + t.cost, 0),
    optimal,
  );
}
for (let turn = 0; turn < 4; turn++) {
  const { m, s } = banc(turn);
  const { question } = départager(m, s, générer(m, s), 'rot' + turn, 'complet');
  const tests = question.candidats.map(({ oui, non, coût, ...t }) => ({ ...t, yes: oui, no: non, at: coût }));
  const worlds = Object.fromEntries(
    Object.entries(lois).map(([id, law]) => [
      id,
      (t) => {
        const step = axes[Number(t.action.slice(1))];
        let p = t.origine,
          n = 0,
          water = false;
        do {
          p += step;
          n++;
          water ||= m.water.has(p);
          assert.ok(m.water.has(p) || m.floor.has(p));
        } while (p !== s.actors[0] && !s.loads.includes(p));
        assert.equal(p, t.cible);
        return law(p === s.actors[0], n, water);
      },
    ]),
  );
  run('exchange', turn, tests, worlds);
}
// A guard protects two loads only if both are within its (unknown)
// Chebyshev radius. The environment checks both positions independently.
for (let i = 0; i < 6; i++) {
  const n = 6,
    x = 17 + i,
    y = 31 - i,
    dir = i % 2 ? -1 : 1,
    origin = i + 1;
  const center = [x, y],
    mate = [x, y + dir];
  const thresholds = Array.from({ length: n + 1 }, (_, j) => j);
  const worlds = Object.fromEntries(
    thresholds.map((r) => [
      String(r),
      (q) => {
        const actor = [x + dir * q.offset, y];
        return [center, mate].every((p) => p.every((v, k) => Math.abs(v - actor[k]) <= r));
      },
    ]),
  );
  const tests = thresholds.slice(1).map((offset, j) => {
    const distance = Math.max(1, Math.abs(offset));
    return {
      offset,
      distance,
      action: 'place-' + ((5 * j + i) % n),
      at: 1 + Math.abs(origin - offset),
      yes: thresholds.filter((r) => r >= distance).map(String),
      no: thresholds.filter((r) => r < distance).map(String),
    };
  });
  run('guard', i, tests, worlds);
}
const summary = [];
for (const family of ['exchange', 'guard'])
  for (const mode of ['tree', 'ratio', 'cheap']) {
    const all = rows.filter((x) => x.family === family && x.mode === mode),
      pairs = all.map(
        (x) =>
          x.cost -
          rows.find(
            (y) => y.family === family && y.truth === x.truth && y.scene === x.scene && y.mode === 'ratio',
          ).cost,
      );
    summary.push({
      family,
      mode,
      identified: all.length,
      cost: all.reduce((n, x) => n + x.cost, 0),
      tests: all.reduce((n, x) => n + x.history.length, 0),
      restores: all.reduce((n, x) => n + x.restores, 0),
      faster: pairs.filter((d) => d < 0).length,
      tied: pairs.filter((d) => !d).length,
      slower: pairs.filter((d) => d > 0).length,
    });
  }
console.log(JSON.stringify({ summary, rows }));
