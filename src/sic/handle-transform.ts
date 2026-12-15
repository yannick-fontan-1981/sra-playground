import type { HandlePolicy } from '../logos-engine/v6-handle.ts';
import type { HandleStudy, HandleStep, Contact } from './handle-study.ts';
import { axes, type HandleScene } from './handle-observations.ts';
import { expectationFor } from './expected-coherences.ts';
import { review } from './inner-voice-common.ts';

type Mark = Pick<Contact, 'direction' | 'pattern'>;
export type Change = { input: string; source: string; turn?: number; extra?: Mark; before: string };
export type Interaction = { index: number; surface?: string; expected?: Mark[] };
const circle = [1, 64, -1, -64];
export const rotate = (marks: Mark[], n: number) =>
  marks.map(({ pattern, direction }) => ({
    pattern,
    direction: circle[(circle.indexOf(direction) + n) % 4]!,
  }));
const same = (a: Mark[], b: Mark[]) =>
  a.length === b.length &&
  a.every((t) => b.some((u) => t.direction === u.direction && t.pattern === u.pattern));
const profile = (marks: Mark[]) =>
  marks
    .map((t) => t.direction + '/' + t.pattern)
    .sort()
    .join(';');
const atBody = (s: HandleScene, at: number) => s.marks.filter((t) => t.body === at);
const local = (m: HandleStudy, i: number) => m.marks.filter((t) => t.index === i);
function applied(law: Change, marks: Mark[]) {
  if (law.turn) return rotate(marks, law.turn);
  if (law.extra && law.before === profile(marks) && !marks.some((t) => t.direction === law.extra!.direction))
    return [...marks, law.extra];
}
export function interactionMatches(scene: HandleScene, step: HandleStep) {
  const test = step.interaction;
  if (!test?.expected) return true;
  return same(test.expected, atBody(scene, step.before.bodies[test.index]!));
}
export function reconcileInterface(
  m: HandleStudy,
  s: HandleStep,
  prior: HandleScene,
  after: HandleScene,
  ref: string,
  policy: HandlePolicy,
) {
  const { index, surface } = s.interaction!;
  const body = m.pose.bodies[index]!,
    before = atBody(prior, body),
    now = atBody(after, body);
  if (s.input !== m.interact || surface !== m.surfaces.find((t) => t.at === body)?.pattern) return false;
  const stable = m.pose.bodies.every((n) => n === body || same(atBody(prior, n), atBody(after, n)));
  if (!stable || !before.length || !same(before, local(m, index))) return false;
  if (!surface) {
    if (!same(before, now) || m.pose.bodies.some((n) => m.surfaces.some((t) => t.at === n))) return false;
    m.control = { input: s.input, source: ref };
    return true;
  }
  const turns = [1, 3].filter((n) => same(rotate(before, n), now));
  const extra = now.filter((t) => !before.some((p) => p.direction === t.direction));
  const unique = m.pose.bodies.filter((n) => m.surfaces.some((t) => t.at === n)).length === 1;
  const bindings = { site: before[0]!.site, body, source: ref };
  const facts = {
    same_level: true,
    distinct_observations: ref !== m.latest,
    same_pose: true,
    stable_peers: stable,
    unique_surface: unique,
    unique_quarter_turn: turns.length === 1 && !same(before, now),
    one_extra_contact: extra.length === 1 && same([...before, extra[0]!], now),
  };
  const candidates = (['rotated', 'extended'] as const).flatMap((p) => policy(p, bindings, facts) ?? []);
  const check = review({
    premises: { observed: unique },
    claims: ['rotated', 'extended', 'unchanged'].map((id) => ({
      id,
      needs: ['observed'],
      tested: true,
      witness: id === 'unchanged' ? same(before, now) : candidates.some((c) => c.predicate === id),
    })),
    goal: 'rotated',
    boundary: true,
    handled: false,
  });
  if (candidates.length !== 1 || !check.propose.keep.includes(candidates[0]!.predicate)) {
    if (!same(before, now)) return false;
    delete m.changes[surface];
    m.failed.push(surface + '/' + profile(before));
    return true;
  }
  const effect = candidates[0]!;
  m.witnesses.push(effect);
  m.changes[surface] = {
    source: ref,
    input: s.input,
    before: profile(before),
    ...(effect.predicate === 'rotated'
      ? { turn: turns[0]! }
      : { extra: { pattern: extra[0]!.pattern, direction: extra[0]!.direction } }),
  };
  m.marks = [
    ...m.marks.filter((t) => t.index !== index),
    ...now.map((t) => ({ index, pattern: t.pattern, direction: t.direction })),
  ];
  m.configProof[index] = ref;
  return true;
}

import { groupViability } from './inner-voice-group-viability.ts';
import { admitGroup, crew, shift, teamFor } from './handle-crew.ts';
type Move = { delta: number; mark?: Mark; expected?: Mark[]; source?: string };
type Path = { index: number; at: number; marks: Mark[]; moves: Move[]; probe?: boolean };
function options(m: HandleStudy, index: number) {
  const floor = new Set(m.floor);
  const other = m.pose.bodies.filter((_, i) => i !== index);
  for (const n of other) floor.delete(n);
  const blocked = new Set(
    m.marks.filter((t) => t.index !== index).map((t) => m.pose.bodies[t.index]! + t.direction),
  );
  const queue: Path[] = [{ at: m.pose.bodies[index]!, marks: local(m, index), index, moves: [] }];
  const covered = m.surfaces.find((t) => t.at === m.pose.bodies[index] && t.concealed !== undefined);
  const seen = new Set<string>(),
    found: Path[] = [];
  // Simulate changes of orientation separately from the path to the next grip.
  for (let i = 0; i < queue.length && i < 4096; i++) {
    const p = queue[i]!,
      { at, marks, moves } = p;
    const key = at + '/' + profile(marks);
    if (
      seen.has(key) ||
      !floor.has(at) ||
      blocked.has(at) ||
      marks.some((t) => other.includes(at + t.direction))
    )
      continue;
    seen.add(key);
    if (
      covered &&
      moves.length === 1 &&
      moves[0]!.delta &&
      m.configProof[index] &&
      crew(m, m.pose, index).length === marks.length &&
      m.pose.actors[m.pose.active] === m.pose.bodies[index]! + moves[0]!.mark!.direction
    ) {
      found.push({ ...p, probe: true });
    }
    if (m.goals.some((g) => g.at === at && g.ink === m.colors[index])) {
      if (moves.length) found.push(p);
      continue;
    }
    const surface = m.surfaces.find((t) => t.at === at);
    if (surface && !m.failed.includes(surface.pattern + '/' + profile(marks))) {
      const law = m.changes[surface.pattern];
      if (!law) found.push({ ...p, probe: true, moves: [...moves, { delta: 0 }] });
      else {
        const turned = applied(law, marks);
        if (turned)
          queue.push({
            ...p,
            marks: turned,
            moves: [...moves, { delta: 0, expected: turned, source: law.source }],
          });
      }
    }
    for (const mark of moves.length || crew(m, m.pose, index).length !== marks.length
      ? marks
      : [...marks].sort(
          (a, b) =>
            Number(at + b.direction === m.pose.actors[m.pose.active]) -
            Number(at + a.direction === m.pose.actors[m.pose.active]),
        ))
      for (const delta of axes) {
        if (
          !floor.has(at + mark.direction) ||
          (!floor.has(at + mark.direction + delta) && delta !== -mark.direction)
        )
          continue;
        const rel = relation(mark, delta),
          learned = m.known[rel];
        if (!learned?.moves) continue;
        queue.push({ ...p, at: at + delta, moves: [...moves, { delta, mark, source: learned.source }] });
      }
  }
  return found;
}
export const relation = (mark: Mark, d: number) =>
  mark.pattern + ':' + (d === mark.direction ? 'out' : d === -mark.direction ? 'in' : 'side');
function approach(m: HandleStudy, target: number, actor: number) {
  const here = m.pose.actors[actor]!,
    seen = new Set([...m.pose.bodies, ...m.pose.actors]);
  const queue = [{ at: here, path: [] as number[] }];
  for (let i = 0; i < queue.length; i++) {
    const { at, path } = queue[i]!;
    if (at === target) return path;
    const held = m.marks.filter((t) => m.pose.bodies[t.index]! + t.direction === at);
    for (const [j, d] of axes.entries()) {
      const n = at + d;
      if (seen.has(n) || !m.floor.includes(n) || held.some((t) => m.known[relation(t, d)]?.moves)) continue;
      seen.add(n);
      queue.push({ at: n, path: [...path, j] });
    }
  }
}
const eligible = (m: HandleStudy, index: number) =>
  !m.goals.some((g) => g.at === m.pose.bodies[index] && g.ink === m.colors[index]);
export function changingRoute(m: HandleStudy, available: readonly string[], ref: string, remaining: number) {
  const input = m.interact;
  if (!m.surfaces.length || !input || !available.includes(input)) return;
  const bodies = m.pose.bodies.map((_, i) => i).filter((i) => eligible(m, i));
  if (!bodies.length) return;
  const paths = bodies.flatMap((i) => options(m, i));
  const complete = paths.filter((p) => !p.probe);
  const choices = new Map<number, Set<number>>();
  for (const p of complete) {
    if (!choices.has(p.at)) choices.set(p.at, new Set());
    choices.get(p.at)!.add(p.index);
  }
  // A union of compatible goals can hide two objects competing for the same goal.
  function assign(rest: number[], used: Set<number>): boolean {
    const positions = [...choices.keys()].filter((n) => !used.has(n));
    if (!rest.length) return true;
    return (
      groupViability(
        ref,
        rest.map((i) => ({
          criterion: 'body/' + i,
          candidates: positions.filter((n) => choices.get(n)!.has(i)).map((n) => 'destination/' + n),
        })),
      ).status === 'witness'
    );
  }
  const missing = !assign(bodies, new Set());
  const probes = paths.filter((p) => p.probe);
  const candidates =
    missing && probes.length
      ? probes
      : complete.filter(
          (p) =>
            missing ||
            assign(
              bodies.filter((i) => i !== p.index),
              new Set([p.at]),
            ),
        );
  const onSupport = bodies.filter((i) => m.surfaces.some((t) => t.at === m.pose.bodies[i]));
  const order = (p: Path) => (p.probe ? 0 : choices.get(p.at)!.size);
  const effort = (p: Path) => p.moves.length;
  const plans: { rank: number; cost: number; steps: HandleStep[] }[] = [];
  for (const p of candidates) {
    if (candidates.some((t) => onSupport.includes(t.index)) && !onSupport.includes(p.index)) continue;
    const { index } = p,
      body = m.pose.bodies[index]!,
      move = p.moves[0]!;
    const here = m.surfaces.find((t) => t.at === body);
    const shared = teamFor(m, index, ref);
    const sources = [
      ...new Set(
        [
          m.configProof[index],
          ...(shared?.proofs ?? []),
          m.groups[index]?.source,
          here?.fixed,
          move.source,
          m.control?.source,
          ...p.moves.map((v) => v.source),
        ].filter((x): x is string => !!x),
      ),
    ];
    const rank = m.intent?.index === index && m.intent.goal === p.at ? -1 : order(p);
    const cost = effort(p);
    const pose = m.pose;
    if (!move.delta || (!m.control && !m.pose.bodies.some((n) => m.surfaces.some((t) => t.at === n)))) {
      if (!move.delta && !here) continue;
      if (!move.delta && m.pose.bodies.filter((n) => m.surfaces.some((t) => t.at === n)).length !== 1)
        continue;
      if (
        !move.expected &&
        !expectationFor(
          'C13',
          ref,
          ['disponible', input],
          ['prévoit', 'orientation', input, 'rotation'],
          ['prévoit', 'extension', input, 'addition'],
          ['prévoit', 'stable', input, 'unchanged'],
        )
      )
        continue;
      const interaction: Interaction = {
        index,
        ...(here ? { surface: here.pattern } : {}),
        ...(move.expected ? { expected: move.expected } : {}),
      };
      plans.push({
        rank,
        cost,
        steps: [
          {
            ...(!p.probe ? { intent: { index, goal: p.at } } : {}),
            before: pose,
            after: pose,
            input,
            actor: pose.active,
            selection: false,
            proofs: sources,
            interaction,
          },
        ],
      });
      continue;
    }
    if (
      here?.concealed !== undefined &&
      !expectationFor(
        'C13',
        ref,
        ['disponible', m.commands[axes.indexOf(move.delta)]!],
        ['prévoit', 'fixed', m.commands[axes.indexOf(move.delta)]!, 'mark_stays'],
        ['prévoit', 'carried', m.commands[axes.indexOf(move.delta)]!, 'mark_moves'],
      )
    )
      continue;
    const actors = crew(m, pose, index);
    const sites = local(m, index).map((t) => body + t.direction);
    const driver = body + move.mark!.direction;
    const required = Math.max(m.groups[index]?.count ?? 1, shared?.count ?? 1);
    const preparing = required > 1 && actors.length < required;
    const targets =
      preparing && pose.actors.includes(driver) ? sites.filter((n) => !pose.actors.includes(n)) : [driver];
    for (const target of targets) {
      const prepare = preparing && actors.length + Number(!pose.actors.includes(target)) <= required;
      if (
        prepare &&
        !expectationFor(
          'C28',
          ref,
          ['requiert', 'move/' + body, String(target)],
          ['manque', String(target)],
          ['produit', 'reach/' + target, String(target)],
        )
      )
        continue;
      for (const actor of pose.actors.keys()) {
        if (prepare && actors.includes(actor)) continue;
        const walk = approach(m, target, actor);
        if (!walk || (actor !== pose.active && !available.includes('ACTION6'))) continue;
        const steps: HandleStep[] = [];
        let before = pose;
        if (actor !== pose.active) {
          const after = { ...pose, active: actor };
          steps.push({ before, after, input: 'ACTION6', actor, selection: true, proofs: sources });
          before = after;
        }
        for (const j of prepare ? walk : [...walk, axes.indexOf(move.delta)]) {
          const d = axes[j]!,
            at = before.actors[actor]!,
            to = at + d;
          const mark = m.marks.find((t) => pose.bodies[t.index]! + t.direction === at);
          const after = { ...before, actors: [...before.actors], bodies: [...before.bodies] };
          after.actors[actor] = to;
          if (at === target && (!admitGroup(m, before, index, ref) || !shift(m, before, after, index, d))) {
            steps.length = 0;
            break;
          }
          if (
            after.actors.some((n) => after.bodies.includes(n)) ||
            new Set(after.actors).size !== after.actors.length
          ) {
            steps.length = 0;
            break;
          }
          const test = mark && relation(mark, d);
          const previous = test && m.known[test];
          steps.push({
            before,
            after,
            input: m.commands[j]!,
            actor,
            selection: false,
            proofs: previous ? [...new Set([...sources, previous.source])] : sources,
            ...(mark ? { test: test!, contact: mark.index } : {}),
          });
          before = after;
        }
        // Expose an uninterrupted translation while this grip and heading remain the same.
        const costToGrip = steps.length - 1;
        for (const next of prepare ? [] : p.moves.slice(1)) {
          const previous = steps.at(-1);
          if (
            !previous ||
            steps.length >= remaining ||
            next.delta !== move.delta ||
            next.mark?.direction !== move.mark!.direction ||
            next.mark.pattern !== move.mark!.pattern
          )
            break;
          const after = { ...before, actors: [...before.actors], bodies: [...before.bodies] };
          if (!shift(m, before, after, index, next.delta)) break;
          if (new Set([...after.actors, ...after.bodies]).size !== after.actors.length + after.bodies.length)
            break;
          steps.push({ ...previous, before, after });
          before = after;
        }
        if (steps.length && steps.length <= remaining)
          plans.push({
            rank,
            cost: cost + costToGrip,
            steps: steps.map((s) => (p.probe ? s : { ...s, intent: { index, goal: p.at } })),
          });
      }
    }
  }
  const route = plans.sort((a, b) => a.rank - b.rank || a.cost - b.cost)[0];
  if (!route) return;
  const prefix: HandleStep[] = [];
  for (const step of route.steps.slice(0, Math.min(16, remaining))) {
    const state = [step.before.active, ...step.before.actors, -1, ...step.before.bodies].join(',');
    if (!available.includes(step.input) || m.rejected.includes(state + '/' + step.input)) break;
    if (step.test && !m.known[step.test]) {
      if (
        prefix.length ||
        !expectationFor(
          'C13',
          ref,
          ['disponible', step.input],
          ['prévoit', 'coupled', step.input, 'translation'],
          ['prévoit', 'independent', step.input, 'stationary'],
        )
      )
        break;
    }
    prefix.push(step);
    if (
      step.selection ||
      step.interaction ||
      !m.verified.includes(step.input) ||
      (step.test && !m.known[step.test])
    )
      break;
  }
  return prefix.length ? prefix : undefined;
}
