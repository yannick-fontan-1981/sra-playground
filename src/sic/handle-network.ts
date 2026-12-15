import type { NativeRows } from '../logos-engine/v6-native-types.ts';
import { axes, type HandleScene } from './handle-observations.ts';
import { patternPixels, tile } from './handle-layers.ts';
import { dependency, interpretPassage, type Access } from './inner-voice-terrain.ts';
import { expectationFor } from './expected-coherences.ts';
import { adjudicate, type Review } from './inner-voice-refutations.ts';
import type { HandleStudy, Pose, Contact, HandleStep } from './handle-study.ts';
import type { Transfer } from './handle-circuit.ts';
import type { AccessStudy } from './handle-access.ts';

type Switch = { link: Access; button: number[]; exposed: number[]; proof?: string };
export type Network = { links: Switch[]; reviews: Review[]; route?: HandleStep[]; transfer: Transfer };
const unique = (v: number[]) => [...new Set(v)].sort((x, y) => x - y);
// A wall gap supplies an outline. Look for the same binary contour elsewhere,
// then account for every exposed pixel before attributing a second layer.
export function readNetwork(
  s: HandleScene,
  rows: NativeRows,
  source: string,
  transfer: Transfer | undefined,
  available: readonly string[],
) {
  const { grid, bodies, marks, goals, surfaces } = s,
    d = grid.pitch;
  if (
    !transfer ||
    !available.includes(transfer.input) ||
    !transfer.subject ||
    !transfer.cargo ||
    transfer.subject === transfer.cargo ||
    surfaces.length !== 2 ||
    !surfaces.every(
      (t) =>
        t.pattern === transfer.pattern &&
        t.mask.every((x, i) => t.pattern[i] === '0' || x === surfaces[0]!.mask[i]),
    )
  )
    return;
  const all = Array.from({ length: d * d }, (_, i) => i),
    rim = all.filter((i) => i < d || i >= d * (d - 1) || i % d === 0 || i % d === d - 1),
    inside = all.filter((j) => !rim.includes(j));
  const cells = new Map<number, number[]>();
  for (let y = 0; y < grid.rows; y++)
    for (let x = 0; x < grid.cols; x++) {
      const at = x + 64 * y;
      cells.set(at, tile(rows, grid, at));
    }
  const candidates: { site: number; border: number[]; wall: number; gap: boolean; outline: string }[] = [];
  for (const [site, v] of cells) {
    const border = unique(rim.map((j) => v[j]!)),
      wall = v[inside[0]!]!;
    if (
      border.length !== 2 ||
      border.includes(grid.floor) ||
      border.includes(wall) ||
      !inside.every((j) => v[j] === wall) ||
      wall === grid.floor
    )
      continue;
    const gap = [1, 64].some((k) =>
      [site + k, site - k].every((n) => cells.get(n)?.every((t) => t === wall)),
    );
    candidates.push({ site, border, wall, gap, outline: rim.map((j) => v[j] === v[0]).join() });
  }
  const gates = candidates.filter((c) =>
    candidates.some((t) => t.gap && t.wall === c.wall && t.outline === c.outline),
  );
  if (gates.length < 2 || gates.some((g) => g.wall !== gates[0]!.wall)) return;
  const hidden: Contact[] = [],
    links: Switch[] = [],
    targets = [...goals],
    floor = new Set(s.floor);
  for (const [index, b] of bodies.entries())
    for (const direction of axes) {
      const at = b.at + direction,
        v = cells.get(at);
      if (!v || marks.some((t) => t.site === at) || bodies.some((t) => t.at === at)) continue;
      for (const pattern of new Set(marks.filter((t) => t.body === b.at).map((t) => t.pattern))) {
        const overlay = patternPixels(pattern, d, direction);
        if (!overlay.length || !overlay.every((i) => v[i] === b.ink)) continue;
        const goal = goals.some(
          (g) => g.ink === b.ink && all.every((i) => overlay.includes(i) || v[i] === cells.get(g.at)![i]),
        );
        const exposed = inside.filter((i) => !overlay.includes(i));
        const matches = gates.filter(
          (l) =>
            rim.every((i) => overlay.includes(i) || v[i] === grid.floor) &&
            exposed.every((i) => l.border.includes(v[i]!)) &&
            l.border.every((c) => exposed.some((i) => v[i] === c)),
        );
        const wall = gates.some((l) => all.every((i) => overlay.includes(i) || v[i] === l.wall));
        if (!goal && !matches.length && !wall) continue;
        if (
          Number(goal) + matches.length + Number(wall) !== 1 ||
          hidden.some((t) => bodies[t.index]!.at + t.direction === at)
        )
          return;
        hidden.push({ index, direction, pattern });
        if (!wall) floor.add(at);
        if (goal) targets.push({ at, ink: b.ink });
        for (const g of matches) {
          const link = {
            source,
            site: g.site,
            control: at,
            signature: g.border.join('/'),
            terrain: { wall: g.wall, floor: grid.floor, visible: inside, rim },
          };
          if (!dependency(link) || links.some((t) => t.link.site === g.site)) return;
          links.push({ link, button: v, exposed });
          floor.add(g.site);
        }
      }
    }
  if (links.length !== gates.length || targets.length !== bodies.length) return;
  const pixels = cells.get(s.active)!;
  const access: AccessStudy = {
    network: { links, transfer, reviews: [] },
    pair: surfaces.map((t) => t.at),
    link: links[0]!.link,
    button: links[0]!.button,
    marker: pixels[(d * d - 1) / 2]!,
    silhouette: all.filter((i) => pixels[i] === s.actors[0]!.ink),
  };
  return { access, hidden, scene: { ...s, goals: targets, floor: [...floor] } };
}

const holder = (p: Pose, n: number) =>
  p.actors.includes(n)
    ? 'actor/' + p.actors.indexOf(n)
    : p.bodies.includes(n)
      ? 'load/' + p.bodies.indexOf(n)
      : '';
export const changedSwitches = (net: Network, s: HandleStep) =>
  net.links.filter(({ link: l }) => holder(s.before, l.control) !== holder(s.after, l.control));
export function forecastNetwork(net: Network, s: HandleStep, source: string) {
  const changed = changedSwitches(net, s);
  if (changed.length !== 1) return;
  const {
    link: { site, control },
  } = changed[0]!;
  const from = holder(s.before, control),
    to = holder(s.after, control);
  if (
    from &&
    to &&
    !expectationFor(
      'C19',
      source,
      ['contact', String(control)],
      ['occupe', from, String(control)],
      ['compatible', to, String(control)],
    )
  )
    return;
  if (
    from &&
    !to &&
    !expectationFor(
      'C25',
      source,
      ['actif', String(site)],
      ['actif', String(control)],
      ['libérable', String(control)],
      ['indiceLien', String(control), String(site)],
    )
  )
    return;
  const alternatives =
    from && to ? ['stable', 'closed'] : ['stable', ...net.links.map((t) => String(t.link.site))];
  if (
    !expectationFor(
      'C13',
      source,
      ['disponible', s.input],
      ...alternatives.map((x) => ['prévoit', 'change/' + x, s.input, x]),
    )
  )
    return;
  return {
    source,
    input: s.input,
    subject: 'switch/' + control,
    predictions: alternatives.map((x) => ({ model: 'change/' + x, values: [x] })),
  };
}
export function reviseNetwork(
  m: HandleStudy,
  s: HandleStep,
  left: NativeRows,
  right: NativeRows,
  before: string,
  after: string,
  read: (rows: NativeRows, site: number) => boolean | null,
) {
  const net = m.access!.network!,
    changes = changedSwitches(net, s);
  if (!changes.length) return true;
  const expected = forecastNetwork(net, s, before);
  if (!s.trial || !expected || JSON.stringify(expected) !== JSON.stringify(s.trial)) return false;
  const active = changes[0]!,
    { link } = active;
  const deltas = [];
  for (const { link: l } of net.links) {
    const prior = read(left, l.site),
      current = read(right, l.site);
    if (prior === null || current === null) return false;
    if (prior !== current) deltas.push(l.site);
  }
  const keep = !!holder(s.before, link.control) && !!holder(s.after, link.control);
  const value =
    deltas.length === 0
      ? 'stable'
      : keep && deltas.length === 1 && deltas[0] === link.site
        ? 'closed'
        : deltas.join();
  const result = adjudicate(s.trial, {
    source: before,
    subject: expected.subject,
    input: s.input,
    after,
    value,
  });
  if (!result) return false;
  net.reviews.push(result);
  if (result.unique !== 'change/' + (keep ? 'stable' : link.site)) {
    delete active.proof;
    delete net.route;
    return false;
  }
  if (keep) return !!active.proof;
  const prev = tile(left, m.grid, link.site),
    now = tile(right, m.grid, link.site);
  const clear = (j: number) => !m.colors.includes(prev[j]!) && !m.colors.includes(now[j]!);
  const terrain = {
    ...link.terrain,
    rim: link.terrain.rim.filter(clear),
    visible: link.terrain.visible.filter(clear),
  };
  const effect = interpretPassage({ ...link, terrain }, before, after, prev, now, true);
  if (effect?.event !== (holder(s.after, link.control) ? 'opening' : 'closing')) return false;
  active.proof = effect.after;
  return true;
}
