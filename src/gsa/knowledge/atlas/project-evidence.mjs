// Output for the examiner only. Repackage the states already produced
// by the learner and solver. Do not run another transition or consultation.
// The enclosing public channel takes a defensive copy before returning.
const base = (m, at, op) => ({
  version: 1,
  at,
  op,
  frame: { dimensions: [m.g.w, m.g.h], centers: m.g.cells.map((t) => t.source) },
  prior: m.state
});
export function currentEvidence(m, at, expected, plan, goal, open) {
  const { forecast: f, preview: p } = expected;
  const moving = f.op >= 1 && f.op <= 4;
  const alternatives = f.projections.map((r, index) => ({
    law: moving ? index : null,
    live: f.indices.includes(index),
    positions: r.state,
    ...(f.indices.includes(index) && { credit: p.reaches[f.indices.indexOf(index)] })
  }));
  const scope = plan
    ? {
        intent: plan.intent,
        horizon: plan.path.length,
        goal,
        intermediate: plan.intermediate,
        conditions: plan.conditions,
        assumptions: plan.assumptions,
        assigned: plan.assigned,
        checkedAt: plan.checkedAt,
        ...(plan.foreseen && { states: plan.foreseen }),
        ...(plan.probeStates && {states:plan.probeStates,readout:plan.readout})
      }
    : null;
  return {
    ...base(m, at, f.op),
    surface: 'participants',
    alternatives,
    premises: {
      turn: p.actor,
      laws: p.indices,
      shared: f.question.shared,
      discriminants: p.discriminants,
      probes: open,
      conditions: p.conditions,
      liveColumns: f.local.rows
    },
    scope
  };
}
export function layeredEvidence(m, at, expected, attached) {
  const { preview: p, alternatives } = expected;
  const scope =
    attached && m.plan
      ? {
          intent: 'complete',
          horizon: m.plan.program.length,
          goal: {
            destinations: m.g.destinations,
            sockets: m.g.cargo.map((t) => t.sites),
            cargoOnly: m.rules.cargoOnly,
            agentOnly: m.rules.agentOnly
          },
          task: m.plan.program[0].task,
          assumptions: m.rules.laws,
          states: m.plan.program.map((t) => t.state)
        }
      : null;
  return {
    ...base(m, at, p.op),
    surface: 'overlaid-supports',
    alternatives: alternatives.map(({ state, ...reading }, j) => ({
      reading,
      live: true,
      positions: state,
      credit: p.reaches[j]
    })),
    premises: {
      turn: m.state.turn,
      live: m.live,
      laws: m.rules.laws,
      supports: m.rules.supports,
      owners: m.g.owners,
      ties: m.g.ties,
      observedChanges: m.changes.slice(-3)
    },
    scope
  };
}
