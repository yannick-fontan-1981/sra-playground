import { createTransportPortfolio } from './transport-portfolio.ts';
import { hubRace } from '../gsa/hub-race.ts';
import { minimumAssignment } from './minimum-assignment.ts';
import { sideTable } from '../gsa/transport-zones.ts';
import { closeLeaves } from '../gsa/close-leaves.ts';
import { refineWitness, type Neighborhood } from '../gsa/refine-witness.ts';
import { componentTrial } from '../gsa/component-trial.ts';
import { supplyTrial } from '../gsa/supply-transport.ts';
import { reverseRing } from '../gsa/reverse-ring.ts';
import { transportHubs } from '../gsa/hub-transport.ts';
import { anytimePacking, packingStream, packingTrial } from '../gsa/packing-trial.ts';
import { finish, type Lease } from '../gsa/search-coordinator.ts';
import { relayPortfolio, type Trial } from '../gsa/relay-portfolio.ts';
import { pushSteps, transportGraph, type Push, type PushSpace, type Tuning } from '../gsa/push-portfolio.ts';
import type { State } from '../gsa/push-step.ts';

import { retargetTrial } from '../gsa/retarget.ts';
import type { PullStyle } from '../gsa/pull-order.ts';
export type RelayVariant =
  boolean | 'stream' | 'factor' | 'supply' | 'hub-beam' | 'supply-ring' | 'anytime' | 'retarget' | PullStyle;

// A single-worker alternative to parallel lanes. Both macro engines search
// the same public graph, but with separate target orders and open queues.
export function relayTransport(
  b: PushSpace,
  start: State,
  limit: number,
  bytes: number,
  race: RelayVariant = false,
) {
  return finish(relayTransportSteps(b, start, limit, { bytes, mail: [] }, race));
}

export function* relayTransportSteps(
  b: PushSpace,
  start: State,
  limit: number,
  outer: Lease<Push>,
  race: RelayVariant,
) {
  const bytes = outer.bytes;
  // A load cannot leave an empty leaf after being pushed into it. Nor
  // can the operator get behind a load by walking into such a branch.
  // Keep the original step function for final replay.
  if (!outer.proofs && b.directions.every((d) => d !== 0 && b.directions.includes(-d))) {
    const floor = closeLeaves(b.floor, (p) => b.directions.map((d) => p + d), [
      start.player,
      ...start.boxes,
      ...b.goals,
    ]);
    b = { ...b, floor };
  }
  const { reach, edges } = transportGraph(b);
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
      if (from === start && !to) lease.proofs = outer.proofs;
      return yield* pushSteps(space, from, cap, 'features', {
        ...tuning,
        ...(lease.proofs
          ? {
              experiments: {
                ...tuning.experiments,
                projectionLimit: 24,
                clusterCorners: true,
                clusterPenalty: 64,
              },
            }
          : {}),
        lease,
        policies: to ? ['macro', 'full', 'novelty'] : tuning.policies,
      });
    };
  }
  const fromStart = sideTable(b, start.boxes, start.player);
  const model = {
    key,
    restore,
    apply,
    solved: b.solved,
    canReach: fromStart?.possible,
    group({ boxes }: State) {
      const locked = new Set(boxes);
      const free = (p: number) => b.floor.has(p) && !locked.has(p);
      let previous;
      do {
        previous = locked.size;
        for (const p of locked) if (b.directions.some((d) => free(p + d) && free(p - d))) locked.delete(p);
      } while (previous !== locked.size);
      return b.goals.filter((p) => locked.has(p)).join(',');
    },
  };
  function* run() {
    if (race === 'supply')
      return yield* supplyTrial(b, { inherit: true })(start, undefined, limit, { bytes, mail: [] });
    const style = race === 'B' || race === 'D' || race === 'E' || race === 'F' ? race : undefined;
    if (style || race === 'hub-beam' || race === 'supply-ring' || race === 'retarget') {
      // Keep the original pursuit alive between target trials. Reverse
      // tips can meet its frontier even if no single trial succeeds.
      const discover = transportHubs(b, {
        macro: 6,
        period: 64,
        style,
        advisors: !!style,
        bestPast: !!style,
      });
      const trial: Trial<State, Push> = function* (from, _, cap, lease) {
        const reservation = lease.bytes;
        const metrics = hubMetrics(b);
        // The discovery lane owns half of the reservation for its lifetime.
        const toward =
          race === 'retarget'
            ? retargetTrial<State, Push>(
                {
                  key,
                  terminal: b.solved,
                  measure: metrics.measure,
                  moves: (s) => edges(s, false),
                },
                { maxBytes: Math.max(1, Math.floor(reservation / 2)) },
              )
            : engine({ experiments: { sideMatching: true, freeGoal: true } });
        const it = hubRace({ ...model, ...metrics }, from, discover, toward, {
          limit: cap,
          bytes: reservation,
          unit: 256,
        });
        for (;;) {
          const step = it.next();
          if (step.done) return step.value;
          yield { ...step.value, stored: reservation, request: reservation };
        }
      };
      const ring = reverseRing<State, Push>(model, (phase) =>
        supplyTrial(b, { weight: phase % 2 ? 4 : 0, inherit: true }),
      );
      return yield* relayPortfolio(
        model,
        start,
        [
          race === 'supply-ring' ? ring : trial,
          engine({
            policies: ['toward', 'pull'],
            experiments: { sideMatching: true, freeGoal: true },
          }),
        ],
        { limit, bytes, relayShare: 0, slice: 256, weights: [1, 4] },
      );
    }
    if (race === true)
      return yield* hubRace(
        { ...model, ...hubMetrics(b) },
        start,
        engine({ policies: ['hub-pull', 'hub-gen', 'toward'] }),
        engine({ experiments: { sideMatching: true, freeGoal: true } }),
        { limit, bytes },
      );
    return yield* relayPortfolio(
      model,
      start,
      [
        engine({
          policies: ['macro', 'pull', 'toward'],
          experiments: { corral: 'frontier', sideMatching: true, freeGoal: true },
        }),
        race === 'anytime'
          ? anytimePacking(b)
          : race === 'stream'
            ? packingStream(b)
            : race === 'factor'
              ? componentTrial(b)
              : packingTrial(b),
      ],
      { limit, bytes, freshFirst: true },
    );
  }
  const it = run();
  let point = it.next();
  while (!point.done) {
    // Children already redistribute the reserved memory between them.
    // Retain the reservation until both queues have been released.
    yield { ...point.value, stored: bytes, request: bytes };
    point = it.next();
  }
  const result = point.value;
  if (result.status !== 'solved') return;
  function compile(actions: Push[]) {
    const moves: number[] = [];
    let state = start;
    for (const action of actions) {
      const next = apply(state, action, moves);
      if (!next) return;
      state = next;
    }
    if (b.solved(state)) return moves;
  }
  let actions = result.actions,
    expanded = result.expanded,
    moves = compile(actions);
  if (!moves) return;
  // Only after joining the halves is the operator's exact approach cost
  // known. Reprice the entire witness, using the remaining joint budget.
  const toGoals = sideTable(b, b.goals);
  const arrangement = (s: State) => s.boxes.slice().sort((a, b) => a - b);
  for (let pass = 0; pass < 3 && expanded < limit; pass++) {
    const costs = new Map<string, Map<number, number>>();
    let parent = new Map<number, number>(),
      walk = new Map<number, number>();
    const nearby: Neighborhood<State, Push> = {
      key: (s) => arrangement(s).join(',') + '/' + s.player,
      *projections(s) {
        const sorted = arrangement(s);
        for (const p of sorted) yield sorted.filter((q) => q !== p).join(',');
      },
      advance: (s, a) => apply(s, a)!,
      solved: b.solved,
      dominated(s, price) {
        if (toGoals?.possible(s) === false) return true;
        const id = arrangement(s).join(',');
        const seen = costs.get(id) ?? new Map<number, number>();
        parent = reach(s).parent;
        walk = new Map();
        for (const [p, prev] of parent) {
          const distance = p === s.player ? 0 : walk.get(prev)! + 1;
          if ((seen.get(p) ?? Infinity) + distance <= price) return true;
          walk.set(p, distance);
        }
        seen.set(s.player, price);
        costs.set(id, seen);
        return false;
      },
      *successors(s) {
        for (const [a, next] of edges(s, false, parent))
          yield { state: next, action: a, cost: 1 + walk.get(a.from - a.delta)! };
      },
    };
    const refine = refineWitness(nearby, start, actions, moves.length, limit - expanded, outer);
    let update = refine.next();
    while (!update.done) {
      yield { ...update.value, expanded: expanded + update.value.expanded };
      update = refine.next();
    }
    const improved = update.value;
    expanded += improved.expanded;
    if (!improved.actions) break;
    const candidate = compile(improved.actions);
    if (!candidate || candidate.length >= moves.length) break;
    actions = improved.actions;
    moves = candidate;
  }
  if (!b.solved(moves.reduce((s, id) => b.step(s, id), start))) return;
  return {
    strategy:
      typeof race === 'string'
        ? (
            {
              stream: 'plan-stream',
              factor: 'factor-relay',
              supply: 'supply',
              'hub-beam': 'hub-beam',
              'supply-ring': 'supply-ring',
              anytime: 'anytime',
              retarget: 'retarget',
              B: 'fest-B',
              D: 'fest-D',
              E: 'fest-E',
              F: 'fest-F',
            } as const
          )[race]
        : race
          ? 'hub-race'
          : 'relay',
    moves,
    expanded,
  };
}

export function createRelayTransportPortfolio(
  limit = 60000,
  bytes = 96 * 1024 * 1024,
  race: RelayVariant = false,
) {
  return createTransportPortfolio(async (scene) => relayTransport(scene, scene.start, limit, bytes, race));
}

// Room counts are used for diversity only. Slot distances ignore other
// loads, so even an unreachable relaxed target never proves a dead end here.
function hubMetrics({ floor, directions, goals }: PushSpace) {
  const rooms = new Map<number, number>();
  let count = 0;
  for (const p of floor) {
    if (rooms.has(p) || directions.filter((d) => floor.has(p + d)).length < 3) continue;
    const area = new Set([p]);
    count++;
    for (const q of area) {
      rooms.set(q, count);
      for (const d of directions) {
        const n = q + d;
        if (floor.has(n) && directions.filter((delta) => floor.has(n + delta)).length >= 3) area.add(n);
      }
    }
  }
  return {
    stratum({ boxes }: State) {
      const totals = Array<number>(count + 1).fill(0);
      for (const p of boxes) totals[rooms.get(p) ?? 0]!++;
      return goals.filter((p) => boxes.includes(p)).join(',') + '/' + totals.join(',');
    },
    measure({ boxes }: State) {
      const targets = boxes.map((goal) => {
        const dist = new Map([[goal, 0]]);
        for (const [p, cost] of dist)
          for (const d of directions)
            if (floor.has(p + d) && floor.has(p + 2 * d) && !dist.has(p + d)) dist.set(p + d, cost + 1);
        return dist;
      });
      return (s: State) => ({
        remaining: boxes.filter((p) => !s.boxes.includes(p)).length,
        distance: minimumAssignment(s.boxes, targets, floor.size + 1),
      });
    },
  };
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
