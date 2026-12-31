// Derive competing projects from the current model. The path solver supplies
// conditional trajectories. It never chooses a goal on behalf of the learner.
import {landingSet} from './landing-region.mjs';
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

export function* candidates(m, gap) {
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

// Are the scheduled joint trials actually covering the alternatives
// represented for each participant? Missing tuples do not imply different
// laws. When admissible, differing laws get a single competing route.
export function diversify(m, gap, menu, ledger) {
  if (!menu.includes(6) || m.live.length < 2 || !m.live.some((r) => r.length > 1)) return;
  const rows = Array.from(candidates(m, gap));
  const names = new Map();
  function code(law) {
    const k = codeOf(law);
    if (!names.has(k)) names.set(k, names.size);
    return names.get(k);
  }
  const trials = rows.map((r) => r.map(code));
  const active = m.state.turn;
  const other = m.live.map((_, i) => i).filter((i) => i !== active);
  const ambiguous = [active, ...other].find((i) => m.live[i].length > 1);
  const missing = ledger.ask(
    'coupling.missing',
    {
      'coupling.trials': trials,
      'coupling.part': [ambiguous]
    },
    'product-coverage'
  ).value;
  if (!missing) return;
  // Allocate the currently selected role last so a conflict with its
  // cheapest hypothesis can reopen an earlier, still hypothetical role.
  const order = other.concat(active);
  const answer = ledger.ask(
    'coupling.distinct',
    {
      'coupling.domains': order.map((i) => [...new Set(m.live[i].map(code))])
    },
    'different-mechanisms'
  ).value;
  if (!answer) return;
  const tuple = m.live.map((_, i) => answer[order.indexOf(i)]);
  if (trials.some((r) => r.every((x, i) => x === tuple[i]))) return;
  const laws = tuple.map((n, i) => m.live[i].find((c) => code(c) === n));
  return { laws, missing, aligned: rows.length };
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

export function experiment(m, goals, remaining, menu, avoid, budget, conditioned = false, retain = false) {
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
      retainStates: retain,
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
    ...(r.projections && {
      probeStates:r.projections,
      readout:goals.flatMap(x=>{
        const to=truth(r.projections.at(-1),g.conditions[x.i]);
        return to===x.from?[]:[{index:x.i,sites:x.sites.slice(),from:x.from,to}];
      })
    }),
    ...(conditioned && {
      assigned: r.supported.map((row, i) => m.candidates[i].indexOf(row[0])),
      investigation: {
        expanded: r.meter.expanded,
        edges: r.meter.steps,
        witnesses: r.supported.map((row, i) => row.map((x) => m.candidates[i].indexOf(x)))
      }
    }),
    assumptions: r.assumptions,
    uncertain: r.status === 'conditional'
  };
}

// When the model cannot produce the sought measurement yet, it can
// still establish access to the place where a missing relation might
// be exercised. A single path must work for every remaining law.
// Entry is not confirmation of the unknown relation.
export function positionForTest(m,unresolved,remaining,menu,avoid,budget,q,limit,options={}){
  if(!budget.investigations||budget.walks<2||!budget.search||!budget.edges||remaining<3)return;
  const {g,state}=m,parts=[];
  for(const t of unresolved){
    if(t.receivers.length||!t.sites.length)continue;
    const sites=landingSet(g,state,t.sites,q,budget,limit);
    if(!sites||state.agents.some(x=>sites.has(x)))continue;
    parts.push({i:t.i,sites,points:t.sites,from:t.from});
  }
  if(!parts.length)return;
  const attends=(z,t)=>{
    const region=options.requireExact?t.points:t.sites;
    const inside=x=>options.requireExact?region.includes(x):region.has(x);
    return options.unattended?z.agents.some(inside):inside(z.agents[z.turn]);
  };
  const result=possiblePlan(state,m.live,{
    identify,goal:z=>wins(g,z)||parts.some(t=>attends(z,t)),
    actions:z=>controls(z,menu),
    allow:(z,d,first)=>!first||!avoid?.has(d),
    depends:(z,d)=>move(d)?z.turn:undefined,
    project:(z,d,law)=>projection(g,z,d,law??{})
  },{remaining:remaining-1,retainStates:true,limit:Math.min(1800,budget.search),
    transitions:Math.min(24000,budget.edges)});
  budget.investigations--;
  budget.walks--;
  budget.search-=result.meter.expanded;
  budget.edges-=result.meter.steps;
  if(!result.path?.length||result.status!=='common')return;
  const final=result.projections.at(-1);
  const change=parts.filter(t=>attends(final,t)).map(({i,sites,points,from})=>({
    index:i,points,from,region:[...sites],
    before:state.agents.slice(),after:final.agents.slice(),turn:final.turn
  }));
  if(!change.length)return;
  return {path:result.path,intent:'stage',intermediate:true,foreseen:result.projections,
    phases:{enableMeasurement:{change,work:result.meter}},uncertain:false};
}

// A new consequence can invalidate the predicted board without
// contesting the actors' motion laws. Reuse the compatible assignment
// for one fresh attempt, never the old path or its predicted state.
export function retainedLaws(m,prior,goal,reading){
  if(!goal?.sites||!reading||!prior||prior.model!==m||prior.role!==goal.role||prior.places.length!==goal.sites.length||
    !prior.places.every(x=>goal.sites.includes(x))||!reading.learned||reading.scope||
    reading.revised||reading.explained||reading.status==='reference'||reading.status==='unexplained'||
    prior.laws.length!==m.live.length||!prior.laws.every((law,i)=>law&&m.live[i].includes(law)))return;
  return {laws:prior.laws,proof:{reason:'unpredicted consequence with live laws',
    revised:reading.invalid.slice(),links:reading.newLinks.map(t=>({...t})),
    assignment:prior.laws.map((law,i)=>m.candidates[i].indexOf(law))}};
}
function* reconsidered(m,beliefs){
  if(beliefs.assume){yield beliefs.assume;return}
  const saved=beliefs.retained?.laws??beliefs.firstChoice;
  if(saved)yield saved;
  for(const laws of candidates(m,beliefs.gap))
    if(!saved||!saved.every((t,i)=>t===laws[i]))yield laws;
}

// The unresolved transition is retained even when another simultaneous
// discovery interrupts its pursuit. Full success and access are distinct.
export function compose(m, beliefs, remaining, menu, avoid, budget, settings) {
  const { g, state } = m,
    { open, gap } = beliefs;
  const pending = settings.noInvestigation ? [] : open;
  if (
    beliefs.recruit &&
    budget.investigations &&
    budget.search &&
    budget.edges &&
    budget.walks &&
    remaining > 1
  ) {
    const proposal = beliefs.recruit();
    if (proposal) {
      const step = experiment(
        { ...m, live: proposal.live },
        [beliefs.frontier.subject],
        remaining,
        menu,
        avoid,
        budget,
        true, settings.publishInquiry
      );
      if (step)
        return { ...step, priority: beliefs.frontier.missing, uncertain: true, enlisted: proposal.proof };
    }
  }
  if (beliefs.resume) {
    const step = experiment(m, pending, remaining, menu, avoid, budget,false,settings.publishInquiry);
    if (step) return step;
  }
  const width =
    menu.filter((x) => move(x) || x === 5).length + Number(menu.includes(6)) * state.agents.length;
  if (!width) return;
  let examined = false,
    revised = false,
    considered = false,
    allocation;
  function split() {
    if (!considered) {
      considered = true;
      allocation = beliefs.alternative?.();
    }
    return allocation;
  }
  let reprice;
  function* trials() {
    let first = true;
    for (const rules of reconsidered(m, beliefs)) {
      yield { laws: rules, initial:first };
      if(first&&reprice)yield {laws:rules,retry:reprice};
      if (first && budget.walks && budget.search && budget.edges >= width) {
        const extra = split();
        if (extra) yield extra;
      }
      first = false;
    }
  }
  for (const { laws: rules, missing, aligned, initial, retry } of trials()) {
    const value=retry??(initial?beliefs.trialPrice:undefined)??beliefs.current;
    // Cover one observation and keep a walk to use what it teaches.
    // The reservation is released once the experiment has been attempted.
    const reserve =
      settings.reserve &&
      considered &&
      allocation &&
      !examined &&
      pending.length &&
      budget.investigations &&
      !beliefs.learned;
    const limit = Math.min(
      initial&&beliefs.longTrial?24000:12000,
      budget.search - (reserve ? 1800 : 0),
      Math.floor((budget.edges - (reserve ? 24000 : 0)) / width)
    );
    if (limit <= 0 || budget.walks <= (reserve ? 2 : 0)) break;
    const stage = beliefs.learned && beliefs.conditional && !settings.noStage;
    const r = route({ ...g }, state, rules, remaining, {
      menu,
      avoid,
      limit,
      singlePass: true,
      investigate: stage,
      retainProgress: stage,
      order: value?.order??(stage ? (w) => (w.remote.length ? w.orient : w.ranked) : undefined)
    });
    budget.search -= r.expanded;
    // The route solver reports nodes. Charge a conservative upper bound
    // for every node regardless of forbidden operations at its root.
    budget.edges -= width * r.expanded;
    budget.walks--;
    if(beliefs.inspection)beliefs.inspection.trials.push({
      laws:rules.map((law,i)=>m.candidates[i].indexOf(law)),limit,width,
      expanded:r.expanded,cut:!!r.cut,planned:r.path?.length,stage,remaining:{...budget}});
    if (!r.path?.length) {
      if(beliefs.oneTrial)return;
      // Exhausting one full projection is evidence about the method,
      // never a proof that its rules or its objective are impossible.
      if(initial&&beliefs.reconsiderArrival&&r.cut&&budget.walks&&budget.edges>=width&&budget.search) {
        reprice=beliefs.reconsiderArrival();
        if(reprice)continue;
      }
      if (beliefs.blocked && !revised && r.expanded >= limit) {
        revised=true;
        const other=beliefs.blocked({expanded:r.expanded,limit,width,
          laws:rules.map((law,i)=>m.candidates[i].indexOf(law))});
        if(other)return other;
      }
      // A shortage under continuous motion does not rule out a
      // complete program using another already represented effect.
      // Give that program its ordinary trial before spending a walk
      // to learn something which it may not need.
      if(!examined&&settings.deferDefect&&beliefs.unknown?.length&&budget.walks>1){
        examined=true;
        const probe=experiment(m,beliefs.unknown,remaining,menu,avoid,budget,false,settings.publishInquiry);
        if(probe)return {...probe,priority:beliefs.unknown.map(t=>t.i),
          phases:{dependency:beliefs.price}};
        if(beliefs.position){
          const proposal=beliefs.position();
          if(proposal)return proposal;
        }
      }
      if (!examined && beliefs.frontier && pending.length) {
        examined = true;
        const goals = [beliefs.frontier.subject];
        const plan = experiment(m, goals, remaining, menu, avoid, budget,false,settings.publishInquiry);
        if (plan) return { ...plan, priority: beliefs.frontier.missing };
        const proposal = settings.bindInquiry && split();
        if (proposal) {
          // An investigation can need the same division of work as a
          // complete solution. Restrict the simulated path only, retain
          // every live alternative for pre-action observation and learning.
          const live = proposal.laws.map((r) => [r]);
          const approach = experiment({ ...m, live }, goals, remaining, menu, avoid, budget,false,settings.publishInquiry);
          if (approach)
            return {
              ...approach,
              priority: beliefs.frontier.missing,
              uncertain: true,
              assigned: proposal.laws.map((r, i) => m.candidates[i].indexOf(r)),
              coverage: { missing: proposal.missing, aligned: proposal.aligned }
            };
        }
      }
      continue;
    }
    const last = r.path.at(-1).edge.state;
    const intent = wins(g, last) ? 'complete' : 'stage';
    return {
      path: r.path.map((x) => x.command),
      ...((settings.exportEvidence || settings.exportAccess || settings.recoverOrder || settings.seekEarlier) && { foreseen: r.path.map((x) => x.edge.state) }),
      ...(value&&{phases:{valuation:value.proof}}),
      ...(missing && { coverage: { missing, aligned } }),
      ...(settings.revalidate &&
        intent === 'complete' && { footprint: r.path.map((x) => identify(x.edge.state)) }),
      intent,
      uncertain: m.live.some((x) => x.length > 1),
      gap: gap.kind,
      assumptions: rules.map((law, i) => m.candidates[i].indexOf(law)),
      intermediate: !!r.intermediate
    };
  }
  if(!beliefs.oneTrial)return experiment(m, pending, remaining, menu, avoid, budget,false,settings.publishInquiry);
}
