import { MotionTree } from './motion-tree.mjs';
import { moves, diff } from './observable-properties.mjs';
import { meet } from './compose-effects.mjs';
import { conditions, verdict } from './motion-repair.mjs';
import { LocalMotion, displacement } from './motion-journal.mjs';
import { guard } from './continuation-guard.mjs';
import { equal } from './learn-motion.mjs';

const group = (p, i) => JSON.stringify([p.subject, p.target, i]);
const delta = (d, p) => (d?.[p.subject] && d?.[p.target] ? { u: d[p.subject], v: d[p.target] } : null);
const cost = (a) => Math.abs(a[0]) + Math.abs(a[1]);
const center = (p) => [0, 1].map((i) => p.bbox[i] + p.bbox[i + 2]);
const key = (state, i) => state + '/' + i;
const net = (a, b) => diff(a, b).map((v) => v * 2);

export class WorldRevision {
  constructor(commands, blocks, models) {
    this.commands = commands;
    this.blocks = blocks;
    this.guards = models;
    this.knowledge = new LocalMotion();
    this.edges = new Map();
    this.repetitions = new Map();
    this.changed = new Map();
  }
  begin(plan, opening) {
    this.plan = plan;
    this.visited = new Set([opening]);
    this.history = [];
    this.bound = plan.kind === 'meet';
    this.lost = false;
    if (this.bound) {
      const { slot, subject, target } = plan;
      const origin = this.blocks.origins[slot];
      const basis = new MotionTree(origin.frame).tracks;
      for (const row of this.blocks.slots[slot].rows) {
        const parent = delta(row.actual, plan);
        if (!parent) continue;
        const t = conditions(origin.frame, basis, subject, target, parent.u, parent.v);
        if (!t) continue;
        const id = group(plan, row.i);
        if (!this.knowledge.samples.has(id)) this.knowledge.add(id, origin.digest, t, parent, parent);
      }
    }
  }
  // State aliases discovered through two different outcomes are retained
  // as alternatives. They must not block an action as a certain dead end.
  remember(state, i, next, pass) {
    const id = key(state, i);
    const edge = this.edges.get(id) ?? new Map();
    edge.set(next, { pass });
    this.edges.set(id, edge);
  }
  phase() {
    return this.history.length === 1 && this.history[0] === this.blocks.lead ? 1 : 0;
  }
  base(i) {
    const block = this.blocks.slots[this.phase()];
    const r = block.rows[i];
    return { moved: r.changed > 0, strength: r.differential, forced: r.remote > 0 };
  }
  role(frame, tracks, i) {
    const p = this.plan;
    if (!this.bound || this.history.length < p.slot) return null;
    const parent = delta(this.blocks.slots[p.slot].rows[i]?.actual, p);
    const a = tracks.get(p.subject),
      b = tracks.get(p.target);
    if (!a || !b || !parent) return null;
    const t = conditions(frame, tracks, p.subject, p.target, parent.u, parent.v);
    return { a, b, t, parent };
  }
  decide(frame, legal, state, remaining, update = true, arm = 'revision', bonuses = null) {
    // Matched ablations: observation is identical. Only the information
    // available at decision time is restricted.
    const useEdges = update && !['counts', 'motion'].includes(arm);
    const useCounts = update && !['edges', 'motion'].includes(arm);
    const useMotion = update && !['edges', 'counts', 'noMotion'].includes(arm);
    const tracks = new MotionTree(frame).tracks;
    const p = this.plan;
    const n = this.history.length;
    const proposed = p.path[n];
    const ordered = [];
    const estimates = new Map();
    for (const [i, c] of this.commands.entries()) {
      if (!legal.includes(c.id)) continue;
      const base = this.base(i),
        id = key(state, i);
      const edge = useEdges ? this.edges.get(id) : null;
      const observed = edge?.size === 1 ? [...edge.keys()][0] : null;
      const tested = useCounts ? (this.repetitions.get(id) ?? 0) : 0;
      const loop = observed != null && this.visited.has(observed);
      const neighbor = observed != null && !loop;
      const progress = observed != null && edge.get(observed).pass;
      let score = (i === proposed ? 4 : 0) + Math.log2(1 + base.strength) * 0.18 + Number(base.forced);
      score += progress ? 1000 : loop ? -10 : neighbor ? 2 : 0;
      score -= Math.min(tested, 4) * 2;
      const context = this.role(frame, tracks, i);
      if (context) {
        const { t, parent } = context;
        const prediction = useMotion
          ? this.knowledge.predict(group(p, i), state, t, parent)
          : { value: parent, source: 'translation' };
        estimates.set(i, { ...context, ...prediction, guard: guard(this.guards, t) });
      }
      const seen = useEdges ? this.changed.get(i) : null;
      const change =
        observed != null
          ? observed !== state
          : seen?.length >= 2 && seen.at(-1) === seen.at(-2)
            ? seen.at(-1)
            : base.moved;
      ordered.push({ i, score, change, observed, loop, tested });
    }
    if (!ordered.length) return null;
    // Simulate from the measured positions, even after a correct prediction.
    const operators = [];
    for (const [i, f] of estimates) {
      if (!moves(displacement(f.value))) continue;
      const action = ordered.find((t) => t.i === i);
      if (action.loop) continue;
      operators.push({ i, ...f.value, rank: f.guard.confidence });
    }
    const first = estimates.values().next().value;
    let route = null;
    if (first && operators.length) {
      const { a, b } = first;
      operators.sort((x, y) => y.rank - x.rank || Number(y.i === proposed) - Number(x.i === proposed));
      route = meet(a, b, operators, frame, remaining);
      const gap = diff(center(b), center(a));
      for (const op of operators) {
        const plan = ordered.find((t) => t.i === op.i);
        if (route?.[0].i === op.i) plan.score += 9;
        const next = diff(gap, net(op.u, op.v));
        plan.score += Math.sign(cost(gap) - cost(next)) * 1.5;
      }
    }
    if (bonuses) for (const action of ordered) action.score += bonuses.get(action.i) ?? 0;
    // The fixed first command makes the comparison paired.
    const best =
      n === 0 ? ordered.find((t) => t.i === proposed) : ordered.sort((a, b) => b.score - a.score)[0];
    if (!best) return null;
    const estimate = estimates.get(best.i);
    return {
      ...best,
      proposed,
      route: route?.map((t) => t.i) ?? [],
      estimate,
      expected: displacement(estimate?.value),
      state,
      tracked: !!first,
    };
  }
  observe(f, frame, next, after, pass, update = true) {
    const i = f.i,
      p = this.plan;
    const changed = f.state !== after;
    const event = {
      i,
      proposed: f.proposed,
      route: f.route,
      tracked: f.tracked,
      changed,
      changePrediction: f.change,
      pass,
    };
    const tree = new MotionTree(frame);
    tree.forecast({ id: null });
    tree.observe(next);
    if (f.estimate) {
      const a = tree.tracks.get(p.subject),
        b = tree.tracks.get(p.target);
      const measured = a?.step && b?.step ? { u: a.step, v: b.step } : null;
      const observed = displacement(measured);
      const { parent, t, source } = f.estimate;
      const expected = displacement(parent);
      event.motion = {
        expected: f.expected,
        original: expected,
        actual: observed,
        source,
        lossRisk: f.estimate.guard.mode === 'unbound',
        label: !f.expected ? 'abstain' : verdict(f.expected, observed),
        originalHit: !!observed && equal(expected, observed),
        hit: !!observed && !!f.expected && equal(f.expected, observed),
      };
      if (update) {
        const learned = this.knowledge.add(group(p, i), f.state, t, parent, measured);
        if (learned && !event.motion.originalHit) event.motion.condition = learned;
      }
    }
    this.history.push(i);
    if (this.bound && this.history.length >= p.slot) {
      const bound = tree.tracks.has(p.subject) && tree.tracks.has(p.target);
      if (!bound && !this.lost) event.binding = 'suspended';
      if (bound && this.lost) event.binding = 'recovered';
      this.lost = !bound;
    }
    if (update) {
      const id = key(f.state, i);
      const edge = this.edges.get(id);
      event.contradiction = !!edge && !edge.has(after);
      event.newTransition = !edge;
      this.remember(f.state, i, after, pass);
      this.repetitions.set(id, (this.repetitions.get(id) ?? 0) + 1);
      const outcomes = this.changed.get(i) ?? [];
      outcomes.push(changed);
      this.changed.set(i, outcomes);
    }
    this.visited.add(after);
    return event;
  }
}
