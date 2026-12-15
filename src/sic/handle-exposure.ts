import type { NativeRows } from '../logos-engine/v6-native-types.ts';
import type { HandleScene } from './handle-observations.ts';
import { axes, onGrid } from './handle-observations.ts';
import { patternPixels, tile } from './handle-layers.ts';
import type { HandleStudy, HandleStep, Contact } from './handle-study.ts';
import { relation } from './handle-transform.ts';
import { expectationFor } from './expected-coherences.ts';
import { exposureTest, reviewExposure, type Exposure } from './inner-voice-exposure.ts';
import type { Review } from './inner-voice-refutations.ts';

type Fragment = { at: number; grip: Contact; face: number[]; reference: number; feature: string };
type Cover = Fragment & { kind: 'outline' | 'occupant' | 'backing'; origin: string };
import { observePassages, recoverContacts, type PassageEvidence } from './handle-passages.ts';
export type Occlusions = {
  turns?: number[];
  passages: PassageEvidence[];
  pending: Cover[];
  marker: number;
  held: number;
  reviews: Review[];
  exposed: { at: number; pixels: number[]; ref: string }[];
};
const border = (i: number, d: number) => i < d || i >= d * (d - 1) || i % d === 0 || i % d === d - 1;
const corner = (i: number, d: number) => (i < d || i >= d * (d - 1)) && (i % d === 0 || i % d === d - 1);
const equal = (a: number[], b: number[]) => a.length === b.length && a.every((x, i) => x === b[i]);
const corresponds = (c: Fragment, source: string) =>
  expectationFor(
    'C01',
    source,
    ['marque', String(c.at), c.feature],
    ['marque', String(c.reference), c.feature],
  );

// An exposed goal rim and a previously moved grip give separate evidence.
// Keep the hypothetical actor out of the roster until a marker really moves.
export function occlusions(
  s: HandleScene,
  rows: NativeRows,
  origin: string,
  known: HandleStudy['known'],
): Occlusions | undefined {
  const { grid: g, active: at } = s,
    d = g.pitch,
    mid = (d * d) >> 1;
  const visible = s.marks.filter((t) => t.site === at && t.covered);
  if (visible.length !== 1 || d < 3 || d % 2 === 0) return;
  const mark = visible[0]!,
    index = s.bodies.findIndex((b) => b.at === mark.body);
  const grip = { index, direction: mark.direction, pattern: mark.pattern };
  const role = known[relation(grip, -grip.direction)];
  if (!role?.moves || !role.source) return;
  const ink = s.bodies[index]!.ink,
    actor = s.actors.find((a) => a.at === at)!.ink;
  const rim = s.goals.find((t) => t.ink === ink);
  if (!rim || s.goals.filter((t) => t.ink === ink).length >= s.bodies.filter((t) => t.ink === ink).length)
    return;
  const face = tile(rows, g, at),
    tip = patternPixels(grip.pattern, d, grip.direction),
    held = face[tip[0]!]!,
    marker = face[mid]!;
  if (
    tip.length < 2 ||
    [g.floor, actor, ink, marker].includes(held) ||
    marker === actor ||
    !face.every((p, i) => p === (corner(i, d) ? ink : i === mid ? marker : tip.includes(i) ? held : actor))
  )
    return;
  const first: Cover = { kind: 'outline', at, grip, face, reference: rim.at, feature: 'rim/' + ink, origin };
  if (!corresponds(first, origin)) return;
  const pending: Cover[] = [first];
  for (const [i, body] of s.bodies.entries()) {
    if (body.ink !== ink || !s.marks.some((m) => m.body === body.at && m.pattern === grip.pattern)) continue;
    for (const direction of axes) {
      const n = body.at + direction;
      if (!onGrid(g, n) || s.actors.some((a) => a.at === n) || s.bodies.some((b) => b.at === n)) continue;
      const pixels = tile(rows, g, n),
        shape = patternPixels(grip.pattern, d, direction);
      if (
        !pixels.every((p, j) =>
          shape.includes(j) ? p === held : !border(j, d) || p === (corner(j, d) ? g.floor : actor),
        )
      )
        continue;
      if (pixels[mid] === marker || pixels.filter((v) => v === actor).length < d) continue;
      const possible: Cover = {
        kind: 'occupant',
        at: n,
        grip: { ...grip, index: i, direction },
        face: pixels,
        reference: at,
        feature: ['held', actor, held, grip.pattern].join('/'),
        origin,
      };
      if (corresponds(possible, origin)) pending.push(possible);
    }
  }
  return { passages: [], pending, marker, held, reviews: [], exposed: [] };
}
function inquiry(m: HandleStudy, c: Cover): Exposure | undefined {
  const { kind, grip, at } = c,
    source = m.latest;
  const law = relation(grip, -grip.direction),
    prior = m.known[law];
  if (!prior?.moves || !prior.source || !corresponds(c, c.origin)) return;
  const select = kind === 'occupant';
  const input = select ? 'ACTION6' : m.commands[axes.indexOf(-grip.direction)];
  if (!input) return;
  const alternatives =
    kind === 'outline'
      ? [
          { model: 'target', reply: 'outline' },
          { model: 'decoration', reply: 'floor' },
        ]
      : select
        ? [
            { model: 'actor', reply: 'selected' },
            { model: 'pattern', reply: 'unchanged' },
          ]
        : [
            { model: 'stationary', reply: 'pattern' },
            { model: 'carried', reply: 'floor' },
          ];
  return {
    subject: kind + '/' + at,
    input,
    source,
    reason: select ? c.feature : law,
    origin: select ? c.origin : prior.source,
    alternatives,
  };
}
export function revealPlan(m: HandleStudy, rows: NativeRows): HandleStep | undefined {
  const q = m.occlusions,
    c = q?.pending[0];
  if (!q || !c || !equal(c.face, tile(rows, m.grid, c.at))) return;
  const question = inquiry(m, c),
    trial = question && exposureTest(question);
  if (!question || !trial) return;
  const { grip, kind, at } = c,
    { index, direction } = grip;
  const p = m.pose,
    after = structuredClone(p),
    selection = kind === 'occupant';
  if (p.bodies[index]! + direction !== at) return;
  const proofs = [...new Set([m.latest, c.origin, question.origin])];
  const anchor = tile(rows, m.grid, p.bodies[index]!);
  if (!anchor.every((v) => v === m.colors[index])) return;
  if (selection) {
    if (
      p.actors.includes(at) ||
      tile(rows, m.grid, p.actors[p.active]!)[(m.grid.pitch ** 2) >> 1] !== q.marker
    )
      return;
    after.active = after.actors.length;
    after.actors.push(at);
  } else {
    const body = p.bodies[index]!,
      to = body - direction;
    if (
      p.actors[p.active] !== at ||
      !onGrid(m.grid, to) ||
      p.actors.includes(to) ||
      p.bodies.includes(to) ||
      m.marks.some((t) => t.index !== index && p.bodies[t.index]! + t.direction === to)
    )
      return;
    const v = tile(rows, m.grid, to);
    if (!v.some((x) => x === m.grid.floor) || v.some((x) => x < 0)) return;
    after.actors[p.active] = body;
    after.bodies[index] = to;
  }
  return {
    trial,
    before: p,
    after,
    input: trial.input,
    actor: after.active,
    selection,
    proofs,
    ...(selection ? {} : { test: question.reason, contact: index }),
  };
}
export function revealGuard(m: HandleStudy, s: HandleStep, rows: NativeRows, ref: string) {
  if (m.latest !== ref) return false;
  const expected = revealPlan(m, rows);
  return !!expected && JSON.stringify(expected) === JSON.stringify(s);
}
function answer(m: HandleStudy, s: HandleStep, rows: NativeRows) {
  const q = m.occlusions!,
    c = q.pending[0]!,
    d = m.grid.pitch,
    mid = (d * d) >> 1;
  const v = tile(rows, m.grid, c.at);
  if (v.some((x) => x < 0)) return null;
  if (c.kind === 'occupant') {
    const old = tile(rows, m.grid, s.before.actors[s.before.active]!);
    if (equal(v, c.face) && old[mid] === q.marker) return 'unchanged';
    if (old[mid] !== m.ink || !v.every((x, i) => x === (i === mid ? q.marker : c.face[i]))) return null;
    return 'selected';
  }
  const { index, direction, pattern } = c.grip,
    ink = m.colors[index]!;
  const body = tile(rows, m.grid, s.after.bodies[index]!),
    carrier = tile(rows, m.grid, s.after.actors[s.actor]!);
  const tips = patternPixels(pattern, d, direction);
  if (
    !body.every((v, j) => v >= 0 && (!border(j, d) || v === ink)) ||
    !carrier.every(
      (p, i) =>
        p === (corner(i, d) ? m.grid.floor : i === mid ? q.marker : tips.includes(i) ? q.held : m.ink),
    )
  )
    return null;
  if (v.every((x) => x === m.grid.floor)) return 'floor';
  if (c.kind === 'outline')
    return v.every((x, i) => x === (border(i, d) ? ink : m.grid.floor)) ? 'outline' : null;
  const exposed = v.flatMap((_, i) =>
    !border(i, d) && i !== mid && !tips.includes(i) && c.face[i] !== m.ink ? [i] : [],
  );
  return exposed.length >= 2 &&
    exposed.every((i) => v[i] === c.face[i]) &&
    v.every((x, i) => !border(i, d) || x === m.grid.floor)
    ? 'pattern'
    : null;
}
export function revealReview(m: HandleStudy, s: HandleStep, rows: NativeRows, ref: string) {
  const c = m.occlusions?.pending[0];
  if (!c) return;
  const question = inquiry(m, c);
  if (question && s.input === question.input)
    return reviewExposure(question, s.trial, ref, answer(m, s, rows));
}
export function recordReveal(
  m: HandleStudy,
  s: HandleStep,
  first: NativeRows,
  last: NativeRows,
  old: string,
  ref: string,
) {
  const q = m.occlusions!;
  if (!revealGuard(m, s, first, old)) return false;
  const verdict = revealReview(m, s, last, ref);
  if (!verdict) return false;
  q.reviews.push(verdict);
  if (!verdict.unique) return false;
  const c = q.pending.shift()!;
  if (verdict.unique === 'target') m.goals.push({ at: c.at, ink: m.colors[c.grip.index]! });
  if (verdict.unique === 'actor') {
    m.marks.push(c.grip);
    q.pending.unshift({ ...c, kind: 'backing', face: tile(last, m.grid, c.at), origin: ref });
  }
  if (verdict.unique !== 'pattern') m.pose = s.after;
  if (!s.selection) {
    observePassages(m, s, first, last, old, ref);
    recoverContacts(m, s, last, ref);
  }
  if (!s.selection) q.exposed.push({ at: c.at, pixels: tile(last, m.grid, c.at), ref });
  m.latest = ref;
  return true;
}
