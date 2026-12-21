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
export function projectLandings({anchor,goal,sites,lit,offset}) {
  const distinct = new Map([anchor,...sites,...lit,goal].map(p=>[id(p),p]));
  const successors = p=>[...distinct.values()].filter(q=>{
    const dx=Math.abs(q[0]-p[0]), dy=Math.abs(q[1]-p[1]);
    return Math.min(dx,dy)===offset[0] && Math.max(dx,dy)===offset[1];
  });
  // Re-entering the starting cell after a jump is a simulated state.
  const route = simulateRoute({
    start:{p:anchor,initial:true}, key:s=>id(s.p)+'/'+s.initial,
    goal:s=>same(s.p,goal), actions:s=>s.initial ? lit : successors(s.p),
    step:(_,p)=>({p,initial:false}),
  });
  return {anchor,goal,offset,route,
    choices:lit.map(site=>({site,predictedSites:same(site,goal)?null:successors(site)})),
    assumptions:['fixed terrain','unchanged displacement family','stationary destination']};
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
