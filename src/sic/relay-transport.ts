import { createTransportPortfolio } from './transport-portfolio.ts';
import { packingTrial } from '../gsa/packing-trial.ts';
import { finish } from '../gsa/search-coordinator.ts';
import { relayPortfolio, type Trial } from '../gsa/relay-portfolio.ts';
import { pushSteps, transportGraph, type Push, type PushSpace, type Tuning } from '../gsa/push-portfolio.ts';
import type { State } from '../gsa/push-step.ts';

// A single-worker alternative to parallel lanes. Both macro engines search
// the same public graph, but with separate target orders and open queues.
export function relayTransport(b: PushSpace, start: State, limit: number, bytes: number) {
  const { reach } = transportGraph(b);
  const key = (s: State) =>
    s.boxes
      .slice()
      .sort((a, b) => a - b)
      .join(',') +
    '/' +
    reach(s).anchor;
  function restore(id: string) {
    const [loads, anchor] = id.split('/');
    if (!loads || !anchor) return;
    const boxes = loads.split(',').map(Number),
      player = Number(anchor);
    if (
      !b.floor.has(player) ||
      boxes.includes(player) ||
      boxes.length !== b.goals.length ||
      new Set(boxes).size !== boxes.length ||
      boxes.some((p) => !b.floor.has(p))
    )
      return;
    return { boxes, player };
  }
  function apply(s: State, a: Push, commands?: number[]) {
    const dest = a.from + a.delta;
    if (
      !b.directions.includes(a.delta) ||
      !s.boxes.includes(a.from) ||
      !b.floor.has(dest) ||
      s.boxes.includes(dest)
    )
      return;
    const { parent } = reach(s);
    const path: number[] = [];
    for (let p = a.from - a.delta; p !== s.player;) {
      const prev = parent.get(p);
      if (prev === undefined) return;
      path.push(b.directions.indexOf(p - prev) + 1);
      p = prev;
    }
    commands?.push(...path.reverse(), b.directions.indexOf(a.delta) + 1);
    return { boxes: s.boxes.map((p) => (p === a.from ? dest : p)), player: a.from };
  }
  function engine(tuning: Tuning): Trial<State, Push> {
    return function* (from, to, cap, lease) {
      const target = to ? key(to) : undefined;
      // Intermediate goals require the right operator component. Final-board
      // inverse roots for the whole game would be invalid for this subproblem.
      const space = to ? { ...b, goals: to.boxes, solved: (s: State) => key(s) === target } : b;
      return yield* pushSteps(space, from, cap, 'features', {
        ...tuning,
        lease,
        policies: to ? ['macro', 'full', 'novelty'] : tuning.policies,
      });
    };
  }
  const result = finish(
    relayPortfolio(
      { key, restore, apply, solved: b.solved },
      start,
      [
        engine({
          policies: ['macro', 'pull', 'toward'],
          experiments: { corral: 'frontier', sideMatching: true, freeGoal: true },
        }),
        packingTrial(b),
      ],
      { limit, bytes },
    ),
  );
  if (result.status !== 'solved') return;
  const moves: number[] = [];
  let state = start;
  for (const a of result.actions) {
    const next = apply(state, a, moves);
    if (!next) return;
    state = next;
  }
  if (!b.solved(moves.reduce((s, id) => b.step(s, id), start))) return;
  return { strategy: 'relay', moves, expanded: result.expanded };
}

export function createRelayTransportPortfolio(limit = 60000, bytes = 96 * 1024 * 1024) {
  return createTransportPortfolio(async (scene) => relayTransport(scene, scene.start, limit, bytes));
}

// Some domains require a nonempty cycle even when every slot is already
// filled. This rule is opt-in: ordinary solved observations stay terminal.
export function circularTransport(b: PushSpace, start: State, limit: number, bytes: number) {
  if (!b.solved(start)) return relayTransport(b, start, limit, bytes);
  const { reach, edges } = transportGraph(b);
  const { parent } = reach(start);
  const candidates = [...edges(start, false)];
  let spent = 0;
  for (let slice = 64; spent < limit && candidates.length; slice *= 2) {
    for (const [a, next] of candidates) {
      if (spent >= limit) break;
      const path: number[] = [];
      for (let p = a.from - a.delta; p !== start.player;) {
        const previous = parent.get(p)!;
        path.push(b.directions.indexOf(p - previous) + 1);
        p = previous;
      }
      const cap = Math.min(slice, limit - spent);
      const trial = relayTransport(b, next, cap, bytes);
      spent += trial?.expanded ?? cap;
      if (!trial) continue;
      const moves = [...path.reverse(), b.directions.indexOf(a.delta) + 1, ...trial.moves];
      if (b.solved(moves.reduce((s, id) => b.step(s, id), start)))
        return { strategy: 'circular', moves, expanded: spent };
    }
  }
}
