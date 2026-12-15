import assert from 'node:assert/strict';
import { recognizeEnclosure } from '../../../../src/sic/recognized-enclosure.ts';

// Direct rule with the same measured information. It explicitly checks
// every border point instead of proposing the two reflection axes.
function direct(s, rows, entities) {
  const [a, b, c, d] = s.bounds;
  if (s.pixels.some((r, y) => r.some((v, x) => v !== rows[b + y][a + x]))) return;
  const all = entities.filter(({ bbox: [l, t, r, u], mask }) => {
    if (l > a || t > b || r < c || u < d || r - l < 2 || u - t < 2) return false;
    const visited = new Set(mask.map(([x, y]) => x + ',' + y));
    if (visited.size !== mask.length) return false;
    for (let y = t; y <= u; y++)
      for (let x = l; x <= r; x++) {
        if (x !== l && x !== r && y !== t && y !== u) continue;
        if (rows[y][x] !== rows[t][l] || !visited.delete([x - l, y - t].join(','))) return false;
      }
    return !visited.size;
  });
  if (all.length === 1) return all[0].bbox;
}
const totals = { frames: 0, accepted: 0, agreements: 0, oldSizeMatches: 0 };
for (let w = 3; w <= 9; w++)
  for (let h = 3; h <= 9; h++)
    for (const sx of [1, 2, w])
      for (const sy of [1, 2, h])
        for (const anchor of [0, 1, 2, 3]) {
          const l = 3 + (h % 4),
            t = 4 + (w % 5),
            r = l + w - 1,
            u = t + h - 1;
          const rows = Array.from({ length: 24 }, () => Array(24).fill(0));
          const box = (x0, y0, x1, y1, ink) => {
            const mask = [];
            for (let x = x0; x <= x1; x++)
              for (let y = y0; y <= y1; y++)
                if (x === x0 || y === y0 || x === x1 || y === y1) {
                  rows[y][x] = ink;
                  mask.push([x - x0, y - y0]);
                }
            return { bbox: [x0, y0, x1, y1], mask };
          };
          const outer = box(l - 2, t - 2, r + 2, u + 2, 3);
          const item = box(l, t, r, u, 2 + (w % 5));
          const x = anchor % 2 ? r - sx + 1 : l,
            y = anchor > 1 ? u - sy + 1 : t;
          const s = {
            bounds: [x, y, x + sx - 1, y + sy - 1],
            evidence: 'prior',
            pixels: rows.slice(y, y + sy).map((a) => a.slice(x, x + sx)),
          };
          totals.frames++;
          const test = (expected, candidates, sample = s) => {
            const v = recognizeEnclosure(sample, 'now', rows, candidates)?.bounds;
            assert.deepEqual(v, direct(sample, rows, candidates));
            assert.deepEqual(v, expected);
            totals.agreements++;
            if (v) totals.accepted++;
          };
          test(item.bbox, [item]);
          test(undefined, [item, outer]);
          test(undefined, [{ ...item, mask: item.mask.slice(1) }]);
          test(undefined, [{ ...item, mask: [...item.mask.slice(1), item.mask[1]] }]);
          const other = structuredClone(s);
          other.pixels[0][0] += 1;
          test(undefined, [item], other);
          if (sx === w && sx === h && y === t) totals.oldSizeMatches++;
        }
console.log(totals);
