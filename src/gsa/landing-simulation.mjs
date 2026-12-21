// HID only. First choices are visible, later ones are conditional simulations.
// The state key must include everything that affects future decisions.
export function simulateRoute({start, key, goal, actions, step, budget=4096}) {
  const queue = [{state:start, path:[]}], seen = new Set([key(start)]);
  for (const {state,path} of queue) {
    if (goal(state)) return {status:'projected',path};
    for (const action of actions(state)) {
      const next = step(state,action);
      if (next == null || seen.has(key(next))) continue;
      if (seen.size >= budget) return {status:'limit'};
      seen.add(key(next));
      queue.push({state:next,path:[...path,action]});
    }
  }
  return {status:'no-route-in-model'};
}

const id = p=>p.join(',');
const same = (p,q)=>id(p)===id(q);
export function projectLandings({anchor,goal,sites,lit,offset,allows=()=>true,required=[]}) {
  const distinct = new Map([anchor,...sites,...lit,...required,goal].map(p=>[id(p),p]));
  const successors = p=>[...distinct.values()].filter(q=>{
    const dx=Math.abs(q[0]-p[0]), dy=Math.abs(q[1]-p[1]);
    return Math.min(dx,dy)===offset[0] && Math.max(dx,dy)===offset[1] &&
      allows('depart',p,q) && allows('cross',p,q) && allows('land',p,q);
  });
  // Re-entering the starting cell after a jump is a simulated state.
  const choices=lit.filter(site=>allows('depart',anchor,site) && allows('cross',anchor,site) &&
    allows('land',anchor,site)).map(site=>{
    const tail=simulateRoute({start:site,key:id,goal:p=>same(p,goal),
      actions:successors,step:(_,p)=>p});
    return {site,predictedSites:same(site,goal)?null:successors(site),
      distanceSquared:(site[0]-goal[0])**2+(site[1]-goal[1])**2,
      cost:tail.path && 1+tail.path.length,status:tail.status,path:tail.path && [site,...tail.path]};
  });
  const best=choices.filter(c=>c.path).sort((a,b)=>a.path.length-b.path.length)[0];
  const route=best ? {status:'projected',path:best.path} :
    {status:choices.some(c=>c.status==='limit')?'limit':'no-route-in-model'};
  const via=required.length ? simulateRoute({
    start:{at:anchor,remaining:required.map(id).sort(),initial:true},
    key:s=>JSON.stringify([s.at,s.remaining,s.initial]),
    goal:s=>!s.remaining.length && same(s.at,goal),
    actions:s=>(s.initial?choices.map(c=>c.site):successors(s.at))
      .filter(p=>!s.remaining.length || !same(p,goal)),
    step:(s,p)=>({at:p,remaining:s.remaining.filter(k=>k!==id(p)),initial:false}),
  }) : undefined;
  return {anchor,goal,offset,route,choices,via,
    assumptions:['fixed terrain','unchanged displacement family','stationary destination']};
}

// Count distinct transitions, not individual marks or revisits in the chat.
// A contradiction remains visible even after later successes.
export function forecastRecord(reviews) {
  const counts={supported:0,revise:0,unresolved:0};
  for (const review of reviews) counts[review.redistribution?.status ?? 'unresolved']++;
  return {...counts, state:counts.revise?'review':counts.supported>=2?'reinforced':
    counts.supported?'initial-support':'open',completeLawEstablished:false};
}

// Only compare like-for-like consecutive decreases of the same indicator.
// The observed range is a scenario, not a certified conversion into actions.
export function resourceScenario(reviews,steps) {
  if (!Number.isInteger(steps) || steps<0) return null;
  const rates=[];
  let indicator, remaining, previous;
  for (const r of reviews.toReversed()) {
    const bars=r.indirect?.bars.filter(b=>b.delta<0);
    if (bars?.length!==1 || !r.evidence?.some(e=>e.observedOffset)) break;
    const b=bars[0];
    if (!b.track || (indicator && (indicator!==b.track || previous!==b.to))) break;
    indicator=b.track;
    remaining ??= b.to;
    previous=b.from;
    rates.push(-b.delta);
  }
  if (rates.length<2) return null;
  const low=Math.min(...rates)*steps,high=Math.max(...rates)*steps;
  return {unit:'pixels',samples:rates.length,remaining,steps,projectedCost:[low,high],
    projectedRemainder:[remaining-high,remaining-low],
    conditional:remaining>high?'margin':remaining<low?'shortfall':'uncertain',
    assumption:'same indicator and range of observed decreases'};
}

// Test the entire predicted disposition. A hit on the chosen tile alone is insufficient.
export function assessRedistribution(plan,motion,observed) {
  if (!motion?.observedOffset || !same(plan.anchor,motion.origin)) return {status:'unresolved'};
  const expected = plan.choices.find(c=>same(c.site,motion.destination))?.predictedSites;
  if (!expected || !observed?.length) return {status:'unresolved'};
  const missing=expected.filter(p=>!observed.some(q=>same(p,q)));
  const extra=observed.filter(p=>!expected.some(q=>same(p,q)));
  const unchanged=observed.length===plan.choices.length &&
    plan.choices.every(c=>observed.some(p=>same(c.site,p)));
  return {status:missing.length || extra.length ? 'revise' : unchanged ? 'unresolved' : 'supported',
    expected,observed,missing,extra};
}
