import { scene, edits, signedContrast, shift } from './effect-laws.mjs';
import { commonEffects } from './effect-synthesis.mjs';

export function basis(block) {
  const origin = scene(block.origin.frame);
  const writes = block.results.map((r) => (r?.comparable ? edits(origin, scene(r.frame)) : null));
  const common = commonEffects(writes);
  const specific = writes.map((m) => m && new Map([...m].filter(([i]) => !common.has(i))));
  return { origin, writes, specific, common, lead: block.lead, digest: block.origin.digest };
}
export function context(blocks, state, history) {
  const [a, b] = blocks;
  if (!b) return a;
  return (history.length === 1 && b.lead === history[0]) || (b.digest === state && a.digest !== state)
    ? b
    : a;
}
function translate(source, s, m, d) {
  const out = new Map(),
    [dx, dy] = d;
  for (const [i, v] of m) {
    const x = (i % s.w) + dx,
      y = Math.floor(i / s.w) + dy;
    if (x < 0 || y < 0 || x >= s.w || y >= s.h) continue;
    const j = x + y * s.w;
    if (source.pixels[i] === s.pixels[j]) out.set(j, v);
  }
  return out;
}
// Rank anchors by the fraction of their old footprint participating in
// the contrast. Avoid treating a large static background as the actor.
export function displacement(a, s, sites) {
  const count = new Map();
  for (const i of sites) {
    const c = a.pixels[i];
    count.set(c, (count.get(c) ?? 0) + 1);
  }
  const anchors = [...count]
    .flatMap(([c, n]) => {
      const d = shift(a, s, c);
      return d ? [{ d, score: n / a.colors.get(c).length, n }] : [];
    })
    .sort((x, y) => y.score - x.score || y.n - x.n);
  const best = anchors[0];
  if (
    !best ||
    anchors.some(
      (t) => t.score === best.score && t.n === best.n && (t.d[0] !== best.d[0] || t.d[1] !== best.d[1]),
    )
  )
    return [0, 0];
  return best.d;
}
export function project(block, s, idx, transport = true) {
  const m = block.specific[idx];
  if (!m || !m.size) return new Map();
  return translate(block.origin, s, m, transport ? displacement(block.origin, s, m.keys()) : [0, 0]);
}
// Learn directly on the paired difference. A common write never enters
// the anchor search, even if that write moves a prominent reference.
export function compareActions(block, s, i, j) {
  const a = block.specific[i],
    b = block.specific[j];
  if (!a || !b) return null;
  const mask = signedContrast(a, b, block.origin);
  const vector = displacement(block.origin, s, mask.keys());
  const direct = translate(block.origin, s, mask, vector);
  const separate = signedContrast(project(block, s, i), project(block, s, j), s);
  const fixed = translate(block.origin, s, mask, [0, 0]);
  return { direct, separate, fixed };
}
