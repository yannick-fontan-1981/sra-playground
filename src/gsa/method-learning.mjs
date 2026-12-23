// A small, explicit grammar of memory transformations. Each revision
// refines the current partition by a temporal predicate. Validation is external.
export function examples(games) {
  return games.flatMap(({ steps }) => {
    let history = [];
    return steps.map((t) => {
      if (t.reset) history = [];
      const effect = t.won ? 'credit' : t.effect;
      const row = { history, role: t.role, effect };
      history = [...history, { role: t.role, effect }];
      return row;
    });
  });
}
function value(row, key) {
  if (key === 'role') return row.role;
  const [field, k] = key.split('/');
  const event = row.history.at(-Number(k));
  if (!event) return null;
  if (field === 'repeat') return event.role === row.role;
  return event[field];
}
const key = (r, terms) => JSON.stringify(terms.map((t) => value(r, t)));
export function fit(rows, terms) {
  const tables = Array.from({ length: terms.length + 1 }, () => ({}));
  for (const r of rows)
    for (const [i, t] of tables.entries()) {
      const cell = (t[key(r, terms.slice(0, i))] ??= { n: 0, counts: {} });
      cell.n++;
      cell.counts[r.effect] = (cell.counts[r.effect] ?? 0) + 1;
    }
  return { terms, tables };
}
export function predict(model, history, role) {
  const row = { history, role },
    q = {};
  for (const [i, t] of model.tables.entries()) {
    const cell = t[key(row, model.terms.slice(0, i))];
    if (!cell) break;
    const w = i ? 4 : 0;
    for (const e of new Set([...Object.keys(q), ...Object.keys(cell.counts)]))
      q[e] = ((cell.counts[e] ?? 0) + w * (q[e] ?? 0)) / (cell.n + w);
  }
  return q;
}
export function score(model, rows) {
  let loss = 0,
    goal = 0,
    top = 0;
  for (const r of rows) {
    const p = predict(model, r.history, r.role);
    const one = (e) => ((p[e] ?? 0) - Number(e === r.effect)) ** 2;
    goal += one('credit');
    for (const e of new Set([...Object.keys(p), r.effect])) loss += one(e);
    top += Number(Object.keys(p).sort((a, b) => p[b] - p[a])[0] === r.effect);
  }
  return { n: rows.length, loss: loss / rows.length, goal: goal / rows.length, top };
}
export function revise(train, validation, limit = 6) {
  if (!train.length || !validation.length) throw Error('Missing learning or validation events');
  let model = fit(train, []),
    prior = score(model, validation);
  const ledger = [];
  for (let version = 1; version <= limit; version++) {
    const depth = 1 + Math.max(0, ...model.terms.map((t) => Number(t.split('/')[1] ?? 0)));
    const clauses = ['role'];
    for (let i = 1; i <= depth; i++)
      for (const field of ['effect', 'role', 'repeat']) clauses.push(field + '/' + i);
    const trials = clauses
      .filter((x) => !model.terms.includes(x))
      .map((t) => {
        const child = fit(train, [...model.terms, t]);
        const metrics = score(child, validation);
        return {
          t,
          ...metrics,
          accept: metrics.loss + 0.001 < prior.loss && metrics.goal <= prior.goal + 0.0001,
        };
      });
    const best = trials.filter((t) => t.accept).sort((a, b) => a.loss - b.loss)[0];
    ledger.push({ version, parent: model.terms, prior, trials, accepted: best?.t ?? null });
    if (!best) break;
    model = fit(train, [...model.terms, best.t]);
    prior = score(model, validation);
  }
  return { model, ledger };
}
// Enumerate contingent actions, not future observations. A simulated
// continuation is conditional on the predicted public outcome of its prefix.
export function plan(model, history, roles, horizon, goal) {
  if (horizon <= 0) return { chance: 0 };
  let best;
  for (const role of roles) {
    const p = predict(model, history, role);
    const terminal = goal ? goal(history, role) : (p.credit ?? 0);
    if (goal && p.credit) throw Error('Expected a conditional nonterminal effect model');
    let chance = terminal;
    if (horizon > 1)
      for (const [effect, weight] of Object.entries(p)) {
        if (effect === 'credit' || !weight) continue;
        chance +=
          weight *
          (goal ? 1 - terminal : 1) *
          plan(model, [...history, { role, effect }], roles, horizon - 1, goal).chance;
      }
    if (!best || chance > best.chance) best = { role, chance };
  }
  return best;
}
