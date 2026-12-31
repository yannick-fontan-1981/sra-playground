// Strong control. Same perception, question triggers, inherited types,
// route budgets and candidate laws. Compute each requested value locally,
// with no search of the atlas and no call to its kernels. Invocation is
// confined to an explicit experimental control, never a fallback.
const sorted = (xs) => Array.from(new Set(xs)).sort((a, b) => a - b);
const points = (xs) => Array.from(xs).sort(([x, y], [u, v]) => x - u || y - v);
const adjacent = [
  [0, -1],
  [0, 1],
  [-1, 0],
  [1, 0]
];
function interior(points) {
  if (!points.length) return [];
  const x = points.map((t) => t[0]),
    y = points.map((t) => t[1]);
  const a = Math.min(...x) - 1,
    b = Math.min(...y) - 1;
  const w = Math.max(...x) - a + 2,
    h = Math.max(...y) - b + 2;
  if (w * h > 16000) return;
  const codes = new Uint8Array(w * h);
  for (const [x, y] of points) codes[(y - b) * w + x - a] = 1;
  const groups = [];
  for (let i = 0; i < codes.length; i++) {
    if (codes[i]) continue;
    let touches = false;
    const q = [i];
    codes[i] = 1;
    for (const j of q) {
      const x = j % w,
        y = Math.floor(j / w);
      if (!x || !y || x === w - 1 || y === h - 1) touches = true;
      for (const [dx, dy] of adjacent) {
        const k = j + dx + dy * w;
        if (x + dx >= 0 && x + dx < w && codes[k] === 0) {
          codes[k] = 1;
          q.push(k);
        }
      }
    }
    if (!touches) groups.push(sorted(q));
  }
  if (groups.length <= 512 && groups.every((g) => g.length <= 512)) return groups;
}
function connect(field, [a, b], [u, v], types) {
  if (field[b]?.[a] == null || field[v]?.[u] == null) return;
  const w = field[0].length,
    seen = new Uint8Array(field.length * w);
  const q = [[a, b]];
  while (q.length) {
    const [x, y] = q.pop();
    if (!types.includes(field[y]?.[x]) || seen[y * w + x]) continue;
    if (u === x && v === y) return true;
    seen[y * w + x] = 1;
    for (const [dx, dy] of adjacent) q.push([x + dx, y + dy]);
  }
  return false;
}
function centers(p) {
  if (p.length > 180) return;
  const scores = new Map();
  let best = 0;
  for (let i = 0; i < p.length; i++)
    for (let j = 0; j <= i; j++) {
      const key = [p[i][0] + p[j][0], p[i][1] + p[j][1]].join();
      const n = (scores.get(key) ?? 0) + (i === j ? 1 : 2);
      scores.set(key, n);
      best = Math.max(best, n);
    }
  const winners = Array.from(scores).filter((t) => t[1] === best);
  if (winners.length <= 4096) return points(winners.map(([k]) => k.split(',').map(Number)));
}
function calculate(term, v) {
  switch (term) {
    case 'appearance.holes':
      return interior(v['appearance.stroke']);
    case 'appearance.centres':
      return centers(v['appearance.ring']);
    case 'binding.unexplained': {
      const a = v['binding.intact'],
        b = v['binding.visible'],
        m = v['binding.coverage'];
      const includes = (row, t) => row.some(([x, y]) => x === t[0] && y === t[1]);
      return points([...a, ...b].filter((t) => !includes(m, t) && includes(a, t) !== includes(b, t)));
    }
    case 'binding.compatible': {
      const actual = v['binding.signs'],
        missing = v['binding.unknown'];
      return v['binding.roles'].flatMap((row, i) =>
        row.some((x, j) => x !== missing && actual[j] !== missing && x !== actual[j]) ? [] : [i]
      );
    }
    case 'destination.reached': {
      const a = v['team.projected'];
      return points(v['destination.sites']).flatMap(([x, y], i) =>
        a.some(([u, w]) => x === u && y === w) ? [i] : []
      );
    }
    case 'access.connected':
      return connect(v['access.field'], v['access.origin'], v['access.destination'], v['access.materials']);
    case 'inference.rejected': {
      const seen = v['inference.premises'],
        failed = v['inference.excluded'],
        rejected = [];
      for (const [x, ...others] of v['inference.implications']) {
        const missing = sorted(others.filter((y) => !seen.includes(y)));
        if (failed.includes(x) && missing.length === 1) rejected.push(missing[0]);
      }
      return sorted(rejected);
    }
    case 'access.defects': {
      const obligations = v['access.conditions'];
      const present = v['access.retained'].flatMap((i) => v['access.receivers'][i]);
      return [
        sorted(obligations.filter((i) => !present.includes(i))),
        sorted(present.filter((i) => !obligations.includes(i)))
      ];
    }
    case 'opportunity.permitted': {
      const budget = v['opportunity.available'] - v['opportunity.reserve'];
      return v['opportunity.costs'].flatMap((n, i) =>
        budget - n >= v['opportunity.fallback'][i] ? [i] : []
      );
    }
    case 'evidence.counterexample': {
      const actual = v['evidence.return'],
        used = v['evidence.measured'];
      return v['evidence.forecasts'].map((r) => r.findIndex((x, i) => used.includes(i) && x !== actual[i]));
    }
    case 'inquiry.worst': {
      const s = v['inquiry.remaining'];
      return v['inquiry.probes'].map((r) =>
        Math.max(0, ...s.map((x) => s.filter((y) => r[x] === r[y]).length))
      );
    }
    case 'coupling.missing': {
      const seen = v['coupling.trials'],
        left = v['coupling.part'];
      const keys = (rows) => new Set(rows.map((row) => row.join(',')));
      const project = (t) => keys(seen.map((r) => r.filter((_, j) => left.includes(j) === t)));
      return project(true).size * project(false).size - keys(seen).size;
    }
    case 'coupling.distinct': {
      const domain = v['coupling.domains'].map(sorted),
        chosen = [];
      // Follow alternating paths using an explicit stack, so the priority
      // order agrees with the control even when two assignments qualify.
      for (let start = 0; start < domain.length; start++) {
        const visited = new Set(),
          stack = [{ row: start, index: 0 }];
        let assigned = false;
        while (stack.length) {
          const top = stack.at(-1),
            option = domain[top.row][top.index++];
          if (option == null) {
            stack.pop();
            continue;
          }
          if (visited.has(option)) continue;
          visited.add(option);
          top.option = option;
          const previous = chosen.indexOf(option);
          if (previous < 0) {
            for (const step of stack) chosen[step.row] = step.option;
            assigned = true;
            break;
          }
          stack.push({ row: previous, index: 0 });
        }
        if (!assigned) return;
      }
      return chosen;
    }
    case 'revision.rebuild': {
      const same = v['revision.depends'].map((ids) =>
        ids.every((k) => v['revision.then'][k] === v['revision.now'][k])
      );
      return v['revision.proofs'].flatMap((ids, i) => (ids.length && !ids.some((j) => same[j]) ? [i] : []));
    }
    case 'attention.preferred': {
      const options = v['attention.reveals'],
        used = v['attention.installed'].flatMap((i) => options[i]);
      const needs = v['attention.needed'].filter((x) => !used.includes(x));
      let best = -1,
        gain = 0;
      options.forEach((r, i) => {
        const n = needs.filter((k) => r.includes(k)).length;
        if (n > gain) {
          best = i;
          gain = n;
        }
      });
      return best;
    }
    default:
      throw Error('Direct comparator lacks a calculation for ' + term);
  }
}

export function directAccount({ limit }) {
  const cost = { branches: 0, applications: 0, considered: 0, questions: 0, actions: 0 },
    records = [];
  function ask(term, values, source) {
    cost.questions++;
    const width = term === 'revision.rebuild' ? 2 : 1;
    const branches = cost.branches + width <= limit ? width : 0;
    cost.branches += branches;
    cost.applications += branches;
    const value = branches ? calculate(term, values) : undefined;
    const status = !branches ? 'budget' : value === undefined ? 'inapplicable' : 'found';
    const result = { term, value, status };
    records.push({ source, ...result, used: [], branches, premises: Object.keys(values) });
    return result;
  }
  return { ask, records, cost };
}
