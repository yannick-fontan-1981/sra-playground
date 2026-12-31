// A walk that uses a dry ground component can enter and leave it without
// a new support. Each visit to a still unfilled cell costs one. A cheapest
// walk in this optimistic graph never has to pay twice for the same cell.
// Nonlocal transfers and hidden effects are deliberately NOT walks here.
import { projection, codeOf } from '../../factors/role-dynamics.mjs';
import { closed } from '../../factors/processes.mjs';

const directions = [1, 2, 3, 4],
  reverse = [0, 2, 1, 4, 3];
export function materialAt(g,s,i) {
  if (g.wall[i]) return 0;
  if (s.bridges.includes(i)) return 1;
  const gate = g.barrier[i];
  if (gate && closed(s, gate)) return gate.submerged ? 2 : 0;
  return g.water[i] ? 2 : 1;
}
export function landscape(m) {
  const { g, state: s } = m;
  if (g.count > 1024) return;
  const material = Array.from(g.wall, (_,i) => materialAt(g,s,i));
  const classes = material.map(() => -1),
    cells = [],
    links = [];
  for (let i = 0; i < material.length; i++) {
    if (!material[i] || classes[i] >= 0) continue;
    classes[i] = cells.length;
    const q = [i];
    cells.push(q);
    if (material[i] !== 1) continue;
    for (const a of q)
      for (const d of directions) {
        const b = g.step[d][a];
        if (material[b] === 1 && classes[b] === -1) {
          classes[b] = classes[a];
          q.push(b);
        }
      }
  }
  for (let i = 0; i < material.length; i++)
    if (material[i])
      for (const d of directions) {
        const to = g.step[d][i];
        if (material[to] && classes[i] !== classes[to]) links.push([i, to]);
      }
  return { material, classes, cells, links };
}
export function supportProblem(m, gap, open, ledger) {
  if (gap.kind !== 'support' || !open.some((t) => !t.receivers.length)) return;
  return resourceDeficit(m,gap,ledger);
}

// Independent of which (if any) unknown consequence is worth testing.
export function resourceDeficit(m,gap,ledger) {
  const map = landscape(m);
  if (!map) return;
  const { classes, cells, links, material } = map;
  const source = classes[gap.start],
    destination = classes[gap.finish];
  if (source < 0 || destination < 0 || source === destination || material[gap.start] !== 1) return;
  const available = m.state.crates.length;
  const { value: capacity, carry: required } = ledger.ask(
    'walk.batches',
    {
      'cell.links': links,
      'cell.bank': classes,
      'bank.toll': cells.map((row) => Number(material[row[0]] === 2)),
      'bank.origin': source,
      'bank.destination': destination,
      'supply.stock': [available]
    },
    'one-use-supports'
  );
  if (capacity?.[0] !== 0 || !required) return;
  const explanation = {
    required,
    available,
    from: gap.start,
    to: gap.finish,
    premise: 'axial paths with one consumable per support'
  };
  return { map, explanation, source };
}

// Construct two contact questions from the forecast workspace. Restrict
// both to the *same* connected bank. At this stage objects other than the
// carrier may be moved out of the way. This deliberately weak condition
// is followed by a check with the full physical solver.
function contacts(m, question, request) {
  const { g, state: s } = m,
    {
      map: { material, classes },
      source
    } = question;
  const home = (i) => classes[i] === source;
  const supply = s.crates.filter(home);
  if (!supply.length || !s.agents.every(home) || request.sites.some(home)) return;
  const wet = (i) => material[i] === 2;
  const usable = (k) =>
    directions.some((d) => home(g.step[reverse[d]][k]) && (home(g.step[d][k]) || wet(g.step[d][k])));
  if (supply.some(usable)) return;
  const destinations = new Set(request.sites.map((k) => classes[k]));
  const bank = question.map.cells[source];
  const deposit = [],
    release = [];
  for (const cargo of bank)
    for (const d of directions) {
      const actor = g.step[reverse[d]][cargo],
        target = g.step[d][cargo];
      if (
        !home(actor) ||
        !wet(target) ||
        !directions.some((k) => destinations.has(classes[g.step[k][target]]))
      )
        continue;
      deposit.push({ actor, cargo, d, target });
    }
  if (!deposit.length) return;
  for (const cargo of supply)
    for (const d of directions) {
      const actor = g.step[d][cargo];
      if (!home(actor) || !usable(actor)) continue;
      release.push({ cargo, actor, d });
      release.push({ cargo, actor, d: reverse[d] });
    }
  if (!release.length) return;
  return { release, deposit };
}
function projected(g, state, pose, law) {
  const local = { ...state, agents: [pose.actor], turn: 0, crates: [pose.cargo], mirrors: [], threats: [] };
  return projection(g, local, pose.d, law).state;
}
export function recruit(m, question, request, ledger, budget, search) {
  const { g, state: s } = m;
  if (s.agents.length < 2 || s.agents.length > 8 || !budget.probes) return;
  const test = contacts(m, question, request);
  if (!test) return;
  const names = new Map(),
    family = [],
    owners = [];
  for (const [actor, choices] of m.live.entries())
    for (const x of choices) {
      const key = codeOf(x);
      if (!names.has(key)) {
        names.set(key, names.size);
        family.push(x);
      }
      owners.push([names.get(key), actor, m.candidates[actor].indexOf(x)]);
    }
  const limit = (test.release.length + test.deposit.length) * family.length;
  if (limit > budget.tests || limit > 1024) return;
  budget.probes--;
  const before = budget.tests;
  const abilities = [];
  for (const [k, law] of family.entries()) {
    if (
      test.deposit.some((p) => {
        budget.tests--;
        return projected(g, s, p, law).bridges.includes(p.target);
      })
    )
      abilities.push([k, 0]);
    if (
      test.release.some((p) => {
        budget.tests--;
        return projected(g, s, p, law).crates.includes(p.actor);
      })
    )
      abilities.push([k, 1]);
  }
  if (!abilities.length) return;
  const basis = { isolated: true, projections: before - budget.tests, abilities, owners };
  const poses = [...new Set(test.release.map((p) => p.actor))];
  const distance = (i) =>
    Math.min(
      ...poses.map(
        (q) => Math.abs(g.cells[q].p[0] - g.cells[i].p[0]) + Math.abs(g.cells[q].p[1] - g.cells[i].p[1])
      )
    );
  const rank = s.agents.map((_, i) => i).sort((a, b) => distance(s.agents[a]) - distance(s.agents[b]));
  // Controls have exactly the same contact forecasts and engine budget.
  // Joint retains all laws. Useful filters out only inactive mechanisms,
  // with no prior assignment of tasks. Opposite changes the geometric tie.
  if (search === 'opposite') rank.reverse();
  if (search === 'joint' || search === 'useful') {
    const active = new Set(abilities.map(([k]) => codeOf(family[k])));
    const live = m.live.map((row) => (search === 'joint' ? row : row.filter((x) => active.has(codeOf(x)))));
    if (live.some((row) => !row.length)) return;
    return {
      live,
      proof: {
        ...basis,
        search,
        options: live.map((row, i) => row.map((x) => m.candidates[i].indexOf(x)))
      }
    };
  }
  const { value: assignment, carry: matches } = ledger.ask(
    'team.allocation',
    {
      'skill.projections': abilities,
      'skill.holders': owners,
      'skill.key': [0, 0],
      'team.priority': rank,
      'team.jobs': [0, 1]
    },
    'complementary-participants'
  );
  if (!assignment || !matches) return;
  const actors = assignment.map((n) => rank[n]);
  const candidates = m.live.map((row, i) => {
    const role = actors.indexOf(i);
    if (role < 0) return row;
    const laws = row.filter((x) =>
      matches.some(([, r, j, k]) => j === i && r === role && x === m.candidates[i][k])
    );
    return search === 'single' ? laws.slice(0, 1) : laws;
  });
  return {
    live: candidates,
    proof: {
      ...basis,
      approach: poses,
      landing: [...new Set(test.deposit.map((p) => p.target))],
      deposit: actors[0],
      release: actors[1],
      options: candidates.map((r, i) => r.map((x) => m.candidates[i].indexOf(x)))
    }
  };
}
