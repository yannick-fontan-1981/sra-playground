import type { NativeRows } from '../logos-engine/v6-native-types.ts';
import { axes, type HandleScene } from './handle-observations.ts';
import { tile, patternPixels } from './handle-layers.ts';
import { expectationFor } from './expected-coherences.ts';
import { dependency, type Access } from './inner-voice-terrain.ts';
import {
  groupFor,
  pressureTest,
  revisePressure,
  pressureRequirements,
  crossingRoles,
  type PressureGroup,
} from './pressure-hypotheses.ts';
import type { HandleStep, Pose, Contact } from './handle-study.ts';
import type { AccessStudy } from './handle-access.ts';

export const stateOf = (p: Pose) => ({ actors: p.actors, loads: p.bodies, reflectors: [], supports: [] });
export type Transfer = { pattern: string; input: string; subject: string; cargo: string };
export type Circuit = {
  group: PressureGroup;
  transfer?: Transfer;
  released?: string;
  peers?: { site: number; group: PressureGroup; opened?: string }[];
};
export const outputs = (c: Circuit, site: number) => [site, ...(c.peers ?? []).map((p) => p.site)];
const same = (x: number[], y: number[]) => x.length === y.length && x.every((v, i) => v === y[i]);
const contains = (p: Pose, n: number) => p.actors.includes(n) || p.bodies.includes(n);
export function contactChange(g: PressureGroup, s: HandleStep) {
  return g.sites.filter((n) => contains(s.before, n) !== contains(s.after, n));
}
export function forecastContacts(g: PressureGroup, site: number, s: HandleStep, before: string) {
  const changed = contactChange(g, s);
  if (g.open && changed.some((n) => !contains(s.after, n))) {
    const target = String(site),
      control = String(changed[0]);
    if (
      !expectationFor(
        'C25',
        before,
        ['actif', target],
        ['actif', control],
        ['libérable', control],
        ['indiceLien', control, target],
      )
    )
      return;
  }
  return pressureTest(g, site, before, {
    before: stateOf(s.before),
    after: stateOf(s.after),
    actor: s.actor,
    action: s.input,
    projected: [s.actor],
  });
}
export function updateContacts(
  c: Circuit,
  site: number,
  s: HandleStep,
  before: string,
  after: string,
  open: boolean | null,
) {
  const g = c.group;
  const changed = contactChange(g, s);
  if (!changed.length) return contains(s.after, site) || open === g.open;
  const second = stateOf(s.after);
  const test = forecastContacts(g, site, s, before);
  if (!s.predictions || JSON.stringify(s.predictions) !== JSON.stringify(test?.forecasts)) return false;
  if (!test || open === null) return false;
  if (s.pressures && JSON.stringify(test) !== JSON.stringify(s.pressures.find((t) => t.cell === site)))
    return false;
  const revised = revisePressure(g, test, before, after, second, open);
  if (!revised) return false;
  c.group = revised;
  return !!revised.live.length;
}
export function accessRequirements(
  c: Circuit,
  site: number,
  p: Pose,
  ref: string,
  learned?: import('./inner-voice-proof-transfer.ts').Schema,
) {
  const g = c.group;
  const roles = pressureRequirements(g);
  if (!roles) return;
  const requirements = crossingRoles(g, site, stateOf(p), ref, learned);
  if (!requirements || !requirements.every((n) => roles.mandatory.includes(n))) return;
  return requirements;
}

// Rebind a paired surface by its visible profile, never by its old positions.
// A diagram overlaid by one known grip must match everywhere else.
export function readCircuit(
  s: HandleScene,
  rows: NativeRows,
  source: string,
  transfer: Transfer | undefined,
  available: readonly string[],
) {
  if (s.bodies.length !== s.goals.length || s.actors.length < 2) return;
  const pair = s.surfaces;
  if (pair.length !== 2) return;
  const [first, second] = [pair[0]!, pair[1]!];
  const sameMark =
    first.pattern === second.pattern &&
    first.mask.every((v, i) => first.pattern[i] === '0' || v === second.mask[i]);
  if (!sameMark) return;
  const reusable =
    transfer &&
    available.includes(transfer.input) &&
    transfer.cargo &&
    transfer.subject &&
    transfer.subject !== transfer.cargo &&
    transfer.pattern === pair[0]!.pattern;
  // Only the foreground is comparable when loads hide both backgrounds.
  if (!same(first.mask, second.mask) && !(reusable && pair.every((t) => t.concealed !== undefined))) return;
  const g = s.grid,
    d = g.pitch;
  const cells = new Map<number, number[]>();
  for (let y = 0; y < g.rows; y++)
    for (let x = 0; x < g.cols; x++) {
      const n = x + 64 * y;
      cells.set(n, tile(rows, g, n));
    }
  const indices = Array.from({ length: d * d }, (_, i) => i);
  const rim = indices.filter((i) => i < d || i >= d * (d - 1) || i % d === 0 || i % d === d - 1),
    inside = indices.filter((i) => !rim.includes(i));
  const mid = (d * d - 1) / 2;
  const actorInk = s.actors.find((a) => a.at === s.active)!.ink;
  const matches: { access: AccessStudy; hidden: Contact[]; scene: HandleScene }[] = [];
  for (const [site, gate] of cells) {
    const wall = gate[mid]!;
    if (wall === g.floor || !inside.every((j) => gate[j] === wall)) continue;
    // A door can be a band of contiguous identical cells. Start at a
    // solid flank and require a second flank beyond the last cell.
    const spans: number[][] = [];
    for (const k of [1, 64]) {
      const solid = (n: number) => cells.get(n)?.every((v) => v === wall);
      if (!solid(site - k)) continue;
      const span = [site];
      let next = site + k;
      while (cells.has(next) && same(cells.get(next)!, gate)) {
        span.push(next);
        next += k;
      }
      if (!solid(next)) continue;
      const ground = (n: number) =>
        s.floor.includes(n) || s.marks.some((t) => t.site === n) || s.actors.some((t) => t.at === n);
      if (span.every((n) => ground(n + 64 / k) && ground(n - 64 / k))) spans.push(span);
    }
    if (spans.length !== 1) continue;
    const sites = spans[0]!;
    const palette = [...new Set(rim.map((i) => gate[i]!))].sort((a, b) => a - b);
    if (palette.length < 2 || palette.includes(wall) || palette.includes(g.floor)) continue;
    const hidden: Contact[] = [];
    const floor = new Set(s.floor);

    for (const [index, b] of s.bodies.entries()) {
      const patterns = [...new Set(s.marks.filter((t) => t.body === b.at).map((t) => t.pattern))];
      for (const direction of axes) {
        const at = b.at + direction,
          raw = cells.get(at);
        if (!raw || s.marks.some((t) => t.site === at)) continue;
        const fits = patterns.filter((shape) =>
          same(
            patternPixels(shape, d, direction).sort((x, y) => x - y),
            indices.filter((i) => raw[i] === b.ink),
          ),
        );
        if (fits.length !== 1) continue;
        const clean = raw.map((v) => (v === b.ink ? undefined : v));
        if (!clean.every((v) => v === undefined || v === wall || v === g.floor || palette.includes(v)))
          continue;
        hidden.push({ index, direction, pattern: fits[0]! });
        if (clean.includes(g.floor)) floor.add(at);
      }
    }
    for (const [at, mark] of cells) {
      const controls: number[] = [];
      if (!rim.every((i) => mark[i] === g.floor) || !inside.every((i) => palette.includes(mark[i]!)))
        continue;
      if (!palette.every((v) => inside.some((i) => mark[i] === v))) continue;
      const mask = indices.map((i) => mark[i]!);
      for (const [n, pixels] of cells) {
        const layers = hidden.filter((t) => s.bodies[t.index]!.at + t.direction === n);
        const overlay = new Map(
          layers.flatMap((t) =>
            patternPixels(t.pattern, d, t.direction).map((j) => [j, s.bodies[t.index]!.ink] as const),
          ),
        );
        if (overlay.size > inside.length || !inside.every((i) => overlay.has(i) || pixels[i] === mask[i]))
          continue;
        if (mask.every((v, i) => pixels[i] === (overlay.get(i) ?? v)) && !controls.includes(n))
          controls.push(n);
      }
      if (!controls.length) continue;
      const signature = palette.join('/');
      const link: Access = {
        site,
        control: at,
        signature,
        source,
        terrain: { floor: g.floor, wall, rim, visible: inside },
      };
      if (!controls.every((control) => sites.every((site) => dependency({ ...link, control, site }))))
        continue;
      const base = {
        link,
        marker: cells.get(s.active)![mid]!,
        silhouette: indices.filter((i) => cells.get(s.active)![i] === actorInk),
        button: mask,
        pair: pair.map((t) => t.at),
      };
      const scene = { ...s, floor: [...floor, ...controls] };
      if (controls.length === 1) {
        if (reusable) matches.push({ access: { ...base, passage: { sites, transfer } }, hidden, scene });
        continue;
      }
      if (
        !sites.every((cell) =>
          expectationFor(
            'C23',
            source,
            ...controls.flatMap((n) => [
              ['condition', String(cell), String(n)],
              ['variable', String(n)],
            ]),
          ),
        )
      )
        continue;
      const group = groupFor(
        controls,
        { actors: s.actors.map((a) => a.at), loads: s.bodies.map((b) => b.at), reflectors: [], supports: [] },
        false,
        source,
      );
      if (!group || !pressureRequirements(group)) continue;
      if (
        matches.some((t) => t.access.link.site === site && same(t.access.circuit!.group.sites, group.sites))
      )
        continue;
      const access: AccessStudy = {
        ...base,
        circuit: {
          group,
          ...(reusable ? { transfer } : {}),
          ...(sites.length > 1
            ? { peers: sites.slice(1).map((site) => ({ site, group: structuredClone(group) })) }
            : {}),
        },
      };
      matches.push({ access, hidden, scene });
    }
  }
  if (matches.length === 1) return matches[0];
}
