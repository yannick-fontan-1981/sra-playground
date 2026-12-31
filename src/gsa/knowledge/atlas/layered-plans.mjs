// Product of a spatial layer, a commandable role, its cargo, and a
// finite gate model. The image may be sufficient for only part of it.
import { pairedSurface, layeredWorld, illustrated } from './insignia.mjs';
import { obligations, routeTasks, stamp } from './pledges.mjs';
import { reconstruct } from './conditional-projects.mjs';
import { discover } from './function-projects.mjs';
import { contactFrame } from './backward-supply.mjs';
import { bindVisits, forecastVisits } from './function-duration.mjs';
import { jointPath, sustainedPath } from './leases.mjs';
import { finance } from './opportunities.mjs';
import { commandOf, publicOperation } from '../../factors/role-dynamics.mjs';
import { locateLayers } from './contact-observation.mjs';
import { forecastLayers, compareLayers, reviseLayer } from './rival-support.mjs';

export function combineLayers(scene, menu, q, acquire, settings) {
  const p = pairedSurface(scene, menu, q, acquire);
  if (!p) return;
  const g = layeredWorld(p, q);
  if (!g) return;
  const signs = illustrated(g, scene, q,settings.axisBands);
  const supports = signs.map((t) => (settings.noBands ? undefined : t?.support));
  const laws = signs.map((t) => (settings.uniformPush ? 1 : (t?.contact ?? 1)));
  const rules = { supports, laws, agentOnly: !!settings.agentOnly, cargoOnly: !!settings.cargoOnly };
  const live = laws.map((law) => (settings.uniformPush ? [law] : [law, -law]));
  return { g, state: g.initial, rules, signs, live, changes: [], tried: new Map(), learned: false };
}

// Distinguish 'each actor on its own marker' from 'an object of this
// class at each socket'. Extra objects need not occupy a socket.
function objectives(m, q) {
  const { g, state: s, rules } = m;
  const subjects = rules.cargoOnly ? [] : g.destinations.flatMap((x, i) => (x == null ? [] : [i]));
  const arrivals = subjects.length
    ? q.ask(
        'team.arrivals',
        {
          'team.projected': subjects.map((i) => g.cells[s.agents[i]].p),
          'team.targets': subjects.map((i) => g.cells[g.destinations[i]].p)
        },
        'bound-destinations'
      ).value
    : [];
  if (!arrivals) return;
  const destinations = subjects.map((i, k) => ({ i, site: g.destinations[i], arrived: !!arrivals[k] }));
  const cargo = rules.agentOnly
    ? []
    : g.cargo.map((t, i) => ({
        i,
        sites: t.sites,
        missing: t.sites.filter((x) => !s.boxes[i].includes(x))
      }));
  const missing = destinations
    .flatMap((t) => (t.arrived ? [] : [t.site]))
    .concat(...cargo.map((t) => t.missing));
  return {
    goals: [
      { role: 'assigned', destinations },
      { role: 'occupancy', cargo }
    ],
    gap: { kind: 'unfilled', missing }
  };
}

// Direct joint search has the same physical transitions and every role
// and goal already bound. Try alternative orderings until the same total
// search allocation is exhausted. No support or reservation decomposition.
const directOrders = [
  { scale: 2, reward: 1, approach: 1, early: 0, lease: 0 },
  { scale: 1, reward: 0, approach: 0, early: 1, lease: 0 },
  { scale: 3, reward: 1, approach: 1, early: 0, lease: 4 },
  { scale: 4, reward: 2, approach: 1, early: 0.5, lease: 2 },
  { scale: 6, reward: 0, approach: 0, early: 1, lease: 0 }
];
function build(m, menu, remaining, budget, settings, protocol, q) {
  const { g, state, rules, tried } = m;
  const schedule = protocol?.schedule;
  if (schedule) {
    const plan = routeTasks(g, state, schedule, menu, remaining, budget, rules, tried);
    if (plan) return plan;
  }
  if (settings.recoverFunctions || settings.projectFunctions) {
    const {plan,record} = reconstruct(m,q,budget,settings,menu,remaining);
    protocol.report.conditional=record;
    if (plan) {
      Object.assign(protocol.report,plan.construction);
      protocol.requests=plan.construction.claims;
      protocol.schedule=plan.cost.map(t=>plan.program[t.at].task);
      return plan;
    }
  }
  if (settings.staticSchedule) return;
  if (!settings.globalOnly) return jointPath(g, state, menu, remaining, budget, rules, tried);
  if (settings.sustained) return sustainedPath(g, state, menu, remaining, budget, rules, tried);
  for (const style of directOrders) {
    const plan = jointPath(g, state, menu, remaining, budget, rules, tried, [style]);
    if (plan) return plan;
  }
}
function command(g, s, op, menu) {
  if (op < 0 && !menu.includes(6) && menu.includes(5) && s.agents.length === 2) return { d: 5 };
  return commandOf(g, s, op);
}
export function proposeLayers(m, profile, q, budget, settings, menu, remaining, turn, measure) {
  const { g, state: s, rules } = m;
  const stop = (reason) => ({ reason });
  if (m.failure) return stop(m.failure);
  const controller = profile.assess('finite');
  if (
    !profile.positioned ||
    !['supported', 'hypothesis'].includes(controller.status) ||
    (g.ties.length && !profile.dynamicAccess)
  )
    return stop('unsupported-layers');
  const goals = objectives(m, q);
  if (!goals) return stop('unbound-target');
  if (!goals.gap.missing.length) return stop('sufficient-goal-refuted');
  const continuing = !!m.plan;
  let protocol;
  if (!continuing) {
    if (settings.reverseContact && !m.examinedContact && !m.learned) {
      m.examinedContact=true;
      const result=measure('arbitration',()=>contactFrame(m,q,budget,settings));
      m.orientation=result;
      if(result?.proposed){
        rules.laws=result.proposed.slice();
        m.live=m.live.map((row,i)=>[rules.laws[i],...row.filter(v=>v!==rules.laws[i])]);
      }
    }
    if (!settings.projectFunctions && !settings.globalOnly && !m.changes.some((t) => t.kind === 'borrow') && !rules.cargoOnly) {
      if (settings.functional) {
        const prior = settings.givenRequirements ? obligations(g,s,q,{...settings,requestsOnly:true}) : undefined;
        if (!settings.givenRequirements || prior) protocol = discover(m,q,budget,settings,prior);
      } else protocol = obligations(g, s, q, settings);
    }
    if ((settings.recoverFunctions || settings.projectFunctions) && !protocol)
      protocol={report:{events:[],trace:[]},requests:[],proof:[]};
    m.plan = measure('search', () => build(m, menu, remaining, budget, settings, protocol, q));
    if (!m.plan && !m.learned && !m.examinedContact && (settings.swapAfterFailure||settings.extendFailure)) {
      m.examinedContact=true;
      m.orientation={firstFailed:true,original:{laws:rules.laws.slice()},effort:{...budget}};
      if(settings.swapAfterFailure){
        const other=rules.laws.map((v,i)=>m.signs[i]?-v:v);
        if(other.some((v,i)=>v!==rules.laws[i])){
          rules.laws=other;
          m.live=m.live.map((row,i)=>[other[i],...row.filter(v=>v!==other[i])]);
          m.orientation.proposed=other.slice();
          // All costs of the first attempt are retained. A second reading
          // is tried mechanically, without reasoning about what was missing.
          return proposeLayers(m,profile,q,budget,settings,menu,remaining,turn,measure);
        }
      }else{
        m.plan=measure('search',()=>sustainedPath(g,s,menu,remaining,budget,rules,m.tried));
      }
    }
    if (settings.functional) {
      m.residual = undefined;
      m.attempt = protocol?.report;
      if (m.plan) {
        const fallback = m.plan.cost.some(t=>!['finish','prepare','provide'].includes(t.kind));
        m.plan.generation = m.generation = (m.generation ?? 0) + 1;
        if (!fallback) {
          m.plan.visits = bindVisits(m,protocol,m.plan,m.generation,turn,budget);
          if (!m.plan.visits) m.plan=undefined;
        }
      }
    }
  }
  if (!m.plan)
    return stop(!budget.walks || !budget.search || !budget.edges ? 'search-limit' : 'unmet-conditions');
  const { program, cost } = m.plan;
  const { d: op, task } = program[0];
  const choice = command(g, s, op, menu);
  if (!menu.includes(choice.d) || m.tried.get(stamp(s))?.has(op)) return stop('unavailable-or-repeated');
  if (!finance(q, { path: program, intent: 'complete' }, remaining)) return stop('unfunded');
  const expected = forecastLayers(m, op, q, settings);
  const obligation = settings.functional && forecastVisits(m,q,turn,settings,expected);
  if (stamp(expected.alternatives[0].state) !== stamp(program[0].state)) return stop('broken-projection');
  const proof = {
    at: turn,
    source: settings.direct ? 'direct' : 'model',
    world: {
      surface: 'overlaid-supports',
      dimensions: [g.w, g.h],
      grid: profile.spatial.status,
      controller: controller.status,
      automaton: profile.condition.status,
      mixed: profile.mixed.status,
      ...(!continuing && {
        evidence: profile.evidence,
        origins: s.agents,
        objects: s.boxes,
        ownership: g.owners,
        signs: m.signs,
        ...(m.orientation&&{orientation:m.orientation}),
        ties: g.ties
      })
    },
    ...goals,
    role: s.turn,
    laws: m.live,
    preferred: rules.laws,
    supports: rules.supports,
    learned: m.learned,
    priorChanges: m.changes.slice(-3),
    continuing,
    project: {
      intent: 'complete',
      length: program.length,
      task,
      intermediate: task.kind === 'prepare',
      ...(!continuing && { cost, protocol }),
      ...(settings.functional && { generation: m.generation,
        ...(!continuing && { visits: m.plan.visits }),
        ...(obligation && { obligation }) })
    },
    inquiry: expected.preview.shared ? 'none' : 'on-path',
    preview: expected.preview,
    calculations: q.records.slice(),
    cost: { ...q.cost },
    remaining,
    effort: { ...budget }
  };
  if (settings.exportPlan)
    proof.trajectory = {
      ops: program.map((t) => t.d),
      agents: s.agents,
      centers: g.cells.map((t) => t.source),
      turn: s.turn,
      lawDomains: m.live,
      pending: protocol?.requests ?? [],
      goal: goals.goals
    };
  return { op, expected, proposal: { command: choice, proof, terminal: expected.terminal } };
}
export function actualLayer(m, command, suggestion, q, settings) {
  const { g, state } = m;
  let op = publicOperation(g, state, command);
  if (op === 5) op = state.agents.length === 2 ? state.turn - 2 : undefined;
  if (op == null || m.failure) return {};
  const aligned = op === suggestion?.op;
  const expected = aligned ? suggestion.expected : forecastLayers(m, op, q, settings);
  return { op, aligned, expected };
}
export function absorbLayers(m, pending, input, q, settings, turn, measure) {
  const { expected, aligned, op } = pending;
  if (input.credit) return { status: 'credit', predicted: expected?.terminal, goal: 'layers', aligned };
  const stop = (status) => {
    m.plan = undefined;
    m.failure = status;
    return { status, aligned };
  };
  const view = measure('sensors', () => locateLayers(input.frame, m.g, m.state));
  if (!view.state) return { ...stop('unreadable-layers'), observation: view };
  const actor = m.state.turn;
  const key = stamp(m.state);
  m.state = view.state;
  if (!expected) return stop(m.failure ?? 'unmodeled-command');
  const verdict = compareLayers(expected, view, q);
  const { same, survivors, failures, candidate } = verdict;
  const continued = !!(same && aligned && !expected.terminal && m.plan?.program.length > 1);
  const explained = survivors?.length > 0 || same;
  const result = {
    aligned,
    explained,
    continued,
    failures,
    survivors,
    latent: view.latent,
    actual: m.state
  };
  if (!m.tried.has(key)) m.tried.set(key, new Set());
  if (continued) m.plan.program.shift();
  else m.plan = undefined;
  const alternative = expected.alternatives.find((t) => t.kind === 'other-contact');
  if (
    same &&
    candidate &&
    alternative &&
    !settings.noConfirmContact &&
    !settings.fixedDynamics &&
    !view.latent.length
  ) {
    const prior = m.live[actor].length;
    m.live[actor] = [m.rules.laws[actor]];
    m.changes.push({ at: turn, kind: 'observed-contact', actor, rejected: alternative.value });
    m.learned = true;
    return {
      ...result,
      status: expected.terminal ? 'missing-credit' : 'narrowed',
      actor,
      prior,
      left: m.live[actor].length
    };
  }
  if (same) return { ...result, status: expected.terminal ? 'missing-credit' : 'matched' };
  m.tried.get(key).add(op);
  if (settings.fixedDynamics || !candidate || view.latent.length)
    return { ...result, ...stop(settings.fixedDynamics ? 'fixed-laws' : 'no-isolated-cause') };
  const revision = reviseLayer(m, candidate);
  if (!revision) return { ...result, ...stop('unexplained-return') };
  if (revision.kind === 'other-contact') m.live[revision.role] = [revision.value];
  m.changes.push({ at: turn, ...revision });
  m.learned = true;
  return { ...result, status: 'revised', revision };
}
