import { scene } from './effect-laws.mjs';

// Ground the relations in the current picture only. Numeric colour labels are
// local variables. Only the predicate names are exposed to cross-world learning.
export function relations(s) {
  const bg = [...s.colors].sort((a, b) => b[1].length - a[1].length)[0][0];
  const parts = [...s.colors].filter(([c]) => c !== bg);
  const facts = new Set();
  for (const [c, sites] of parts) {
    let x = s.w,
      y = s.h,
      r = 0,
      d = 0;
    for (const k of sites) {
      const u = k % s.w,
        v = Math.floor(k / s.w);
      x = Math.min(x, u);
      r = Math.max(r, u);
      y = Math.min(y, v);
      d = Math.max(d, v);
    }
    const w = r - x + 1,
      h = d - y + 1;
    if (sites.length >= 2) {
      if (w * h === sites.length) facts.add('filled/' + c);
      if (w === 1 || h === 1) facts.add('line/' + c);
      if (w > 1 && sites.every((k) => s.pixels[k + x + r - 2 * (k % s.w)] === c)) facts.add('mirrorX/' + c);
      if (h > 1 && sites.every((k) => s.pixels[k + (y + d - 2 * Math.floor(k / s.w)) * s.w] === c))
        facts.add('mirrorY/' + c);
    }
    for (const k of sites) {
      for (const n of [k % s.w === s.w - 1 ? -1 : k + 1, k + s.w]) {
        const v = s.pixels[n];
        if (v != null && v !== bg && v !== c) facts.add('touch/' + Math.min(c, v) + '/' + Math.max(c, v));
      }
    }
    for (const [v, other] of parts)
      if (c < v && sites.length === other.length) facts.add('balance/' + c + '/' + v);
  }
  return { s, bg, facts };
}
export function achieved(goal, snapshot) {
  const [kind, c] = goal.split('/');
  return kind === 'clear' ? !snapshot.s.colors.has(Number(c)) : snapshot.facts.has(goal);
}
export function predictRelations(before, m) {
  if (!m.size) return [];
  const { s } = before,
    pixels = s.pixels.slice();
  for (const [k, v] of m) pixels[k] = v;
  const next = relations(scene(Array.from({ length: s.h }, (_, y) => pixels.slice(y * s.w, (y + 1) * s.w))));
  // A change of the estimated background can create spurious relations.
  if (next.bg !== before.bg) return [];
  const facts = [...next.facts].filter((t) => !before.facts.has(t));
  for (const c of s.colors.keys()) if (!next.s.colors.has(c)) facts.push('clear/' + c);
  return facts.sort();
}
const kinds = ['touch', 'filled', 'clear', 'line', 'mirrorX', 'mirrorY', 'balance'];
export function opportunities(s, options, history, commands) {
  const before = relations(s);
  const sizes = options.filter(Boolean).map((q) => q.best.size);
  const peak = Math.max(...sizes),
    last = history.at(-1),
    prior = history.at(-2);
  const recent = history.slice(-3);
  const rows = options.filter(Boolean).map((q) => {
    const { i, best } = q,
      goals = predictRelations(before, best);
    const t = {
      ...Object.fromEntries(kinds.map((k) => [k, goals.some((g) => g.startsWith(k + '/'))])),
      simultaneous: goals.length > 1,
      point: commands[i].data != null,
      directional: commands[i].id <= 4,
      changed: best.size > 0,
      largest: best.size > 0 && best.size === peak,
      distinct: sizes.filter((n) => n === best.size).length === 1,
      remembered: q.source === 'seen' || q.source === 'history',
      alternatives: q.uncertainty > 0,
      untried: !history.includes(i),
      repeated: i === last,
      returning: prior === i && i !== last,
      afterRun: last != null && last === prior,
      varied: new Set(recent).size >= 3,
    };
    return { i, goals, t, volume: best.size };
  });
  // Two actions can jointly establish a new relation. Require both writes
  // to matter, reject conflicts, and re-check the second step before issuing it.
  const pairs = [];
  for (const [j, a] of rows.entries())
    for (const b of rows.slice(j + 1)) {
      const x = options[a.i].best,
        y = options[b.i].best;
      if (!x.size || !y.size || [...x.keys()].some((k) => y.has(k))) continue;
      const goals = predictRelations(before, new Map([...x, ...y])).filter(
        (g) => !a.goals.includes(g) && !b.goals.includes(g),
      );
      if (goals.length) pairs.push({ a: a.i, b: b.i, goals });
    }
  return { rows, pairs };
}

// Conditions that are already true BEFORE a candidate last command.
export function prepared(origin, now) {
  const a = relations(origin),
    b = relations(now);
  const ready = [...b.facts].filter((f) => !a.facts.has(f));
  for (const c of origin.colors.keys()) if (c !== a.bg && !now.colors.has(c)) ready.push('clear/' + c);
  const flags = Object.fromEntries(kinds.map((k) => ['has_' + k, ready.some((g) => g.startsWith(k + '/'))]));
  return {
    ...flags,
    combined: new Set(ready.map((t) => t.split('/')[0])).size > 1,
    lost: [...a.facts].some((f) => !b.facts.has(f)),
    newColour: [...now.colors.keys()].some((c) => !origin.colors.has(c)),
    identical: origin.pixels.every((v, i) => now.pixels[i] === v),
  };
}
export function withContext(rows, origin, s) {
  const context = prepared(origin, s);
  return rows.map((r) => ({ ...r, t: { ...r.t, ...context } }));
}
