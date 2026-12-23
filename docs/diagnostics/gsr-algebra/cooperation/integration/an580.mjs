import assert from 'node:assert/strict';
import { unpack, store } from './an352-io.mjs';
import { publish } from './an316-io.mjs';
import { hash } from './an313-receipts.mjs';
import { fromCalibration } from '../../../../../src/gsa/rival-effects.mjs';
import { scene } from '../../../../../src/gsa/effect-laws.mjs';
import { withContext, opportunities } from '../../../../../src/gsa/objective-relations.mjs';
import { induce } from '../../../../../src/gsa/applicability.mjs';
const contextual = process.argv.includes('--context');
const archive = new Map(unpack('AN505').map((g) => [g.code, g]));
const all = [0, 1, 2].flatMap((j) => unpack('AN577-' + j));
const games = all.map((g) => {
  const { code, split, fold } = g;
  const { commands, blocks } = archive.get(code);
  const prepare = (t) => {
    const model = fromCalibration(blocks),
      history = [];
    let frame = blocks[0].origin.frame,
      s = scene(frame);
    const origin = s,
      earlier = [];
    for (const e of t.history) {
      if (contextual && g.train.includes(t)) {
        const qs = commands.map((c, i) => model.predict(s, i, e.state, history));
        const features = opportunities(s, qs, history, commands).rows.filter((r) => r.i === e.i);
        for (const r of withContext(features, origin, s)) earlier.push({ ...r, pass: false });
      }
      const next = frame.map((r) => [...r]);
      for (const [k, v] of e.writes) next[Math.floor(k / s.w)][k % s.w] = v;
      const after = scene(next);
      model.train(s, e.i, after, e.state, history, model.predict(s, e.i, e.state, history));
      history.push(e.i);
      s = after;
      frame = next;
    }
    const qs = commands.map((c, i) =>
      t.legal.includes(c.id) ? model.predict(s, i, t.state, history) : null,
    );
    const { rows: raw, pairs } = opportunities(s, qs, history, commands);
    const rows = contextual ? withContext(raw, origin, s) : raw;
    const seal = hash({ rows, pairs });
    const answers = t.answers.map((a) => {
      const r = rows.find((r) => r.i === a.i);
      assert.ok(r);
      return { ...a, ...r };
    });
    return { state: t.state, history, seal, answers, pairs, ...(contextual ? { earlier } : {}) };
  };
  return { code, split, fold, train: g.train.map(prepare), tests: g.validation.map(prepare) };
});
assert.equal(new Set(games.map((g) => g.code)).size, 137);
const sources = games.filter((g) => g.split === 'development' && g.train.length);
const models = [null, ...new Set(sources.map((g) => g.fold))].map((exclude) => {
  const allowed = sources.filter((g) => g.fold !== exclude);
  const rows = allowed.flatMap((g) =>
    g.train.flatMap(({ answers: final, seal, earlier = [] }) => {
      const answers = final.concat(earlier);
      const n = answers.filter((a) => a.pass).length;
      return answers.map((a) => ({
        f: g.fold,
        ref: seal,
        t: a.t,
        y: a.pass ? 1 : 2,
        w: 4 / (g.train.length * (a.pass ? n : answers.length - n)),
      }));
    }),
  );
  return { exclude, folds: allowed.map((g) => g.fold), ...induce(rows, { depth: 4, budget: 4096 }) };
});
const samples = games.flatMap((g) => g.train),
  tests = games.flatMap((g) => g.tests);
const stats = { sources: sources.length, training: fixtures(samples), validation: fixtures(tests) };
function fixtures(group) {
  const commands = group.flatMap((t) => t.answers);
  return {
    scenes: group.length,
    options: commands.length,
    passed: commands.filter((a) => a.pass).length,
    withTargets: commands.filter((a) => a.goals.length).length,
    scenesWithPair: group.filter((t) => t.pairs.length).length,
  };
}
const id = contextual ? 'AN581' : 'AN580';
publish(id + '.json', { stats, models, digest: store(id, games) });
console.log(JSON.stringify(stats));
