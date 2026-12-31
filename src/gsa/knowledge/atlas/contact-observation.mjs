// Read returns without consulting the plan or its predictions. A body
// can obscure another body. In that case the conserved position remains
// a supposition, and is excluded from the independent test.
import { extract } from '../../factors/tiling.mjs';

function picture(frame, cell, n) {
  const t = extract(frame, cell.x, cell.y, n),
    a = t.lines,
    h = n >> 1;
  const edge = [a[0][h], a[h][0], a[h][n - 1], a[n - 1][h]];
  const core = [a[h - 1][h], a[h][h - 1], a[h][h + 1], a[h + 1][h]];
  const colors = new Map();
  for (const row of a) for (const v of row) colors.set(v, 1 + (colors.get(v) ?? 0));
  return { code: t.code, edge, core, colors, corner: a[0][0], center: a[h][h] };
}
export function locateLayers(frame, g, prior) {
  const n = g.stride;
  const occupied = g.owners.flatMap((k, i) => (k >= 0 ? [i] : []));
  const view = [];
  for (const x of occupied) view[x] = picture(frame, g.cells[x], n);
  const actors = g.tones.map((color) =>
    occupied.filter((i) => {
      const { edge, core, colors, corner } = view[i];
      if (colors.size < 2 || corner === color) return false;
      return (
        edge.filter((v) => v === color).length >= 3 ||
        (core.every((v) => v === color) && edge.some((v) => g.tones.includes(v)))
      );
    })
  );
  const marked = actors.flatMap((r, j) => {
    if (r.length !== 1) return [];
    const { edge, core, center } = view[r[0]],
      color = g.tones[j];
    return (center === g.marker && core[2] === color) || (edge[1] === g.marker && edge[0] === color)
      ? [j]
      : [];
  });
  const boxes = g.cargo.map((c, j) =>
    occupied.filter((i) => {
      const { colors, corner, code } = view[i],
        count = colors.get(c.ink) ?? 0;
      if (!count || c.sites.some((z) => code === g.cells[z].code)) return false;
      const framed = g.ties.some((e) => e.receivers.includes(i));
      // A uniform interior after the gate clears can be backing material.
      // A contrasting box behind a closed gate shows only a few fragments.
      if (framed && count === (n - 2) ** 2 && !prior.boxes[j].includes(i)) return false;
      return (
        count >= n ||
        framed ||
        (corner === c.ink &&
          (prior.boxes[j].includes(i) || actors.some((r, k) => r.includes(i) && k !== g.owners[i])))
      );
    })
  );
  const latent = [];
  for (const [i, xs] of boxes.entries())
    if (xs.length < g.cargo[i].loose.length) {
      for (const u of prior.boxes[i]) {
        if (!xs.includes(u) && boxes.some((r, j) => j !== i && r.includes(u))) {
          xs.push(u);
          xs.sort((a, b) => a - b);
          latent.push([i, u]);
        }
      }
    }
  const readable =
    marked.length === 1 &&
    actors.every((a) => a.length === 1) &&
    boxes.every((r, i) => r.length === g.cargo[i].loose.length);
  const state = readable ? { turn: marked[0], agents: actors.map((r) => r[0]), boxes } : undefined;
  return { state, latent, ...(!readable && { marked, actors, boxes }) };
}

export const observationVector = (s) => [s.turn, ...s.agents, ...s.boxes.flat()];
export function measuredIndices({ state, latent }) {
  const seen = Array.from({ length: state.agents.length + 1 }, (_, i) => i);
  let offset = seen.length;
  for (const [i, boxes] of state.boxes.entries()) {
    // Within a row equal-coloured objects have no individual identity.
    // An unknown insertion could change all ranks in the sorted row.
    if (!latent.some(([j]) => j === i)) for (let j = 0; j < boxes.length; j++) seen.push(offset + j);
    offset += boxes.length;
  }
  return seen;
}
