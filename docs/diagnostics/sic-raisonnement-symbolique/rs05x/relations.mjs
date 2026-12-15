import { inferControlTable } from '../../../../src/sic/inner-voice-control-table.ts';
import { tiles } from '../rs05o/observe.mjs';
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
function* subsets(items, n, chosen = [], i = 0) {
  if (!n) {
    yield chosen;
    return;
  }
  for (; i <= items.length - n; i++) yield* subsets(items, n - 1, [...chosen, items[i]], i + 1);
}
function candidates(map, { floor }) {
  return [...map]
    .filter(
      ([, t]) =>
        t.cells[0] !== floor &&
        t.cells.every((x, i) => x === (i === (t.cells.length - 1) / 2 ? floor : t.cells[0])),
    )
    .map(([n]) => n);
}
export function analyse({ shape, cargo }, history, stream, gateMark) {
  const { floor, pitch: p, mask } = shape,
    mid = (p * p - 1) / 2,
    corners = [0, p - 1, p * (p - 1), p * p - 1];
  const maps = stream.map((f) => tiles(f.frame, shape)),
    first = maps[0];
  const destinations = candidates(first, shape);
  const earlier = history
    .map((f) => tiles(f.frame, shape))
    .map((m) => candidates(m, shape).map((n) => m.get(n).cells[0]));
  const groups = [...subsets(destinations, shape.inks.length)].map((cells) => {
    const rim = first.get(cells[0]).cells[0];
    const repeated = cells.every((n) => first.get(n).cells[0] === rim);
    const precedents = earlier.filter((rims) => rims.filter((x) => x === rim).length === cells.length).length;
    const exchanges = [];
    for (const n of cells) {
      for (let i = 1; i < maps.length; i++) {
        if (stream[i].reset) continue;
        const a = maps[i - 1],
          b = maps[i],
          item = first.get(n).cells;
        if (!same(a.get(n).cells, item) || !same(b.get(n).cells, cargo)) continue;
        const peer = [...b].find(([q, t]) => same(t.cells, item) && same(a.get(q).cells, cargo));
        if (peer) {
          exchanges.push({
            cell: n,
            other: peer[0],
            step: i,
            before: stream[i - 1].ref,
            after: stream[i].ref,
          });
          break;
        }
      }
    }
    return { cells, repeated, precedents: repeated ? precedents : 0, exchanges };
  });
  const bare = (t) =>
    t.cells.every((x, i) => (mask.includes(i) ? x !== floor : x === floor)) &&
    new Set(mask.filter((i) => i !== mid).map((i) => t.cells[i])).size === 1;
  const outcomes = [];
  for (const [n, t] of first) {
    const g = gateMark(t.cells, p, floor),
      rim = t.cells[0];
    const sides = [-1, 1, -p, p].map((d) => t.cells[mid + d]);
    const alternative =
      !g &&
      new Set(sides).size === 1 &&
      new Set([sides[0], rim, t.center, floor]).size === 4 &&
      corners.every((i) => t.cells[i] === rim);
    if (!g && !alternative) continue;
    const accent = g?.accent ?? t.center;
    function held(tile) {
      const inks = corners.map((i) => tile.cells[i]);
      if (tile.center === accent && bare(tile) && tile.cells[mask.find((i) => i !== mid)] === rim)
        return false;
      const loaded = mask.every((i) => tile.cells[i] === cargo[i]);
      if ((tile.actor >= 0 || loaded) && inks.filter((x) => x === rim).length === 3 && inks.includes(accent))
        return true;
      return null;
    }
    const inputs = [...first].filter(([, tile]) => held(tile) !== null).map(([q]) => q);
    if (!inputs.length) continue;
    if (inputs.length > 4) {
      outcomes.push({ n, inputs, unsupported: true });
      continue;
    }
    const samples = maps.map((m, i) => {
      const mark = m.get(n),
        visible = gateMark(mark.cells, p, floor);
      const output = g
        ? visible?.accent === accent && mark.cells[0] === rim
          ? visible.open
          : null
        : !mark || mark.actor >= 0
          ? null
          : !same(mark.cells, t.cells);
      return { ref: stream[i].ref, inputs: inputs.map((q) => held(m.get(q))), output };
    });
    const reading = inferControlTable(inputs.length, samples);
    const steps = reading.changes.map((c) => stream.findIndex((s) => s.ref === c.ref));
    outcomes.push({ n, kind: g ? 'open' : 'glyph-changed', inputs, steps, reading });
  }
  return { groups, outcomes };
}
