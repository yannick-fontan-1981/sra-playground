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
        ...(plan.obstruction && {obstruction:plan.obstruction}),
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

// The same investigation may carry two conclusions: a missing
// capacity and a way to reach the experiment that could expose it.
// Keep the individual conclusion local to its consumer. In particular,
// do not extract arbitrary nested numbers or transfer a certificate
// across subjects just because its target is still a goal.
export function attachedShortfall(support,subject){
  const deficit=support?.shortage;
  if(!deficit||!subject||!Number.isSafeInteger(deficit.from)||deficit.from<0||
    support.from!==deficit.from||!Number.isSafeInteger(deficit.to)||deficit.to<0||
    !Number.isSafeInteger(deficit.available)||deficit.available<0||
    !Number.isSafeInteger(deficit.required)||deficit.required<=deficit.available||
    typeof deficit.premise!=='string'||!deficit.premise.trim()||
    !Array.isArray(support.alternatives)||!support.alternatives.includes(subject.i)||
    !Array.isArray(support.consumers)||!subject.sites?.length||
    support.consumers.length!==subject.sites.length||
    new Set(support.consumers).size!==support.consumers.length||
    !subject.sites.every(i=>support.consumers.includes(i)))return;
  return deficit;
}

// A forecast about a switch is not yet a reason to interrupt someone
// else's project. Attach the obstruction using the learner's existing
// calculations, scoped to this observation. Capacity is a lower bound
// under the stated laws. It does not say what the experiment will reveal.
export function reasonToTest(plan, goal, open, bindShortfall=false) {
  if (plan?.intent !== 'expose' || !goal?.missing?.length || !plan.readout?.length) return;
  const doors = plan.phases;
  const bindings = [];
  for (const question of plan.readout) {
    const subject = open.find(t => t.i === question.index && t.from === question.from &&
      t.sites.length === question.sites.length && t.sites.every(s => question.sites.includes(s)));
    if (!subject || !plan.conditions?.includes(subject.i) || question.from === question.to) continue;
    const shortage=(bindShortfall&&attachedShortfall(plan.support,subject))||plan.support;
    if (shortage && Number.isSafeInteger(shortage.available) && shortage.available >= 0 &&
        Number.isSafeInteger(shortage.required) && shortage.required > shortage.available &&
        goal.missing.includes(shortage.to) && subject.receivers?.length === 0 &&
        plan.priority?.includes(subject.i)) {
      bindings.push({ kind: 'shortfall', target: shortage.to, subject: subject.i,
        gap: shortage.required - shortage.available, premise: shortage.premise });
    }
    if (doors?.inspect?.includes(subject.i) && goal.missing.includes(doors.gate?.target)) {
      const exit = doors.traps?.find(t => t.access === false && t.condition === subject.i &&
        subject.receivers?.includes(t.through));
      if (exit) bindings.push({ kind: 'confined', target: doors.gate.target, subject: subject.i,
        role: exit.role, through: exit.through, premise: 'sole exit from a region without a goal' });
    }
  }
  if (bindings.length) return bindings;
}

// Date the signal on the actual transition, independently of the
// host's other forecasts. A change before the announced horizon is
// evidence of a change, not verification of its predicted timing.
export function answerToTest(scope, receipt) {
  if (!scope?.readout?.length || scope.intent !== 'expose') return;
  const rows = [];
  for (const q of scope.readout) {
    const measured = !!receipt?.aligned && !receipt.scope && receipt.status !== 'reference' &&
      Array.isArray(receipt.changed);
    const changed = measured && receipt.changed.includes(q.index);
    const verdict = !measured ? 'unmeasured' :
      scope.horizon > 1 ? (changed ? 'early' : 'pending') :
      changed ? 'confirmed' : 'refuted';
    rows.push({index:q.index, horizon:scope.horizon, verdict,
      ...(measured && {linked:receipt.newLinks?.filter(t=>t.condition===q.index).length ?? 0})});
  }
  return rows;
}
