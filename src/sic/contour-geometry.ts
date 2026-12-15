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
export function sweep(a: Contour, b: Contour, d: number) {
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
    for (let i = 1; i <= d; i++) {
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
          const side = sideOf(cut, d);
          if (!side) return;
          edges.push({ side, relief: false, pixels: cut });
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
  if (!loads.some((b) => complementary(actor, b).length)) return;
  return { grid: g, goals, bodies, actors, active: actors[0]!.at, marks: [], floor, surfaces, actor, loads };
}
export function readContours(rows: NativeRows) {
  const options = lattices(rows).flatMap((g) => readGrid(rows, g) ?? []);
  if (options.length === 1) return options[0];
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
