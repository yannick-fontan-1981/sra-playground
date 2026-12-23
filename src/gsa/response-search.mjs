import { actionRole, affordances, regions, flatten } from './interaction-evidence.mjs';
import { peerChoices } from './peer-binding.mjs';
export const position = (c) => (c.id === 6 ? 64 * c.data.y + c.data.x : undefined);
export const identity = (c) => position(c) ?? -c.id;
export function models(source, ids, arm) {
  if (arm === 'local') return [];
  const menu = affordances(ids);
  return source.map((t) => ({
    ...t,
    score: t.menu === menu ? 2 : t.menu.split('/').filter((v, i) => v === menu.split('/')[i]).length * 0.35,
    steps:
      arm === 'scramble'
        ? t.steps.map((s, i) => ({ ...t.steps[(i + 1) % t.steps.length], effect: s.effect }))
        : t.steps,
  }));
}
// Incremental alignment. An unexpected outcome discounts that continuation;
// a long lesson does not receive multiple votes for one step.
export function advance(pick, actual) {
  return pick.fits.flatMap(({ m, bonus }) => {
    const [first, ...steps] = m.steps;
    if (!steps.length) return [];
    return [{ ...m, steps, score: m.score + bonus + (first.effect === actual ? 1 : -2) }];
  });
}
export function agenda(frame, ids, previous, path, active, paid, focused = false) {
  const grid = flatten(frame),
    last = path.at(-1),
    parts = regions(grid);
  const commands = ids
    .filter((i) => i > 0 && i < 6)
    .map((id) => ({ cmd: { id, data: null }, relation: 0, size: 0, tags: [] }));
  if (ids.includes(6)) {
    const peers = peerChoices(frame, previous, grid);
    const unique = new Map(peers.map((p) => [identity(p.cmd), p]));
    for (const p of parts.parts)
      if (p.area <= 512 && !unique.has(p.at))
        unique.set(p.at, {
          cmd: { id: 6, data: { x: p.at % 64, y: p.at >> 6 } },
          size: p.area,
          relation: Number(!!previous && previous[p.at] !== grid[p.at]),
          tags: p.features,
        });
    if (focused)
      for (const e of paid)
        if (e.cmd.id === 6 && !unique.has(position(e.cmd))) {
          const at = position(e.cmd),
            part = parts.parts[parts.labels[at]];
          unique.set(at, { cmd: e.cmd, size: part.area, relation: 0, tags: part.features });
        }
    commands.push(...unique.values());
  }
  return commands
    .map((p) => {
      const role = actionRole(p.cmd.id, last && { id: last.id, at: position(last) }, position(p.cmd));
      const evidence = paid.filter((e) => e.before === grid && identity(e.cmd) === identity(p.cmd));
      const known = evidence.some((e) => e.effect !== 'still');
      const fits = active
        .filter((m) => m.steps[0].role === role)
        .map((m) => {
          const a = m.steps[0],
            tags = a.features.length
              ? a.features.filter((t) => p.tags.includes(t)).length / a.features.length
              : 0;
          const bonus = tags + (evidence.some((e) => e.effect === a.effect) ? 1 : 0);
          return {
            m,
            bonus,
            value: (m.score + bonus) / (1 + path.length * 0.5) + 1 + (focused ? 2 : 1) / m.steps.length,
          };
        })
        .sort((a, b) => b.value - a.value);
      const rank =
        (fits[0]?.value ?? 0) +
        Number(known) * (focused ? 3 : 0.6) -
        Number(evidence.length > 0 && !known) * 5 +
        Math.log2(1 + p.size) * 0.055 +
        p.relation * 0.15 -
        Number(last && identity(last) === identity(p.cmd)) * 0.15;
      return { cmd: p.cmd, role, fits, rank, source: fits[0]?.m.fold, expect: fits[0]?.m.steps[0].effect };
    })
    .sort((a, b) => b.rank - a.rank);
}
// Every retry pays the complete prefix. Only expanded nodes can contribute
// alternatives. No simulator calls or target code in the frontier policy.
export function choose(frontier, remaining, focused = false) {
  let best;
  for (const node of frontier) {
    if (node.path.length >= remaining || !node.offers.length) continue;
    const p = node.offers[0],
      visits = node.counts.get(p.role) ?? 0;
    const fair = focused
      ? Math.log2(1 + node.used) + Math.log2(1 + visits) - Math.min(node.path.length, 2)
      : 0;
    const value =
      p.rank - fair - 0.48 * node.path.length - 0.7 * Math.log2(1 + visits) - 0.28 * Math.log2(1 + node.used);
    if (!best || value > best.value) best = { p, node, value };
  }
  if (!best) return;
  const { p, node } = best;
  node.offers.shift();
  node.used++;
  node.counts.set(p.role, 1 + (node.counts.get(p.role) ?? 0));
  return best;
}
// Re-enter a demonstrated procedure at its penultimate effect. Require
// the same role and response. A different starting context is admissible.
export function endings(library, role, effect) {
  return library.flatMap((m) => {
    const a = m.steps.at(-2),
      b = m.steps.at(-1);
    if (!a || b.effect !== 'credit' || a.role !== role || a.effect !== effect) return [];
    return [{ ...m, steps: [b], score: m.score + 2 }];
  });
}
