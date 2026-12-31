// Derive competing projects from the current model. The path solver supplies
// conditional trajectories. It never chooses a goal on behalf of the learner.
import { route } from '../../factors/routes.mjs';
import { reach } from '../../factors/travel-space.mjs';
import { closed, identify, wins } from '../../factors/processes.mjs';
import { move } from '../../factors/scene.mjs';
import { possiblePlan } from '../../factors/possible-plan.mjs';
import { projection, codeOf } from '../../factors/role-dynamics.mjs';

export const initialEffort = () => ({
  search: 60000,
  walks: 8,
  edges: 300000,
  investigations: 4,
  probes: 12,
  tests: 12288
});
export const truth = (s, c) => closed(s, { condition: c, reversed: true });
export const mark = (i, v) => 2 * i + Number(v);
export const stateKey = (m) =>
  JSON.stringify([
    identify(m.state),
    m.live.map((list) => list.map(codeOf)),
    m.g.conditions.map((c) => [c.plates, c.op, c.linked.map((t) => [t.i, t.reversed])])
  ]);

function controls(s, menu) {
  const available = menu.filter((x) => move(x) || x === 5);
  if (menu.includes(6)) for (const i of s.agents.keys()) if (i !== s.turn) available.push(-1 - i);
  return available;
}

function* candidates(m, gap) {
  const choices = m.live.map((row, i) => {
    const radius = m.g.areas?.get(m.g.tones[i]) ?? (i === m.g.base.turn ? m.g.range : undefined);
    // An observed outline supports a displacement within its extent. Keep
    // all other mechanisms in contention until a discriminating transition.
    // A support to install beyond the bank suggests an operation on the
    // forward neighbour before a move that needs the destination free.
    function priority(law) {
      if (radius && law.area === radius) return 3;
      if ((gap.kind === 'support' || gap.kind === 'combined') && m.state.crates.length && law.from?.[0] > 0)
        return law.translation ? 2 : 1;
      return 0;
    }
    return row.toSorted((a, b) => priority(b) - priority(a));
  });
  for (let i = 0; i < Math.max(...choices.map((r) => r.length)); i++)
    yield choices.map((r) => r[i % r.length]);
}

export function unresolved(m, memory, profile) {
  if (!profile.conditional) return [];
  const result = [];
  for (const [i, c] of m.g.conditions.entries()) {
    const from = truth(m.state, c);
    if (!c.plates.length || memory.has(mark(i, from))) continue;
    result.push({ i, from, sites: c.plates.slice(), receivers: c.linked.map((t) => t.i) });
  }
  return result;
}

export function experiment(m, goals, remaining, menu, avoid, budget) {
  if (
    !budget.investigations ||
    !budget.search ||
    !budget.walks ||
    !budget.edges ||
    remaining < 2 ||
    !goals.length
  )
    return;
  budget.investigations--;
  budget.walks--;
  const { g, state } = m,
    dist = reach(g);
  const changed = (s) => goals.some((x) => truth(s, g.conditions[x.i]) !== x.from);
  function estimate(s) {
    if (changed(s)) return 0;
    let best = g.w + g.h;
    for (const x of goals)
      for (const i of x.sites)
        for (const [index, j] of s.agents.entries())
          best = Math.min(best, dist(i, j) + Number(index !== s.turn));
    return 1.5 * best;
  }
  const r = possiblePlan(
    state,
    m.live,
    {
      identify,
      goal: (s) => wins(g, s) || changed(s),
      actions: (s) => controls(s, menu),
      allow: (s, d, first) => !first || !avoid?.has(d),
      depends: (s, d) => (move(d) ? s.turn : undefined),
      project: (s, d, law) => projection(g, s, d, law ?? {}),
      estimate
    },
    {
      remaining: remaining - 1,
      limit: Math.min(1800, budget.search),
      transitions: Math.min(24000, budget.edges)
    }
  );
  budget.search -= r.meter.expanded;
  budget.edges -= r.meter.steps;
  if (!r.path?.length) return;
  return {
    path: r.path,
    intent: 'expose',
    conditions: goals.map((x) => x.i),
    assumptions: r.assumptions,
    uncertain: r.status === 'conditional'
  };
}

// The unresolved transition is retained even when another simultaneous
// discovery interrupts its pursuit. Full success and access are distinct.
export function compose(m, beliefs, remaining, menu, avoid, budget, settings) {
  const { g, state } = m,
    { open, gap } = beliefs;
  const pending = settings.noInvestigation ? [] : open;
  if (beliefs.resume) {
    const step = experiment(m, pending, remaining, menu, avoid, budget);
    if (step) return step;
  }
  const width =
    menu.filter((x) => move(x) || x === 5).length + Number(menu.includes(6)) * state.agents.length;
  if (!width) return;
  let examined = false;
  for (const rules of candidates(m, gap)) {
    const limit = Math.min(12000, budget.search, Math.floor(budget.edges / width));
    if (!limit || !budget.walks) break;
    const stage = beliefs.learned && beliefs.conditional && !settings.noStage;
    const r = route({ ...g }, state, rules, remaining, {
      menu,
      avoid,
      limit,
      singlePass: true,
      investigate: stage,
      retainProgress: stage,
      order: stage ? (w) => (w.remote.length ? w.orient : w.ranked) : undefined
    });
    budget.search -= r.expanded;
    // The route solver reports nodes. Charge a conservative upper bound
    // for every node regardless of forbidden operations at its root.
    budget.edges -= width * r.expanded;
    budget.walks--;
    if (!r.path?.length) {
      if (!examined && beliefs.frontier && pending.length) {
        examined = true;
        const plan = experiment(m, [beliefs.frontier.subject], remaining, menu, avoid, budget);
        if (plan) return { ...plan, priority: beliefs.frontier.missing };
      }
      continue;
    }
    const last = r.path.at(-1).edge.state;
    const intent = wins(g, last) ? 'complete' : 'stage';
    return {
      path: r.path.map((x) => x.command),
      intent,
      uncertain: m.live.some((x) => x.length > 1),
      gap: gap.kind,
      assumptions: rules.map((law, i) => m.candidates[i].indexOf(law)),
      intermediate: !!r.intermediate
    };
  }
  return experiment(m, pending, remaining, menu, avoid, budget);
}
