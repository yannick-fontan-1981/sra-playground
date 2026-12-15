import { jointAssignments } from './inner-voice-joint-assignments.ts';
import { axes, onGrid, readHandleScene } from './handle-observations.ts';
import { relation } from './handle-transform.ts';
import { admitGroup, teamFor } from './handle-crew.ts';
import type { HandleStudy, Pose, Contact, HandleStep } from './handle-study.ts';
import { expectationFor } from './expected-coherences.ts';
import { phasePlan } from './decision-phases.ts';
import type { NativeCommand } from '../logos-engine/v6-native-types.ts';
import { clearForUse, type Clearance } from './inner-voice-occupancy.ts';
import { observeUse } from './inner-voice-prerequisite.ts';
import { citePreparation } from './inner-voice-use-chain.ts';
import { additions, tile, patternPixels } from './handle-layers.ts';
import { reviewEffects } from './inner-voice-occupancy.ts';
import type { NativeRows } from '../logos-engine/v6-native-types.ts';

export type Linked = {
  pending?: Clearance;
  explored?: string[];
  sufficient?: Record<number, { count: number; source: string }>;
  outcome?: string;
  refs: string[];
  answered?: string[];
};
const around = [1, 64, -1, -64];
const turn = (marks: Contact[], k: number) =>
  marks.map((t) => ({ ...t, direction: around[(around.indexOf(t.direction) + k) % 4]! }));
const local = (m: HandleStudy, i: number) => m.marks.filter((t) => t.index === i);
const distance = (a: number, b: number) => Math.abs((a % 64) - (b % 64)) + Math.abs((a >> 6) - (b >> 6));
const known = (m: HandleStudy, t: Contact, d: number) => m.known[relation(t, d)]?.moves;
function free(m: HandleStudy, i: number, n: number, marks: Contact[]) {
  const others = m.pose.bodies.filter((_, k) => k !== i);
  return (
    m.floor.includes(n) &&
    !others.includes(n) &&
    !m.marks.some((t) => t.index !== i && m.pose.bodies[t.index]! + t.direction === n) &&
    marks.every((t) => onGrid(m.grid, n + t.direction) && !others.includes(n + t.direction))
  );
}
// A successful motion supplies an upper bound on the required crew, not
// a minimum. A new contact need not entail an additional participant.
function availableCrew(m: HandleStudy, n: number, marks: Contact[], d: number) {
  return marks.filter(
    (t) => known(m, t, d) && m.floor.includes(n + t.direction) && m.floor.includes(n + d + t.direction),
  );
}
function movePossible(m: HandleStudy, i: number, n: number, marks: Contact[], d: number) {
  const required = m.linked?.sufficient?.[i]?.count ?? marks.length;
  return required > 0 && availableCrew(m, n, marks, d).length >= required && free(m, i, n + d, marks);
}

type Walk = { pose: Pose; path: HandleStep[] };
// Search jointly for an assignment of the visible actors to contacts.
// Do not walk through a known displacement of a different piece.
function assemble(m: HandleStudy, index: number, d: number, proofs: string[], budget: number) {
  const origin = m.pose,
    body = origin.bodies[index]!,
    marks = availableCrew(m, body, local(m, index), d);
  const targets = marks.map((t) => body + t.direction),
    occupied = new Set([...origin.bodies, ...targets]);
  const goal = new Set([body + d, ...targets.map((n) => n + d)].filter((n) => !occupied.has(n)));
  if (!targets.length || targets.length > origin.actors.length) return;
  // A bystander on a non-selected but compatible grip would also move.
  const clear = local(m, index)
    .filter((t) => !marks.includes(t) && known(m, t, d))
    .map((t) => body + t.direction);
  for (const site of clear) goal.add(site);
  // A single carrier cannot cover multiple simultaneous contacts. Bind
  // distinct actors once, then compare the remaining distance of each team.
  const indices = origin.actors.map((_, i) => i);
  const pairings = jointAssignments(
    targets.map(() => indices),
    [],
    [
      {
        id: 'distinct carriers',
        holds: (values) => new Set(values).size === values.length,
      },
    ],
    512,
  );
  if (pairings.status !== 'supported') return;
  const heuristic = (p: Pose) =>
    Math.min(
      ...pairings.possible.map(({ values }) =>
        values.reduce((sum, a, k) => sum + distance(targets[k]!, p.actors[a]!), 0),
      ),
    ) + p.actors.filter((n) => goal.has(n)).length;
  const queue: Walk[][] = [],
    seen = new Map<string, number>();
  let first = Infinity;
  function enqueue(p: Pose, path: HandleStep[]) {
    const key = [p.active, ...p.actors].join('/');
    if (path.length >= budget || (seen.get(key) ?? Infinity) <= path.length) return;
    seen.set(key, path.length);
    const cost = path.length + 2 * heuristic(p);
    (queue[cost] ??= []).push({ pose: p, path });
    first = Math.min(first, cost);
  }
  enqueue(origin, []);
  for (let count = 0; count < 3000 && first < queue.length; count++) {
    while (first < queue.length && !queue[first]?.length) first++;
    const w = queue[first]?.pop();
    if (!w) return;
    const { pose: p, path } = w;
    if (!heuristic(p)) {
      if (!admitGroup(m, p, index, m.latest)) return;
      const crew = targets.map((n) => p.actors.indexOf(n));
      const actor = [...crew]
        .sort((a, b) => Number(b === p.active) - Number(a === p.active))
        .find(
          (a) =>
            !m.marks.some(
              (t) => t.index !== index && p.bodies[t.index]! + t.direction === p.actors[a] && known(m, t, d),
            ),
        );
      if (actor === undefined) return;
      const before = { ...p, active: actor };
      if (actor !== p.active)
        path.push({ before: p, after: before, actor, input: 'ACTION6', selection: true, proofs });
      const after = {
        ...before,
        bodies: p.bodies.map((n, k) => (k === index ? n + d : n)),
        actors: p.actors.map((n, k) => (crew.includes(k) ? n + d : n)),
      };
      path.push({
        before,
        after,
        actor,
        input: m.commands[axes.indexOf(d)]!,
        contact: index,
        selection: false,
        proofs,
      });
      return path;
    }
    for (const [actor, at] of p.actors.entries()) {
      const held = m.marks.filter((t) => p.bodies[t.index]! + t.direction === at);
      for (const [j, delta] of axes.entries()) {
        const n = at + delta;
        if (
          !m.floor.includes(n) ||
          p.bodies.includes(n) ||
          p.actors.includes(n) ||
          held.some((t) => known(m, t, delta))
        )
          continue;
        const before = { ...p, active: actor },
          after = { ...before, actors: p.actors.map((a, k) => (actor === k ? n : a)) };
        const steps = [...path];
        if (actor !== p.active)
          steps.push({ before: p, after: before, actor, input: 'ACTION6', selection: true, proofs });
        steps.push({ before, after, actor, input: m.commands[j]!, selection: false, proofs });
        enqueue(after, steps);
      }
    }
  }
}

function route(m: HandleStudy, index: number, explore = false) {
  const targets = m.goals
    .filter(
      (g) =>
        g.ink === m.colors[index] &&
        expectationFor(
          'C01',
          m.latest,
          ['marque', String(m.pose.bodies[index]), String(g.ink)],
          ['marque', String(g.at), String(g.ink)],
        ),
    )
    .map((g) => g.at);
  const start = m.pose.bodies[index]!;
  if (targets.includes(start)) return;
  let experiment: number[] | undefined;
  const queue = [{ at: start, marks: local(m, index), moves: [] as number[] }],
    seen = new Set<string>();
  for (let k = 0; k < queue.length && k < 1024; k++) {
    const { at, marks, moves } = queue[k]!;
    if (targets.includes(at)) return moves;
    const key = [at, ...marks.map((t) => t.direction)].join('/');
    if (seen.has(key)) continue;
    seen.add(key);
    for (const d of axes)
      if (movePossible(m, index, at, marks, d)) queue.push({ at: at + d, marks, moves: [...moves, d] });
    const site = m.surfaces.find((s) => s.at === at);
    const change = site && m.changes[site.pattern];
    if (site && !change && !m.linked?.explored?.includes(site.pattern) && !experiment)
      experiment = [...moves, 0];
    if (change?.turn) {
      const next = turn(marks, change.turn);
      if (free(m, index, at, next)) queue.push({ at, marks: next, moves: [...moves, 0] });
    }
  }
  return explore ? experiment : undefined;
}
function roster(m: HandleStudy) {
  return m.pose.bodies.flatMap((at, i) => {
    const s = m.surfaces.find((t) => t.at === at);
    if (!s) return [];
    const change = m.changes[s.pattern];
    const expected = change?.turn ? turn(local(m, i), change.turn) : undefined;
    return [{ i, at, s, change, expected }];
  });
}
function demands(m: HandleStudy) {
  return roster(m).flatMap((x) =>
    (x.expected ?? local(m, x.i)).map((t) => ({
      role: 'tip/' + x.i + '/' + t.direction,
      kind: 'contact',
      site: String(x.at + t.direction),
    })),
  );
}
function occupants(p: Pose) {
  return p.bodies.map((at, i) => ({ role: 'piece/' + i, kind: 'body', site: String(at) }));
}
function trigger(m: HandleStudy, proofs: string[]): HandleStep[] {
  const p = m.pose;
  return [
    { before: p, after: p, actor: p.active, input: m.interact!, selection: false, proofs, activation: true },
  ];
}
function movementProof(m: HandleStudy, i: number, d: number) {
  const group = teamFor(m, i, m.latest);
  return [
    ...new Set([
      ...local(m, i).flatMap((t) => (known(m, t, d) ? [m.known[relation(t, d)]!.source] : [])),
      ...(m.linked?.sufficient?.[i] ? [m.linked.sufficient[i]!.source] : []),
      ...(group?.proofs ?? []),
      ...m.linked!.refs,
    ]),
  ];
}

export function linkedPlan(m: HandleStudy, budget: number) {
  const group = roster(m),
    state = m.linked!;
  if (!m.interact || !budget) return;
  const question = group.find((t) => t.expected);
  const predicted = demands(m);
  const conflicts = predicted.filter((t) => m.pose.bodies.includes(Number(t.site)));
  if (question && conflicts.length) {
    const choices = [];
    for (const site of new Set(conflicts.map((t) => Number(t.site)))) {
      const i = m.pose.bodies.indexOf(site);
      if (group.some((x) => x.i === i)) continue;
      for (const d of axes) {
        if (!movePossible(m, i, site, local(m, i), d)) continue;
        const proof = movementProof(m, i, d);
        const path = assemble(m, i, d, proof, budget - 1);
        if (path && path.length < budget)
          choices.push({
            path,
            input: path.at(-1)!.input,
            proof: proof[0]!,
            after: occupants(path.at(-1)!.after),
            cost: path.length,
          });
      }
    }
    const resolution = clearForUse({
      source: m.latest,
      proof: question.change!.source,
      command: m.interact,
      supports: group.map((x) => String(x.at)),
      demands: predicted,
      occupants: occupants(m.pose),
      compatible: [],
      alternatives: choices,
    });
    if (!resolution) return;
    const path = choices[resolution.index]!.path;
    for (const step of path) step.proofs = [...new Set([...step.proofs, question.change!.source])];
    path.at(-1)!.clearance = resolution;
    return path;
  }
  if (question && state.pending) {
    const confirmed = citePreparation([state.pending.use], m.latest, m.interact, state.pending.use.condition);
    if (!confirmed) return;
    return trigger(m, [...confirmed.refs, question.change!.source]);
  }
  const options = m.pose.bodies
    .flatMap((_, i) => {
      const moves = route(m, i);
      return moves?.length ? [{ i, moves }] : [];
    })
    .sort((a, b) => a.moves.length - b.moves.length);
  if (!options.length)
    for (const i of m.pose.bodies.keys()) {
      const moves = route(m, i, true);
      if (moves) options.push({ i, moves });
    }
  for (const { i, moves } of options) {
    const d = moves[0]!;
    if (!d) {
      if (
        group.length === 1 &&
        group[0]?.i === i &&
        !group[0].change &&
        expectationFor(
          'C13',
          m.latest,
          ['disponible', m.interact],
          ['prévoit', 'same-sites', m.interact, 'replacement'],
          ['prévoit', 'more-sites', m.interact, 'addition'],
          ['prévoit', 'unchanged', m.interact, 'stable'],
        )
      )
        return trigger(m, [m.latest]);
      if (question && group.every((t) => t.expected))
        return trigger(
          m,
          group.map((t) => t.change!.source),
        );
      continue;
    }
    const plan = assemble(m, i, d, movementProof(m, i, d), budget);
    if (plan) {
      for (const next of moves.slice(1)) {
        if (next !== d || plan.length >= Math.min(budget, 16)) break;
        const prior = plan.at(-1)!;
        const before = prior.after;
        const cur = before.bodies[i]!;
        if (!movePossible(m, i, cur, local(m, i), d)) break;
        const available = availableCrew(m, cur, local(m, i), d);
        const contactSites = available.map((t) => cur + t.direction);
        if (available.length !== local(m, i).length) break;
        if (
          m.marks.some((t) => t.index !== i && contactSites.includes(before.bodies[t.index]! + t.direction))
        )
          break;
        const actors = before.actors.map((n) => (contactSites.includes(n) ? n + d : n));
        const bodies = before.bodies.map((n, k) => (k === i ? n + d : n));
        if (new Set([...actors, ...bodies]).size !== actors.length + bodies.length) break;
        plan.push({ ...prior, before, after: { ...before, actors, bodies } });
      }
      return plan;
    }
  }
}

export function linkedReturn(
  m: HandleStudy,
  s: HandleStep,
  old: NativeRows,
  next: NativeRows,
  ref: string,
  policy: import('../logos-engine/v6-handle.ts').HandlePolicy,
) {
  const state = m.linked!;
  if (s.clearance) {
    const p = {
      ...s.clearance.use,
      start: m.latest,
      last: m.latest,
      sources: [...new Set([...s.clearance.use.sources, m.latest])],
    };
    const present = demands(m).every((t) => !s.after.bodies.includes(Number(t.site)));
    const use = observeUse(p, {
      scope: p.scope,
      before: m.latest,
      after: ref,
      action: s.input,
      condition: p.condition,
      present,
    });
    if (use.status !== 'available') return false;
    state.pending = { ...s.clearance, use };
    state.answered = s.clearance.questions;
  }
  if (s.activation) {
    const group = roster(m),
      effects: (boolean | null)[] = [];
    const updated: Contact[] = [];
    for (const { at, i, expected } of group) {
      if (expected) {
        const sites = new Set([...expected, ...local(m, i)].map((t) => at + t.direction));
        const changed = [...sites].filter(
          (n) => JSON.stringify(tile(old, m.grid, n)) !== JSON.stringify(tile(next, m.grid, n)),
        );
        const complete = expected.every(
          (t) =>
            changed.includes(at + t.direction) ||
            local(m, i).some((x) => {
              if (t.direction !== x.direction) return false;
              if (t.pattern === x.pattern) return true;
              // A fixed stencil can cover every distinguishing pixel. Require a
              // separate visible change and verify every exposed pixel of this tip.
              const site = at + t.direction;
              const surface = m.surfaces.find((s) => s.at === site);
              if (!surface || !changed.length || m.pose.actors.includes(site)) return false;
              const pixels = patternPixels(t.pattern, m.grid.pitch, t.direction);
              const before = patternPixels(x.pattern, m.grid.pitch, x.direction);
              const right = tile(next, m.grid, site);
              return (
                pixels.some((j) => surface.pattern[j] !== '1') &&
                right.every((v, j) =>
                  surface.pattern[j] === '1'
                    ? v === surface.mask[j]
                    : pixels.includes(j) === before.includes(j) &&
                      v === (pixels.includes(j) ? m.colors[i] : surface.mask[j]),
                )
              );
            }),
        );
        effects.push(complete ? true : changed.length ? null : false);
        if (complete) updated.push(...expected);
      } else {
        // A visible mark can change its role while retaining its site.
        // Do not infer this from a pixel change or an additional contact.
        if (group.length === 1) {
          const slots = local(m, i);
          const read = (frame: NativeRows, id: string) =>
            readHandleScene(
              frame,
              id,
              policy,
              m.grid,
              m.goals,
              m.surfaces,
              m.marks.map((t) => t.pattern),
              m.attached,
            )?.marks.filter((t) => t.body === at);
          const before = read(old, m.latest),
            after = read(next, ref);
          if (
            before &&
            after &&
            slots.length === before.length &&
            after.length === slots.length &&
            slots.every(
              (t) =>
                before.some((b) => b.direction === t.direction && b.pattern === t.pattern) &&
                after.filter((a) => a.direction === t.direction).length === 1,
            )
          ) {
            const changes = slots.filter(
              (t) => after.find((a) => a.direction === t.direction)!.pattern !== t.pattern,
            );
            const site = group[0]!.s;
            if (changes.length === 1) {
              const changed = changes[0]!,
                pattern = after.find((a) => a.direction === changed.direction)!.pattern;
              const keys = Object.keys(m.known).filter(
                (k) => k.split(':')[0] === pattern && m.known[k]!.moves,
              );
              if (
                keys.length &&
                expectationFor(
                  'C20',
                  ref,
                  ['forme', 'old', changed.pattern],
                  ['forme', 'new', pattern],
                  ['interface', 'old', String(at + changed.direction)],
                  ['interface', 'new', String(at + changed.direction)],
                )
              ) {
                effects.push(true);
                updated.push(...slots.map((t) => (t === changed ? { ...t, pattern } : t)));
                (state.explored ??= []).push(site.pattern);
                continue;
              }
            }
          }
        }
        const extra = additions(m, old, next, i);
        effects.push(extra.length === 1 ? true : null);
        if (extra.length === 1) {
          updated.push(...local(m, i), ...extra);
          (state.explored ??= []).push(group.find((t) => t.i === i)!.s.pattern);
        }
      }
    }
    const check = reviewEffects(m.latest, ref, s.input, effects);
    state.outcome = check?.observed ?? 'unresolved';
    if (state.pending) {
      const p = state.pending.use;
      const result = observeUse(p, {
        scope: p.scope,
        before: m.latest,
        after: ref,
        condition: p.condition,
        action: s.input,
        present: true,
        effect: check?.observed === 'all' ? true : check?.observed === 'none' ? false : null,
      });
      if (result.status !== 'used') return false;
      delete state.pending;
    }
    if (check?.observed !== 'all') return false;
    m.marks = [...m.marks.filter((t) => !group.some((x) => x.i === t.index)), ...updated];
    state.refs.push(ref);
  }
  if (s.contact !== undefined && s.before.bodies[s.contact] !== s.after.bodies[s.contact]) {
    const index = s.contact;
    const delta = s.after.bodies[index]! - s.before.bodies[index]!;
    const count = s.before.actors.filter(
      (n, i) =>
        s.after.actors[i] === n + delta &&
        local(m, index).some((t) => n === s.before.bodies[index]! + t.direction),
    ).length;
    const memory = (state.sufficient ??= {});
    if (count > 0 && count < (memory[index]?.count ?? Infinity)) memory[index] = { count, source: ref };
  }
  m.pose = s.after;
  m.latest = ref;
  return true;
}
export function clearancePhases(
  family: string,
  ref: string,
  actions: NativeCommand[],
  steps: (HandleStep | undefined)[],
  state?: Linked,
) {
  if (!state) return;
  const pending = steps.at(-1)?.clearance ?? (steps[0]?.activation ? state.pending : undefined);
  if (!pending) return;
  const { use, questions } = pending;
  return phasePlan(
    family,
    ref,
    use.start,
    use.sources,
    actions,
    steps.map((s) => ({
      phase: s?.selection ? 'selection' : s?.activation ? 'intervention' : 'preparation',
      rules: questions,
      question: JSON.stringify([use.condition, use.producer, use.consumer]),
    })),
  );
}
