import { unpack } from './an352-io.mjs';
import { publish } from './an316-io.mjs';
import { start, step, digest, comparable } from './an469-native.mjs';
import { hash } from './an313-receipts.mjs';
import { scene, edits, signedContrast, signature, fit } from '../../../../../src/gsa/effect-laws.mjs';
import { fromCalibration } from '../../../../../src/gsa/rival-effects.mjs';
import { Invention } from '../../../../../src/gsa/invention.mjs';
import assert from 'node:assert/strict';
const archive = new Map(unpack('AN505').map((g) => [g.code, g]));
const nested = process.argv.includes('--nested');
const targets = nested
  ? new Map(
      unpack('AN551-closure').map((g) => [
        g.code,
        g.events.filter(
          (e) =>
            e.novel && e.attempt?.selected && (g.births[e.attempt.id].form.match(/\[/g) ?? []).length >= 3,
        ),
      ]),
    )
  : null;
const records = [];
async function experiment({ code, split, traces }, ref, target) {
  const { blocks, commands } = archive.get(code);
  const model = fromCalibration(blocks),
    lab = new Invention(blocks, nested ? 'closure' : 'standard');
  for (const [p, run] of traces.entries()) {
    let frame = blocks[0].origin.frame,
      s = scene(frame);
    lab.begin();
    const history = [];
    for (const [t, e] of run.entries()) {
      const { state, i } = e;
      const q = model.predict(s, i, state, history),
        offer = lab.propose(model, s, q);
      if (
        (!nested || (target.p === p && target.t === t)) &&
        q?.novel &&
        offer?.attempt &&
        fit(q.best, offer.attempt.out) < 1
      ) {
        const trial = await start(code, 1);
        assert.deepEqual(trial.commands, commands);
        let calls = 0;
        async function reset() {
          let b = trial.b,
            d;
          for (const k of history) {
            if (!d) {
              const start = await trial.run(commands[k]);
              d = start.d;
              b = start.end;
            } else b = await step(d, commands[k]);
            calls++;
          }
          assert.equal(digest(b), state);
          assert.equal(hash(b.frame), hash(frame));
          return { b, d };
        }
        const first = await reset();
        const other = commands
          .map((_, j) => (i + 1 + j) % commands.length)
          .find(
            (j) =>
              j !== i &&
              first.b.availableActionIds.includes(commands[j].id) &&
              hash(commands[j]) !== hash(commands[i]),
          );
        if (other !== undefined) {
          const v = model.predict(s, other, state, history),
            o = lab.propose(model, s, v);
          if (v) {
            const forecast = (k) => [offer?.[k]?.out ?? q.best, o?.[k]?.out ?? v.best];
            const preds = Object.fromEntries(['base', 'strict', 'attempt'].map((k) => [k, forecast(k)]));
            const sealed = hash(Object.values(preds).map((pair) => pair.map(signature)));
            async function probe(origin, a) {
              calls++;
              if (origin.d) return step(origin.d, commands[a]);
              return (await trial.run(commands[a])).end;
            }
            const x = await probe(first, i),
              y = await probe(await reset(), other);
            assert.equal(digest(x), ref[p].events[t].after);
            const row = {
              code,
              split,
              p,
              t,
              i,
              other,
              state,
              sealed,
              calls,
              after: [digest(x), digest(y)],
              node: offer.attempt.p.node,
            };
            if (![x, y].every((r) => comparable(trial.b, r))) return { ...row, terminal: true };
            const actual = [x, y].map((r) => edits(s, scene(r.frame)));
            const contrast = signedContrast(...actual, s);
            const scores = Object.fromEntries(
              Object.entries(preds).map(([k, pair]) => {
                const out = signedContrast(...pair, s);
                return [
                  k,
                  {
                    exact: signature(out) === signature(contrast),
                    different: out.size > 0,
                    images: pair.filter((v, j) => fit(v, actual[j]) === 1).length,
                  },
                ];
              }),
            );
            return { ...row, sites: contrast.size, scores };
          }
        }
      }
      if (!e.w) continue;
      const next = frame.map((r) => [...r]);
      for (const [a, v] of e.w) next[Math.floor(a / s.w)][a % s.w] = v;
      const b = scene(next),
        m = model.train(s, i, b, state, history, q);
      lab.observe(s, q, offer, model.models.get(i).at(-1).p, m);
      history.push(i);
      s = b;
      frame = next;
    }
  }
  return { code, split, absent: true };
}
for (const j of [0, 1, 2]) {
  const refs = unpack('AN538-' + j);
  for (const [k, g] of unpack('AN541-' + j).entries())
    for (const target of nested ? targets.get(g.code) : [null]) {
      const r = await experiment(g, refs[k].branches.recall, target);
      if (nested) assert.ok(!r.absent);
      records.push(r);
    }
}
const valid = records.filter((r) => r.scores);
const stats = {
  games: new Set(records.map((t) => t.code)).size,
  pairs: records.filter((r) => r.after).length,
  calls: records.reduce((n, r) => n + (r.calls ?? 0), 0),
  valid: valid.length,
  different: valid.filter((r) => r.sites).length,
};
for (const k of ['base', 'attempt', 'strict']) {
  stats[k] = {
    images: valid.reduce((n, r) => n + r.scores[k].images, 0),
    contrasts: valid.filter((r) => r.scores[k].exact).length,
    nonempty: valid.filter((r) => r.sites && r.scores[k].exact).length,
  };
}
publish(nested ? 'AN551-pairs.json' : 'AN549.json', { stats, records });
console.log(JSON.stringify(stats));
