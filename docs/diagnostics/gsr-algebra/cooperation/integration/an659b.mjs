import assert from 'node:assert/strict';
import { hash } from './an313-receipts.mjs';
import { publish, read } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { start } from './an469-native.mjs';
import { lessons, nominate } from '../../../../../src/gsa/interaction-conditions.mjs';
import { pointTrial } from './an655-point.mjs';
const alt = process.argv.includes('--replicate');
const series = read('AN658.json').series[Number(alt)],
  rows = [0, 1, 2].flatMap((i) => unpack('AN' + (alt ? 657 : 656) + '-' + i));
const points = unpack('AN653'),
  checks = [];
function mask(p, hide) {
  return { ...p, condition: p.condition.map((v, i) => (hide.includes(i) ? 0 : v)) };
}
for (const r of rows.filter((g) => series.stats.analogy.gained.includes(g.code))) {
  const s = await start(r.code, 1, alt ? 'AN623/v1/' : undefined);
  const cases = lessons(points, r.fold);
  const masks = {
    unchanged: [],
    withoutResponse: [2, 3, 4],
    withoutRelation: [5, 6, 7, 8, 9, 10],
    withoutMemory: [0, 1],
    withoutContext: Array.from({ length: 11 }, (_, i) => i),
  };
  const audit = {};
  for (const [label, hide] of Object.entries(masks)) {
    const run = await pointTrial(
      s,
      cases.map((e) => mask(e, hide)),
      'analogy',
      (items, h, m, k) =>
        nominate(
          items.map((e) => mask(e, hide)),
          h,
          m,
          k,
        ),
    );
    if (!hide.length) assert.deepEqual(run, r.branches.analogy);
    audit[label] = { pass: run.pass, points: run.events.map((e) => e.point) };
  }
  // A sensitivity check, not a new policy selected on these outcomes.
  const random = [];
  for (let seed = 0; seed < 32; seed++) {
    const draw = await pointTrial(s, [], 'draw', (items, h) => {
      if (!items.length) return null;
      const k = parseInt(hash(['AN659B', seed, h.length]).slice(0, 8), 16) % items.length;
      return { p: items[k], from: [], why: 'draw' };
    });
    random.push(draw.pass);
  }
  checks.push({ code: r.code, audit, random });
}
const id = alt ? 'AN659B-alt' : 'AN659B';
publish(id + '.json', { digest: series.digest, checks });
console.log(
  id,
  checks.map((r) => [r.code, r.random.filter(Boolean).length]),
);
