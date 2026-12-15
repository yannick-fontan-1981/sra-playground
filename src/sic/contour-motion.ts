import type { NativeRows } from '../logos-engine/v6-native-types.ts';
import type { HandleStudy, HandleStep, Pose } from './handle-study.ts';
import { axes, type Surface } from './handle-observations.ts';
import { tile } from './handle-layers.ts';
import { allocate, profile } from './contour-allocation.ts';
import { learnChange } from './inner-voice-surface.ts';
import { assemble } from './contour-assembly.ts';
import { invertedGrip, complementary, reconfigured, sweep, type Contour } from './contour-geometry.ts';
import { fitTest, observeFit, type FitTest, type FitLaw } from './inner-voice-fit.ts';
import { expectationFor } from './expected-coherences.ts';

import { changedPath, prepareTurn, turnGuard, turnReturn, recordTurn, type Turn } from './contour-change.ts';
import { freshContact } from './inner-voice-reorientation.ts';
export type Contours = {
  turns?: Turn[];
  entryFrame?: string;
  base: Contour;
  carriers: Contour[];
  actor: Contour;
  loads: Contour[];
  marker: number;
  law?: FitLaw;
  engaged?: string;
  changed?: string;
  tried: string[];
  verified: Record<string, string>;
  rejected: string[];
};
export type Move = {
  team?: number[];
  select?: number;
  turn?: string;
  dir: number;
  after: Pose;
  index?: number;
  role?: 'transmit' | 'connect';
  feature?: string;
  surface?: Surface;
};
const active = (p: Pose) => p.actors[p.active]!;
const solved = (m: HandleStudy, p: Pose, i: number) =>
  m.goals.some((g) => g.at === p.bodies[i] && g.ink === m.colors[i]);
const configuration = (p: Pose) =>
  [active(p), ...p.actors.filter((_, i) => i !== p.active), ...p.bodies].join('/');
const experiment = (p: Pose, input: string) => configuration(p) + '/' + input;

export function geometry(m: HandleStudy, c: Contours) {
  const d = m.grid.pitch,
    ground = new Set(m.floor);
  const peers = c.carriers.map((other) => sweep(c.actor, other, d));
  const loadsToPeer = c.loads.map((b) => c.carriers.map((other) => sweep(b, other, d)));
  const swept = c.loads.map((b) => sweep(c.actor, b, d));
  const others = c.loads.map((b) => c.loads.map((other) => sweep(b, other, d)));
  const pairs = c.loads.map((b, i) =>
    complementary(c.actor, b).filter((edge) => {
      const relief = edge.relief ? edge : b.edges.find((f) => f.relief && f.side === -edge.side)!;
      const pattern = relief.pixels.join(',');
      return expectationFor(
        'C01',
        m.latest,
        ['marque', 'carrier', pattern],
        ['marque', 'load/' + i, pattern],
      );
    }),
  );
  const fit = (p: Pose, i: number) => pairs[i]!.find((e) => e.side === p.bodies[i]! - active(p));
  const move = (p: Pose, dir: number): Move | undefined => {
    const at = active(p),
      to = at + dir;
    if (!ground.has(to) || p.actors.some((n, j) => j !== p.active && (n === to || peers[j]!(n - at, dir))))
      return;
    const collisions = p.bodies.flatMap((n, i) => (swept[i]!(n - at, dir) ? [i] : []));
    if (collisions.length > 1) return;
    const i = collisions[0],
      after = { actors: p.actors.slice(), active: p.active, bodies: p.bodies.slice() };
    after.actors[p.active] = to;
    if (i !== undefined) {
      if (!fit(p, i) || solved(m, p, i)) return;
      const from = p.bodies[i]!;
      if (
        !ground.has(from + dir) ||
        p.actors.some((n, j) => j !== p.active && loadsToPeer[i]![j]!(n - from, dir)) ||
        p.bodies.some((other, j) => i !== j && others[i]![j]!(other - from, dir))
      )
        return;
      after.bodies[i] = from + dir;
    }
    if (after.bodies.includes(to) || new Set(after.bodies).size !== after.bodies.length) return;
    const connections = after.bodies.flatMap((_, j) => (fit(after, j) ? [j] : []));
    if (connections.length > 1) return;
    const index = connections[0];
    if (index === undefined) return { dir, after };
    if (solved(m, p, index)) return;
    const edge = fit(after, index)!;
    const face = edge.relief ? edge : c.loads[index]!.edges.find((e) => e.relief && e.side === -edge.side)!;
    return {
      dir,
      after,
      index,
      role: i === undefined ? 'connect' : 'transmit',
      feature: face.pixels.join(','),
    };
  };
  return { move, fit, pairs };
}
function planner(m: HandleStudy, only?: number, choices?: Move[][]) {
  const c = m.contours!;
  const { move, fit, pairs } = geometry(m, c);
  // Compare complete achievable placements before moving an already
  // aligned load. A preparatory walk by itself is never a contact result.
  const root = m.pose,
    seen = new Set([configuration(root)]);
  const queue: { p: Pose; path: Move[]; moving?: number }[] = [{ p: root, path: [] }];
  const stations = new Set<number>();
  let station: Move[] | undefined, contact: Move[] | undefined;
  const possible = pairs.some((f, i) => f.length && !solved(m, root, i));
  for (let k = 0; k < queue.length && k < 4096; k++) {
    const { p, path, moving } = queue[k]!;
    if ((!station || choices) && moving === undefined && m.interact && !p.bodies.some((_, i) => fit(p, i))) {
      const surface = m.surfaces.find((s) => s.at === active(p) && !c.tried.includes(s.pattern));
      if (surface && !stations.has(surface.at) && !c.turns?.some((t) => t.pattern === surface.pattern)) {
        station = [...path, { dir: 0, after: p, surface }];
        stations.add(surface.at);
        choices?.push(station);
      }
      if (station && !possible && !choices) break;
    }
    for (const dir of axes) {
      if (c.rejected.includes(experiment(p, m.commands[axes.indexOf(dir)]!))) continue;
      const step = move(p, dir);
      if (!step || (only !== undefined && step.index !== undefined && step.index !== only)) continue;
      if (moving !== undefined && step.index !== moving) continue;
      const key = configuration(step.after);
      if (seen.has(key)) continue;
      seen.add(key);
      const next = [...path, step];
      if (step.role === 'connect' && !contact) {
        const key = 'connect/' + step.feature + '/' + m.commands[axes.indexOf(step.dir)];
        if (freshContact(c.verified[key], key, Object.keys(c.verified))) contact = next;
      }
      if (step.role === 'transmit' && solved(m, step.after, step.index!)) {
        if (!choices) return next;
        choices.push(next);
        continue;
      }
      queue.push({ p: step.after, path: next, moving: step.role === 'transmit' ? step.index : undefined });
    }
  }
  if (!choices && only === undefined) return changedPath(m, geometry) ?? contact ?? station;
}

function visible(m: HandleStudy, p: Pose, rows: NativeRows) {
  const d = m.grid.pitch,
    mid = (d * d) >> 1,
    actor = tile(rows, m.grid, active(p));
  if (actor[mid] !== m.contours!.marker || actor.filter((x) => x === m.ink).length < d) return false;
  if (!p.actors.every((at) => tile(rows, m.grid, at).filter((x) => x === m.ink).length >= d)) return false;
  return p.bodies.every((at, i) => {
    const pixels = tile(rows, m.grid, at);
    return (
      pixels.filter((v) => v === m.colors[i]).length >= (d * d) / 2 &&
      pixels.every((x, j) => x >= 0 && (![0, d - 1, d * d - d, d * d - 1].includes(j) || x === m.colors[i]))
    );
  });
}

export function contourRoute(m: HandleStudy) {
  return m.pose.actors.length > 1 ? assemble(m, planner) : planner(m);
}
export function contourPlan(m: HandleStudy, rows: NativeRows, remaining: number) {
  const c = m.contours!,
    ref = m.latest;
  if (!visible(m, m.pose, rows)) return;
  const allocation =
    m.pose.actors.length === 1
      ? allocate(
          m,
          (state) => {
            const options: Move[][] = [];
            planner(state, undefined, options);
            return options;
          },
          geometry,
        )
      : undefined;
  const route = allocation?.route ?? contourRoute(m);
  if (!route?.length) return;
  const steps: HandleStep[] = [];
  let p = m.pose;
  const done = p.bodies.filter((_, i) => solved(m, p, i)),
    todo = p.bodies.filter((_, i) => !solved(m, p, i));
  if (
    done.length &&
    todo.length &&
    !expectationFor(
      'C27',
      ref,
      ['satisfaite', 'alignment', String(done[0])],
      ['insatisfaite', 'alignment', String(todo[0])],
    )
  )
    return;
  for (const t of route.slice(0, Math.min(16, remaining))) {
    if (t.select !== undefined) {
      if (!steps.length)
        steps.push({
          before: p,
          after: t.after,
          actor: t.select,
          input: 'ACTION6',
          selection: true,
          proofs: [m.origin, m.latest],
        });
      break;
    }
    if (t.turn) {
      if (steps.length) break;
      const change = prepareTurn(m, t.turn);
      if (change) steps.push(change);
      break;
    }
    const input = t.surface ? m.interact! : m.commands[axes.indexOf(t.dir)]!;
    const proofs = [
      m.origin,
      ...(c.changed ? [c.changed] : []),
      ...(allocation?.source ? [allocation.source] : []),
    ];
    const role = t.surface ? 'transform' : t.role;
    let fit: FitTest | undefined;
    if (role) {
      const subject = String(t.surface?.at ?? p.bodies[t.index!]!);
      const feature = t.surface?.pattern ?? t.feature!;
      const key = role + '/' + feature + '/' + input;
      const origin = role === 'transmit' ? c.engaged : role === 'transform' ? ref : (c.changed ?? m.origin);
      if (!origin) break;
      fit = fitTest(ref, origin, input, subject, role, feature, c.law);
      if (!fit) break;
      const learned = c.verified[key] ?? fit.reuse;
      if (steps.length && (!learned || role !== 'transmit')) break;
      proofs.push(origin);
      if (learned) proofs.push(learned);
      const step: HandleStep = {
        before: p,
        after: t.after,
        input,
        selection: false,
        actor: p.active,
        proofs,
        fit,
        ...(t.team ? { coupled: t.team } : {}),
        test: key,
        ...(t.index !== undefined ? { contact: t.index } : {}),
        activation: !!t.surface,
        ...(t.surface ? { alternate: prepareTurn(m, t.surface.pattern, true)?.orientation } : {}),
      };
      steps.push(step);
      if (!learned || role !== 'transmit') break;
    } else steps.push({ before: p, after: t.after, input, selection: false, actor: p.active, proofs });
    p = t.after;
  }
  return steps.length ? steps : undefined;
}

// A change in pigmentation at the actual seam distinguishes a coupling
// from two objects which merely happen to be adjacent.
function joint(m: HandleStudy, p: Pose, index: number, rows: NativeRows, id = p.active) {
  const c = m.contours!,
    a = p.actors[id]!,
    b = p.bodies[index]!,
    load = c.loads[index]!;
  const edge = complementary(c.carriers[id]!, load).find((e) => e.side === b - a);
  if (!edge) return false;
  const relief = edge.relief ? edge : load.edges.find((f) => f.relief && f.side === -edge.side)!;
  const face = tile(rows, m.grid, edge.relief ? b : a);
  const pigment = face[relief.pixels[0]!]!;
  return (
    pigment >= 0 &&
    ![m.grid.floor, m.ink, m.colors[index], c.marker].includes(pigment) &&
    relief.pixels.every((j) => face[j] === pigment)
  );
}
export function contourGuard(m: HandleStudy, s: HandleStep, rows: NativeRows) {
  if (!visible(m, s.before, rows)) return false;
  if (s.orientation) return turnGuard(m, s.orientation, rows);
  if (
    s.fit?.exposure.reason === 'transmit' &&
    s.contact !== undefined &&
    !(s.coupled ?? [s.before.active]).every((id) => joint(m, s.before, s.contact!, rows, id))
  )
    return false;
  if (s.activation) {
    const at = active(s.before),
      surface = m.surfaces.find((t) => t.at === at);
    if (!surface || s.input !== m.interact) return false;
    const v = tile(rows, m.grid, at);
    return surface.mask.some((x, i) => surface.pattern[i] === '1' && v[i] === x);
  }
  return true;
}
function imprint(m: HandleStudy, s: HandleStep, rows: NativeRows) {
  const c = m.contours!,
    at = active(s.before),
    site = m.surfaces.find((t) => t.at === at)!;
  const face = tile(rows, m.grid, at).map((v, i) =>
    site.pattern[i] === '1' && v === site.mask[i] ? m.ink : v,
  );
  if (c.actor.edges.length === 1 && !c.actor.edges[0]!.relief) {
    if (!c.actor.edges[0]!.pixels.every((j) => face[j] === m.ink)) return;
    return invertedGrip(rows, m.grid, at, c.actor, m.ink);
  }
  // An earlier rotation may have moved the protruding part. Only the
  // interior is replaced. Check the retained outer pixels on the board.
  const base = c.actor.edges.length === 1 && c.actor.edges[0]!.relief ? c.actor : c.base;
  for (const edge of base.edges.filter((e) => e.relief)) {
    const exterior = tile(rows, m.grid, at + edge.side);
    if (!edge.pixels.every((j) => exterior[j] === m.ink)) return;
  }
  return reconfigured(base, face, m.ink, m.grid.pitch);
}
export function contourCheck(m: HandleStudy, s: HandleStep, rows: NativeRows, ref: string) {
  if (!visible(m, s.after, rows)) return false;
  if (s.selection) return tile(rows, m.grid, active(s.before))[(m.grid.pitch ** 2) >> 1] === m.ink;
  if (s.orientation) return !!turnReturn(m, s.orientation, rows, ref);
  if (
    s.contact !== undefined &&
    !(s.coupled ?? [s.after.active]).every((id) => joint(m, s.after, s.contact!, rows, id))
  )
    return false;
  if (s.activation) {
    const shape = imprint(m, s, rows);
    const changed = !!shape && profile(shape) !== profile(m.contours!.actor);
    const rotation = s.alternate && turnReturn(m, s.alternate, rows, ref);
    return rotation ? rotation.result.count !== 0 && !changed : changed;
  }
  return true;
}

export function recordContour(
  m: HandleStudy,
  s: HandleStep,
  left: NativeRows,
  right: NativeRows,
  before: string,
  after: string,
) {
  const c = m.contours!;
  if (before !== m.latest || after === before || !contourGuard(m, s, left)) return false;
  if (s.orientation) return visible(m, s.after, right) && recordTurn(m, s.orientation, right, after);
  const match = contourCheck(m, s, right, after);
  if (!match && !visible(m, s.before, right)) return false;
  if (s.alternate) {
    const rotation = turnGuard(m, s.alternate, left) && turnReturn(m, s.alternate, right, after);
    if (rotation) {
      const changed = rotation.result.count !== 0;
      if ((changed && !match) || !s.fit) return false;
      const interpretation = observeFit(s.fit, after, changed ? 'rotated' : 'no-effect');
      if (interpretation?.review.unique !== (changed ? 'rotation' : 'independent')) return false;
      return recordTurn(m, s.alternate, right, after);
    }
    // Missing or ambiguous pixels establish neither an unchanged object
    // nor a disproved mechanism. Do not walk with a stale orientation.
    if (!match) return false;
  }
  if (s.fit) {
    // In a multi-action ticket the prediction was issued earlier. Bind
    // its review to the actual immediately preceding observation.
    const fit =
      s.fit.exposure.source === before
        ? s.fit
        : {
            ...s.fit,
            exposure: { ...s.fit.exposure, source: before },
            test: { ...s.fit.test, source: before },
          };
    const review = observeFit(fit, after, match ? 'effect' : 'no-effect');
    if (!review) return false;
    if (s.activation) c.tried.push(m.surfaces.find((t) => t.at === active(s.before))!.pattern);
    if (match) {
      c.verified[s.test!] = after;
      if (s.activation) {
        const result = imprint(m, s, right)!;
        const sign = m.surfaces.find((t) => t.at === active(s.before))!.pattern;
        (m.surfaceLessons ??= []).push(learnChange(before, after, sign, s.input, profile(c.actor), result));
        c.actor = result;
        c.carriers[s.actor] = c.actor;
        c.changed = after;
      } else if (s.fit.exposure.reason === 'connect') c.engaged = after;
      else if (review.law && !c.law) c.law = review.law;
    } else {
      delete c.verified[s.test!];
      if (s.fit.reuse) delete c.law;
    }
  }
  if (!match) c.rejected.push(experiment(s.before, s.input));
  if (s.contact === undefined) delete c.engaged;
  m.pose = match ? s.after : s.before;
  if (match && s.selection) c.actor = c.carriers[m.pose.active]!;
  m.latest = after;
  return true;
}
