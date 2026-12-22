import { describe } from './contrast-analogy.mjs';
import { contrast } from './branch-contrast.mjs';
import { equal } from './learn-motion.mjs';
import { moves } from './observable-properties.mjs';
import { induce, inspect } from './applicability.mjs';
import { MotionTree } from './motion-tree.mjs';

// Geometry from all available directions is visible before acting. Do
// not infer freedom of movement from the test response.
const axis = [null, [0, -1], [0, 1], [-1, 0], [1, 0]];
export function profiles(frame, legal, commands) {
  const descriptions = commands.map((c) => describe(frame, legal, c));
  const parts = new MotionTree(frame).tracks;
  const all = [...parts.values()];
  const context = new Map();
  for (const [role, obj] of parts) {
    const views = descriptions.flatMap((a) => a.filter((r) => r.role === role && r.t.direction));
    const clear = views.filter((r) => r.t.clear).length;
    const [x, y, r, b] = obj.bbox,
      w = r - x + 1,
      h = b - y + 1;
    const peers = all.filter((o) => o !== obj);
    const center = (p, k) => p.bbox[k] + p.bbox[k + 2];
    const distances = peers.map((p) => [0, 1].map((k) => Math.abs(center(obj, k) - center(p, k)) / 2));
    const aligned = distances.filter((d) => d.includes(0));
    const gaps = aligned
      .map((d) => Math.max(...d))
      .filter((v) => v > 0 && Number.isInteger(v))
      .sort((a, b) => a - b);
    const diff = peers.filter((p) => p.color === obj.color);
    context.set(role, {
      limits: [
        [-x, -y],
        [frame[0].length - r - 1, frame.length - b - 1],
      ],
      gaps,
      flags: {
        hasFree: clear > 0,
        severalFree: clear >= 2,
        allFree: clear > 0 && clear === views.length,
        singleInk: !diff.length,
        duplicateInk: diff.length === 1,
        fewPixels: obj.area <= 4,
        smallBox: Math.max(w, h) <= 4,
        compact: Math.min(w, h) > 1,
        hollowFrame: obj.area < w * h && obj.area >= (w * h) / 2,
        minority: peers.filter((p) => p.area < obj.area).length <= 1,
        nextTo: !!gaps.length && gaps[0] <= Math.max(w, h) + 1,
        regularLine: gaps.length >= 2 && gaps[0] === gaps[1],
        lattice: gaps.length >= 2 && gaps.every((g) => g % gaps[0] === 0),
        sameArea: peers.some((p) => p.area === obj.area),
        isolatedAxes: !aligned.length,
      },
    });
  }
  return descriptions.map((list, i) =>
    list.map((original) => {
      const { role, t, programs } = original;
      const { flags, limits, gaps } = context.get(role);
      const u = axis[commands[i].id];
      const candidates = { ...programs };
      if (u && gaps.length) {
        for (const [name, n] of [
          ['nearest', gaps[0]],
          ['midpoint', gaps[0] / 2],
        ]) {
          const v = u.map((z) => z * n);
          if (v.every((z, k) => Number.isInteger(z) && z >= limits[0][k] && z <= limits[1][k]))
            candidates[name] = v;
        }
      }
      return { role, original, t: { ...t, ...flags }, programs: candidates, limits };
    }),
  );
}
const vocabulary = [
  'unit',
  'extent',
  'short',
  'wide',
  'pitch',
  'stride',
  'grid',
  'gap',
  'reverse',
  'adjacent',
  'pointer',
  'inset',
  'inner',
  'nearest',
  'midpoint',
];
function alternatives(q) {
  const choices = new Map();
  for (const [name, v] of Object.entries(q.programs)) {
    if (!choices.has(v.join())) choices.set(v.join(), { v, names: [] });
    choices.get(v.join()).names.push(name);
  }
  return [...choices.values()].map(({ v, names }) => {
    const flags = Object.fromEntries(vocabulary.map((k) => ['via/' + k, names.includes(k)]));
    const amp = Math.max(...v.map(Math.abs));
    return {
      v,
      names,
      t: {
        ...q.t,
        ...flags,
        shortStep: amp <= 2,
        medium: amp >= 3 && amp <= 6,
        agreement: names.length >= 2,
        strong: names.length >= 4,
      },
    };
  });
}
export function trainingScenes(s) {
  const candidates = profiles(
    s.frame,
    s.legal,
    s.rows.map((r) => r.c),
  );
  const actors = [],
    scale = [];
  let ref = 0;
  for (const [i, roles] of candidates.entries())
    for (const q of roles) {
      const e = contrast(s.rows, i, q.role);
      if (!e) continue;
      const base = { f: s.fold, ref: [s.fold, ref++] };
      actors.push({ ...base, t: q.t, y: e.specific ? 1 : 2, w: 1 });
      if (!e.specific) continue;
      const options = alternatives(q);
      for (const o of options) scale.push({ ...base, t: o.t, y: equal(e.v, o.v) ? 1 : 2, w: 1 });
    }
  return { actors, scale };
}
export function learnRoles(groups) {
  function fit(k) {
    const model = induce(
      groups.flatMap((g) => g[k]),
      { depth: 7, budget: 16384 },
    );
    if (model.interrupted) throw Error('incomplete induction');
    return model.tree;
  }
  return { actors: fit('actors'), scale: fit('scale') };
}
export function rankRoles(roles, model) {
  return roles
    .map((q) => {
      if ('actual' in q) throw Error('future');
      const a = inspect(model.actors, q.t);
      const options = alternatives(q)
        .map((o) => ({ v: o.v, laws: o.names, p: inspect(model.scale, o.t).p }))
        .sort((a, b) => b.p - a.p);
      return {
        role: q.role,
        p: a.p,
        v: options[0]?.v ?? null,
        second: options[1]?.v ?? null,
        reason: options[0]?.laws ?? [],
        scale: options[0]?.p ?? 0,
        support: a.support,
      };
    })
    .sort((a, b) => b.p - a.p || b.scale - a.scale);
}
// Learn the rotation/scale of a response from two other actions. A
// shared drift is not evidence. A coupled group remains ambiguous.
export function calibrated(ranked, roles, c, observations) {
  const target = axis[c.id];
  if (!target || observations.length !== 2) return null;
  const choices = [];
  for (const r of ranked) {
    const pair = observations.map((row) => row.actual?.[r.role]);
    if (!pair.every(Boolean) || equal(...pair)) continue;
    const transforms = [];
    for (const [i, v] of pair.entries()) {
      const base = axis[observations[i].c.id];
      if (!base || !moves(v)) continue;
      const [a, b] = base,
        [x, y] = v,
        [u, w] = target;
      const dot = a * x + b * y,
        cross = a * y - b * x;
      transforms.push([dot * u - cross * w, dot * w + cross * u]);
    }
    if (!transforms.length || transforms.some((v) => !equal(v, transforms[0]))) continue;
    const v = transforms[0],
      q = roles.find((q) => q.role === r.role);
    if (v.some((z, k) => z < q.limits[0][k] || z > q.limits[1][k])) continue;
    const shared = roles.some(
      (h) =>
        h.role !== r.role &&
        observations.every((o, k) => o.actual?.[h.role] && equal(o.actual[h.role], pair[k])),
    );
    choices.push({ role: r.role, v, shared, n: transforms.length, p: r.p });
  }
  return choices.sort((a, b) => b.n - a.n || Number(a.shared) - Number(b.shared) || b.p - a.p)[0] ?? null;
}
