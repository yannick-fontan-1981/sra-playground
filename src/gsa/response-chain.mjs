import { affordances, kind, regions, flatten, actionRole } from './interaction-evidence.mjs';
export function catalog(lessons, fold, omit = []) {
  return lessons.filter((t) => t.fold !== fold && !omit.includes(t.fold));
}
const signature = (c) => (c.id === 6 ? c.data.x + 64 * c.data.y : null);
const same = (c, q) => c.id === q.id && signature(c) === signature(q);
const similarity = (a, b) => a.filter((f) => b.includes(f)).length / Math.max(1, b.length);
const point = (at) => ({ id: 6, data: { x: at % 64, y: at >> 6 } });
export function roles(grid) {
  const r = regions(grid);
  return r.parts.filter((p) => p.area <= 512).map((p) => ({ cmd: point(p.at), tags: p.features, at: p.at }));
}
// Bind a productive observation at the public root to the first link of
// a typed foreign chain. Paid silent commands never certify a binding.
export function propose(ids, grid, paid, source) {
  const menu = affordances(ids);
  if (!ids.includes(6) || !ids.some((i) => i > 0 && i < 6) || grid.length !== 4096) return;
  const r = regions(grid),
    options = [];
  for (const e of paid) {
    if (e.effect === 'still' || !e.root) continue;
    const first = kind(e.cmd.id);
    for (const t of source) {
      const [a, b] = t.steps;
      if (t.menu !== menu || !b || first !== a.role || a.effect !== e.effect) continue;
      if (
        !t.steps.some((s) => s.role === 'point') ||
        !t.steps.some((s) => ['operate', 'move'].includes(s.role))
      )
        continue;
      const shape =
        first === 'point' ? similarity(r.parts[r.labels[signature(e.cmd)]].features, a.features) : 1;
      const change = first !== b.role.replace('repeat-', '');
      const tried = paid.some((u) => u.parent && same(u.parent, e.cmd) && u.role === b.role);
      options.push({
        initial: e.cmd,
        pattern: t,
        score: shape + Number(change) - Number(tried) - t.steps.length / 16,
      });
    }
  }
  return options.sort((x, y) => y.score - x.score)[0];
}
export function nextCommand(ids, grid, previous, paid, events, request, mode) {
  const last = events.at(-1)?.cmd;
  const keys = ids.filter((i) => i > 0 && i < 6).map((id) => ({ cmd: { id, data: null }, tags: [] }));
  const sites = ids.includes(6) ? roles(grid) : [];
  const used = [...paid, ...events];
  for (const e of used)
    if (e.cmd.id === 6 && ids.includes(6) && !sites.some((t) => same(t.cmd, e.cmd))) {
      const at = signature(e.cmd),
        r = regions(grid);
      sites.push({ cmd: e.cmd, tags: r.parts[r.labels[at]].features, at });
    }
  const all = keys.concat(sites);
  const available = [];
  for (const p of all) {
    const { cmd, at, tags } = p;
    const role = actionRole(cmd.id, last && { id: last.id, at: signature(last) }, at);
    const silent = used.some((e) => same(e.cmd, cmd) && e.effect === 'still' && e.before === grid);
    if (silent) continue;
    const visited = events.filter((e) => same(e.cmd, cmd)).length;
    const known = paid.filter((e) => same(e.cmd, cmd) && e.effect !== 'still');
    const effect = known.some((t) => t.effect === request?.effect);
    const touched = cmd.id === 6 && previous && previous[at] !== grid[at];
    const fit = similarity(tags, request?.features ?? []);
    const score =
      Number(!!known.length) +
      Number(effect) +
      Number(!!touched) -
      visited +
      (mode === 'reverse' ? -1 : mode === 'order' ? 0 : 1) * fit * 3;
    available.push({ cmd, role, score });
  }
  const typed = available.filter((t) => t.role === request?.role);
  const relaxed = available.filter((t) => kind(t.cmd.id) === (request?.role ?? '').replace('repeat-', ''));
  const choices = typed.length ? typed : relaxed.length ? relaxed : available;
  return choices.sort((a, b) => b.score - a.score)[0]?.cmd;
}
export function requestAt(plan, k, mode) {
  const steps = plan.pattern.steps.slice(1);
  if (mode === 'rotated') steps.push(steps.shift());
  if (mode === 'local') return;
  return steps[k % steps.length];
}
