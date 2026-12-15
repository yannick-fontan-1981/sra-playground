import type { NativeRows } from '../logos-engine/v6-native-types.ts';
import { axes, lattices, type HandleGrid, type Surface, type BodyMark } from './handle-observations.ts';
import { tile } from './handle-layers.ts';

// Pixel offsets are relative to the top left of the owner, even outside its cell.
// Keep the visible recess distinct from the coloured extension of another object.
export type Edge = { side: number; relief: boolean; pixels: number[] };
export type Contour = { solid: number[]; edges: Edge[] };
const stride = 256;
const delta = (a: number) => a % 64 || (a / 64) * stride;
const offset = (j: number, d: number) => Math.floor(j / d) * stride + (j % d);
const border = (i: number, d: number) => i === 0 || i === d - 1;
const rim = (i: number, d: number) => border(i % d, d) || border(Math.floor(i / d), d);
function sideOf(p: number[], d: number) {
  const candidates = axes.filter((a) => {
    const depth = (i: number) =>
      a === -1
        ? i % d
        : a === 1
          ? d - 1 - (i % d)
          : a === -64
            ? Math.floor(i / d)
            : d - 1 - Math.floor(i / d);
    return p.some((i) => depth(i) === 0) && p.every((i) => depth(i) < d >> 1);
  });
  if (candidates.length === 1) return candidates[0];
}

export function complementary(a: Contour, b: Contour) {
  return a.edges.flatMap((e) =>
    b.edges
      .filter(
        (f) =>
          f.side === -e.side &&
          f.relief !== e.relief &&
          (e.relief ? e : f).pixels.every((v) => (e.relief ? f : e).pixels.includes(v)),
      )
      .map(() => e),
  );
}

// Sweep all intermediate translations. Two disjoint end positions alone
// cannot prove the absence of a collision. Cache by relative placement.
export function sweep(a: Contour, b: Contour, d: number, distanceLimit = d) {
  const mask = new Set(b.solid);
  const memo = new Map<number, boolean>();
  return (distance: number, dir: number) => {
    const dx = distance % 64,
      near = dx > 32 ? dx - 64 : dx < -32 ? dx + 64 : dx,
      dy = (distance - near) / 64;
    if (Math.abs(near) > 2 || Math.abs(dy) > 2) return false;
    const key = distance * 8 + axes.indexOf(dir);
    if (memo.has(key)) return memo.get(key)!;
    const at = (near + stride * dy) * d;
    for (let i = 1; i <= distanceLimit; i++) {
      const shift = delta(dir) * i - at;
      if (a.solid.some((j) => mask.has(j + shift))) {
        memo.set(key, true);
        return true;
      }
    }
    memo.set(key, false);
    return false;
  };
}

// Working coordinates include protrusions a few pixels beyond the origin.
export function quarterTurn(shape: Contour, d: number): Contour {
  const rotate = (i: number, width: number) => {
    const x = width === d ? i % d : ((((i + width / 2) % width) + width) % width) - width / 2;
    return d - 1 - (i - x) / width + x * width;
  };
  return {
    solid: shape.solid.map((i) => rotate(i, stride)),
    edges: shape.edges.map((e) => ({
      side: Math.abs(e.side) === 1 ? e.side * 64 : -e.side / 64,
      relief: e.relief,
      pixels: e.pixels.map((i) => rotate(i, d)).sort((a, b) => a - b),
    })),
  };
}
export function orientations(shape: Contour, d: number) {
  const result = [shape];
  for (let k = 1; k < 4; k++) result.push(quarterTurn(result[k - 1]!, d));
  return result;
}

// Separate recesses by their openings on the rim. A cut that admits
// two owners or extends past every opening is left unresolved.
function recesses(cut: number[], d: number) {
  if (!cut.length) return [];
  const side = sideOf(cut, d);
  if (side) return [{ side, relief: false, pixels: cut }];
  const result: Edge[] = [];
  const seen = new Set<number>();
  for (const a of axes) {
    const edge = (i: number) =>
      a === 1 ? i % d === d - 1 : a === -1 ? i % d === 0 : a === 64 ? i >= d * d - d : i < d;
    const inward = Math.abs(a) === 1 ? -a : -Math.sign(a) * d;
    const pixels: number[] = [];
    for (const i of cut.filter(edge)) {
      for (let k = 0; k < d >> 1; k++) {
        const j = i + k * inward;
        if (!cut.includes(j)) break;
        if (seen.has(j)) return;
        seen.add(j);
        pixels.push(j);
      }
    }
    if (pixels.length) result.push({ side: a, relief: false, pixels: pixels.sort((x, y) => x - y) });
  }
  if (seen.size === cut.length) return result;
}

function readGrid(rows: NativeRows, g: HandleGrid) {
  const d = g.pitch,
    mid = (d * d) >> 1,
    cells = new Map<number, number[]>(),
    goals: BodyMark[] = [],
    surfaces: Surface[] = [],
    floor: number[] = [];
  for (let y = 0; y < g.rows; y++)
    for (let x = 0; x < g.cols; x++) {
      const at = y * 64 + x,
        p = tile(rows, g, at),
        ink = p[0]!;
      if (p.includes(-1)) return;
      cells.set(at, p);
      if (ink !== g.floor && p.every((v, i) => v === (rim(i, d) ? ink : g.floor))) {
        goals.push({ at, ink });
        floor.push(at);
      }
    }
  const inks = new Set(goals.map((t) => t.ink));
  const bodies: BodyMark[] = [],
    actors: BodyMark[] = [];
  const shapes = new Map<number, Contour>();
  for (const [at, p] of cells) {
    if (floor.includes(at)) continue;
    const ink = p[0]!,
      core = p[mid - 1]!;
    const selected =
      core !== g.floor &&
      !inks.has(core) &&
      p[mid] !== core &&
      p.every(
        (v, i) => i === mid || v === (border(i % d, d) && border(Math.floor(i / d), d) ? g.floor : core),
      );
    const body = inks.has(ink) && p.filter((v) => v === ink).length > mid;
    if (selected || body) {
      const base = selected ? core : ink;
      const solid = p.flatMap((v, i) => (v === base || (selected && i === mid) ? [offset(i, d)] : []));
      const edges: Edge[] = [];
      if (body) {
        const cut = p.flatMap((v, i) => (v !== base ? [i] : []));
        if (cut.length) {
          const parts = recesses(cut, d);
          if (!parts) return;
          edges.push(...parts);
        }
      }
      (selected ? actors : bodies).push({ at, ink: base });
      shapes.set(at, { solid, edges });
      floor.push(at);
      continue;
    }
    if (ink !== g.floor && !inks.has(ink) && p.every((v, i) => !rim(i, d) || v === ink)) {
      const accents = p.filter((v) => v !== ink);
      if (accents.length >= 2 && new Set(accents).size === 1 && accents[0] !== g.floor) {
        surfaces.push({ at, mask: p, pattern: p.map((v) => Number(v !== ink)).join('') });
        floor.push(at);
      }
    }
    if (p.every((v) => v === g.floor)) floor.push(at);
  }
  if (
    actors.length !== 1 ||
    bodies.length !== goals.length ||
    !goals.length ||
    goals
      .map((t) => t.ink)
      .sort()
      .join() !==
      bodies
        .map((t) => t.ink)
        .sort()
        .join()
  )
    return;
  // Bind an unselected peer only by agreement with the selected actor's
  // pigment and silhouette. A missing pocket must be open to the outside.
  const selected = actors[0]!,
    base = shapes.get(selected.at)!;
  for (const [at, p] of cells) {
    if (shapes.has(at) || p[mid] !== selected.ink) continue;
    if (
      !p.every((v, j) =>
        base.solid.includes(offset(j, d)) ? v === selected.ink || v === g.floor : v === g.floor,
      )
    )
      continue;
    const cut = p.flatMap((v, j) => (v !== selected.ink && base.solid.includes(offset(j, d)) ? [j] : []));
    const edges = recesses(cut, d);
    if (!edges || cut.length >= mid) continue;
    actors.push({ at, ink: selected.ink });
    shapes.set(at, { solid: p.flatMap((v, j) => (v === selected.ink ? [offset(j, d)] : [])), edges });
    floor.push(at);
  }
  for (const { at, ink } of [...actors, ...bodies]) {
    const shape = shapes.get(at)!;
    for (const side of axes) {
      const site = at + side,
        p = cells.get(site);
      if (!p || shapes.has(site) || !p.every((v) => v === g.floor || v === ink)) continue;
      const pixels = p.flatMap((v, i) => (v === ink ? [i] : []));
      if (!pixels.length || sideOf(pixels, d) !== -side) continue;
      shape.edges.push({ side, relief: true, pixels });
      shape.solid.push(...pixels.map((i) => offset(i, d) + delta(side) * d));
      floor.push(site);
    }
  }
  const actor = shapes.get(actors[0]!.at)!,
    loads = bodies.map((b) => shapes.get(b.at)!);
  const carriers = actors.map((a) => shapes.get(a.at)!);
  if (!carriers.some((c) => loads.some((b) => complementary(c, b).length))) return;
  return {
    grid: g,
    goals,
    bodies,
    actors,
    active: actors[0]!.at,
    marks: [],
    floor,
    surfaces,
    actor,
    carriers,
    loads,
  };
}
export function readContours(rows: NativeRows) {
  const options = lattices(rows).flatMap((g) => readGrid(rows, g) ?? []);
  if (options.length === 1) return options[0];
}

// A newly exposed protrusion belongs to a carrier only if its former
// recess has filled in and the whole new profile is visible on free floor.
export function invertedGrip(rows: NativeRows, g: HandleGrid, at: number, actor: Contour, ink: number) {
  const d = g.pitch;
  if (actor.edges.length !== 1 || actor.edges[0]!.relief) return;
  const edge = actor.edges[0]!,
    side = edge.side;
  const v = tile(rows, g, at + side);
  const pixels = v.flatMap((x, j) => (x === ink ? [j] : []));
  if (!pixels.length || sideOf(pixels, d) !== -side || v.some((x) => x !== ink && x !== g.floor)) return;
  const solid = [
    ...actor.solid,
    ...edge.pixels.map((j) => offset(j, d)),
    ...pixels.map((j) => offset(j, d) + delta(side) * d),
  ];
  return { solid, edges: [{ side, pixels, relief: true }] };
}

// A mask is a hypothesis. Accept it only if it explains the entire
// newly exposed negative space, including the old interface disappearing.
export function reconfigured(base: Contour, face: number[], ink: number, d: number) {
  const mid = (d * d) >> 1;
  const cut = face.flatMap((v, i) =>
    v !== ink && i !== mid && base.solid.includes(offset(i, d)) ? [i] : [],
  );
  const side = sideOf(cut, d);
  if (!cut.length || !side) return;
  const missing = new Set(cut.map((i) => offset(i, d)));
  const solid = base.solid.filter((i) => !missing.has(i));
  return { solid, edges: [...base.edges, { side, relief: false, pixels: cut }] };
}
