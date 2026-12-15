import type { NativeRows } from '../logos-engine/v6-native-types.ts';
import type { HandleStudy, HandleStep, Pose } from './handle-study.ts';
import { type Move, type geometry } from './contour-motion.ts';
import { type Contour, orientations } from './contour-geometry.ts';
import { axes, onGrid, type Surface } from './handle-observations.ts';
import { tile } from './handle-layers.ts';
import {
  linkedSites,
  missingInterface,
  askOrientation,
  decideOrientation,
  type OrientationTrial,
} from './inner-voice-reorientation.ts';

export type Turn = { pattern: string; count: number; before: string; source: string; priorFrame?: string };
const actor = (p: Pose) => p.actors[0]!;
const places = (m: HandleStudy, pattern: string) =>
  m.surfaces.filter((t) => t.pattern === pattern).map((t) => t.at);
const participants = (p: Pose, sites: number[]) =>
  [...p.actors, ...p.bodies].filter((n) => sites.includes(n));
const profile = (c: Contour) =>
  c.edges
    .map((t) => [t.side, t.relief, t.pixels])
    .sort()
    .join(';');

// Keep the roles distinct while planning. A repeated sign is evidence
// for a possible shared action, not a licence to assume the result.
type Node = { p: Pose; axis: number; load: number; prev?: Node; via?: Move };
function route(node: Node) {
  const steps: Move[] = [];
  for (let n: Node | undefined = node; n?.via; n = n.prev) steps.push(n.via);
  return steps.reverse();
}

export function changedPath(m: HandleStudy, project: typeof geometry) {
  const c = m.contours!,
    input = m.interact;
  if (!input) return;
  const d = m.grid.pitch,
    root = m.pose;
  const signs = [...new Set(m.surfaces.map((t) => t.pattern))].filter(
    (pattern) => !c.tried.includes(pattern) && linkedSites(m.latest, pattern, places(m, pattern)),
  );
  if (!signs.length) return;
  const all = orientations(c.actor, d);
  const seenSites = new Set(m.surfaces.map((t) => t.at));
  let best: Move[] | undefined;
  for (const pattern of signs) {
    const sites = places(m, pattern);
    const proof = c.turns?.find((t) => t.pattern === pattern);
    const change = proof?.count ?? 1;
    for (const [index, body] of c.loads.entries()) {
      const solved = (p: Pose) => m.goals.some((t) => t.ink === m.colors[index] && t.at === p.bodies[index]);
      if (solved(root)) continue;
      const turns = orientations(body, d);
      const tables = new Map<number, ReturnType<typeof geometry>>();
      const queue: Node[] = [{ p: root, axis: 0, load: 0 }];
      const key = (n: Node) => ((n.axis * 4 + n.load) * 4096 + n.p.bodies[index]!) * 4096 + actor(n.p);
      const seen = new Set([key(queue[0]!)]);
      const offer = (n: Node) => {
        const k = key(n);
        if (!seen.has(k)) {
          seen.add(k);
          queue.push(n);
        }
      };
      for (let k = 0; k < queue.length && k < 50000; k++) {
        const node = queue[k]!,
          { p, axis, load } = node;
        if (solved(p)) {
          const path = route(node);
          const test = path.findIndex((t) => t.turn);
          if (test < 0) break;
          const next = path.slice(test + 1).find((t) => t.role === 'transmit');
          if (
            !next ||
            !missingInterface(
              m.latest,
              'translate/' + index,
              pattern + '/' + next.feature + '/' + next.dir,
              input,
            )
          )
            break;
          if (!best || path.length < best.length) best = path;
          break;
        }
        const angle = axis * 4 + load;
        if (!tables.has(angle))
          tables.set(
            angle,
            project(m, {
              ...c,
              actor: all[axis]!,
              loads: c.loads.map((shape, j) => (j === index ? turns[load]! : shape)),
            }),
          );
        const physics = tables.get(angle)!;
        const at = actor(p),
          cargo = p.bodies[index]!;
        const allowed = (n: number) => sites.includes(n) || !seenSites.has(n);
        if (
          (sites.includes(at) || sites.includes(cargo)) &&
          allowed(at) &&
          allowed(cargo) &&
          !p.bodies.some((n, i) => physics.fit(p, i) || (i !== index && seenSites.has(n)))
        ) {
          const a = sites.includes(at) ? (axis + change) % 4 : axis,
            l = sites.includes(cargo) ? (load + change) % 4 : load;
          const via: Move = { dir: 0, after: p, turn: pattern };
          offer({ p, axis: a, load: l, prev: node, via });
        }
        for (const dir of axes) {
          const via = physics.move(p, dir);
          if (!via || (via.index !== undefined && via.index !== index)) continue;
          if (
            !axis &&
            !load &&
            c.rejected.includes([at, ...p.bodies].join('/') + '/' + m.commands[axes.indexOf(dir)])
          )
            continue;
          offer({ p: via.after, axis, load, prev: node, via });
        }
      }
    }
  }
  return best;
}

function participantsAt(m: HandleStudy, pattern: string) {
  const p = m.pose,
    c = m.contours!,
    sites = places(m, pattern);
  const group = participants(p, sites);
  return group.map((n) => {
    const index = p.bodies.indexOf(n);
    const carrier = p.actors.indexOf(n);
    const initial = index < 0 ? c.carriers[carrier]! : c.loads[index]!;
    const ink = index < 0 ? m.ink : m.colors[index]!;
    return {
      at: n,
      index,
      ink,
      carrier,
      turns: orientations(initial, m.grid.pitch),
      site: m.surfaces.find((s) => s.at === n)!,
    };
  });
}
export function prepareTurn(m: HandleStudy, pattern: string, local = false): HandleStep | undefined {
  const c = m.contours!,
    input = m.interact;
  if (!input) return;
  const group = participantsAt(m, pattern);
  const known = c.turns?.find((t) => t.pattern === pattern);
  const signatures = [0, 1, 2, 3].map((k) => group.map((x) => profile(x.turns[k]!)).join('|'));
  const trial = askOrientation(
    m.latest,
    known?.source ?? m.origin,
    input,
    group.map((t) => t.at),
    pattern,
    places(m, pattern),
    signatures,
    local,
  );
  if (!trial) return;
  return {
    before: m.pose,
    after: m.pose,
    input,
    actor: 0,
    selection: false,
    activation: true,
    orientation: trial,
    proofs: [m.origin, m.latest, ...(known ? [known.source] : []), ...(c.changed ? [c.changed] : [])],
  };
}

// Only count complete exposed profiles. Interior stencil pixels can hide
// material, so test a cavity against the surface and the piece separately.
function matches(
  m: HandleStudy,
  rows: NativeRows,
  at: number,
  shape: Contour,
  ink: number,
  surface: Surface,
) {
  const face = tile(rows, m.grid, at),
    d = m.grid.pitch;
  for (const side of axes) {
    const e = shape.edges.find((x) => x.side === side);
    const n = at + side;
    if (onGrid(m.grid, n)) {
      const v = tile(rows, m.grid, n);
      if (e?.relief && !e.pixels.every((j) => v[j] === ink)) return false;
    } else if (e?.relief) return false;
  }
  const holes = shape.edges.filter((e) => !e.relief).flatMap((e) => e.pixels);
  // A recess may expose the plain background of a station. A painted
  // symbol hiding it cannot by itself attest a missing piece.
  if (!holes.every((j) => face[j] !== ink)) return false;
  if (holes.length && !holes.some((j) => surface.pattern[j] !== '1' || face[j] !== surface.mask[j]))
    return false;
  return face.every(
    (v, j) =>
      v >= 0 &&
      (holes.includes(j) ||
        v === ink ||
        (surface.pattern[j] === '1' && v === surface.mask[j]) ||
        (ink === m.ink && ([0, d - 1, d * d - d, d * d - 1].includes(j) || j === (d * d) >> 1))),
  );
}
export function turnGuard(m: HandleStudy, q: OrientationTrial, rows: NativeRows) {
  const group = participantsAt(m, q.pattern);
  return (
    m.latest === q.question.source &&
    group.length === q.positions.length &&
    group.every((x, i) => x.at === q.positions[i] && matches(m, rows, x.at, x.turns[0]!, x.ink, x.site))
  );
}
export function turnReturn(m: HandleStudy, q: OrientationTrial, rows: NativeRows, after: string) {
  const group = participantsAt(m, q.pattern);
  const possible = [0, 1, 2, 3].filter((k) =>
    group.every((x) => matches(m, rows, x.at, x.turns[k]!, x.ink, x.site)),
  );
  const result = decideOrientation(q, after, possible);
  if (result) return { result, group };
}
function applyOrientation(m: HandleStudy, group: ReturnType<typeof participantsAt>, count: number) {
  const c = m.contours!;
  for (const { index, turns, carrier } of group) {
    if (index === -1) {
      c.carriers[carrier] = turns[count]!;
      if (carrier === m.pose.active) c.actor = c.carriers[carrier]!;
    } else c.loads[index] = turns[count]!;
  }
}
export function projectKnownOrientation(m: HandleStudy, pattern: string) {
  const known = m.contours!.turns?.find((t) => t.pattern === pattern);
  const group = participantsAt(m, pattern);
  if (!known || !group.length) return false;
  applyOrientation(m, group, known.count);
  return true;
}
export function recordTurn(m: HandleStudy, q: OrientationTrial, rows: NativeRows, after: string) {
  const c = m.contours!,
    answer = turnReturn(m, q, rows, after);
  if (!answer) return false;
  const { result, group } = answer;
  c.turns = (c.turns ?? []).filter((t) => t.pattern !== q.pattern);
  if (result.count) {
    c.turns.push({ pattern: q.pattern, count: result.count, before: m.latest, source: after });
    applyOrientation(m, group, result.count);
    delete c.engaged;
    c.changed = after;
  } else c.tried.push(q.pattern);
  m.latest = after;
  return true;
}
