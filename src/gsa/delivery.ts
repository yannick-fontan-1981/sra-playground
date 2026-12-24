import { minimumAssignment } from '../sic/minimum-assignment.ts';
import { pushDistances } from '../sic/push-assignment.ts';
import { stanceExpansion } from '../sic/stance-requirements.ts';
import type { Board } from '../sic/context-board.ts';
import { move as advance } from './contact-motion.mjs';
import { relayAxes } from '../sic/observed-relay-plan.ts';
import { bestFirst } from './best-first.ts';

const dist = (a: number, b: number) => Math.abs((a >> 6) - (b >> 6)) + Math.abs((a % 64) - (b % 64));
const key = (p: Board) =>
  JSON.stringify([p.active, p.positions, p.cells, p.under, p.delivery?.layers, p.delivery?.support?.above]);
// Reverse a contact and recover both the previous load and a necessary
// standing site. Ignore collisions, locked gates and terrain at this stage.
export function reverseSites(cells: Record<number, number>, site: number, pull: boolean) {
  if (!pull) return pushDistances(new Set(Object.keys(cells).map(Number)), site);
  const map = new Map([[site, 0]]),
    q = [site];
  for (let i = 0; i < q.length; i++)
    for (const d of relayAxes) {
      const to = q[i]!,
        from = to - d,
        stance = pull ? to + d : from - d;
      if (!(from in cells) || !(stance in cells) || map.has(from)) continue;
      map.set(from, map.get(to)! + 1);
      q.push(from);
    }
  return map;
}
export function delivered(b: Board) {
  const delivery = b.delivery!;
  return (
    delivery.arrivals.every((i) => b.positions[i] === b.grid.roles[i]!.goal) &&
    delivery.targets.every((sites, i) => sites.every((at) => b.cells[at] === b.grid.roles[i]!.load))
  );
}
export function deliveryPlan(b: Board, budget: number, limit = 40000) {
  const delivery = b.delivery;
  if (!delivery || delivery.targets.every((t) => !t.length)) return;
  const tables = delivery.targets.map((sites, i) =>
    sites.map((site) => reverseSites(b.cells, site, !!delivery.pulls?.includes(i))),
  );
  const sites = Object.keys(b.cells).map(Number);
  const cache = new Map<string, number>();
  function rank(s: Board) {
    let total = 0,
      access = Infinity;
    for (const [i, role] of s.grid.roles.entries()) {
      const targets = delivery!.targets[i] ?? [],
        pos = s.positions[i]!;
      if (targets.some((n) => s.cells[n] !== role.load)) {
        const pieces = sites.filter(
          (n) => s.cells[n] === role.load || s.delivery!.layers?.[n]?.includes(role.load),
        );
        const id = i + '/' + pieces.join();
        if (!cache.has(id))
          cache.set(id, minimumAssignment(pieces, tables[i]!, delivery!.links ? 12 : Infinity));
        const moves = cache.get(id)!;
        total += moves * 5;
        for (const at of pieces)
          if (!targets.includes(at)) access = Math.min(access, dist(pos, at) + (i === s.active ? 0 : 1));
      } else if (delivery!.arrivals.includes(i)) total += dist(pos, role.goal) * 1.8;
    }
    return total + (Number.isFinite(access) ? access : 0);
  }
  if (!Number.isFinite(rank(b))) return;
  const expand = stanceExpansion(b, advance);
  if (expand) {
    const route = bestFirst<Board, number[]>(
      b,
      key,
      rank,
      delivered,
      (s) =>
        [...expand(s)].flatMap(({ command, after }) => {
          if (!Number.isFinite(rank(after))) return [];
          const gap = (command[0]!.actor - s.active + s.positions.length) % s.positions.length;
          const step = [...Array<number>(gap).fill(0), ...command.map((a) => a.axis)];
          return [{ step, pose: after, price: step.length }];
        }),
      budget,
      limit,
    );
    return route?.flat();
  }
  const route = bestFirst<Board, number>(
    b,
    key,
    rank,
    delivered,
    (s) => {
      const moves = [];
      for (const axis of relayAxes) {
        const pose = advance(s, { actor: s.active, axis });
        if (pose && Number.isFinite(rank(pose))) moves.push({ pose, price: 1, step: axis });
      }
      if (s.positions.length > 1)
        moves.push({ pose: { ...s, active: (s.active + 1) % s.positions.length }, price: 1, step: 0 });
      return moves;
    },
    budget,
    limit,
  );
  return route;
}
import { compile } from './structural.ts';
import { fact } from '../sic/algebra/inference.ts';
import { contactLibrary } from '../sic/contact-library.ts';

// Project a rear attachment onto a reachable pose before admitting a
// counter-model. Check both role bindings and the observable displacement.
export function projectRear(board: Board, steps: number[], fold: number, actor: number) {
  const memory = compile(fold);
  let pose = board;
  for (const [j, d] of steps.entries()) {
    if (!d) {
      pose = { ...pose, active: (pose.active + 1) % pose.positions.length };
      continue;
    }
    const p = pose.positions[actor]!;
    const next = advance(pose, { actor: pose.active, axis: d });
    if (!next) return;
    if (
      pose.active === actor &&
      pose.cells[p - d] === pose.grid.roles[actor]!.load &&
      next.cells[p] === pose.grid.roles[actor]!.load
    ) {
      const name = 'agent/' + actor,
        body = 'load/' + actor,
        input = 'move/' + d,
        axis = 'axis/' + d;
      const from = 'at/' + p,
        back = 'at/' + (p - d),
        front = 'at/' + (p + d),
        id = 'simulated/' + j;
      if (
        next.positions[actor] !== p + d ||
        pose.positions.includes(p + d) ||
        pose.cells[p + d] === pose.grid.roles[actor]!.load
      )
        return;
      const facts = [
        fact('drives', { actor: name, input, axis }, id),
        fact('stands', { actor: name, at: from }, id),
        fact('occupies', { body, at: back }, id),
        fact('next', { from: back, to: from, axis }, id),
        fact('next', { from, to: front, axis }, id),
        fact('vacant', { at: front }, id),
        fact(Math.abs(d) === 1 ? 'horizontal' : 'vertical', { actor: name }, id),
      ];
      const proof = memory.project(facts, 'displaces', input);
      if (proof && proof.values.at === from && proof.values.stand === front)
        return { proof, distance: j + 1 };
    }
    pose = next;
  }
}
export function counterPlan(b: Board, budget: number, fold: number) {
  if (!b.delivery?.support) return;
  for (const [actor, sites] of b.delivery.targets.entries()) {
    if (!sites.length || b.delivery.pulls?.includes(actor)) continue;
    const rival = contactLibrary.revise.run(b, { actor, mode: 'pull' });
    const steps = deliveryPlan(rival, budget, 12500);
    if (!steps) continue;
    const proof = projectRear(rival, steps, fold, actor);
    if (proof) return { rival, steps, proof };
  }
}
