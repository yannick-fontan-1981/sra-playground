// A mobile participant may support another on a surface the latter
// cannot traverse alone. The same participant cannot lend two positions
// at once. The support model is one hypothesis, never a geometric fact.
export const form = (ledger, id, premises, because) =>
  ledger.ask(id, Object.fromEntries(Object.entries(premises).map(([k, v]) => [id + '#' + k, v])), because)
    .value;
const xy = (g, i) => g.cells[i].p;
const field = (g, values) => Array.from({ length: g.h }, (_, y) => values.slice(g.w * y, g.w * (y + 1)));
function cuts(g, s, i, permit, ledger) {
  const from = xy(g, s.agents[i]),
    to = xy(g, g.destinations[i]);
  const selected = form(
    ledger,
    'world.terrain.bridge',
    { surface: field(g, permit), source: from, target: to },
    'indispensable-sites'
  );
  return selected?.map(([x, y]) => y * g.w + x);
}

export function obligations(g, s, ledger, options = {}) {
  const requests = [],
    proof = [];
  for (const [i, start] of s.agents.entries()) {
    if (g.destinations[i] == null || start === g.destinations[i]) continue;
    const available = g.owners.map((k) => Number(k >= 0));
    const first = cuts(g, s, i, available, ledger);
    if (!first) return;
    const sites = first.filter((x) => g.owners[x] !== i);
    const domains = sites.map((x) => [g.owners[x]]);
    if (domains.length > 12) return;
    const count = domains.length
      ? form(ledger, 'reasoning.constraints.hall', { domains }, 'simultaneous-support')
      : 0;
    if (count !== 0) return;
    let limited = first;
    if (sites.length && !options.noReservation) {
      const occupied = new Set(domains.flat());
      const allowed = available.map((v, j) => (occupied.has(g.owners[j]) && !sites.includes(j) ? 0 : v));
      limited = cuts(g, s, i, allowed, ledger);
      if (!limited) return;
    }
    for (const x of sites) requests.push({ to: i, from: g.owners[x], site: x, mode: 'agent' });
    const triggered = g.ties.filter((t) => t.receivers.some((x) => limited.includes(x)));
    for (const t of triggered) {
      const from = g.owners[t.site];
      if (from !== i)
        requests.push({ to: i, from, site: t.site, mode: 'occupant', opens: t.receivers.slice() });
    }
    proof.push({
      role: i,
      start,
      destination: g.destinations[i],
      initialCuts: first,
      afterReservation: limited
    });
  }
  if(options.requestsOnly)return {requests,proof};
  // Finishing the helper may undo the condition before it is consumed.
  // Compare schedules at the level of commitments before simulating paths.
  const order = s.agents.map((_, i) => i);
  const edges = Array.from(new Map(requests.map((t) => [[t.to, t.from].join(), [t.to, t.from]])).values());
  const sequences = form(
    ledger,
    'reasoning.planning.linearize',
    { precedence: edges, tasks: order },
    'order-of-release'
  );
  if (!sequences) return;
  const schedule = [],
    pending = new Set(order);
  while (pending.size) {
    const i = order.find((x) => pending.has(x) && !edges.some(([a, b]) => b === x && pending.has(a)));
    if (i === undefined) return;
    const need = requests.filter((t) => t.to === i);
    for (const from of new Set(need.map((t) => t.from))) {
      const tasks = need.filter((t) => t.from === from);
      const people = tasks.map(() => [from]);
      const conflict = form(
        ledger,
        'reasoning.constraints.hall',
        { domains: people },
        'one-holder-per-position'
      );
      if (conflict == null) return;
      const extra = s.boxes[from].map((_, j) => s.agents.length + j);
      const eligible = tasks.map((t) =>
        t.mode === 'agent' || options.noSubstitute ? [from] : [from, ...extra]
      );
      const witness = ledger.ask(
        'coupling.distinct',
        { 'coupling.domains': eligible },
        'credible-stand-ins'
      ).value;
      if (!witness) return;
      schedule.push({
        kind: 'prepare',
        i: from,
        for: i,
        requirements: tasks.map((t, k) => ({ ...t, holder: witness[k] === from ? 'agent' : 'cargo' })),
        conflict
      });
    }
    schedule.push({ kind: 'finish', i });
    pending.delete(i);
  }
  return { requests, proof, sequences, schedule };
}
export function covered(s, x) {
  return s.agents.includes(x) || s.boxes.some((a) => a.includes(x));
}
export function held(s, i, t) {
  return t.holder === 'agent' ? s.agents[i] === t.site : s.boxes[i].includes(t.site);
}
export const stamp = (s) => String.fromCharCode(s.turn, ...s.agents, ...s.boxes.flatMap((r) => [-1, ...r]));
export function availableGround(g,s,i,x,assumptions){
  const permit = assumptions.supports?.[i];
  return g.owners[x] === i ||
    (!permit
      ? s.agents.some((y, j) => j !== i && y === x)
      : permit.some((v) =>
          v.role === 'agent' ? s.agents[v.layer] === x : v.role === 'cargo' && s.boxes[v.layer].includes(x)
        ));
}
export function step(g, s, d, assumptions = {}) {
  return transition(g,s,d,assumptions);
}

// The only difference from ordinary movement is the source of the
// access predicate. A conditional route cannot authorize a real move.
export function requireStep(g,s,d,assumptions,requests) {
  if(typeof requests!=='function')throw Error('Missing conditional projection');
  return transition(g,s,d,assumptions,requests);
}
function transition(g,s,d,assumptions,requests) {
  const i = s.turn,
    a = s.agents[i];
  if (d < 0) {
    const next = -d - 1;
    if (i === next || next >= s.agents.length) return;
    return { ...s, turn: next };
  }
  if (d < 1 || d > 4) return;
  const ground = (x) => availableGround(g,s,i,x,assumptions);
  if (
    g.owners[a] === i &&
    (s.agents.some((y, j) => j !== i && y === a) || s.boxes.some((r, j) => j !== i && r.includes(a)))
  )
    return;
  const allowed = (x,load=false) =>
    x >= 0 && (requests ? requests(x,load) :
      ground(x) && !g.ties.some((t) => t.receivers.includes(x) && !covered(s, t.site)));
  const b = g.step[d][a];
  if (!allowed(b)) return;
  const pull = assumptions.laws?.[i] === -1;
  const index = pull ? g.step[[0, 2, 1, 4, 3][d]][a] : b;
  if (pull && s.boxes[i].includes(b)) return;
  const box = s.boxes[i].indexOf(index);
  let boxes = s.boxes;
  if (box >= 0) {
    const target = pull ? a : g.step[d][b];
    if (assumptions.fixedCargo || !allowed(target,true) || boxes[i].includes(target)) return;
    if (
      g.owners[index] === i &&
      (s.agents.includes(index) || s.boxes.some((r, j) => j !== i && r.includes(index)))
    )
      return;
    boxes = s.boxes.slice();
    boxes[i] = boxes[i].slice();
    boxes[i][box] = target;
    boxes[i].sort((a, b) => a - b);
  }
  const agents = s.agents.slice();
  agents[i] = b;
  return { turn: i, agents, boxes };
}
export function accomplished(g, s, task, policy) {
  const { i } = task;
  if (task.kind === 'prepare') return task.requirements.every((t) => held(s, i, t));
  if (task.kind === 'provide' && !task.requirements.every(t => held(s,i,t))) return false;
  return (
    (policy.cargoOnly || g.destinations[i] == null || s.agents[i] === g.destinations[i]) &&
    (policy.agentOnly || g.cargo[i].sites.every((x) => s.boxes[i].includes(x)))
  );
}
function search(g, s, task, remaining, budget, options, refusals) {
  const pre = task.kind === 'prepare';
  if (!budget.walks || !budget.search || !budget.edges || (pre && !budget.investigations) || remaining < 1)
    return;
  budget.walks--;
  if (pre) budget.investigations--;
  const limit = Math.min(
    pre ? 1800 : 12000,
    budget.search,
    Math.floor(Math.min(pre ? 24000 : budget.edges, budget.edges) / 4)
  );
  const q = [{ s, cost: 0 }],
    seen = new Set([stamp(s)]);
  for (let k = 0; k < q.length && k < limit; k++) {
    const u = q[k];
    if (u.cost >= remaining) break;
    budget.search--;
    for (let d = 1; d <= 4; d++) {
      if (refusals?.get(stamp(u.s))?.has(d)) continue;
      budget.edges--;
      const after = step(g, u.s, d, options);
      if (!after) continue;
      const key = stamp(after);
      if (seen.has(key)) continue;
      seen.add(key);
      const entry = { s: after, cost: u.cost + 1, parent: u, d };
      if (accomplished(g, after, task, options)) {
        const path = [];
        for (let v = entry; v.parent; v = v.parent) path.push({ d: v.d, state: v.s });
        return path.reverse();
      }
      q.push(entry);
    }
  }
}
export function routeTasks(g, initial, tasks, menu, remaining, budget, options = {}, refusals) {
  const program = [],
    cost = [];
  let s = initial;
  for (const task of tasks) {
    if (accomplished(g, s, task, options)) continue;
    const before = { ...budget },
      at = program.length;
    if (s.turn !== task.i) {
      if (!menu.includes(6) && (!menu.includes(5) || s.agents.length !== 2)) return;
      if (budget.edges < 1) return;
      budget.edges--;
      const d = -1 - task.i;
      s = step(g, s, d);
      program.push({ d, state: s, task });
    }
    const result = search(g, s, task, remaining - program.length, budget, options, refusals);
    if (!result) return;
    s = result.at(-1).state;
    for (const move of result) program.push({ ...move, task });
    cost.push({
      i: task.i,
      kind: task.kind,
      at,
      steps: program.length - at,
      expanded: before.search - budget.search,
      edges: before.edges - budget.edges
    });
  }
  if (!program.length) return;
  return { program, cost };
}
