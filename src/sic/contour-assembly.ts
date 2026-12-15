import type { HandleStudy, Pose } from './handle-study.ts';
import type { Move } from './contour-motion.ts';
import { axes } from './handle-observations.ts';
import { complementary, orientations, sweep, type Contour } from './contour-geometry.ts';
import { simultaneousRoles, prerequisite } from './inner-voice-role-coverage.ts';
import { linkedSites, missingInterface } from './inner-voice-reorientation.ts';

const byCost = (a: Move[], b: Move[]) => a.length - b.length;
function choose(m: HandleStudy, actor: number, path: Move[]) {
  const p = m.pose;
  return p.active === actor ? path : [{ select: actor, dir: 0, after: { ...p, active: actor } }, ...path];
}
// Reach an interface without disturbing any existing placement.
// A contact is examined only at the requested destination.
function approach(m: HandleStudy, actor: number, destination: number, index?: number) {
  const c = m.contours!,
    p = m.pose,
    d = m.grid.pitch,
    origin = p.actors[actor]!,
    shape = c.carriers[actor]!;
  const obstacles = [...c.loads, ...c.carriers].map((other) => sweep(shape, other, d));
  const fixed = [...p.bodies, ...p.actors],
    ground = new Set(m.floor);
  const links = c.loads.map((load) => complementary(shape, load));
  const queue = [{ at: origin, path: [] as Move[] }],
    seen = new Set([origin]);
  for (const { at, path } of queue) {
    for (const dir of axes) {
      const to = at + dir;
      if (
        !ground.has(to) ||
        seen.has(to) ||
        fixed.some((n, j) => j !== p.bodies.length + actor && (n === to || obstacles[j]!(n - at, dir)))
      )
        continue;
      if (
        c.rejected.includes(
          [at, ...p.actors.filter((_, k) => k !== actor), ...p.bodies].join('/') +
            '/' +
            m.commands[axes.indexOf(dir)],
        )
      )
        continue;
      const contacts = links.flatMap((list, j) =>
        list.filter((e) => to + e.side === p.bodies[j]).map((e) => ({ j, e })),
      );
      if (contacts.length && (to !== destination || contacts.length !== 1 || contacts[0]!.j !== index))
        continue;
      const after = { ...p, active: actor, actors: p.actors.map((n, j) => (j === actor ? to : n)) };
      const step: Move = { dir, after };
      if (to === destination) {
        if (index !== undefined) {
          const e = contacts[0]?.e;
          if (!e) continue;
          step.index = index;
          step.role = 'connect';
          step.feature = (
            e.relief ? e : c.loads[index]!.edges.find((x) => x.side === -e.side && x.relief)!
          ).pixels.join(',');
        }
        return choose(m, actor, [...path, step]);
      }
      seen.add(to);
      queue.push({ at: to, path: [...path, step] });
    }
  }
}

function membership(m: HandleStudy, i: number) {
  const c = m.contours!,
    load = c.loads[i]!,
    goal = 'translation/' + m.pose.bodies[i];
  const roles = load.edges.map((e) => ({
    criterion: 'face/' + e.side,
    offers: c.carriers.flatMap((actor, id) =>
      complementary(actor, load).some((t) => t.side === -e.side) ? [id] : [],
    ),
  }));
  return { roles, goal, teams: simultaneousRoles(m.latest, goal, roles) };
}

function transformProvider(m: HandleStudy, i: number) {
  if (!m.interact) return;
  const c = m.contours!,
    p = m.pose,
    { roles, goal } = membership(m, i);
  const candidates: Move[][] = [];
  for (const [k, r] of roles.entries()) {
    if (r.offers.length) continue;
    const missing = c.loads[i]!.edges[k]!;
    for (const [id, carrier] of c.carriers.entries()) {
      if (
        roles.some((t) => t.offers.includes(id)) ||
        !carrier.edges.some((e) => e.side === -missing.side && e.relief === missing.relief)
      )
        continue;
      for (const surface of m.surfaces) {
        if (
          c.tried.includes(surface.pattern) ||
          m.surfaces.some((s) => s.pattern === surface.pattern && s !== surface)
        )
          continue;
        if (!missingInterface(m.latest, goal, r.criterion, 'try/' + surface.at)) continue;
        const here = p.actors[id] === surface.at;
        const route = here ? choose(m, id, []) : approach(m, id, surface.at);
        if (!route) continue;
        candidates.push([...route, { dir: 0, after: route.at(-1)?.after ?? p, surface }]);
      }
    }
  }
  return candidates.sort(byCost)[0];
}

type Placement = { at: number; path: number[] };
// The crew remains rigid only along directions constrained at every joint.
function placements(m: HandleStudy, i: number, team: number[], start: number, rotation: number) {
  const c = m.contours!,
    d = m.grid.pitch,
    p = m.pose;
  const turned = (s: Contour) => orientations(s, d)[rotation]!;
  const load = turned(c.loads[i]!);
  const members = [load, ...team.map((j) => turned(c.carriers[j]!))];
  const offsets = [0, ...load.edges.map((e) => e.side)];
  const ground = new Set(m.floor);
  const other = [
    ...p.bodies.flatMap((at, j) => (j === i ? [] : [{ at, shape: c.loads[j]! }])),
    ...p.actors.flatMap((at, j) => (team.includes(j) ? [] : [{ at, shape: c.carriers[j]! }])),
  ];
  const clear = members.map((a) => other.map((b) => sweep(a, b.shape, d)));
  const contact = members.slice(1).map((a) => sweep(a, load, d, 1));
  const directions = axes.filter((dir) => contact.every((f, j) => f(-offsets[j + 1]!, dir)));
  const valid = (n: number) => offsets.every((k) => ground.has(n + k) && other.every((b) => n + k !== b.at));
  if (!valid(start)) return [];
  const queue: Placement[] = [{ at: start, path: [] }],
    seen = new Set([start]);
  for (const { at, path } of queue) {
    for (const dir of directions) {
      const to = at + dir;
      if (
        seen.has(to) ||
        !valid(to) ||
        offsets.some((k, j) => other.some((b, h) => clear[j]![h]!(b.at - at - k, dir)))
      )
        continue;
      seen.add(to);
      queue.push({ at: to, path: [...path, dir] });
    }
  }
  return queue;
}
function stage(m: HandleStudy, i: number, team: number[], sites: number[], turn: string) {
  const p = m.pose,
    load = p.bodies[i]!;
  const options: Move[][] = [];
  const unready = team.filter((id) => !sites.includes(p.actors[id]!));
  if (!unready.length) return [{ dir: 0, after: p, turn }];
  for (const id of unready)
    for (const at of sites) {
      if (at === load || p.actors.includes(at)) continue;
      if (!prerequisite(m.latest, 'orient/' + load, 'actor/' + id, 'occupy/' + at)) continue;
      const path = approach(m, id, at);
      if (path) options.push(path);
    }
  return options.sort(byCost)[0];
}
function together(m: HandleStudy, i: number, team: number[]) {
  const p = m.pose,
    c = m.contours!,
    body = p.bodies[i]!,
    load = c.loads[i]!;
  const aligned = (t: Placement) => m.goals.some((g) => g.ink === m.colors[i] && g.at === t.at);
  const reachable = placements(m, i, team, body, 0);
  let target = reachable.find(aligned);
  if (!target) {
    for (const t of reachable) {
      const sign = m.surfaces.find((s) => s.at === t.at);
      if (!sign || !m.interact || c.tried.includes(sign.pattern)) continue;
      const sites = m.surfaces.filter((s) => s.pattern === sign.pattern).map((s) => s.at);
      if (sites.length <= team.length || !linkedSites(m.latest, sign.pattern, sites)) continue;
      const rate = c.turns?.find((a) => a.pattern === sign.pattern)?.count ?? 1;
      const turns = [1, 2, 3].find((k) => placements(m, i, team, t.at, (k * rate) % 4).some(aligned));
      if (!turns || !missingInterface(m.latest, 'align/' + body, 'orientation/' + turns, 'transform/' + t.at))
        continue;
      if (t.at === body) return stage(m, i, team, sites, sign.pattern);
      target = t;
      break;
    }
  }
  if (!target?.path.length) return;
  const slots = load.edges.map((e) => body + e.side);
  const ready = team.every((id, j) => p.actors[id] === slots[j]);
  if (!ready) {
    const choices: Move[][] = [];
    for (const [j, id] of team.entries()) {
      const at = slots[j]!;
      if (p.actors[id] === at || !prerequisite(m.latest, 'translate/' + body, String(at), 'offer/' + id))
        continue;
      const path = approach(m, id, at, i);
      if (path) choices.push(path);
    }
    return choices.sort(byCost)[0];
  }
  if (!team.includes(p.active)) return choose(m, team[0]!, []);
  const moves: Move[] = [];
  let now = p;
  for (const dir of target.path) {
    const after = {
      active: now.active,
      actors: now.actors.map((n, j) => (team.includes(j) ? n + dir : n)),
      bodies: now.bodies.map((n, j) => (i === j ? n + dir : n)),
    };
    moves.push({
      dir,
      after,
      index: i,
      role: 'transmit',
      feature: JSON.stringify(load.edges.map((t) => t.pixels)),
      team,
    });
    now = after;
  }
  return moves;
}
export function assemble(m: HandleStudy, direct: (m: HandleStudy, i: number) => Move[] | undefined) {
  const c = m.contours!,
    p = m.pose;
  const choices: Move[][] = [],
    tests: Move[][] = [];
  for (const [i, at] of p.bodies.entries()) {
    if (m.goals.some((g) => g.at === at && g.ink === m.colors[i])) continue;
    const { teams } = membership(m, i);
    if (!teams.length) {
      const option = transformProvider(m, i);
      if (option) tests.push(option);
      continue;
    }
    for (const team of teams) {
      const actor = team[0]!;
      if (team.length === 1) {
        const local = { ...m, pose: { ...p, active: actor }, contours: { ...c, actor: c.carriers[actor]! } };
        const route = direct(local, i);
        if (route) choices.push(choose(m, actor, route));
      } else {
        const route = together(m, i, team);
        if (route) choices.push(route);
      }
    }
  }
  return choices.sort(byCost)[0] ?? tests.sort(byCost)[0];
}
