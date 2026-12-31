// A mark for an actor and a surface that supports it have independent
// meanings. Neighbouring materials can supply a rival interpretation.
// Construct both readings before looking at the result of the command.
import { form, step, accomplished } from './pledges.mjs';
import { observationVector, measuredIndices } from './contact-observation.mjs';

function rivalGround(model, after, q) {
  const { g, state: s, rules } = model,
    i = s.turn,
    x = after.agents[i];
  if (
    s.agents[i] === x ||
    g.destinations[i] !== x ||
    g.owners[x] !== i ||
    s.boxes !== after.boxes ||
    !rules.supports[i]
  )
    return;
  const others = g.step
    .slice(1)
    .map((row) => g.owners[row[x]])
    .filter((t) => t >= 0 && t !== i);
  if (!others.length) return;
  const counts = form(
    q,
    'reasoning.induction.mode',
    { examples: others.map(() => x), outcomes: others },
    'occluded-support'
  );
  if (!counts?.length) return;
  const [, other, margin] = counts[0];
  // A colour can have two readings, both as an exposed floor and as a
  // carrier. This possibility is provisional until the stacked crossing.
  const match = rules.supports[i].find((t) => t.color === g.tones[other]);
  if (!match || s.agents[other] === x) return;
  return { kind: 'borrow', role: i, site: x, other, margin, from: match.role };
}
export function reached(g, s, rules) {
  return s.agents.every((_, i) => accomplished(g, s, { kind: 'finish', i }, rules));
}
export function forecastLayers(m, op, q, settings) {
  const { g, state: s, rules } = m;
  const first = step(g, s, op, rules) ?? s;
  const ground = rivalGround(m, first, q);
  const alternatives = [{ kind: 'preferred', state: first }];
  if (ground) alternatives.push({ ...ground, state: s });
  if (op >= 1 && op <= 4 && !settings.uniformPush && m.live[s.turn].length > 1) {
    const laws = rules.laws.slice();
    laws[s.turn] *= -1;
    const opposite = step(g, s, op, { ...rules, laws }) ?? s;
    const key = observationVector(opposite).join();
    if (!alternatives.some((t) => observationVector(t.state).join() === key))
      alternatives.push({ kind: 'other-contact', role: s.turn, value: laws[s.turn], state: opposite });
  }
  const forecasts = alternatives.map((t) => observationVector(t.state));
  const reaches = alternatives.map((t) => reached(g, t.state, rules));
  const preview = {
    op,
    shared: alternatives.length === 1,
    reaches,
    positions: alternatives.map((t) => t.state),
    readings: alternatives.map(({ state, ...t }) => t)
  };
  return { alternatives, forecasts, preview, terminal: reaches[0] };
}
export function compareLayers(expected, reading, q) {
  const actual = observationVector(reading.state),
    seen = measuredIndices(reading);
  const failures = q.ask(
    'evidence.counterexample',
    {
      'evidence.forecasts': expected.forecasts,
      'evidence.return': actual,
      'evidence.measured': seen
    },
    'predicted-participants'
  ).value;
  const survivors = failures?.flatMap((j, i) => (j < 0 ? [i] : []));
  // Even in a withdrawal we can check the literal state of a cached
  // route. Identifying and adopting a rival requires its own evidence.
  const same = actual.every((n, i) => expected.forecasts[0][i] === n);
  const candidate = survivors?.length === 1 ? expected.alternatives[survivors[0]] : undefined;
  return { same, failures, survivors, candidate, seen };
}
export function reviseLayer(m, candidate) {
  if (!candidate || candidate.kind === 'preferred') return;
  const { state: _, ...change } = candidate;
  const { role: i } = change;
  if (change.kind === 'borrow') {
    const { site, other } = change;
    const permitted = m.rules.supports[i];
    m.g.owners[site] = other;
    if (!permitted.some((t) => t.role === 'agent' && t.layer === other)) {
      m.rules.supports[i] = [...permitted, { color: m.g.tones[other], role: 'agent', layer: other }];
    }
  } else if (change.kind === 'other-contact') {
    m.rules.laws[i] = change.value;
  } else return;
  return change;
}
