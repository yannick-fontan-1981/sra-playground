import { relaySingleSteps, relayGateClosed, relayControlWeighted } from '../../../../src/sic/observed-relay-plan.ts';
const dirs = [-64, 64, -1, 1];
function distanceMap(m, source, avoid) {
  const map = new Map([[source, 0]]);
  for (const [p, d] of map)
    for (const a of dirs) {
      const q = p + a;
      if (q !== avoid && m.floor.has(q) && !map.has(q)) map.set(q, d + 1);
    }
  return map;
}
class Heap {
  data = [];
  push(x) {
    let i = this.data.length;
    while (i) {
      const j = (i - 1) >> 1;
      if (this.data[j].rank <= x.rank) break;
      this.data[i] = this.data[j];
      i = j;
    }
    this.data[i] = x;
  }
  pop() {
    const a = this.data,
      r = a[0],
      tail = a.pop();
    if (a.length) {
      let i = 0;
      while (2 * i + 1 < a.length) {
        let j = 2 * i + 1;
        if (j + 1 < a.length && a[j + 1].rank < a[j].rank) j++;
        if (a[j].rank >= tail.rank) break;
        a[i] = a[j];
        i = j;
      }
      a[i] = tail;
    }
    return r;
  }
}
export function key(s) {
  return [s.actors, [...s.loads].sort((a, b) => a - b), s.supports].join('|');
}
export function route(m, start, active, cap, config = {}) {
  const goals = m.goals.map((g) => distanceMap(m, g));
  const doors = m.gates.map((g) => ({
    g,
    side: distanceMap(m, m.goals[0], g.cell),
    near: distanceMap(m, g.control),
  }));
  const isolated = doors.filter((x) => !goals[0].has(x.g.control));
  const targets = doors.filter((x) => [...x.side].length < goals[0].size - 1);
  function estimate(s) {
    const trapped = s.actors.filter((a) => !goals[0].has(a));
    if (trapped.length && isolated.length) {
      const targets = isolated.map((x) => x.g.control);
      const distance = (a, b) => Math.abs((a % 64) - (b % 64)) + Math.abs((a >> 6) - (b >> 6));
      const align = Math.min(
        30,
        ...targets.flatMap((c) =>
          s.loads.map((n) => distance(n, c) + (n % 64 === c % 64 || n >> 6 === c >> 6 ? -6 : 0)),
        ),
      );
      const free = s.actors.filter((a) => goals[0].has(a));
      const approach = Math.min(30, ...free.flatMap((a) => s.loads.map((n) => distance(a, n))));
      return trapped.length * 160 + align * 3 + approach;
    }
    const length = s.actors.reduce((n, a) => n + Math.min(...goals.map((d) => d.get(a) ?? 60)), 0);
    let price = 0;
    for (const a of s.actors) if (!goals.some((d) => d.has(a))) price += 80;
    for (const { g, side, near } of targets) {
      const outside = s.actors.filter((a) => !side.has(a) && a !== g.cell).length;
      if (!outside) continue;
      const held = relayControlWeighted(s, g.control);
      if (held) {
        price -= 12;
        continue;
      }
      if (relayGateClosed(g, s, null)) price += 5 + Math.min(15, ...s.actors.map((a) => near.get(a) ?? 15));
      price += Math.min(25, ...s.loads.map((a) => near.get(a) ?? 25)) * 0.7;
    }
    return length + price;
  }
  const heap = new Heap(),
    seen = new Map();
  let expanded = 0,
    best = Infinity,
    closest;
  function push(s, i, cost, parent, step) {
    const id = key(s) + '/' + i;
    if (cost > cap || (seen.get(id) ?? Infinity) <= cost) return;
    seen.set(id, cost);
    const h = estimate(s);
    heap.push({ s, i, id, cost, step, parent, rank: cost + (config.weight ?? 3) * h });
    if (h < best) {
      best = h;
      closest = s;
    }
  }
  push(start, active, 0);
  while (heap.data.length && expanded < (config.limit ?? 40000)) {
    let p = heap.pop();
    if (seen.get(p.id) !== p.cost) continue;
    if (m.goals.every((n) => p.s.actors.includes(n))) {
      const line = [],
        cost = p.cost;
      while (p.step) {
        line.push(p.step);
        p = p.parent;
      }
      return { line: line.reverse(), cost, expanded };
    }
    expanded++;
    for (const t of relaySingleSteps(m, p.s)) {
      if (config.reject?.(t)) continue;
      push(t.after, t.actor, p.cost + 1 + Number(t.actor !== p.i), p, t);
    }
  }
  return { expanded, closest, best };
}
