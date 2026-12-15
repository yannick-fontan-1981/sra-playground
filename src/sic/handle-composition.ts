import type { HandleStudy, HandleStep, Pose, Contact } from './handle-study.ts';
import type { NativeRows } from '../logos-engine/v6-native-types.ts';
import type { HandlePolicy } from '../logos-engine/v6-handle.ts';
import { axes, readHandleScene } from './handle-observations.ts';
import { jointMotion, mixedMotion, tryCoalition } from './handle-coalition.ts';
import { carry } from './handle-allocation.ts';
import { walk, transitions } from './handle-access.ts';
import { occupied, observePassages, outstandingPressure } from './handle-passages.ts';
import { tile, patternPixels } from './handle-layers.ts';
import { admitGroup } from './handle-crew.ts';
import { relation, rotate } from './handle-transform.ts';
import { expectationFor } from './expected-coherences.ts';
import { compareHistories } from './inner-voice-histories.ts';
import { exposureTest, reviewExposure, type Exposure } from './inner-voice-exposure.ts';
import { movementTrial, pairedVerdict } from './inner-voice-paired-movement.ts';

const solved = (m: HandleStudy, i: number, at = m.pose.bodies[i]) =>
  m.goals.some((g) => g.ink === m.colors[i] && g.at === at);
const same = (a: number[], b: number[]) => a.length === b.length && a.every((n, i) => n === b[i]);
const stable = (s: HandleStep) => same(s.before.bodies, s.after.bodies);
const occupiedBy = (p: Pose, i: number, marks: Contact[]) => marks.map((t) => p.bodies[i]! + t.direction);
const profile = (marks: { pattern: string; direction: number }[]) =>
  marks
    .map((t) => t.direction + '/' + t.pattern)
    .sort()
    .join(';');
const context = (s: HandleStep, source: string) => ({
  source,
  input: s.input,
  subject: [s.before, s.after].map((p) => [p.active, ...p.actors, -1, ...p.bodies].join()).join('>'),
});
const requirement = (m: HandleStudy, goal: string, need: number, provider: string) =>
  expectationFor(
    'C28',
    m.latest,
    ['requiert', goal, String(need)],
    ['manque', String(need)],
    ['produit', provider, String(need)],
  );

// A closed band is relevant if restoring just that connection joins an
// outstanding load to its goal. This is a relaxed test, not a motion plan.
function reach(start: number, ground: Set<number>, pair: number[]) {
  const seen = new Set([start]);
  for (const at of seen) {
    for (const d of axes) if (ground.has(at + d)) seen.add(at + d);
    if (pair.includes(at)) for (const n of pair) if (ground.has(n)) seen.add(n);
  }
  return seen;
}
function restore(m: HandleStudy, ground: Set<number>, pair: number[], retain: number[]) {
  const group = m.occlusions!.passages;
  for (const t of group) {
    const { control, site } = t.link;
    if (t.open || occupied(m.pose, control)) continue;
    const plus = new Set([
      ...ground,
      ...group.filter((x) => x.link.control === control).map((x) => x.link.site),
    ]);
    const missing = m.pose.bodies.findIndex((at, i) => {
      if (solved(m, i)) return false;
      const marks = m.marks.filter((x) => x.index === i);
      if (
        marks.length > 1 &&
        axes.some((d) => m.known[relation(marks[0]!, d) + ':group/' + marks.length]?.moves)
      ) {
        const additional = project(m, i, marks, plus, pair);
        return !!additional && !additional.probe && !project(m, i, marks, ground, pair);
      }
      const direct = reach(at, ground, pair),
        withAccess = reach(at, plus, pair);
      return m.goals.some((g) => g.ink === m.colors[i] && !direct.has(g.at) && withAccess.has(g.at));
    });
    if (
      missing < 0 ||
      !expectationFor(
        'C26',
        m.latest,
        ['bloqué', String(site)],
        ['commande', String(control)],
        ['indiceLien', String(control), String(site)],
      ) ||
      !requirement(m, 'move/' + missing, site, 'restore/' + control)
    )
      continue;
    const path = walk(m, ground, (p) => occupied(p, control), retain, stable);
    if (path?.length) {
      path[0]!.proofs.push(t.source);
      return path[0];
    }
  }
}

// Search the reachable translations of one group. Include an untried
// interface as an experiment only when known edges do not reach a goal.
function project(m: HandleStudy, i: number, marks: Contact[], ground: Set<number>, pair: number[]) {
  const start = m.pose.bodies[i]!,
    others = m.pose.bodies.filter((_, j) => j !== i);
  const valid = (at: number) =>
    [at, ...marks.map((t) => at + t.direction)].every((n) => ground.has(n) && !others.includes(n));
  const queue = [{ at: start, path: [] as number[] }],
    seen = new Set([start]);
  let probe: (typeof queue)[number] | undefined;
  for (const node of queue) {
    const { at, path } = node;
    if (solved(m, i, at)) return { ...node, probe: false };
    const surface = m.surfaces.find((t) => t.at === at);
    if (!probe && surface && m.interact && !pair.includes(at) && !m.failed.includes(surface.pattern))
      probe = node;
    const destinations = axes
      .filter((d) => {
        return jointMotion(m, marks, d);
      })
      .map((d) => at + d);
    if (pair.includes(at)) destinations.push(...pair);
    for (const n of destinations)
      if (!seen.has(n) && valid(n)) {
        seen.add(n);
        queue.push({ at: n, path: [...path, n] });
      }
  }
  if (probe) return { ...probe, probe: true };
}
function transformQuestion(m: HandleStudy, i: number): Exposure | undefined {
  const site = m.pose.bodies[i]!,
    t = m.surfaces.find((a) => a.at === site);
  if (
    !t ||
    !m.interact ||
    !expectationFor('C09', m.latest, ['nouvelAccès', String(site)], ['interaction', m.interact, String(site)])
  )
    return;
  return {
    subject: 'contacts/' + site,
    input: m.interact,
    source: m.latest,
    reason: t.pattern,
    origin: m.origin,
    alternatives: [
      { model: 'reconfigured', reply: 'changed' },
      { model: 'inert', reply: 'stable' },
    ],
  };
}
function route(m: HandleStudy, ground: Set<number>, pair: number[], retain: number[]) {
  const p = m.pose;
  for (const [i, body] of p.bodies.entries()) {
    if (solved(m, i)) continue;
    const marks = m.marks.filter((t) => t.index === i);
    if (marks.length < 2 || !axes.some((d) => jointMotion(m, marks, d))) continue;
    const plan = project(m, i, marks, ground, pair);
    if (!plan) continue;
    const n = plan.path[0];
    if (n === undefined) {
      const question = transformQuestion(m, i),
        trial = question && exposureTest(question);
      if (!trial || !question) return;
      return {
        before: p,
        after: p,
        input: trial.input,
        actor: p.active,
        selection: false,
        interaction: { index: i, surface: question.reason },
        trial,
        proofs: [question.origin],
      } satisfies HandleStep;
    }
    const ready = (pose: Pose) => occupiedBy(pose, i, marks).every((n) => pose.actors.includes(n));
    if (!ready(p)) {
      const slots = occupiedBy(p, i, marks);
      const missing = slots.find((x) => !p.actors.includes(x))!;
      if (!requirement(m, 'carry/' + body, missing, 'occupy/' + missing)) return;
      const path = walk(
        m,
        ground,
        ready,
        retain,
        (s) => stable(s) && (!s.selection || !retain.includes(s.after.actors[s.actor]!)),
      );
      return path?.[0];
    }
    if (!admitGroup(m, p, i, m.latest)) return;
    if (pair.includes(body) && pair.includes(n)) {
      const jump = carry(m, p, ground, pair, m.transfer);
      if (!jump || jump.after.bodies[i] !== n) return;
      return { ...jump, trial: movementTrial(context(jump, m.latest)) };
    }
    const lead = occupiedBy(p, i, marks);
    if (mixedMotion(m, marks) && lead.includes(p.actors[p.active]!))
      return tryCoalition(m, p, ground, i, n - body);
    const move = transitions(m, p, ground, retain).find((s) =>
      lead.includes(p.actors[p.active]!)
        ? s.after.bodies[i] === n && ready(s.after)
        : s.selection && lead.includes(s.after.actors[s.actor]!),
    );
    if (move && move.selection === false && (!move.test || !m.known[move.test]?.moves)) return;
    return move;
  }
}
// A held resource becomes available again only after the remaining goal
// can be reached without traversing any of the conditional cells.
// Reassign an actor when the remaining work is in a component that the
// crew has left. Clear the crossing before freeing any pressure source.
function returnCrew(m: HandleStudy, ground: Set<number>, pair: number[], retain: number[]) {
  const p = m.pose;
  const remaining = p.bodies.filter((_, i) => !solved(m, i));
  if (!remaining.length) return;
  for (const dst of pair) {
    const region = reach(dst, ground, []);
    if (p.actors.some((n) => region.has(n)) || !remaining.every((n) => region.has(n)) || occupied(p, dst))
      continue;
    const src = pair.find((n) => !region.has(n));
    if (src === undefined || !requirement(m, 'service/' + remaining.join(), dst, 'transfer/' + src)) continue;
    const ready = (r: Pose) =>
      r.actors.includes(src) && m.occlusions!.passages.every((t) => !occupied(r, t.link.site));
    if (!ready(p)) return walk(m, ground, ready, retain, stable)?.[0];
    const jump = carry(m, p, ground, pair, m.transfer);
    if (jump && jump.after.actors.includes(dst))
      return { ...jump, trial: movementTrial(context(jump, m.latest)) };
  }
}
function finish(m: HandleStudy, ground: Set<number>) {
  const p = m.pose,
    free = new Set(ground);
  for (const g of m.occlusions!.passages) free.delete(g.link.site);
  if (
    p.bodies.some(
      (at, i) =>
        !solved(m, i) &&
        m.marks.some(
          (t) =>
            t.index === i &&
            axes.some(
              (d) => m.known[relation(t, d) + ':group/' + m.marks.filter((x) => x.index === i).length]?.moves,
            ),
        ),
    )
  )
    return;
  const parked = p.bodies.flatMap((n, i) => (solved(m, i) ? [n] : []));
  const idle = p.actors.filter((n) =>
    m.marks.some((t) => parked.includes(p.bodies[t.index]!) && n === p.bodies[t.index]! + t.direction),
  );
  const choices: HandleStep[][] = [];
  for (const [i, n] of p.bodies.entries()) {
    if (solved(m, i) || !m.marks.some((t) => t.index === i && m.known[relation(t, -t.direction)]?.moves))
      continue;
    const path = walk(
      m,
      free,
      (r) => solved(m, i, r.bodies[i]),
      parked,
      (s) =>
        (!s.selection || !idle.includes(s.after.actors[s.actor]!)) &&
        s.after.bodies.every((x, j) => j === i || x === p.bodies[j]) &&
        (stable(s) || (!!s.test && !!m.known[s.test]?.moves)),
    );
    if (path?.length) choices.push(path);
  }
  return choices.sort((a, b) => a.length - b.length)[0]?.[0];
}
function allowed(m: HandleStudy, p: Pose, rows: NativeRows) {
  const q = m.occlusions!,
    mid = (m.grid.pitch ** 2) >> 1;
  if (
    !p.actors.every((at, i) => {
      const v = tile(rows, m.grid, at);
      return v.filter((x) => x === m.ink).length >= 2 && (i !== p.active || v[mid] === q.marker);
    })
  )
    return false;
  return p.bodies.every(
    (at, i) => tile(rows, m.grid, at).filter((x) => x === m.colors[i]).length >= m.grid.pitch,
  );
}
function support(m: HandleStudy, s: HandleStep) {
  const proofs = [
    ...s.proofs,
    m.origin,
    m.latest,
    ...m.occlusions!.reviews.filter((x) => x.unique === 'actor').map((x) => x.after),
    ...m.occlusions!.exposed.map((t) => t.ref),
  ];
  for (const [j, n] of s.before.bodies.entries())
    if (n !== s.after.bodies[j] && m.configProof[j]) proofs.push(m.configProof[j]!);
  for (const a of m.occlusions!.passages)
    if (occupied(s.after, a.link.site)) {
      if (!a.open || !a.held.every((n) => occupied(s.after, n))) return;
      proofs.push(a.source);
    }
  return [...new Set(proofs)];
}
function placeSupport(m: HandleStudy, rows: NativeRows, ground: Set<number>) {
  if (
    m.occlusions!.passages.length ||
    !m.pose.bodies.some((_, i) =>
      mixedMotion(
        m,
        m.marks.filter((t) => t.index === i),
      ),
    )
  )
    return;
  const q = outstandingPressure(m, rows);
  if (!q || !requirement(m, 'pass/' + q.site, q.missing, 'occupy/' + q.missing)) return;
  const available = new Set([...ground, q.missing]);
  const path = walk(
    m,
    available,
    (p) => p.bodies.includes(q.missing),
    q.held,
    (s) => stable(s) || !!(s.test && m.known[s.test]?.moves && s.after.bodies.includes(q.missing)),
  );
  return path?.[0];
}
export function compose(m: HandleStudy, rows: NativeRows): HandleStep | undefined {
  const p = m.pose,
    q = m.occlusions!;
  if (!allowed(m, p, rows) || q.reviews.some((r) => !r.unique) || m.goals.length !== p.bodies.length) return;
  const ground = new Set([...m.floor, ...m.surfaces.map((t) => t.at), ...m.goals.map((t) => t.at)]);
  const retain: number[] = [];
  for (const t of q.passages) {
    if (!t.open) {
      ground.delete(t.link.site);
      continue;
    }
    ground.add(t.link.site);
    for (const n of t.held) if (occupied(p, n) && !retain.includes(n)) retain.push(n);
  }
  const pair = m.surfaces.filter((t) => t.pattern === m.transfer?.pattern).map((t) => t.at);
  if (pair.length !== 2 || !m.transfer || m.interact !== m.transfer.input) return;
  const step: HandleStep | undefined =
    placeSupport(m, rows, ground) ??
    restore(m, ground, pair, retain) ??
    route(m, ground, pair, retain) ??
    returnCrew(m, ground, pair, retain) ??
    finish(m, ground);
  if (!step) return;
  // Recheck the observed terrain and clearance at the actual crossing.
  for (const t of q.passages) {
    const { site, terrain } = t.link;
    if (!occupied(step.after, site)) continue;
    const v = tile(rows, m.grid, site);
    const tips = m.marks
      .filter((x) => p.bodies[x.index]! + x.direction === site)
      .flatMap((x) => {
        const ix = patternPixels(x.pattern, m.grid.pitch, x.direction);
        const ink = p.actors.includes(site) ? v[ix[0]!]! : m.colors[x.index]!;
        if (ink < 0 || [m.ink, m.grid.floor, q.marker].includes(ink) || !ix.every((j) => v[j] === ink))
          return [];
        return ix.map((j) => ({ j, ink }));
      });
    const revealed = terrain.rim.filter((j) => !tips.some((a) => a.j === j));
    if (
      revealed.length <= terrain.rim.length / 2 ||
      !terrain.rim.every((j, i) => v[j] === t.rim[i] || tips.some((a) => a.j === j && a.ink === v[j])) ||
      (!occupied(p, site) && !terrain.visible.every((j) => v[j] === terrain.floor))
    )
      return;
  }
  if (step.activation || step.interaction) {
    const needed = step.activation ? pair : [p.bodies[step.interaction!.index]!];
    for (const at of needed) {
      const surface = m.surfaces.find((t) => t.at === at),
        pixels = tile(rows, m.grid, at);
      if (!surface || !surface.mask.every((v, j) => surface.pattern[j] === '0' || pixels[j] === v)) return;
    }
  }
  const proofs = support(m, step);
  if (proofs) return { ...step, proofs };
}

export function composedGuard(m: HandleStudy, s: HandleStep, rows: NativeRows, ref: string) {
  if (ref !== m.latest) return false;
  const plan = compose(m, rows);
  return !!plan && JSON.stringify(plan) === JSON.stringify(s);
}
function transformation(m: HandleStudy, s: HandleStep, rows: NativeRows, ref: string, policy: HandlePolicy) {
  const i = s.interaction!.index,
    body = m.pose.bodies[i]!,
    initial = m.marks.filter((t) => t.index === i);
  const scene =
    readHandleScene(
      rows,
      ref,
      policy,
      m.grid,
      m.goals,
      m.surfaces,
      m.marks.map((t) => t.pattern),
    ) ?? readHandleScene(rows, ref, policy);
  if (!scene || !allowed(m, m.pose, rows) || !initial.length) return;
  const now = scene.marks.filter((t) => t.body === body),
    result = profile(now);
  const same = profile(initial) === result;
  const alternatives = [1, 3].filter((k) => profile(rotate(initial, k)) === result);
  const histories = compareHistories(alternatives, (k) => profile(rotate(initial, k)));
  const added =
    now.length === initial.length + 1 &&
    initial.every((t) => now.some((r) => r.direction === t.direction && r.pattern === t.pattern));
  const q = transformQuestion(m, i);
  if (!q) return;
  const review = reviewExposure(
    q,
    s.trial,
    ref,
    same ? 'stable' : added || histories.status === 'common' ? 'changed' : null,
  );
  if (!review?.unique) return;
  return { review, now, alternatives };
}
export function composedCheck(
  m: HandleStudy,
  s: HandleStep,
  rows: NativeRows,
  ref: string,
  policy: HandlePolicy,
) {
  if (s.interaction) return !!transformation(m, s, rows, ref, policy);
  const match = allowed(m, s.after, rows);
  if (s.activation || (s.trial && s.contact !== undefined))
    return (
      pairedVerdict(s.trial, context(s, m.latest), ref, match, allowed(m, s.before, rows)) === 'movement'
    );
  return match;
}
export function recordComposition(
  m: HandleStudy,
  s: HandleStep,
  left: NativeRows,
  right: NativeRows,
  old: string,
  ref: string,
  policy: HandlePolicy,
) {
  if (old === ref || !composedGuard(m, s, left, old) || !composedCheck(m, s, right, ref, policy))
    return false;
  const q = m.occlusions!;
  if (s.interaction) {
    const changed = transformation(m, s, right, ref, policy);
    if (!changed) return false;
    const { index, surface } = s.interaction;
    q.reviews.push(changed.review);
    if (surface) m.failed.push(surface);
    if (changed.review.unique === 'reconfigured') {
      m.configProof[index] = ref;
      m.marks = [
        ...m.marks.filter((t) => t.index !== index),
        ...changed.now.map(({ direction, pattern }) => ({ index, direction, pattern })),
      ];
      q.turns = changed.alternatives;
    }
  }
  observePassages(m, s, left, right, old, ref);
  m.pose = s.after;
  m.latest = ref;
  return true;
}
