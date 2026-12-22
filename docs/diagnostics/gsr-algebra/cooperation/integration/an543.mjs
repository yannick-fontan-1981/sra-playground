import { publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { scene, edits } from '../../../../../src/gsa/effect-laws.mjs';
import assert from 'node:assert/strict';
const calibration = new Map(unpack('AN505').map((g) => [g.code, g.blocks]));
const index = new Map(unpack('AN510').map((g) => [g.code, g.blocks]));
function shape(w, width) {
  const first = Math.min(...w.keys());
  return JSON.stringify(
    [...w].map(([i, v]) => [
      (i % width) - (first % width),
      Math.floor(i / width) - Math.floor(first / width),
      v,
    ]),
  );
}
const rows = [];
for (const j of [0, 1, 2]) {
  const original = unpack('AN538-' + j);
  for (const [k, { code, split, traces }] of unpack('AN541-' + j).entries()) {
    const { branches } = original[k];
    assert.equal(code, original[k].code);
    const blocks = calibration.get(code);
    const memory = blocks[0].results.map(() => []),
      failed = new Set();
    const counts = {
      hard: 0,
      afterFailure: 0,
      sameCommand: 0,
      translated: 0,
      repeated: 0,
      appearance: 0,
      disappearance: 0,
      common: index.get(code)[0].common > 0 ? 1 : 0,
    };
    for (const b of blocks) {
      const s = scene(b.origin.frame);
      for (const [i, r] of b.results.entries()) if (r.comparable) memory[i].push(edits(s, scene(r.frame)));
    }
    for (const [p, run] of traces.entries()) {
      const s = scene(blocks[0].origin.frame);
      for (const [t, { state, i, w }] of run.entries()) {
        const e = branches.recall[p].events[t];
        assert.equal(state, e.state);
        assert.equal(i, e.i);
        if (!w) continue;
        const m = e.measure;
        const old = new Set(s.pixels);
        for (const [k, v] of w) s.pixels[k] = v;
        if (m?.source === 'transfer' && m.changed && !m.any) {
          if (e.novel) {
            counts.hard++;
            counts.afterFailure += Number(!!failed.size);
            counts.sameCommand += Number(failed.has(i));
            const current = shape(new Map(w), s.w);
            counts.translated += Number(memory[i].some((r) => shape(r, s.w) === current));
            counts.repeated += Number(memory[i].some((r) => JSON.stringify([...r]) === JSON.stringify(w)));
            const next = new Set(s.pixels);
            counts.appearance += Number([...next].some((c) => !old.has(c)));
            counts.disappearance += Number([...old].some((c) => !next.has(c)));
          }
          failed.add(i);
        }
        memory[i].push(new Map(w));
      }
    }
    rows.push({ code, split, counts });
  }
}
const total = Object.fromEntries(
  Object.keys(rows[0].counts).map((k) => [k, rows.reduce((n, r) => n + r.counts[k], 0)]),
);
assert.equal(total.hard, 802);
publish('AN543.json', { total, rows });
console.log(JSON.stringify(total));
