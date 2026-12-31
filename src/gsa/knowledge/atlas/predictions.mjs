// Preserve every forecast, including previously rejected laws. Only the
// conversion of identical projected states into measuring columns is shared.
// Multiplicities and the index of each law survive the conversion.
import { projection, placement } from '../../factors/role-dynamics.mjs';
import { identify } from '../../factors/processes.mjs';
import { move } from '../../factors/scene.mjs';
import { instrument, memberships } from '../../factors/common-probe.mjs';

const sets = ['crates', 'threats', 'mirrors', 'bridges', 'covered'];
export function coalesce(m, op) {
  const s = m.state;
  if (!move(op) || !m.separate) return m.forecast(s, op);
  const list = m.candidates[s.turn],
    models = m.live[s.turn];
  const projections = list.map((law) => projection(m.g, s, op, law));
  const indices = models.map((r) => list.indexOf(r));
  const key = new Map(),
    samples = [];
  const slots = projections.map(({ state }) => {
    const id = identify(state);
    if (!key.has(id)) {
      key.set(id, samples.length);
      samples.push(placement(state, true));
    }
    return key.get(id);
  });
  const split = memberships(samples, sets);
  const rows = split ? slots.map((i) => split.rows[i]) : projections.map((p) => p.reading);
  const question = instrument(rows);
  const local = indices.length === rows.length ? question : instrument(indices.map((i) => rows[i]));
  return {
    question,
    local,
    list,
    indices,
    models,
    projections,
    op,
    source: identify(s),
    version: m.version,
    ...(split && { measure: (s) => split.measure(placement(s, true)) })
  };
}
