import type { NativeRows } from '../logos-engine/v6-native-types.ts';
import type { HandlePolicy } from '../logos-engine/v6-handle.ts';
import { axes, lattices, readHandleScene, type HandleScene } from './handle-observations.ts';
import { patternPixels, tile } from './handle-layers.ts';
import { jointAssignments } from './inner-voice-joint-assignments.ts';
import { relation } from './handle-transform.ts';
import { expectationFor } from './expected-coherences.ts';
import { dependency, interpretPassage, checkPassage, type Access } from './inner-voice-terrain.ts';
import type { HandleStudy, HandleStep, Pose, Contact } from './handle-study.ts';

import {
  forecastContacts,
  updateContacts,
  contactChange,
  accessRequirements,
  type Circuit,
} from './handle-circuit.ts';
export type AccessStudy = {
  circuit?: Circuit;
  link: Access;
  marker: number;
  proof?: ReturnType<typeof interpretPassage>;
  entered?: string;
  replaced?: string;
  pair?: number[];
  transit?: string;
  carried?: string;
  silhouette: number[];
  button: number[];
};
const border = (j: number, d: number) => j < d || j >= d * (d - 1) || j % d === 0 || j % d === d - 1;
const palette = (p: number[]) => [...new Set(p)].sort((a, b) => a - b);
const same = (a: number[], b: number[]) => a.join() === b.join();

// A second matching outline can carry a separate interior mark. Require a
// corresponding rim around a gap and two uniform flanks before accepting it.
function markedScene(s: HandleScene, rows: NativeRows, source: string) {
  const g = s.grid,
    d = g.pitch;
  if (s.goals.length + 1 !== s.bodies.length || !s.goals.length || s.actors.length < 2) return;
  const cells = new Map<number, number[]>();
  for (let y = 0; y < g.rows; y++)
    for (let x = 0; x < g.cols; x++) {
      const n = x + 64 * y;
      cells.set(n, tile(rows, g, n));
    }
  const fits: { access: AccessStudy; hidden: Contact[]; scene: HandleScene }[] = [];
  const isEdge = (i: number) => border(i, d);
  const idx = Array.from({ length: d * d }, (_, i) => i);
  const mid = (d * d - 1) / 2;
  const marker = cells.get(s.active)![mid]!;
  for (const [control, p] of cells) {
    const ink = p[0]!;
    if (!s.goals.some((t) => t.ink === ink) || !idx.every((i) => !isEdge(i) || p[i] === ink)) continue;
    const labels = palette(p.filter((_, i) => !isEdge(i)));
    if (labels.length < 2 || labels.includes(ink) || labels.includes(g.floor)) continue;
    for (const [site, q] of cells) {
      const wall = q[mid]!;
      if (site === control || wall === g.floor || labels.includes(wall)) continue;
      if (
        ![1, 64].some(
          (k) =>
            [site + k, site - k].every((n) => cells.get(n)?.every((v) => v === wall)) &&
            [site + 64 / k, site - 64 / k].every(
              (n) =>
                s.floor.includes(n) || s.bodies.some((b) => b.at === n) || s.actors.some((a) => a.at === n),
            ),
        )
      )
        continue;
      const rim = idx.filter((i) => isEdge(i) && labels.includes(q[i]!));
      const visible = idx.filter((i) => !isEdge(i) && q[i] === wall);
      if (
        rim.length < 2 * d ||
        !same(palette(rim.map((i) => q[i]!)), labels) ||
        visible.length < (d - 2) ** 2 / 2
      )
        continue;
      const link: Access = {
        control,
        site,
        signature: labels.join('/'),
        source,
        terrain: { wall, floor: g.floor, visible, rim },
      };
      if (!dependency(link)) continue;
      const hidden: Contact[] = [];
      const surfaces = [...s.surfaces];
      // Recover only exact overlays of a repeated appendage and a witnessed
      // background. Never turn inferred marks into a measured motion law.
      const floor = new Set([...s.floor, control]);
      for (const [index, b] of s.bodies.entries()) {
        const patterns = Array.from(new Set(s.marks.filter((t) => t.body === b.at).map((t) => t.pattern)));
        for (const direction of axes) {
          const at = b.at + direction,
            v = cells.get(at);
          if (!v || s.marks.some((t) => t.site === at) || s.bodies.some((t) => t.at === at)) continue;
          const candidates = patterns.flatMap<{
            pattern: string;
            surface: HandleScene['surfaces'][number] | undefined;
          }>((pattern) => {
            const tip = patternPixels(pattern, d, direction);
            if (!tip.some((i) => v[i] === b.ink)) return [];
            if (
              at === site &&
              tip.every((i) => v[i] === b.ink) &&
              v.every((x, i) => tip.includes(i) || (isEdge(i) ? labels.includes(x) : x === wall))
            )
              return [{ pattern, surface: undefined }];
            const surface = s.surfaces.find(
              (t) =>
                t.at !== at &&
                v.every((x, i) => x === (tip.includes(i) && t.pattern[i] !== '1' ? b.ink : t.mask[i])),
            );
            return surface ? [{ pattern, surface }] : [];
          });
          if (candidates.length !== 1) continue;
          const { pattern, surface } = candidates[0]!;
          hidden.push({ index, direction, pattern });
          if (surface) {
            surfaces.push({ ...surface, at });
            floor.add(at);
          }
        }
      }
      const pair =
        surfaces.length === 2 && same(surfaces[0]!.mask, surfaces[1]!.mask)
          ? surfaces.map((t) => t.at)
          : undefined;
      fits.push({
        access: {
          link,
          marker,
          button: p,
          silhouette: idx.filter((i) => cells.get(s.active)![i] === s.actors[0]!.ink),
          ...(pair ? { pair } : {}),
        },
        hidden,
        scene: { ...s, floor: [...floor], surfaces, goals: [...s.goals, { at: control, ink }] },
      });
    }
  }
  if (fits.length === 1) return fits[0];
}
export function accessScene(rows: NativeRows, source: string, policy: HandlePolicy) {
  const candidates = lattices(rows, 1).flatMap((grid) => {
    if (grid.pitch < 5) return [];
    const scene = readHandleScene(rows, source, policy, grid);
    return scene ? (markedScene(scene, rows, source) ?? []) : [];
  });
  if (candidates.length === 1) return candidates[0];
}

function pad(m: HandleStudy, rows: NativeRows) {
  const { site, terrain } = m.access!.link;
  const pixels = tile(rows, m.grid, site);
  const exposed = pixels.filter((x, i) => !border(i, m.grid.pitch) && !m.colors.includes(x));
  if (exposed.length < (m.grid.pitch - 2) ** 2 / 2) return null;
  if (exposed.every((x) => x === terrain.floor)) return true;
  if (exposed.every((x) => x === terrain.wall)) return false;
  return null;
}
function occupied(p: Pose, n: number) {
  return p.actors.includes(n) || p.bodies.includes(n);
}
export function accessPose(m: HandleStudy, p: Pose, rows: NativeRows) {
  const { marker, link } = m.access!,
    d = m.grid.pitch,
    mid = (d * d - 1) / 2;
  return (
    p.actors.every((n, i) => {
      const v = tile(rows, m.grid, n);
      if (v.some((x) => x < 0) || (v[mid] === marker) !== (i === p.active)) return false;
      // Attribute each occluding pixel to its own layer. The actor has to
      // survive outside every predicted grip, circuit and station overlay.
      const covered = new Set(
        m.marks.flatMap((t) =>
          p.bodies[t.index]! + t.direction === n ? patternPixels(t.pattern, d, t.direction) : [],
        ),
      );
      const station = m.surfaces.find((t) => t.at === n);
      const onButton = m.access!.circuit?.group.sites.includes(n) ?? n === link.control;
      const exposed = m.access!.silhouette.filter(
        (j) =>
          !covered.has(j) &&
          !(onButton && !border(j, d)) &&
          !(n === link.site && border(j, d)) &&
          station?.pattern[j] !== '1',
      );
      if (exposed.length < 2 || !exposed.every((j) => v[j] === m.ink)) return false;
      if (
        onButton &&
        !m.access!.button.every((x, j) => j === mid || border(j, d) || covered.has(j) || v[j] === x)
      )
        return false;
      return true;
    }) &&
    p.bodies.every((n, i) => {
      const v = tile(rows, m.grid, n);
      return (
        v.filter((x) => x === m.colors[i]).length >= d &&
        (n !== link.control || !!m.access!.circuit || v[mid] === marker)
      );
    })
  );
}
export function accessAfter(m: HandleStudy, s: HandleStep, rows: NativeRows) {
  if (!accessPose(m, s.after, rows)) return false;
  const { control, site } = m.access!.link;
  const circuit = m.access!.circuit;
  if (circuit) {
    if (!contactChange(circuit.group, s).length)
      return occupied(s.after, site) || pad(m, rows) === circuit.group.open;
    const open = pad(m, rows);
    return open !== null && !!s.predictions?.some((t) => t.outcome === (open ? 'open' : 'closed'));
  }
  return occupied(s.after, site) || pad(m, rows) === occupied(s.after, control);
}

const fingerprint = (p: Pose) => [p.active, ...p.actors, -1, ...p.bodies].join();
function occupiedContact(m: HandleStudy, p: Pose, at: number) {
  return m.marks.find((t) => p.bodies[t.index]! + t.direction === at);
}
function transitions(m: HandleStudy, p: Pose, ground: Set<number>, preserve: number[] = []) {
  const out: HandleStep[] = [];
  const actor = p.active,
    here = p.actors[actor]!;
  const mark = occupiedContact(m, p, here);
  const { control, site } = m.access!.link;
  for (const [i, d] of axes.entries()) {
    const to = here + d;
    if (!ground.has(to) || p.actors.includes(to)) continue;
    const input = m.commands[i]!;
    if (m.rejected.includes(fingerprint(p) + '/' + input)) continue;
    const after = { active: actor, actors: [...p.actors], bodies: [...p.bodies] };
    after.actors[actor] = to;
    const test = mark && relation(mark, d);
    const learned = test && m.known[test];
    const moves =
      mark &&
      (learned
        ? learned.moves
        : Math.abs(mark.direction) === Math.abs(d) &&
          ![mark.direction, -mark.direction, Math.abs(mark.direction) === 1 ? 64 : 1].some(
            (x) => m.known[relation(mark, x)]?.moves,
          ));
    if (mark && moves) {
      const old = p.bodies[mark.index]!,
        n = old + d;
      if (!ground.has(n) || p.bodies.includes(n) || after.actors.includes(n)) continue;
      after.bodies[mark.index] = n;
      if (m.marks.some((t) => after.bodies.includes(after.bodies[t.index]! + t.direction))) continue;
    }
    if (after.bodies.includes(to)) continue;
    const circuit = m.access!.circuit;
    if (circuit) {
      if (preserve.some((n) => !occupied(after, n))) continue;
      if (occupied(after, site) && !circuit.group.sites.every((n) => occupied(after, n))) continue;
      if (circuit.group.sites.filter((n) => occupied(p, n) !== occupied(after, n)).length > 1) continue;
    } else {
      if (occupied(after, site) && !occupied(after, control)) continue;
      if (occupied(p, control) && !occupied(after, control)) continue;
    }
    out.push({
      before: p,
      after,
      input,
      actor,
      selection: false,
      proofs: learned ? [learned.source] : [],
      ...(mark && test ? { contact: mark.index, test } : {}),
    });
  }
  p.actors.forEach((_, i) => {
    if (i !== actor)
      out.push({
        before: p,
        after: { ...p, active: i },
        actor: i,
        selection: true,
        input: 'ACTION6',
        proofs: [],
      });
  });
  return out;
}
function walk(m: HandleStudy, ground: Set<number>, goal: (p: Pose) => boolean, preserve: number[] = []) {
  const seen = new Set([fingerprint(m.pose)]);
  const queue = [{ p: m.pose, path: [] as HandleStep[] }];
  for (let i = 0; i < queue.length && i < 12000; i++) {
    const { p, path } = queue[i]!;
    for (const step of transitions(m, p, ground, preserve)) {
      const k = fingerprint(step.after);
      if (seen.has(k)) continue;
      const next = [...path, step];
      if (goal(step.after)) return next;
      seen.add(k);
      queue.push({ p: step.after, path: next });
    }
  }
}
function component(ground: Set<number>, at: number) {
  const found = new Set([at]);
  for (const n of found) for (const d of axes) if (ground.has(n + d)) found.add(n + d);
  return found;
}
// Allocate each remaining body at most once. Prefer assignments with the
// fewest transfers. A delivered body is not a free second resource.
function transport(m: HandleStudy, ground: Set<number>, preserve: number[] = []) {
  const a = m.access!,
    pair = a.pair,
    ref = m.latest,
    p = m.pose;
  const settled = (n: number, i: number) => m.goals.some((t) => t.at === n && m.colors[i] === t.ink);
  const pending = m.goals.filter((t) => !p.bodies.some((n, i) => n === t.at && settled(n, i)));
  const spare = p.bodies.flatMap((n, i) => (settled(n, i) ? [] : [i]));
  if (!pending.length || spare.length !== pending.length) return;
  const regions = pending.map((t) => component(ground, t.at));
  const assignments = jointAssignments(
    pending.map((t) => spare.filter((i) => m.colors[i] === t.ink)),
    [],
    [{ id: 'distinct', holds: (choice) => new Set(choice).size === pending.length }],
    2048,
  );
  if (assignments.status !== 'supported') return;
  const options = assignments.possible
    .map(({ values }) => {
      const absent = values.flatMap((index, j) =>
        regions[j]!.has(p.bodies[index]!) ? [] : [{ index, area: regions[j]! }],
      );
      return { absent, values };
    })
    .sort((x, y) => x.absent.length - y.absent.length);
  if (!options[0]?.absent.length) {
    const local = options.filter((t) => !t.absent.length);
    return walk(m, ground, (q) => local.some((t) => t.values.some((i, j) => q.bodies[i] === pending[j]!.at)));
  }
  if (!pair || !m.interact) return;
  const away = options[0].absent[0]!.area;
  const src = pair.find((n) => !away.has(n)),
    dst = pair.find((n) => away.has(n));
  if (src === undefined || dst === undefined) return;
  const accessible = component(ground, src);
  const candidates = options
    .filter((t) => t.absent.length === options[0]!.absent.length)
    .flatMap((t) => t.absent)
    .filter(
      (t) => t.area.has(dst) && accessible.has(p.bodies[t.index]!) && !preserve.includes(p.bodies[t.index]!),
    );
  if (
    !candidates.length ||
    !expectationFor('C01', ref, ...pair.map((n) => ['marque', String(n), 'paired-surface']))
  )
    return;
  const prior = a.circuit?.transfer;
  if (
    prior &&
    !expectationFor(
      'C24',
      ref,
      ['origine', 'carry/' + prior.pattern, prior.cargo],
      ['utilisation', m.interact, 'carry/' + prior.pattern],
    )
  )
    return;
  const demonstrated = prior || a.transit;
  if (!demonstrated && !p.actors.includes(src))
    return walk(m, ground, (q) => q.actors.includes(src) && same(q.bodies, p.bodies), preserve);
  if (
    demonstrated &&
    !expectationFor(
      'C20',
      ref,
      ['forme', 'mobile', 'subject'],
      ['forme', 'cargo', 'load'],
      ['interface', 'mobile', String(src)],
      ['interface', 'cargo', String(src)],
    )
  )
    return;
  const index = p.bodies.indexOf(src);
  if (demonstrated && (occupied(p, dst) || !candidates.some((c) => c.index === index))) {
    const path = walk(
      m,
      ground,
      (q) => candidates.some((c) => q.bodies[c.index] === src) && !occupied(q, dst),
      preserve,
    );
    if (prior) path?.forEach((s) => s.proofs.push(prior.cargo, prior.subject));
    return path;
  }
  const after = structuredClone(p);
  const actor = p.actors.indexOf(src);
  if (actor !== -1) after.actors[actor] = dst;
  else if (index >= 0 && demonstrated) {
    after.bodies[index] = dst;
    for (const [i, h] of p.actors.entries())
      if (occupiedContact(m, p, h)?.index === index) after.actors[i] = h + dst - src;
  } else return;
  if (
    !after.actors.every((v) => ground.has(v) && !after.bodies.includes(v)) ||
    new Set(after.actors).size !== p.actors.length
  )
    return;
  if (
    !expectationFor(
      'C13',
      ref,
      ['disponible', m.interact],
      ['prévoit', 'paired', m.interact, String(dst)],
      ['prévoit', 'local', m.interact, String(src)],
    )
  )
    return;
  return [
    {
      before: p,
      after,
      actor: p.active,
      selection: false,
      input: m.interact,
      activation: true,
      proofs: prior ? [prior.subject, prior.cargo] : a.transit ? [a.transit] : [],
    },
  ];
}

// Test each missing condition against the same holders. Never promote a
// successful combination alone to a verified conjunction.
function circuitPath(m: HandleStudy, ground: Set<number>) {
  const a = m.access!,
    c = a.circuit!,
    { site } = a.link;
  const g = c.group,
    ref = m.latest;
  const missing = g.sites.filter(
    (n) =>
      !g.samples.some(
        (row) => row.gate === 'closed' && row.active.length === g.sites.length - 1 && !row.active.includes(n),
      ),
  );
  const movable = (p: Pose) => p.actors.some((h) => !g.sites.includes(h));
  const observed = accessRequirements(c, site, m.pose, ref);
  if (!observed) {
    ground.delete(site);
    if (!g.live.length || g.open) return;
    if (missing.length) {
      return walk(
        m,
        ground,
        (p) => missing.some((n) => g.sites.every((t) => occupied(p, t) === (t !== n))) && movable(p),
      );
    }
    return walk(m, ground, (p) => g.sites.every((t) => occupied(p, t)) && movable(p));
  }
  if (!a.proof || a.proof.event !== 'opening') return;
  if (g.open && !a.entered) {
    const support = g.samples.find((t) => t.ref === a.proof!.after);
    if (!support || support.gate !== 'open' || !observed.every((n) => support.active.includes(n))) return;
  }
  return transport(m, ground, observed);
}

export function accessPlan(m: HandleStudy, rows: NativeRows, remaining: number) {
  const a = m.access!,
    { control, site } = a.link;
  if (!accessPose(m, m.pose, rows)) return;
  const ground = new Set(m.floor);
  ground.add(site);
  let path: HandleStep[] | undefined;
  if (a.circuit) {
    if (!occupied(m.pose, site) && pad(m, rows) !== a.circuit.group.open) return;
    path = circuitPath(m, ground);
  } else if (!a.proof) {
    ground.delete(site);
    if (!dependency(a.link) || pad(m, rows) !== false) return;
    path = walk(m, ground, (p) => p.actors.includes(control));
  } else {
    if (
      a.proof.event !== 'opening' ||
      !occupied(m.pose, control) ||
      (!occupied(m.pose, site) && pad(m, rows) !== true)
    )
      return;
    if (
      !expectationFor(
        'C24',
        m.latest,
        ['origine', 'access/' + site, a.proof.after],
        ['utilisation', 'cross/' + site, 'access/' + site],
      )
    )
      return;
    if (!a.entered) {
      if (
        !expectationFor(
          'C28',
          m.latest,
          ['requiert', 'enter/' + site, String(site)],
          ['manque', String(site)],
          ['produit', 'occupy/' + control, String(site)],
        )
      )
        return;
      path = walk(m, ground, (p) => p.actors.includes(site));
    } else if (!a.replaced) {
      const holder = m.pose.actors.indexOf(control);
      if (
        holder < 0 ||
        !m.pose.bodies.some(
          (_, i) =>
            m.goals.some((g) => g.at === control && g.ink === m.colors[i]) &&
            expectationFor(
              'C19',
              m.latest,
              ['contact', String(control)],
              ['occupe', 'actor/' + holder, String(control)],
              ['compatible', 'load/' + i, String(control)],
            ),
        )
      )
        return;
      path = walk(m, ground, (p) =>
        p.bodies.some((n, i) => n === control && m.colors[i] === m.goals.find((g) => g.at === control)?.ink),
      );
    } else path = transport(m, ground);
  }
  if (!path?.length) return;
  const steps: HandleStep[] = [];
  for (const t of path.slice(0, Math.min(remaining, 16))) {
    t.proofs.push(
      ...[a.proof?.after, a.entered, a.replaced, a.transit, a.carried].filter((s): s is string => !!s),
    );
    if (a.circuit) {
      t.proofs.push(...a.circuit.group.proofs);
      if (contactChange(a.circuit.group, t).length) {
        // An experiment consumes a fresh snapshot. Commit its preparation
        // first if the command depends on a previous motion.
        if (steps.length) break;
        const trial = forecastContacts(a.circuit.group, site, t, m.latest);
        if (!trial) return;
        t.predictions = trial.forecasts;
      }
    }
    steps.push(t);
    if (
      (a.circuit && contactChange(a.circuit.group, t).length) ||
      t.selection ||
      !m.verified.includes(t.input) ||
      (t.test && !m.known[t.test]) ||
      t.after.actors.includes(site) ||
      t.after.bodies.includes(control) !== t.before.bodies.includes(control)
    )
      break;
  }
  return steps;
}
export function recordAccess(
  m: HandleStudy,
  s: HandleStep,
  left: NativeRows,
  right: NativeRows,
  before: string,
  after: string,
) {
  const a = m.access!,
    { site, control } = a.link;
  if (m.latest !== before || before === after || !accessPose(m, s.before, left)) return false;
  const held = occupied(s.after, control),
    attempted = !occupied(s.before, site) && s.after.actors.includes(site);
  const match = accessPose(m, s.after, right);
  const actual = accessPose(m, s.before, right);
  if (a.circuit) {
    const wasOpen = a.circuit.group.open;
    if (!match || !updateContacts(a.circuit, site, s, before, after, pad(m, right))) return false;
    if (!wasOpen && a.circuit.group.open) {
      const changed = contactChange(a.circuit.group, s);
      if (changed.length !== 1) return false;
      a.proof = interpretPassage(
        { ...a.link, control: changed[0]! },
        before,
        after,
        tile(left, m.grid, site),
        tile(right, m.grid, site),
        true,
      );
      if (a.proof?.event !== 'opening') return false;
    }
    if (wasOpen && !a.circuit.group.open) {
      const change = contactChange(a.circuit.group, s);
      if (change.length !== 1) return false;
      const effect = interpretPassage(
        { ...a.link, control: change[0]! },
        before,
        after,
        tile(left, m.grid, site),
        tile(right, m.grid, site),
        true,
      );
      if (effect?.event !== 'closing') return false;
      a.circuit.released = after;
    }
    if (!occupied(s.before, site) && occupied(s.after, site)) a.entered ??= after;
  } else if (!occupied(s.before, control) && held && match) {
    a.proof = interpretPassage(
      a.link,
      before,
      after,
      tile(left, m.grid, site),
      tile(right, m.grid, site),
      true,
    );
    if (a.proof?.event !== 'opening') return false;
  }
  if (!a.circuit && ((held && !occupied(s.after, site)) || attempted)) {
    const evidence = checkPassage(
      held && !!a.proof,
      pad(m, right),
      attempted,
      match ? true : actual ? false : null,
    );
    if (!evidence.propose.keep.length) return false;
    if (attempted) a.entered ??= after;
  }
  if (!match) {
    if (!s.test || s.selection) return false;
    const alone = { ...s.after, bodies: s.before.bodies };
    if (!alone.bodies.includes(alone.actors[s.actor]!) && accessPose(m, alone, right)) {
      m.known[s.test] = { moves: false, source: after };
      m.pose = alone;
      m.latest = after;
      return true;
    }
    if (!actual) return false;
    m.rejected.push(fingerprint(s.before) + '/' + s.input);
    m.latest = after;
    return true;
  }
  if (s.test && s.contact !== undefined) {
    const moves = s.before.bodies[s.contact] !== s.after.bodies[s.contact];
    m.known[s.test] = { moves, source: after };
  }
  if (
    !a.circuit &&
    s.after.bodies.includes(control) &&
    !s.before.bodies.includes(control) &&
    pad(m, right) === true
  )
    a.replaced = after;
  if (s.activation) {
    if (same(s.before.bodies, s.after.bodies)) a.transit = after;
    else {
      a.carried = after;
      const paired = m.surfaces.filter((t) => a.pair?.includes(t.at));
      if (a.transit && paired.length === 2 && paired[0]!.pattern === paired[1]!.pattern)
        m.transfer = { pattern: paired[0]!.pattern, input: s.input, subject: a.transit, cargo: after };
    }
  }
  if (!m.verified.includes(s.input)) m.verified.push(s.input);
  m.latest = after;
  m.pose = s.after;
  return true;
}
