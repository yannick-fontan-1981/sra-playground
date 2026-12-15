import type { NativeRows } from '../logos-engine/v6-native-types.ts';
import type { HandleStudy, HandleStep, Pose } from './handle-study.ts';
import { tile, patternPixels } from './handle-layers.ts';
import { axes, onGrid } from './handle-observations.ts';
import { interpretPassage, type Access } from './inner-voice-terrain.ts';
import { expectationFor } from './expected-coherences.ts';

export type PassageEvidence = { link: Access; open: boolean; source: string; held: number[]; rim: number[] };
export const occupied = (p: Pose, n: number) => p.actors.includes(n) || p.bodies.includes(n);
const palette = (v: number[], ix: number[]) =>
  [...new Set(ix.map((j) => v[j]!))].sort((a, b) => a - b).join('/');
const edge = (j: number, d: number) => j < d || j >= d * (d - 1) || j % d === 0 || j % d === d - 1;

// Detect simultaneous, possibly opposite changes independently. Match a
// substrate only when its two pigments and the changed contact are unique.
export function observePassages(
  m: HandleStudy,
  s: HandleStep,
  left: NativeRows,
  right: NativeRows,
  before: string,
  after: string,
) {
  const q = m.occlusions!,
    g = m.grid,
    d = g.pitch,
    ix = Array.from({ length: d * d }, (_, i) => i);
  const rim = ix.filter((i) => edge(i, d)),
    visible = ix.filter((i) => !edge(i, d));
  const fixed = [...s.after.bodies, ...s.after.actors];
  const released = [...s.before.bodies, ...s.before.actors].filter((n) => !occupied(s.after, n));
  const observed: PassageEvidence[] = [];
  for (let y = 0; y < g.rows; y++)
    for (let x = 0; x < g.cols; x++) {
      const site = y * 64 + x;
      if (occupied(s.before, site) || occupied(s.after, site)) continue;
      const a = tile(left, g, site),
        b = tile(right, g, site),
        inside = b[visible[0]!]!;
      const open = inside === g.floor,
        wall = open ? a[visible[0]!]! : inside;
      if (wall === g.floor || !visible.every((i) => a[i] === (open ? wall : g.floor) && b[i] === inside))
        continue;
      const signature = palette(b, rim);
      if (
        signature.split('/').length !== 2 ||
        rim.some((i) => a[i] !== b[i] || b[i] === g.floor || b[i] === wall)
      )
        continue;
      // The observed terrain changes even if its cause is hidden. Never
      // keep predicting an open passage after seeing a closed one.
      const prior = q.passages.find((t) => t.link.site === site);
      if (prior && prior.open !== open) {
        prior.open = open;
        prior.held = [];
        prior.source = after;
      }
      const held = (open ? fixed : released).filter((n) => {
        const face = tile(right, g, n);
        const indices = visible.filter((j) => n !== s.after.actors[s.after.active] || j !== (d * d) >> 1);
        if (palette(face, indices) === signature) return true;
        if (open) return false;
        // Only subtract a uniquely located, fully visible foreground.
        const contacts = m.marks.filter((t) => s.after.bodies[t.index]! + t.direction === n);
        if (contacts.length !== 1) return false;
        const t = contacts[0]!,
          tip = patternPixels(t.pattern, d, t.direction);
        if (!tip.length || tip.some((i) => face[i] !== m.colors[t.index])) return false;
        const rest = indices.filter((i) => !tip.includes(i));
        return rest.length > indices.length / 2 && palette(face, rest) === signature;
      });
      const changed = held.filter((n) => occupied(s.before, n) !== occupied(s.after, n));
      if (changed.length !== 1) continue;
      const control = changed[0]!;
      const link = {
        site,
        control,
        signature,
        source: before,
        terrain: { floor: g.floor, wall, visible, rim },
      };
      const proof = interpretPassage(link, before, after, a, b, true);
      if (!proof) continue;
      if (
        held.length > 1 &&
        !expectationFor(
          'C23',
          before,
          ...held.flatMap((n) => [
            ['condition', String(site), String(n)],
            ['variable', String(n)],
          ]),
        )
      )
        continue;
      observed.push({ link, open, source: after, held, rim: rim.map((i) => b[i]!) });
    }
  for (const item of observed) {
    const i = q.passages.findIndex((t) => t.link.site === item.link.site);
    if (i >= 0) q.passages[i] = item;
    else q.passages.push(item);
  }
}

// Rebind missing sides from a moved load only on a full, visible repeat
// of the contact profile. Partial or ambiguous profiles teach nothing.
export function recoverContacts(m: HandleStudy, s: HandleStep, rows: NativeRows, ref: string) {
  const idx = s.contact;
  if (idx === undefined) return;
  const d = m.grid.pitch,
    at = s.after.bodies[idx]!,
    ink = m.colors[idx]!;
  const shapes = [...new Set(m.marks.filter((t) => t.index === idx).map((t) => t.pattern))];
  for (const direction of axes) {
    const site = at + direction;
    if (
      !onGrid(m.grid, site) ||
      occupied(s.after, site) ||
      m.marks.some((t) => t.index === idx && t.direction === direction)
    )
      continue;
    const v = tile(rows, m.grid, site);
    const possible = shapes.filter((p) => {
      const tip = patternPixels(p, d, direction);
      return (
        tip.length >= 2 && tip.every((i) => v[i] === ink) && v.every((x, j) => tip.includes(j) || x !== ink)
      );
    });
    if (possible.length !== 1) continue;
    m.marks.push({ index: idx, direction, pattern: possible[0]! });
    m.configProof[idx] = ref;
    if (v.filter((x) => x === m.grid.floor).length > (d * d) / 2 && !m.floor.includes(site))
      m.floor.push(site);
  }
  for (const n of [s.before.actors[s.actor]!, at]) if (!m.floor.includes(n)) m.floor.push(n);
}
