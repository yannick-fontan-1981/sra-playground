import { axes, onGrid } from './handle-observations.ts';
import { relation } from './handle-transform.ts';
import { admitGroup, teamFor } from './handle-crew.ts';
import type { HandleStudy, Pose, Contact, HandleStep } from './handle-study.ts';
import { expectationFor } from './expected-coherences.ts';
import { phasePlan } from './decision-phases.ts';
import type { NativeCommand } from '../logos-engine/v6-native-types.ts';
import { clearForUse, type Clearance } from './inner-voice-occupancy.ts';
import { observeUse } from './inner-voice-prerequisite.ts';
import { citePreparation } from './inner-voice-use-chain.ts';
import { additions, tile } from './handle-layers.ts';
import { reviewEffects } from './inner-voice-occupancy.ts';
import type { NativeRows } from '../logos-engine/v6-native-types.ts';

export type Linked = {
  pending?: Clearance;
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
function movePossible(m: HandleStudy, i: number, n: number, marks: Contact[], d: number) {
  return (
    marks.length > 0 &&
    marks.every(
      (t) => known(m, t, d) && m.floor.includes(n + t.direction) && m.floor.includes(n + d + t.direction),
    ) &&
    free(m, i, n + d, marks)
  );
}

type Walk = { pose: Pose; path: HandleStep[] };
// Search jointly for an assignment of the visible actors to contacts.
// Do not walk through a known displacement of a different piece.
function assemble(m: HandleStudy, index: number, d: number, proofs: string[], budget: number) {
  const origin = m.pose,
    body = origin.bodies[index]!,
    marks = local(m, index);
  const targets = marks.map((t) => body + t.direction),
    occupied = new Set([...origin.bodies, ...targets]);
  const goal = new Set([body + d, ...targets.map((n) => n + d)].filter((n) => !occupied.has(n)));
  if (!targets.length || targets.length > origin.actors.length) return;
  const heuristic = (p: Pose) =>
    targets.reduce((sum, n) => sum + Math.min(...p.actors.map((a) => distance(n, a))), 0) +
    p.actors.filter((n) => goal.has(n)).length;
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

function route(m: HandleStudy, index: number) {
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
    if (change?.turn) {
      const next = turn(marks, change.turn);
      if (free(m, index, at, next)) queue.push({ at, marks: next, moves: [...moves, 0] });
    }
  }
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
      ...local(m, i).map((t) => m.known[relation(t, d)]!.source),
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
  for (const { i, moves } of options) {
    const d = moves[0]!;
    if (!d) {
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
        const contactSites = local(m, i).map((t) => cur + t.direction);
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

export function linkedReturn(m: HandleStudy, s: HandleStep, old: NativeRows, next: NativeRows, ref: string) {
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
            local(m, i).some((x) => t.direction === x.direction && t.pattern === x.pattern),
        );
        effects.push(complete ? true : changed.length ? null : false);
        if (complete) updated.push(...expected);
      } else {
        const extra = additions(m, old, next, i);
        effects.push(extra.length === 1 ? true : null);
        if (extra.length === 1) updated.push(...local(m, i), ...extra);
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
