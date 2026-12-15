import { attributeMark } from './inner-voice-ownership.ts';
import type { NativeRows } from '../logos-engine/v6-native-types.ts';
import { observeHandle, type HandleFact, type HandlePolicy } from '../logos-engine/v6-handle.ts';

export type HandleGrid = { pitch: number; x: number; y: number; floor: number; cols: number; rows: number };
export type BodyMark = { at: number; ink: number };
export type Surface = { at: number; pattern: string; mask: number[]; concealed?: number; fixed?: string };
export type Attachment = {
  body: number;
  site: number;
  direction: number;
  pattern: string;
  covered: boolean;
  claim: HandleFact;
};
export type HandleScene = {
  grid: HandleGrid;
  bodies: BodyMark[];
  goals: BodyMark[];
  actors: BodyMark[];
  active: number;
  marks: Attachment[];
  floor: number[];
  surfaces: Surface[];
};
export const axes = [-64, 64, -1, 1];
export const handlePoint = (g: HandleGrid, at: number) =>
  [g.x + (at % 64) * g.pitch + (g.pitch >> 1), g.y + (at >> 6) * g.pitch + (g.pitch >> 1)] as const;
export const onGrid = (g: HandleGrid, n: number) => n >= 0 && n % 64 < g.cols && n >> 6 < g.rows;
function pixels(rows: NativeRows, g: HandleGrid, n: number) {
  const [cx, cy] = handlePoint(g, n),
    r = g.pitch >> 1;
  const result: number[] = [];
  for (let y = cy - r; y <= cy + r; y++)
    for (let x = cx - r; x <= cx + r; x++) {
      const v = rows[y]?.[x];
      if (v === undefined) return;
      result.push(v);
    }
  return result;
}
const edge = (i: number, d: number) => i % d === 0 || i % d === d - 1 || i < d || i >= d * (d - 1);
const ring = (p: number[], d: number, ink: number, floor: number) =>
  ink !== floor && p.every((v, i) => v === (edge(i, d) ? ink : floor));
// Repeated outlines with a common interior give a candidate lattice.
// Keep the hypotheses separate until the same grid also explains filled bodies.
export function lattices(rows: NativeRows, minimum = 2) {
  const options = new Map<string, { grid: HandleGrid; count: number }>();
  const width = rows[0]?.length ?? 0;
  for (let y = 0; y < rows.length - 2; y++)
    for (let x = 0; x < width - 2; x++) {
      const a = rows[y]![x]!,
        b = rows[y + 1]![x + 1]!;
      if (a === b || rows[y]![x + 1] !== a || rows[y + 1]![x] !== a) continue;
      let d = 2;
      while (x + d < width && rows[y + 1]![x + d] === b) d++;
      d++;
      if (d < 3 || d % 2 === 0 || y + d > rows.length || x + d > width) continue;
      const ox = x % d,
        oy = y % d;
      const grid = {
        pitch: d,
        x: ox,
        y: oy,
        floor: b,
        cols: Math.floor((width - ox) / d),
        rows: Math.floor((rows.length - oy) / d),
      };
      const cell = pixels(rows, grid, (x - ox) / d + 64 * ((y - oy) / d))!;
      if (!ring(cell, d, a, b)) continue;
      const key = [ox, oy, d, b].join();
      const prior = options.get(key) ?? { grid, count: 0 };
      prior.count++;
      options.set(key, prior);
    }
  return [...options.values()].filter((t) => t.count >= minimum).map((t) => t.grid);
}
// Rows of the appendage, viewed from the edge touching the body.
function profile(p: number[], d: number, direction: number, background: number) {
  const dense: number[][] = [];
  for (let depth = 0; depth < d >> 1; depth++) {
    const offsets: number[] = [];
    for (let i = 0; i < d; i++) {
      const at =
        direction === 64
          ? depth * d + i
          : direction === -64
            ? (d - 1 - depth) * d + i
            : direction === 1
              ? i * d + depth
              : i * d + d - 1 - depth;
      if (p[at] !== background) offsets.push(i - (d >> 1));
    }
    dense.push(offsets);
  }
  return dense;
}
function scan(
  grid: HandleGrid,
  rows: NativeRows,
  source: string,
  policy: HandlePolicy,
  known?: BodyMark[],
  remembered?: Surface[],
  templates: string[] = [],
  attached: Surface[] = [],
) {
  const tiles = new Map<number, number[]>(),
    goals: BodyMark[] = [],
    actors: BodyMark[] = [],
    floor: number[] = [];
  const d = grid.pitch,
    mid = (d * d - 1) / 2;
  for (let y = 0; y < grid.rows; y++)
    for (let x = 0; x < grid.cols; x++) {
      const at = x + 64 * y,
        p = pixels(rows, grid, at);
      if (!p) return;
      tiles.set(at, p);
      if (ring(p, d, p[0]!, grid.floor)) goals.push({ at, ink: p[0]! });
    }
  if (known) goals.splice(0, goals.length, ...known);
  const inks = new Set(goals.map((g) => g.ink));
  const surfaces: Surface[] = remembered ?? [];
  if (!remembered)
    for (const [at, p] of tiles) {
      const base = p[0]!;
      if (base === grid.floor || p.some((v, i) => edge(i, d) && v !== base)) continue;
      const contrast = p.filter((v) => v !== base);
      if (
        contrast.length < 2 ||
        contrast.length >= mid ||
        new Set(contrast).size !== 1 ||
        contrast[0] === grid.floor
      )
        continue;
      const mask = p.map((v) => Number(v !== base));
      surfaces.push({ at, pattern: mask.join(''), mask: p, ...(inks.has(base) ? { concealed: base } : {}) });
    }
  // A patterned interior may belong to the piece or show through from a
  // covered tile. Use the other exposed tiles to hypothesize the backing.
  if (!remembered)
    for (const t of surfaces) {
      if (t.concealed === undefined) continue;
      const grounds = new Set(surfaces.filter((u) => u.concealed === undefined).map((u) => u.mask[0]!));
      if (grounds.size === 1) {
        const ground = [...grounds][0]!;
        t.mask = t.mask.map((v) => (v === t.concealed ? ground : v));
      }
    }
  const bodies: BodyMark[] = [];
  const selected: number[] = [],
    obscured: number[] = [];
  for (const [at, p] of tiles) {
    const surface = surfaces.find((t) => t.at === at);
    if (surface && !inks.has(p[0]!) && p.every((v, i) => v === surface.mask[i])) {
      floor.push(at);
      continue;
    }
    if (
      inks.has(p[0]!) &&
      (p.every((v) => v === p[0]) ||
        [...surfaces, ...attached].some(
          (t) =>
            (t === surface || t.concealed === p[0]) &&
            p.every((v, i) => v === (t.pattern[i] === '0' ? p[0] : t.mask[i])),
        ) ||
        (known?.some((g) => g.at === at && g.ink === p[0]) &&
          p[mid] !== grid.floor &&
          ring(p, d, p[0]!, p[mid]!)))
    ) {
      bodies.push({ at, ink: p[0]! });
      continue;
    }
    if (p.every((v) => v === grid.floor) || goals.some((g) => g.at === at && ring(p, d, g.ink, grid.floor))) {
      floor.push(at);
      continue;
    }
    const counts = new Map<number, number>();
    p.forEach((v) => counts.set(v, (counts.get(v) ?? 0) + 1));
    const shared =
      known && [1, 64].some((d) => [-d, d].every((delta) => inks.has(tiles.get(at + delta)?.[0] ?? -1)));
    const visible = [...counts].sort((a, b) => b[1] - a[1]);
    const majority =
      [...counts].find(([, n]) => n > (d * d) / 2)?.[0] ??
      (shared && visible[0]![1] > (visible[1]?.[1] ?? 0) && visible[0]![1] >= d
        ? visible[0]![0]
        : undefined) ??
      (surface ? [...counts].find(([v, n]) => !surface.mask.includes(v) && n >= d)?.[0] : undefined);
    if (majority === undefined || majority === grid.floor || inks.has(majority) || counts.size < 2) continue;
    if ([0, d - 1, d * d - d, d * d - 1].every((i) => p[i] === majority)) continue;
    if (surface && surface.mask[mid] !== surface.mask[0] && p[mid] === surface.mask[mid]) obscured.push(at);
    else if (p[mid] !== majority && (surface || counts.get(p[mid]!) === 1)) selected.push(at);
    actors.push({ at, ink: majority });
  }
  if (!selected.length && obscured.length === 1) selected.push(obscured[0]!);
  if (!bodies.length || selected.length !== 1) return;
  const active = selected[0]!;
  const actorInk = actors.find((a) => a.at === active)!.ink;
  const roster = actors.filter((a) => a.ink === actorInk);
  const marks: Attachment[] = [];
  for (const { at: body, ink } of bodies)
    for (const direction of axes) {
      const site = body + direction,
        p = tiles.get(site);
      if (!p) continue;
      const covered = roster.some((a) => a.at === site);
      const background = covered ? actorInk : grid.floor;
      const surface = surfaces.find((t) => t.at === site);
      const goal = goals.find((t) => t.at === site);
      // Only subtract the stationary stencil. An occupied outline can share the body's ink.
      const opposite = bodies.find((b) => b.at === site + direction && b.ink !== ink);
      const plain = p.map((v, i) => {
        if (opposite && (covered || v === opposite.ink)) {
          const offset = Math.abs(direction) === 1 ? i % d : Math.floor(i / d);
          if ((offset - (d >> 1)) * direction > 0) return background;
        }
        if (surface && v === surface.mask[i]) return background;
        if (goal && edge(i, d) && v === goal.ink) return background;
        return v;
      });
      const dense = profile(plain, d, direction, background);
      if (surface) {
        const hidden = profile(surface.mask, d, direction, surface.mask[0]!);
        for (const [j, line] of dense.entries())
          for (const k of [...line]) {
            if (!line.includes(-k) && hidden[j]!.includes(-k)) line.push(-k);
          }
        dense.forEach((line) => line.sort((a, b) => a - b));
      }
      // A same-ink outline masks the first row. Only recover it when the
      // exposed interior matches a unique previously observed attachment.
      const occluded = goal?.ink === ink && !covered;
      if (occluded) {
        const visible = dense
          .slice(1)
          .map((row) => row.join(','))
          .join('/');
        const fits = [...new Set(templates)].filter((t) => t.split('/').slice(1).join('/') === visible);
        if (!visible || fits.length !== 1) continue;
        dense[0] = fits[0]!.split('/')[0]!.split(',').map(Number);
      }
      const signal = dense[0]!.filter((k) => Math.abs(k) < d >> 1);
      if (!signal.length) continue;
      const same = plain.some((v) => v === ink);
      const thin =
        dense.every((r) => r.length < d) && dense[0]!.length < d && signal.reduce((a, x) => a + x, 0) === 0;
      if (!covered && !plain.every((v) => v === ink || v === grid.floor)) continue;
      const claim = policy(
        'candidate',
        { site, body, source },
        {
          separate_cells: body !== site,
          axial_contact: axes.includes(direction),
          matching_mark: covered ? signal.length > 0 : same,
          thin_attachment: thin,
          unique_body:
            bodies.filter(
              (b) =>
                axes.includes(b.at - site) &&
                ((!known && !covered) ||
                  occluded ||
                  profile(plain, d, site - b.at, background)[0]!.some((k) => Math.abs(k) < d >> 1)),
            ).length === 1,
        },
      );
      if (claim)
        marks.push({
          body,
          site,
          direction,
          pattern: dense.map((r) => r.filter((k) => Math.abs(k) < d >> 1).join(',')).join('/'),
          covered,
          claim,
        });
    }
  if (!marks.length && !known) return;
  return { grid, goals, bodies, actors: roster, active, marks, floor, surfaces };
}
export function readHandleScene(
  rows: NativeRows,
  source: string,
  policy: HandlePolicy,
  known?: HandleGrid,
  goals?: BodyMark[],
  surfaces?: Surface[],
  templates?: string[],
  attached?: Surface[],
) {
  const candidates = (known ? [known] : lattices(rows)).flatMap(
    (grid) => scan(grid, rows, source, policy, goals, surfaces, templates, attached) ?? [],
  );
  if (candidates.length === 1) return candidates[0];
}
export function locateStencil(
  rows: NativeRows,
  grid: HandleGrid,
  layer: Surface,
  from: number,
  to: number,
  refs = { before: 'before', after: 'after' },
) {
  const left = pixels(rows, grid, from),
    right = pixels(rows, grid, to);
  if (!left || !right || layer.concealed === undefined || from === to || right[0] !== layer.concealed) return;
  if (
    layer.mask.length !== left.length ||
    layer.pattern.length !== left.length ||
    ![...layer.pattern].some((t) => t !== '0')
  )
    return;
  const shows = (p: number[]) => layer.mask.every((v, i) => layer.pattern[i] === '0' || p[i] === v);
  const lost = left.every((v, i) => layer.pattern[i] === '0' || v !== layer.mask[i]);
  const sign = JSON.stringify([layer.pattern, layer.mask.filter((_, i) => layer.pattern[i] !== '0')]);
  const plain = right.every((v) => v === right[0]);
  const stamped =
    shows(right) && right.every((v, i) => v === (layer.pattern[i] === '0' ? layer.concealed : layer.mask[i]));
  const result = attributeMark({
    ...refs,
    initial: { site: String(from), sign },
    inspected: [
      { site: String(from), sign: shows(left) && left[0] !== right[0] ? sign : lost ? false : null },
      { site: String(to), sign: stamped ? sign : plain ? false : null },
    ],
  });
  if (result?.status === 'fixed') return 'fixed';
  if (result?.status === 'relocated') return 'carried';
}

export function measureHandle(
  policy: HandlePolicy,
  scene: HandleScene,
  after: HandleScene,
  beforeRef: string,
  afterRef: string,
  sameLevel: boolean,
) {
  const links = scene.marks.filter((m) => m.site === scene.active);
  if (links.length !== 1) return;
  const link = links[0]!,
    body = scene.bodies.find((b) => b.at === link.body)!;
  const landed = after.bodies.filter(
    (b) =>
      b.ink === body.ink &&
      (b.at === body.at || !scene.bodies.some((old) => old.at === b.at && old.ink === b.ink)),
  );
  if (
    landed.length !== 1 ||
    after.actors.length !== scene.actors.length ||
    scene.actors.some(
      (a) =>
        a.at !== scene.active &&
        !after.actors.some(
          (b) =>
            b.at === a.at ||
            (scene.marks.some((m) => m.site === a.at && m.body === link.body) &&
              b.at - a.at === after.active - scene.active),
        ),
    )
  )
    return;
  const result = observeHandle(policy, link.claim, {
    before: beforeRef,
    after: afterRef,
    sameLevel,
    actor: scene.active,
    nextActor: after.active,
    nextBody: landed[0]!.at,
    unique: true,
    contact: link.covered,
    contactAfter: after.marks.some((m) => m.site === after.active && m.body === landed[0]!.at),
  });
  return result;
}
