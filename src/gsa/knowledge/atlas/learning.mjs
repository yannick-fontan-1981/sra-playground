// The measuring columns are fixed by predictions, never selected after
// seeing which outcome occurred. Roles are indexed within one episode.
import { move } from '../../factors/scene.mjs';
import { identify, wins } from '../../factors/processes.mjs';
import { placement } from '../../factors/role-dynamics.mjs';
import { truth, mark } from './projects.mjs';

const known = (x) => Number.isFinite(x) || typeof x === 'boolean' || typeof x === 'string';
export function labels(items) {
  const ids = new Map();
  return items.map((x) => {
    if (!ids.has(x)) ids.set(x, ids.size);
    return ids.get(x);
  });
}

export function anticipate(m, f, open) {
  const states = f.projections.map((p) => p.state);
  const alternatives = labels(states.map(identify));
  const live = f.indices.map((i) => alternatives[i]);
  const shared = new Set(live).size === 1;
  const reaches = states.map((s) => wins(m.g, s));
  const conditions = open.map(({ i, from }) => ({
    i,
    from,
    expected: f.indices.map((j) => truth(states[j], m.g.conditions[i]))
  }));
  const preview = {
    op: f.op,
    actor: m.state.turn,
    indices: f.indices.slice(),
    shared,
    readings: f.indices.map((i) => f.projections[i].reading),
    reaches: f.indices.map((i) => reaches[i]),
    discriminants: f.local.different ?? [],
    conditions
  };
  return { forecast: f, preview, terminal: preview.reaches.every(Boolean), live };
}

// A contradiction of a shared peripheral property is recorded separately.
// A shift of reference or loss of the controlled body suspends the test.
export function revise(m, f, observed, ledger) {
  const { turn } = m.state;
  const prior = f.models.length;
  const explained = f.indices.some((k) => identify(f.projections[k].state) === identify(observed.state));
  const out = { actor: turn, prior, left: prior, explained, invalid: [], status: 'missing' };
  if (!move(f.op)) return { ...out, status: 'fixed' };
  const q = f.question,
    measured = f.measure?.(observed.state) ?? placement(observed.state);
  if (!q.rows) return out;
  const required = ['turn', 'participant' + turn];
  const invalid = (out.invalid = q.shared.filter(
    (k) => known(measured[k]) && measured[k] !== q.rows[0][k]
  ));
  if (required.some((k) => !known(measured[k]) || (!q.shared.includes(k) && !q.different.includes(k))))
    return out;
  if (invalid.some((k) => required.includes(k))) return { ...out, status: 'reference' };
  if (!q.different.length) return { ...out, status: invalid.length ? 'premise' : 'common' };
  const measuredColumns = q.different.flatMap((k, i) => (known(measured[k]) ? [i] : []));
  if (!measuredColumns.length) return out;
  const columns = q.different.map((k) => labels([...q.rows.map((r) => r[k]), measured[k]]));
  const result = ledger.ask(
    'evidence.counterexample',
    {
      'evidence.forecasts': q.rows.map((_, i) => columns.map((c) => c[i])),
      'evidence.return': columns.map((c) => c.at(-1)),
      'evidence.measured': measuredColumns
    },
    'revision'
  );
  if (result.status !== 'found') return { ...out, status: result.status };
  out.refutations = result.value.map((i) => (i < 0 ? null : q.different[i]));
  out.compatible = out.refutations.flatMap((k, i) => (k === null ? [i] : []));
  const kept = f.indices.filter((i) => out.compatible.includes(i));
  if (kept.length === prior) return { ...out, status: 'consistent' };
  if (!out.compatible.length) return { ...out, status: 'unexplained' };
  const reopen = !kept.length;
  if (reopen && (invalid.length || measuredColumns.length !== q.different.length))
    return { ...out, status: 'incomplete' };
  const next = reopen ? out.compatible : kept;
  m.live[turn] = next.map((i) => f.list[i]);
  return { ...out, status: reopen ? 'reopened' : 'narrowed', left: next.length };
}

export function absorb(m, expected, reading, ledger, memory, fixed = false) {
  const { forecast: f, preview } = expected;
  if (f.source !== identify(m.state) || f.version !== m.version) throw Error('Forecast out of scope');
  const changed = preview.conditions.filter(
    ({ i, from }) => truth(reading.state, m.g.conditions[i]) !== from
  );
  if (fixed) {
    // A moving scene with its initial physical assumptions held fixed.
    // Keep observing positions and predicting, suppress all law updates.
    const prior = f.models.length;
    const explained = f.indices.some((i) => identify(f.projections[i].state) === identify(reading.state));
    const actor = m.state.turn;
    m.state = reading.state;
    m.version++;
    return {
      actor,
      prior,
      left: prior,
      explained,
      invalid: [],
      status: 'frozen',
      changed: changed.map((x) => x.i),
      revealed: 0,
      revised: false,
      scope: false,
      concurrent: false,
      learned: false
    };
  }
  for (const x of changed) memory.add(mark(x.i, x.from));
  const revision = revise(m, f, reading, ledger);
  // Do not pass the movement forecast to RoleDynamics.compare. Only the
  // evidence rule above can eliminate a movement law. The shared decoder
  // tracks newly disclosed gates, perspective changes and outline radius.
  const before = m.g.conditions.map((c) => new Set(c.linked.map((t) => t.i)));
  const update = m.receive(f.op === 5 ? f : undefined, reading);
  const newLinks = m.g.conditions.flatMap((c, i) =>
    c.linked
      .filter((t) => !before[i]?.has(t.i))
      .map((t) => ({ condition: i, receiver: t.i, reversed: !!t.reversed }))
  );
  const reveal = !!update.revealed;
  return {
    ...revision,
    changed: changed.map((x) => x.i),
    revealed: update.revealed,
    newLinks,
    revised: !!update.revised,
    scope: !!update.scope,
    concurrent: !!update.concurrent,
    learned: reveal && changed.length > 0
  };
}
