import { axes, onGrid, handlePoint, type HandleScene, type Surface } from './handle-observations.ts';
import type { NativeRows } from '../logos-engine/v6-native-types.ts';
import type { HandleStudy, Pose, Contact } from './handle-study.ts';
type Prior = Pick<HandleStudy, 'known' | 'changes' | 'interact'>;
type Grid = HandleScene['grid'];

// A held tip may be in front of a station. Learn its foreground from
// contact away from the station before interpreting a missing segment.
type Pigment = { ink: number; source: string };
type Tints = Record<string, Pigment | null>;
const shapeKey = (t: Contact) => t.index + ':' + t.pattern;
export function observeGrip(m: HandleStudy, p: Pose, rows: NativeRows, source: string) {
  const table: Tints = (m.access!.tints ??= {});
  for (const t of m.marks) {
    const at = p.bodies[t.index]! + t.direction;
    if (!p.actors.includes(at) || m.surfaces.some((s) => s.at === at)) continue;
    const v = tile(rows, m.grid, at),
      tip = patternPixels(t.pattern, m.grid.pitch, t.direction);
    const ink = v[tip[0]!]!;
    if (
      tip.length < 2 ||
      ink < 0 ||
      ink === m.ink ||
      ink === m.grid.floor ||
      ink === m.colors[t.index] ||
      !tip.every((j) => v[j] === ink)
    )
      continue;
    const key = shapeKey(t),
      seen = table[key];
    if (seen === undefined) table[key] = { ink, source };
    else if (seen && seen.ink !== ink) table[key] = null;
  }
}
export function readStation(m: HandleStudy, p: Pose, rows: NativeRows, surface: Surface) {
  const seen = tile(rows, m.grid, surface.at);
  const { mask, pattern } = surface;
  const marks = m.marks.filter(
    (t) => p.actors.includes(surface.at) && p.bodies[t.index]! + t.direction === surface.at,
  );
  if (mask.every((v, j) => pattern[j] !== '1' || seen[j] === v)) return { evidence: [] as string[] };
  if (marks.length !== 1) return;
  const grip = marks[0]!,
    prior = m.access!.tints?.[shapeKey(grip)];
  if (!prior) return;
  const tip = patternPixels(grip.pattern, m.grid.pitch, grip.direction);
  if (!tip.every((j) => seen[j] === prior.ink) || !tip.some((j) => pattern[j] === '0')) return;
  const stencil = mask.flatMap((_, j) => (pattern[j] === '1' ? [j] : []));
  const altered = stencil.filter((j) => mask[j] !== seen[j]);
  if (altered.length * 2 > stencil.length || altered.some((j) => !tip.includes(j))) return;
  if (tip.some((j) => pattern[j] === '1' && !altered.includes(j))) return;
  return { evidence: [prior.source] };
}

export function tile(rows: NativeRows, g: Grid, n: number) {
  const [x, y] = handlePoint(g, n),
    r = g.pitch >> 1;
  return Array.from(
    { length: g.pitch ** 2 },
    (_, i) => rows[y - r + Math.floor(i / g.pitch)]?.[x - r + (i % g.pitch)] ?? -1,
  );
}
export function patternPixels(pattern: string, d: number, side: number) {
  const mid = d >> 1;
  return pattern.split('/').flatMap((line, h) =>
    line
      .split(',')
      .filter(Boolean)
      .map(Number)
      .map((k) =>
        side === 64
          ? h * d + mid + k
          : side === -64
            ? (d - 1 - h) * d + mid + k
            : side === 1
              ? (mid + k) * d + h
              : (mid + k) * d + d - 1 - h,
      ),
  );
}
const edge = (i: number, d: number) => i % d === 0 || i % d === d - 1 || i < d || i >= d * (d - 1);
export function templates(m: Prior) {
  return [...new Set(Object.keys(m.known).map((k) => k.split(':')[0]!))];
}

// Resolve a contact superposed on an outline or a known stencil only when
// the whole exposed pattern has one decomposition. Keep inferred layers
// separate from facts measured by the DRM.
export function layers(s: HandleScene, rows: NativeRows, prior: Prior) {
  const loaded = s.surfaces.filter((t) => s.bodies.some((b) => b.at === t.at));
  if (loaded.length < 2 || !loaded.some((t) => prior.changes[t.pattern]?.turn)) return;
  const d = s.grid.pitch,
    goals = [...s.goals],
    surfaces = [...s.surfaces],
    hidden: Contact[] = [];
  const markers = new Set(loaded.flatMap((t) => t.mask.filter((_, i) => t.pattern[i] === '1')));
  const patterns = templates(prior);
  for (const [index, b] of s.bodies.entries())
    for (const direction of axes) {
      const n = b.at + direction;
      if (
        !onGrid(s.grid, n) ||
        s.actors.some((a) => a.at === n) ||
        s.bodies.some((a) => a.at === n) ||
        s.marks.some((t) => t.site === n) ||
        s.surfaces.some((t) => t.at === n)
      )
        continue;
      const p = tile(rows, s.grid, n),
        base = p[0]!;
      if (base === s.grid.floor || !p.every((x, i) => !edge(i, d) || x === base || x === b.ink)) continue;
      const fits: { pattern: string; surface?: Surface }[] = [];
      for (const pattern of patterns) {
        const tip = patternPixels(pattern, d, direction);
        if (!tip.some((i) => p[i] === b.ink && !edge(i, d))) continue;
        if (
          base === b.ink &&
          p.every((x, i) => x === (edge(i, d) || tip.includes(i) ? b.ink : s.grid.floor))
        ) {
          fits.push({ pattern });
          continue;
        }
        if (base === b.ink || s.bodies.some((a) => a.ink === base)) continue;
        for (const shape of Object.keys(prior.changes))
          for (const marker of markers) {
            const mask = Array.from(shape, (v) => (v === '1' ? marker : base));
            if (
              mask.length === p.length &&
              p.every((x, i) => x === (shape[i] === '1' ? marker : tip.includes(i) ? b.ink : base))
            )
              fits.push({ pattern, surface: { at: n, mask, pattern: shape } });
          }
      }
      if (fits.length !== 1) continue;
      const fit = fits[0]!;
      if (fit.surface) surfaces.push(fit.surface);
      else if (!goals.some((g) => g.at === n)) goals.push({ at: n, ink: base });
      hidden.push({ index, direction, pattern: fit.pattern });
    }
  return { goals, surfaces, hidden };
}

// Visible change near a mount. The input and the colour of the object have
// already been rebound. Covered, non-unique additions remain unresolved.
export function additions(m: HandleStudy, first: NativeRows, last: NativeRows, index: number) {
  const at = m.pose.bodies[index]!,
    ink = m.colors[index]!;
  const found: Contact[] = [];
  for (const direction of axes) {
    const n = at + direction;
    if (
      !onGrid(m.grid, n) ||
      m.pose.actors.includes(n) ||
      m.marks.some((t) => t.index === index && t.direction === direction)
    )
      continue;
    const left = tile(first, m.grid, n),
      right = tile(last, m.grid, n);
    const delta = right.flatMap((v, i) => (left[i] !== v ? [i] : []));
    if (!delta.length || delta.some((i) => right[i] !== ink)) continue;
    const options = templates(m).filter((pattern) => {
      const surface = m.surfaces.find((s) => s.at === n && s.mask.every((v, j) => v === left[j]));
      const pixels = patternPixels(pattern, m.grid.pitch, direction).filter(
        (j) => surface?.pattern[j] !== '1',
      );
      return pixels.length === delta.length && pixels.every((i) => delta.includes(i));
    });
    if (options.length === 1) found.push({ index, direction, pattern: options[0]! });
  }
  return found;
}
export function observedPose(m: HandleStudy, p: Pose, rows: NativeRows) {
  const d = m.grid.pitch,
    mid = (d * d - 1) / 2;
  return (
    p.bodies.every((n, i) => {
      const t = tile(rows, m.grid, n);
      return t.every((x, j) => !edge(j, d) || x === m.colors[i]);
    }) &&
    p.actors.every((n, i) => {
      const t = tile(rows, m.grid, n);
      const surface = m.surfaces.find((s) => s.at === n);
      return (
        t.filter((x) => x === m.ink).length >= d &&
        (surface?.pattern[mid] === '1' || (t[mid] !== m.ink) === (i === p.active))
      );
    })
  );
}
