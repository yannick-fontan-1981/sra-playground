import { opening } from './opening-laws.mjs';
import { equal } from './learn-motion.mjs';
import { contrast } from './branch-contrast.mjs';
import { MotionTree } from './motion-tree.mjs';

// Compare structural properties, never absolute palette, coordinates, action number or role name.
function encode(t) {
  const bits = [0, 0];
  const flags = Object.values(t);
  if (flags.length > 64 || flags.some((b) => typeof b !== 'boolean')) throw Error('feature schema');
  flags.forEach((v, i) => {
    if (v) bits[i >> 5] |= 1 << i % 32;
  });
  return bits;
}
function count(x) {
  x -= (x >>> 1) & 0x55555555;
  x = (x & 0x33333333) + ((x >>> 2) & 0x33333333);
  return (((x + (x >>> 4)) & 0xf0f0f0f) * 0x1010101) >>> 24;
}
const kind = (t) => (t.direction ? 0 : t.point ? 1 : 2);
const mode = (a) =>
  [...Map.groupBy(a, (x) => x)].sort((a, b) => b[1].length - a[1].length || a[0] - b[0])[0]?.[0];
export function describe(frame, legal, c) {
  const all = opening(frame, c, legal);
  const tracks = new MotionTree(frame).tracks;
  const cells = [...tracks.values()];
  const lines = all[0]?.t.vertical ? frame[0].map((_, i) => frame.map((r) => r[i])) : frame;
  const spans = [];
  for (const line of lines) {
    let start = 0;
    for (let i = 1; i <= line.length; i++)
      if (line[i] !== line[start]) {
        if (i - start < line.length / 2) spans.push(i - start);
        start = i;
      }
  }
  const grid = mode(spans);
  return all.map(({ role, t, programs }) => {
    const obj = tracks.get(role),
      [x, y, r, b] = obj.bbox;
    const w = r - x + 1,
      h = b - y + 1;
    const unit = programs.unit;
    const extra = {};
    if (unit) {
      for (const [name, n] of [
        ['grid', grid],
        ['inset', Math.max(w, h) + 2],
        ['inner', Math.max(w, h) - 1],
      ]) {
        if (!n) continue;
        const [dx, dy] = unit.map((z) => z * n);
        if (x + dx >= 0 && r + dx < frame[0].length && y + dy >= 0 && b + dy < frame.length)
          extra[name] = [dx, dy];
      }
    }
    if (!t.direction) {
      for (const [axis, span] of [w, h].entries())
        for (const sign of [-1, 1]) {
          for (const [name, n] of Object.entries({ pixel: 1, span, grid })) {
            if (!n) continue;
            const [dx, dy] = axis ? [0, sign * n] : [sign * n, 0];
            if (x + dx >= 0 && r + dx < frame[0].length && y + dy >= 0 && b + dy < frame.length)
              extra[[axis, sign, name].join('/')] = [dx, dy];
          }
        }
    }
    const shape = JSON.stringify(obj.mask);
    const flags = {
      ...t,
      repeatShape: cells.some((q) => q !== obj && JSON.stringify(q.mask) === shape),
      atScale: grid === Math.max(w, h),
      aboveScale: Math.max(w, h) > grid,
      compact: w * h <= 16,
      large: w * h >= 64,
      uniformPitch: grid > 1,
      veryFew: cells.length <= 2,
      isolated: cells.every((q) => q === obj || q.color !== obj.color),
      inside: x > 0 && y > 0 && r < frame[0].length - 1 && b < frame.length - 1,
    };
    return { role, bits: encode(flags), kind: kind(t), programs: { ...programs, ...extra }, t };
  });
}
export function buildLibrary(scenes) {
  const memory = [[], [], []];
  for (const s of scenes)
    for (const [i, r] of s.rows.entries()) {
      for (const q of describe(s.frame, s.legal, r.c)) {
        const e = contrast(s.rows, i, q.role);
        if (!e) continue;
        const laws = e.specific ? Object.keys(q.programs).filter((k) => equal(q.programs[k], e.v)) : [];
        memory[q.kind].push({ bits: q.bits, f: s.fold, scene: s.scene, specific: e.specific, laws });
      }
    }
  return memory;
}
export function infer(q, library, fold, scene) {
  if ('actual' in q || fold == null || !scene) throw Error('invalid context');
  const byFamily = new Map();
  for (const e of library[q.kind]) {
    if (e.f === fold || scene === e.scene) continue;
    const d = count(q.bits[0] ^ e.bits[0]) + count(q.bits[1] ^ e.bits[1]);
    const old = byFamily.get(e.f);
    if (!old || d < old.d) byFamily.set(e.f, { d, rows: [e] });
    else if (d === old.d) old.rows.push(e);
  }
  // Each family shares a single vote across equally near contexts.
  let total = 0,
    actor = 0;
  const votes = new Map();
  const nearest = [...byFamily.values()].sort((a, b) => a.d - b.d);
  const cutoff = Math.min(12, nearest[6]?.d ?? 12);
  for (const { rows, d } of nearest) {
    if (d > cutoff) break;
    const weight = 2 ** -d;
    total += weight;
    for (const e of rows) {
      if (!e.specific) continue;
      actor += weight / rows.length;
      const results = new Map();
      for (const name of e.laws) {
        const v = q.programs[name];
        if (v) results.set(v.join(), { v, name });
      }
      for (const [key, r] of results) {
        const choice = votes.get(key) ?? { ...r, score: 0, donors: new Set() };
        choice.score += weight / rows.length / results.size;
        choice.donors.add(e.f);
        votes.set(key, choice);
      }
    }
  }
  const best = [...votes.values()].sort((a, b) => b.score - a.score)[0];
  if (!best) return null;
  return {
    role: q.role,
    v: best.v,
    law: best.name,
    p: best.score / total,
    actor: actor / total,
    donors: [...best.donors],
  };
}
export function nominateContrast(roles, library, fold, scene) {
  const picks = roles.map((q) => infer(q, library, fold, scene)).filter(Boolean);
  return picks.sort((a, b) => b.p - a.p || b.actor - a.actor)[0] ?? null;
}
