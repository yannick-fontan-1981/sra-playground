import { anchors } from './interaction-conditions.mjs';
import { regions, kind, actionRole } from './interaction-evidence.mjs';
const id = (c) => (c.id === 6 ? 64 * c.data.y + c.data.x : -c.id);
export function peerChoices(frame, previous, grid) {
  const options = anchors(frame),
    parts = regions(grid),
    groups = new Map();
  for (const t of options) {
    const key = t.width + '/' + t.height;
    const group = groups.get(key) ?? [];
    group.push(t);
    groups.set(key, group);
  }
  return options.map((t) => {
    const cmd = { id: 6, data: t.point },
      at = id(cmd);
    const family = groups.get(t.width + '/' + t.height);
    const changed = (p) =>
      !!previous && previous[id({ id: 6, data: p.point })] !== grid[id({ id: 6, data: p.point })];
    const linked = family.some(changed),
      size = t.width * t.height;
    const contiguous =
      family.length > 1 && family.every((p) => p.point.y === t.point.y || p.point.x === t.point.x);
    const tags = parts.parts[parts.labels[at]].features;
    const relation = Number(linked) * 2 + Number(changed(t)) + Number(contiguous) + Number(family.length > 1);
    return { cmd, tags, relation, size };
  });
}
// Treat a repeated component as one option, even when several subregions
// individually resemble the demonstrated point.
export function resolve(frame, ids, grid, previous, paid, events, request, mode) {
  let pool = ids
    .filter((n) => n < 6 && n > 0)
    .map((n) => ({ cmd: { id: n, data: null }, tags: [], relation: 0, size: 0 }));
  if (ids.includes(6)) pool = pool.concat(peerChoices(frame, previous, grid));
  const last = events.at(-1)?.cmd;
  const candidates = [];
  for (const { cmd, tags, relation, size } of pool) {
    const hits = events.filter((t) => id(t.cmd) === id(cmd));
    if ([...paid, ...hits].some((t) => t.before === grid && id(t.cmd) === id(cmd) && t.effect === 'still'))
      continue;
    const role = actionRole(cmd.id, last && { id: last.id, at: id(last) }, id(cmd));
    const exact = role === request?.role;
    const near = kind(cmd.id) === request?.role?.replace('repeat-', '');
    const affinity = tags.filter((t) => request?.features.includes(t)).length;
    const known = paid.filter((t) => id(t.cmd) === id(cmd) && t.effect !== 'still');
    const distinct = hits.length === 0;
    const evidence = Number(known.length > 0);
    const binding = relation + Math.log2(1 + size) / 2;
    let rank = binding + affinity / 2;
    if (mode === 'flat') rank = binding;
    if (mode === 'inverted') rank = binding - affinity / 2;
    if (mode === 'opposite') rank = affinity / 2 - binding;
    if (mode === 'local' || mode === 'empty') rank = binding;
    const score = 100 * Number(exact) + 50 * Number(near) + 12 * Number(distinct) + 2 * evidence + rank;
    candidates.push({ cmd, score });
  }
  return candidates.sort((a, b) => b.score - a.score)[0]?.cmd;
}
