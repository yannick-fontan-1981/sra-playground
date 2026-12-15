import type { NativeRows } from '../logos-engine/v6-native-types.ts';
import type { HandlePolicy } from '../logos-engine/v6-handle.ts';
import { axes, lattices, readHandleScene, type HandleScene } from './handle-observations.ts';
import { patternPixels, tile, observeGrip, readStation } from './handle-layers.ts';
import { explainJointCondition } from './inner-voice-joint-condition.ts';
import { jointAssignments } from './inner-voice-joint-assignments.ts';
import { admitGroup, crew, shift } from './handle-crew.ts';
import { supportTrials, type Holder } from './inner-voice-support-trials.ts';
import { feasible, networkPath, carry } from './handle-allocation.ts';
import { changedSwitches, forecastNetwork, reviseNetwork, type Network } from './handle-network.ts';
import { pairedMovement, movementTrial, pairedVerdict } from './inner-voice-paired-movement.ts';
import { relation } from './handle-transform.ts';
import { expectationFor } from './expected-coherences.ts';
import { dependency, interpretPassage, checkPassage, type Access } from './inner-voice-terrain.ts';
import type { HandleStudy, HandleStep, Pose, Contact } from './handle-study.ts';

import {
  forecastContacts,
  updateContacts,
  contactChange,
  accessRequirements,
  outputs,
  type Circuit,
  type Transfer,
} from './handle-circuit.ts';
export type AccessStudy = {
  tints?: Record<string, { ink: number; source: string } | null>;
  network?: Network;
  circuit?: Circuit;
  passage?: {
    sites: number[];
    transfer: Transfer;
    proofs?: NonNullable<ReturnType<typeof interpretPassage>>[];
  };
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

export function pad(m: HandleStudy, rows: NativeRows, site = m.access!.link.site) {
  const { terrain } = m.access!.link;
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
      const panel = m.access!.network?.links.find((t) => t.link.control === n);
      const onButton = !!panel || (m.access!.circuit?.group.sites.includes(n) ?? n === link.control);
      const exposed = m.access!.silhouette.filter(
        (j) =>
          !covered.has(j) &&
          !(onButton && !border(j, d)) &&
          !(
            (n === link.site ||
              m.access!.network?.links.some((t) => t.link.site === n) ||
              m.access!.circuit?.peers?.some((x) => x.site === n) ||
              m.access!.passage?.sites.includes(n)) &&
            border(j, d)
          ) &&
          station?.pattern[j] !== '1',
      );
      if (exposed.length < 2 || !exposed.every((j) => v[j] === m.ink)) return false;
      if (
        onButton &&
        !(panel?.button ?? m.access!.button).every(
          (x, j) =>
            (panel && !panel.exposed.includes(j)) ||
            j === mid ||
            border(j, d) ||
            covered.has(j) ||
            v[j] === x,
        )
      )
        return false;
      return true;
    }) &&
    p.bodies.every((n, i) => {
      const v = tile(rows, m.grid, n);
      return (
        v.filter((x) => x === m.colors[i]).length >= d &&
        (n !== link.control ||
          !!m.access!.network ||
          !!m.access!.circuit ||
          !!m.access!.passage ||
          v[mid] === marker)
      );
    })
  );
}
function networkState(m: HandleStudy, p: Pose, rows: NativeRows) {
  return m.access!.network!.links.every(({ link: l, proof }) =>
    occupied(p, l.site) ? !!proof && occupied(p, l.control) : pad(m, rows, l.site) === occupied(p, l.control),
  );
}

// Contiguous cells share a proposed control profile. Keep independent
// forecasts until every cell has answered the same dated intervention.
function circuitState(m: HandleStudy, p: Pose, rows: NativeRows) {
  const { link, circuit: c } = m.access!;
  return outputs(c!, link.site).every((n) =>
    occupied(p, n) ? c!.group.open : pad(m, rows, n) === c!.group.open,
  );
}
function crossingEvidence(m: HandleStudy, p: Pose) {
  const { link, circuit: c, proof } = m.access!;
  if (!c || !outputs(c, link.site).some((n) => occupied(p, n))) return [];
  if (!proof || proof.event !== 'opening' || !c.group.open) return;
  const refs = new Set([proof.after, ...(m.joint?.needs.map((n) => n.source) ?? [])]);
  for (const { site, group, opened } of [
    { site: link.site, group: c.group, opened: proof.after },
    ...(c.peers ?? []),
  ]) {
    if (!group.open || opened !== proof.after) return;
    const roles = accessRequirements({ group }, site, p, m.latest, m.joint);
    if (!roles?.length || !roles.every((t) => occupied(p, t))) return;
    group.proofs.forEach((ref) => refs.add(ref));
  }
  return [...refs];
}
function recordCircuit(
  m: HandleStudy,
  s: HandleStep,
  left: NativeRows,
  right: NativeRows,
  before: string,
  after: string,
) {
  const a = m.access!,
    c = a.circuit!,
    { site } = a.link;
  const changed = contactChange(c.group, s);
  if (!changed.length) return circuitState(m, s.after, right);
  if (changed.length !== 1) return false;
  const cells = [{ site, group: c.group, opened: a.proof?.after }, ...(c.peers ?? [])];
  const wasOpen = c.group.open;
  const results = cells.map((cell, j) => {
    const { site, group } = cell;
    const test = s.pressures?.[j];
    if (!test || test.cell !== site || test.input !== s.input || test.source !== before) return false;
    const branch = { group };
    const valid = updateContacts(branch, site, s, before, after, pad(m, right, site));
    cell.group = branch.group;
    if (!valid) return false;
    if (group.open === branch.group.open) return true;
    const proof = interpretPassage(
      { ...a.link, site, control: changed[0]! },
      before,
      after,
      tile(left, m.grid, site),
      tile(right, m.grid, site),
      true,
    );
    if (proof?.event !== (branch.group.open ? 'opening' : 'closing')) return false;
    if (branch.group.open) {
      cell.opened = after;
      if (j === 0) a.proof = proof;
    } else {
      delete cell.opened;
      if (j === 0) c.released = after;
    }
    return true;
  });
  c.group = cells[0]!.group;
  if (!results.every(Boolean) || !cells.every((t) => t.group.open === c.group.open)) return false;
  if (!wasOpen && c.group.open && !m.joint) {
    const law = explainJointCondition(String(site), c.group.sites, c.group.samples);
    if (law.status === 'verified' && law.schema) m.joint = law.schema;
  }
  return true;
}

export function accessGuard(m: HandleStudy, s: HandleStep, rows: NativeRows) {
  if (!accessPose(m, s.before, rows)) return false;
  if (s.assignment) {
    const { team, carriers, law } = s.assignment;
    const prior = m.known[law];
    if (
      !prior?.moves ||
      !s.proofs.includes(prior.source) ||
      s.before.bodies[team] !== s.after.bodies[team] ||
      !carriers.every((i) => s.before.actors[i] === s.after.actors[i] && crew(m, s.before, team).includes(i))
    )
      return false;
  }
  if (m.access!.network) {
    if (!networkState(m, s.before, rows)) return false;
    for (const { link, proof } of m.access!.network.links) {
      if (occupied(s.after, link.site) && (!proof || !s.proofs.includes(proof))) return false;
    }
  } else if (m.access!.circuit) {
    if (!circuitState(m, s.before, rows)) return false;
    const refs = crossingEvidence(m, s.after);
    if (!refs || !refs.every((r) => s.proofs.includes(r))) return false;
  } else {
    if (!m.access!.passage) return true;
    if (!readPassage(m, s.before, rows)) return false;
  }
  if (!s.activation) return true;
  const learned = m.access!.network?.transfer ?? m.access!.passage?.transfer ?? m.access!.circuit?.transfer;
  return (
    !!learned &&
    s.input === learned.input &&
    s.proofs.includes(learned.subject) &&
    s.proofs.includes(learned.cargo) &&
    m.surfaces.every((t) => {
      const view = readStation(m, s.before, rows, t);
      return t.pattern === learned.pattern && !!view && view.evidence.every((r) => s.proofs.includes(r));
    })
  );
}
function readPassage(m: HandleStudy, pose: Pose, rows: NativeRows) {
  const { passage, link } = m.access!;
  const held = occupied(pose, link.control);
  return passage!.sites.every((n) => (occupied(pose, n) ? held : pad(m, rows, n) === held));
}

export function accessAfter(m: HandleStudy, s: HandleStep, rows: NativeRows) {
  if (!accessPose(m, s.after, rows)) return false;
  if (m.access!.network) return networkState(m, s.after, rows);
  if (m.access!.passage) return readPassage(m, s.after, rows);
  const { control, site } = m.access!.link;
  const circuit = m.access!.circuit;
  if (circuit) {
    if (!contactChange(circuit.group, s).length) return circuitState(m, s.after, rows);
    const open = pad(m, rows);
    return (
      open !== null &&
      !!s.predictions?.some((t) => t.outcome === (open ? 'open' : 'closed')) &&
      outputs(circuit, site).every((n) => pad(m, rows, n) === open)
    );
  }
  return occupied(s.after, site) || pad(m, rows) === occupied(s.after, control);
}

const fingerprint = (p: Pose) => [p.active, ...p.actors, -1, ...p.bodies].join();
function occupiedContact(m: HandleStudy, p: Pose, at: number) {
  return m.marks.find((t) => p.bodies[t.index]! + t.direction === at);
}
export function transitions(m: HandleStudy, p: Pose, ground: Set<number>, preserve: number[] = []) {
  const out: HandleStep[] = [];
  const actor = p.active,
    here = p.actors[actor]!;
  const first = occupiedContact(m, p, here);
  const access = m.access;
  if (!access && !m.occlusions) return [];
  for (const [i, d] of axes.entries()) {
    const to = here + d;
    if (!ground.has(to) || p.actors.includes(to)) continue;
    const input = m.commands[i]!;
    if (m.rejected.includes(fingerprint(p) + '/' + input)) continue;
    const after = { active: actor, actors: [...p.actors], bodies: [...p.bodies] };
    after.actors[actor] = to;
    let mark = first;
    if ((access?.network || access?.circuit || m.occlusions) && p.bodies.includes(to))
      mark = m.marks.find((t) => p.bodies[t.index] === to && t.direction === -d);
    else if (access?.circuit || m.occlusions) {
      const collective = m.marks.filter(
        (t) =>
          p.bodies[t.index]! + t.direction === here &&
          m.known[relation(t, d) + ':group/' + crew(m, p, t.index).length]?.moves,
      );
      if (collective.length > 1) continue;
      mark = collective[0] ?? first;
    }
    const role = mark && relation(mark, d);
    // A rigid translation supported by peers at equivalent contacts is
    // testable even where the individual grip has never been used.
    const team = mark && (access?.passage || access?.circuit || m.occlusions) && crew(m, p, mark.index);
    const together =
      !!team &&
      team.length > 1 &&
      team.every((i) => {
        const peer = m.marks.find(
          (t) => t.index === mark!.index && p.bodies[t.index]! + t.direction === p.actors[i],
        );
        return peer && peer.index === mark!.index && relation(peer, d) === role;
      });
    // A group result does not prove that a single carrier suffices.
    const test = together ? role + ':group/' + team.length : role;
    const learned = test && m.known[test];
    const moves =
      mark &&
      (learned
        ? learned.moves
        : together ||
          (Math.abs(mark.direction) === Math.abs(d) &&
            ![mark.direction, -mark.direction, Math.abs(mark.direction) === 1 ? 64 : 1].some(
              (x) => m.known[relation(mark, x)]?.moves,
            )));
    if (mark && moves) {
      const old = p.bodies[mark.index]!,
        n = old + d;
      if (!ground.has(n) || p.bodies.includes(n) || after.actors.includes(n)) continue;
      if (together) {
        if (!shift(m, p, after, mark.index, d, ground)) continue;
      } else after.bodies[mark.index] = n;
      if (m.marks.some((t) => after.bodies.includes(after.bodies[t.index]! + t.direction))) continue;
    }
    if (after.bodies.includes(to)) continue;
    const circuit = access?.circuit;
    if (!access) {
      if (preserve.some((n) => !occupied(after, n))) continue;
    } else if (access.network) {
      if (!feasible(m, p, after)) continue;
    } else if (circuit) {
      const { site } = access.link;
      if (preserve.some((n) => !occupied(after, n))) continue;
      if (
        outputs(circuit, site).some((n) => occupied(after, n)) &&
        !circuit.group.sites.every((n) => occupied(after, n))
      )
        continue;
      if (circuit.group.sites.filter((n) => occupied(p, n) !== occupied(after, n)).length > 1) continue;
    } else {
      const { control, site } = access.link;
      if ((access.passage?.sites ?? [site]).some((n) => occupied(after, n)) && !occupied(after, control))
        continue;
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
export function walk(
  m: HandleStudy,
  ground: Set<number>,
  goal: (p: Pose) => boolean,
  preserve: number[] = [],
  allow?: (s: HandleStep) => boolean,
  paired = false,
) {
  const seen = new Set([fingerprint(m.pose)]);
  const queue = [{ p: m.pose, path: [] as HandleStep[] }];
  for (let i = 0; i < queue.length && i < 12000; i++) {
    const { p, path } = queue[i]!;
    const moves = transitions(m, p, ground, preserve);
    if (paired && m.access?.pair) {
      const jump = carry(m, p, ground, m.access.pair, m.access.circuit?.transfer);
      if (jump) moves.push(jump);
    }
    for (const step of moves) {
      if (allow && !allow(step)) continue;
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
  const prior = a.circuit?.transfer ?? a.passage?.transfer;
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
  const swap =
    !!prior &&
    index >= 0 &&
    p.bodies.includes(dst) &&
    candidates.some((c) => c.index === index) &&
    !preserve.includes(dst);
  if (!swap && demonstrated && (occupied(p, dst) || !candidates.some((c) => c.index === index))) {
    const path = walk(
      m,
      ground,
      (q) => candidates.some((c) => q.bodies[c.index] === src) && !occupied(q, dst),
      preserve,
    );
    if (prior) path?.forEach((s) => s.proofs.push(prior.cargo, prior.subject));
    return path;
  }
  const actor = p.actors.indexOf(src);
  if (actor === -1 && (index < 0 || !demonstrated)) return;
  const followers = (n: number) =>
    p.actors.filter((h) => {
      const mark = occupiedContact(m, p, h);
      return mark !== undefined && p.bodies[mark.index] === n;
    });
  const other = p.bodies.indexOf(dst);
  if (occupied(p, dst) && (!swap || other < 0)) return;
  if (swap && (!admitGroup(m, p, index, ref) || !admitGroup(m, p, other, ref))) return;
  const moves = pairedMovement(
    src,
    dst,
    actor === -1 ? followers(src) : [],
    swap ? followers(dst) : undefined,
  );
  if (!moves) return;
  const project = (n: number) => moves.get(n) ?? n;
  const after = { ...p, actors: p.actors.map(project), bodies: p.bodies.map(project) };
  const positions = [...after.actors, ...after.bodies];
  if (!positions.every((n) => ground.has(n)) || new Set(positions).size !== positions.length) return;
  if (swap) {
    if (m.colors[index] === m.colors[other] || m.rejected.includes(fingerprint(p) + '/' + m.interact)) return;
    if (m.marks.some((t) => after.bodies.includes(after.bodies[t.index]! + t.direction))) return;
    if (
      !options.some(
        (option) =>
          option.absent.length === options[0]!.absent.length &&
          option.values.every((i, j) => regions[j]!.has(after.bodies[i]!)),
      )
    )
      return;
  }
  if (
    !expectationFor(
      'C13',
      ref,
      ['disponible', m.interact],
      ['prévoit', swap ? 'exchange' : 'paired', m.interact, fingerprint(after)],
      ['prévoit', 'blocked', m.interact, fingerprint(p)],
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

// An already assembled team is a resource for the later crossing. Use the
// same physical transitions to find the comparison, the crossing and the
// release. Reservations apply to a phase, never to the whole episode.
function formation(m: HandleStudy) {
  const p = m.pose;
  for (const [index, body] of p.bodies.entries()) {
    const peers = crew(m, p, index);
    if (peers.length < 2) continue;
    const grips = peers.map(
      (i) => m.marks.find((t) => t.index === index && body + t.direction === p.actors[i])!,
    );
    const law = axes.find((d) => {
      const role = relation(grips[0]!, d);
      return grips.every((t) => relation(t, d) === role) && m.known[role + ':group/' + peers.length]?.moves;
    });
    if (law) {
      const lawKey = relation(grips[0]!, law) + ':group/' + peers.length;
      return { index, body, peers, law: lawKey, source: m.known[lawKey]!.source };
    }
  }
}
function supportPath(m: HandleStudy, ground: Set<number>, team: NonNullable<ReturnType<typeof formation>>) {
  const a = m.access!,
    c = a.circuit!,
    g = c.group,
    p = m.pose;
  const gates = outputs(c, a.link.site);
  const fixed = (q: Pose) =>
    q.bodies[team.index] === team.body && team.peers.every((i) => q.actors[i] === p.actors[i]);
  const settled = (q: Pose, i: number) => m.goals.some((t) => t.at === q.bodies[i] && t.ink === m.colors[i]);
  const distance = (x: number, y: number) => Math.abs((x % 64) - (y % 64)) + Math.abs((x >> 6) - (y >> 6));
  const helpers = (s: HandleStep) => fixed(s.after) && (!s.selection || !team.peers.includes(s.actor));
  if (settled(p, team.index)) {
    const free = new Set(ground);
    gates.forEach((n) => free.delete(n));
    return walk(m, free, (q) => q.bodies.every((_, i) => settled(q, i)), [], helpers);
  }
  if (!g.open) {
    const free = new Set(ground);
    gates.forEach((n) => free.delete(n));
    const resources: Holder[] = [];
    p.actors.forEach((at, id) => {
      if (!team.peers.includes(id))
        resources.push({ at, id, kind: 'actor', cost: (n) => distance(at, n), canHold: (n) => free.has(n) });
    });
    p.bodies.forEach((at, i) => {
      if (i === team.index || settled(p, i)) return;
      const dirs = m.marks
        .filter((t) => t.index === i && m.known[relation(t, -t.direction)]?.moves)
        .map((t) => -t.direction);
      if (!dirs.length) return;
      const reachable = new Set([at]);
      for (const n of reachable)
        for (const d of dirs) if (free.has(n - d) && free.has(n + d)) reachable.add(n + d);
      resources.push({
        id: ~i,
        at,
        kind: 'weight',
        canHold: (n) => reachable.has(n),
        cost: (n) => 2 * distance(at, n),
      });
    });
    const trials = supportTrials(g, resources, m.latest);
    for (const trial of trials) {
      const { ids, roles, omitted } = trial;
      const supports = (q: Pose) =>
        roles.every((n, i) => {
          const id = ids[i]!;
          return n === omitted ? !occupied(q, n) : (id < 0 ? q.bodies[~id] : q.actors[id]) === n;
        });
      const path = walk(
        m,
        free,
        supports,
        [],
        (s) =>
          helpers(s) &&
          roles.every((n, i) => {
            if (!occupied(s.after, n) || occupied(s.before, n)) return true;
            const id = ids[i]!;
            return n !== omitted && (id < 0 ? s.after.bodies[~id] : s.after.actors[id]) === n;
          }),
      );
      if (path?.length) {
        for (const s of path) {
          s.assignment = {
            roles,
            ids,
            ...(omitted === undefined ? {} : { omitted }),
            team: team.index,
            carriers: team.peers,
            law: team.law,
          };
          s.proofs.push(team.source);
        }
        return path;
      }
    }
    return;
  }
  if (!admitGroup(m, p, team.index, m.latest)) return;
  for (const { site, group } of [{ site: a.link.site, group: g }, ...(c.peers ?? [])]) {
    if (!accessRequirements({ group }, site, p, m.latest, m.joint)) return;
  }
  const preserve = g.sites;
  const together = (s: HandleStep) => {
    if (s.selection) return team.peers.includes(s.actor);
    if (!s.activation && (!s.test || !m.known[s.test]?.moves || s.contact !== team.index)) return false;
    const q = s.after;
    return (
      preserve.every((n) => occupied(q, n)) &&
      team.peers.every((i) => q.actors[i]! - q.bodies[team.index]! === p.actors[i]! - team.body)
    );
  };
  return walk(m, ground, (q) => settled(q, team.index), preserve, together, true);
}

// Test each missing condition against the same holders. Never promote a
// successful combination alone to a verified conjunction.
function circuitPath(m: HandleStudy, ground: Set<number>) {
  const a = m.access!,
    c = a.circuit!,
    { site } = a.link;
  const g = c.group,
    ref = m.latest;
  const team = formation(m);
  if (team) return supportPath(m, ground, team);

  const missing = g.sites.filter(
    (n) =>
      !g.samples.some(
        (row) => row.gate === 'closed' && row.active.length === g.sites.length - 1 && !row.active.includes(n),
      ),
  );
  const movable = (p: Pose) => p.actors.some((h) => !g.sites.includes(h));
  const observed = accessRequirements(c, site, m.pose, ref);
  if (!observed) {
    for (const n of outputs(c, site)) ground.delete(n);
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

function motionContext(s: HandleStep, source: string) {
  return { source, input: s.input, subject: fingerprint(s.before) + '>' + fingerprint(s.after) };
}
export function accessPlan(m: HandleStudy, rows: NativeRows, remaining: number) {
  const a = m.access!,
    { control, site } = a.link;
  if (!accessPose(m, m.pose, rows)) return;
  const ground = new Set(m.floor);
  ground.add(site);
  let path: HandleStep[] | undefined;
  if (a.network) {
    if (!networkState(m, m.pose, rows)) return;
    path = networkPath(m, ground, remaining, transitions);
  } else if (a.passage) {
    for (const n of a.passage.sites) ground.add(n);
    if (!readPassage(m, m.pose, rows)) return;
    if (
      occupied(m.pose, control) &&
      (!a.proof ||
        a.passage.proofs?.length !== a.passage.sites.length ||
        !a.passage.proofs.every((proof) => proof.event === 'opening' && proof.after === a.proof!.after))
    )
      return;
    path = transport(m, ground);
  } else if (a.circuit) {
    if (!circuitState(m, m.pose, rows)) return;
    for (const n of outputs(a.circuit, site)) ground.add(n);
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
    if (t.activation && (a.network || a.passage || a.circuit)) {
      if (steps.length) break;
      for (const surface of m.surfaces) {
        const view = readStation(m, t.before, rows, surface);
        if (!view) return;
        t.proofs.push(...view.evidence);
      }
    }
    if (a.network) {
      const net = a.network;
      if (changedSwitches(net, t).length) {
        if (steps.length) break;
        t.trial = forecastNetwork(net, t, m.latest);
        if (!t.trial) return;
      }
      for (const { link, proof } of net.links) {
        if (occupied(t.after, link.site) && !proof) return;
        if (proof) t.proofs.push(proof);
      }
    }
    if (a.circuit) {
      const refs = crossingEvidence(m, t.after);
      if (!refs) return;
      t.proofs.push(...a.circuit.group.proofs, ...refs);
      if (contactChange(a.circuit.group, t).length) {
        // An experiment consumes a fresh snapshot. Commit its preparation
        // first if the command depends on a previous motion.
        if (steps.length) break;
        const trial = forecastContacts(a.circuit.group, site, t, m.latest);
        if (!trial) return;
        t.predictions = trial.forecasts;
        t.pressures = [trial];
        for (const peer of a.circuit.peers ?? []) {
          const other = forecastContacts(peer.group, peer.site, t, m.latest);
          if (!other) return;
          t.pressures.push(other);
        }
      }
    }
    if ((a.circuit || a.network) && t.activation) {
      const prior = a.circuit?.transfer ?? a.network?.transfer;
      if (
        !prior ||
        !expectationFor(
          'C24',
          m.latest,
          ['origine', 'carry/' + prior.pattern, prior.cargo],
          ['utilisation', t.input, 'carry/' + prior.pattern],
        ) ||
        !expectationFor(
          'C13',
          m.latest,
          ['disponible', t.input],
          ['prévoit', 'paired', t.input, fingerprint(t.after)],
          ['prévoit', 'blocked', t.input, fingerprint(t.before)],
        )
      )
        return;
    }
    if ((a.passage || a.circuit) && t.contact !== undefined && crew(m, t.before, t.contact).length > 1) {
      if (!admitGroup(m, t.before, t.contact, m.latest)) return;
      if (
        t.test &&
        !m.known[t.test] &&
        !expectationFor(
          'C13',
          m.latest,
          ['disponible', t.input],
          ['prévoit', 'joint', t.input, fingerprint(t.after)],
          ['prévoit', 'blocked', t.input, fingerprint(t.before)],
        )
      )
        return;
    }
    if (
      (t.activation && (a.network || a.passage || a.circuit)) ||
      (a.passage && t.contact !== undefined && crew(m, t.before, t.contact).length > 1)
    ) {
      if (steps.length) break;
      t.trial = movementTrial(motionContext(t, m.latest));
    }
    steps.push(t);
    if (
      t.trial ||
      (a.passage &&
        (occupied(t.before, control) !== occupied(t.after, control) ||
          a.passage.sites.some((n) => occupied(t.after, n)))) ||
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
  if (a.passage || a.network || a.circuit) {
    if (s.activation || (a.passage && s.contact !== undefined && crew(m, s.before, s.contact).length > 1)) {
      const read = a.network ? networkState : a.circuit ? circuitState : readPassage;
      const verdict = pairedVerdict(
        s.trial,
        motionContext(s, before),
        after,
        match && read(m, s.after, right),
        actual && read(m, s.before, right),
      );
      if (verdict === 'blocked') {
        if (a.network) delete a.network.route;
        m.rejected.push(fingerprint(s.before) + '/' + s.input);
        m.latest = after;
        return true;
      }
      if (verdict !== 'movement') return false;
    }
  }
  if (a.network) {
    if (
      !match ||
      !reviseNetwork(m, s, left, right, before, after, (rows, n) => pad(m, rows, n)) ||
      !networkState(m, s.after, right)
    )
      return false;
    a.network.route?.shift();
  } else if (a.passage) {
    if (!match || !readPassage(m, s.after, right)) return false;
    if (!occupied(s.before, control) && held) {
      const proofs = [];
      for (const n of a.passage.sites) {
        const proof = interpretPassage(
          { ...a.link, site: n },
          before,
          after,
          tile(left, m.grid, n),
          tile(right, m.grid, n),
          true,
        );
        if (proof?.event !== 'opening') return false;
        proofs.push(proof);
      }
      a.passage.proofs = proofs;
      a.proof = proofs[0];
    }
    if (a.passage.sites.some((n) => occupied(s.after, n))) a.entered ??= after;
  } else if (a.circuit) {
    if (!match || !recordCircuit(m, s, left, right, before, after)) return false;
    if (outputs(a.circuit, site).some((n) => !occupied(s.before, n) && occupied(s.after, n)))
      a.entered ??= after;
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
  if (!a.network && !a.circuit && !a.passage && ((held && !occupied(s.after, site)) || attempted)) {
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
    !a.network &&
    !a.circuit &&
    !a.passage &&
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
  observeGrip(m, s.after, right, after);
  if (!m.verified.includes(s.input)) m.verified.push(s.input);
  m.latest = after;
  m.pose = s.after;
  return true;
}
