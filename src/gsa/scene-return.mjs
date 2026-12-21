import { returnEstimate } from './event-windows.mjs';
const key = (c) => JSON.stringify([c.id, c.data ?? null]);
// In a single environment transitions can be keyed by public states. They
// are never exported as structural analogues.
export class SceneReturn {
  constructor(examples, span) {
    this.examples = examples;
    this.span = span;
    this.edges = new Map();
    this.goals = new Set();
    const seen = new Set();
    for (const e of examples) {
      if (e.same) this.goals.add(e.events.at(-1).scene);
      const prefix = [];
      for (let i = 1; i < e.events.length; i++) {
        prefix.push(key(e.commands[i]));
        const state = e.events[i - 1].scene,
          k = state + key(e.commands[i]),
          next = e.events[i].scene;
        const proof = e.events[0].scene + JSON.stringify(prefix) + next;
        if (seen.has(proof)) continue;
        seen.add(proof);
        if (!this.edges.has(k)) this.edges.set(k, new Map());
        const m = this.edges.get(k);
        m.set(next, 1 + (m.get(next) ?? 0));
      }
    }
  }
  estimate(start, plan) {
    const peers = this.examples.filter((e) => e.events.at(-plan.length - 1)?.scene === start);
    const prior = returnEstimate(this.examples, start, plan);
    let n = 0,
      s = 0;
    for (const e of peers) {
      const tail = e.commands.slice(-plan.length);
      let d = 0;
      for (let i = 0; i < plan.length; i++)
        if (key(plan[i]) !== key(tail[i])) d += !!plan[i].data === !!tail[i].data ? 1 : 2;
      const w = 2 ** (-2 * d);
      n += w;
      s += w * Number(e.same);
    }
    const local = (s + 0.01 * prior) / (n + 0.01);
    let states = new Map([[start, 1]]),
      unknown = 0;
    for (const c of plan) {
      const next = new Map();
      for (const [state, p] of states) {
        const m = this.edges.get(state + key(c));
        if (!m) {
          unknown += p;
          continue;
        }
        const count = [...m.values()].reduce((a, b) => a + b, 0);
        for (const [end, v] of m) next.set(end, (next.get(end) ?? 0) + (p * v) / count);
      }
      states = next;
    }
    const mass = [...states].reduce((a, [k, v]) => a + (this.goals.has(k) ? v : 0), 0);
    return { prior, local, unknown, forecast: mass + unknown * local };
  }
}
