import { unpack, store } from './an352-io.mjs';
import { publish } from './an316-io.mjs';
import { context, forecast, rows } from '../../../../../src/gsa/goal-views.mjs';
import { scene } from '../../../../../src/gsa/effect-laws.mjs';
import { fromCalibration } from '../../../../../src/gsa/rival-effects.mjs';
import { fitViews } from '../../../../../src/gsa/finish-models.mjs';
import assert from 'node:assert/strict';
const calibration = new Map(unpack('AN505').map((g) => [g.code, g]));
const games = [0, 1, 2]
  .flatMap((i) => unpack('AN577-' + i))
  .map((g) => {
    const { code, fold, split } = g;
    const { commands, blocks } = calibration.get(code);
    const origin = scene(blocks[0].origin.frame);
    function prepare(m, training) {
      const model = fromCalibration(blocks),
        history = [],
        earlier = [];
      let s = origin;
      for (const e of m.history) {
        const q = model.predict(s, e.i, e.state, history);
        if (q && training)
          earlier.push({ ...forecast(context(origin, s, history), q, commands[e.i]), pass: false });
        const frame = rows(s);
        for (const [k, v] of e.writes) frame[Math.floor(k / s.w)][k % s.w] = v;
        const after = scene(frame);
        model.train(s, e.i, after, e.state, history, q);
        history.push(e.i);
        s = after;
      }
      const ctx = context(origin, s, history);
      const menu = m.answers.map(({ i, pass }) => {
        const option = model.predict(s, i, m.state, history);
        assert.ok(option && m.legal.includes(commands[i].id));
        return { ...forecast(ctx, option, commands[i]), pass };
      });
      return { earlier, menu };
    }
    return {
      code,
      fold,
      split,
      train: g.train.map((t) => prepare(t, true)),
      checks: g.validation.map((t) => prepare(t, false)),
    };
  });
assert.equal(new Set(games.map((g) => g.code)).size, 137);
const folds = new Set(games.filter((g) => g.train.length && g.split === 'development').map((g) => g.fold));
const models = [null, ...folds].map((f) => fitViews(games, f));
publish('AN594.json', { models, digest: store('AN594', games) });
console.log('AN594', games.length, folds.size);
