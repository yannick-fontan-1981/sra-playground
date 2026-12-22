import { unpack, store } from './an352-io.mjs';
import { publish } from './an316-io.mjs';
import { scene } from '../../../../../src/gsa/effect-laws.mjs';
import { fromCalibration } from '../../../../../src/gsa/rival-effects.mjs';
import { Invention } from '../../../../../src/gsa/invention.mjs';
import assert from 'node:assert/strict';
const mode = process.argv.find((k) => k.startsWith('--mode='))?.slice(7) ?? 'standard';
assert.ok(['standard', 'unary', 'atom', 'closure'].includes(mode));
const archive = new Map(unpack('AN505').map((g) => [g.code, g.blocks]));
const rows = [];
for (const j of [0, 1, 2]) {
  const previous = unpack('AN538-' + j);
  for (const [k, { code, split, traces }] of unpack('AN541-' + j).entries()) {
    const baseline = previous[k].branches.recall;
    const blocks = archive.get(code),
      model = fromCalibration(blocks),
      lab = new Invention(blocks, mode);
    const events = [];
    for (const [p, run] of traces.entries()) {
      let frame = blocks[0].origin.frame,
        s = scene(frame);
      lab.begin();
      const history = [];
      for (const [t, { state, i, w }] of run.entries()) {
        if (!w) continue;
        const q = model.predict(s, i, state, history),
          offer = lab.propose(model, s, q);
        const next = frame.map((r) => [...r]);
        for (const [a, v] of w) next[Math.floor(a / s.w)][a % s.w] = v;
        const b = scene(next);
        const m = model.train(s, i, b, state, history, q);
        assert.deepEqual(m, baseline[p].events[t].measure);
        const result = lab.observe(s, q, offer, model.models.get(i).at(-1).p, m);
        if (result) events.push({ p, t, i, state, novel: q.novel, ...result });
        history.push(i);
        s = b;
        frame = next;
      }
    }
    rows.push({ code, split, events, births: lab.births });
  }
}
function count(data) {
  const all = data.flatMap((g) => g.events),
    novel = all.filter((e) => e.novel),
    hard = novel.filter((e) => e.hard);
  const use = (k) => ({
    used: novel.filter((e) => e[k]?.selected).length,
    won: novel.filter((e) => e[k]?.correct && !e.old).length,
    lost: novel.filter((e) => e[k] && !e[k].correct && e.old).length,
    rescued: hard.filter((e) => e[k]?.correct).length,
  });
  const ids = data.flatMap((g) =>
    g.events.filter((e) => e.novel && e.hard && e.covered).map((e) => g.births[e.witness]),
  );
  return {
    games: data.length,
    programs: data.flatMap((g) => g.births).length,
    forms: new Set(data.flatMap((g) => g.births.map((b) => b.form))).size,
    search: all.filter((e) => e.search).length,
    tried: all.reduce((n, e) => n + (e.search ?? 0), 0),
    fitted: all.filter((e) => e.born?.length).length,
    novel: novel.length,
    old: novel.filter((e) => e.old).length,
    hard: hard.length,
    covered: ids.length,
    coveringGames: data.filter((g) => g.events.some((e) => e.novel && e.hard && e.covered)).length,
    distinct: new Set(ids.map((t) => t.form)).size,
    other: hard.filter((e) => e.other).length,
    validated: hard.filter((e) => e.validated).length,
    attempt: use('attempt'),
    strict: use('strict'),
  };
}
const total = count(rows),
  reserve = count(rows.filter((g) => g.split !== 'development'));
assert.equal(total.hard, 802);
const id = mode === 'standard' ? 'AN548' : 'AN551-' + mode;
publish(id + '.json', { digest: store(id, rows), total, reserve });
console.log(JSON.stringify(total));
console.log(JSON.stringify(reserve));
