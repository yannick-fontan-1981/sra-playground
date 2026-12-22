import { calibrated } from './actor-response.mjs';
import { predictPhase } from './phase-invention.mjs';
// No dispatcher access. Two distinct interventions must yield coherent
// responses from the same role. Prefer an untried, unblocked direction.
export function investigate(commands, views, history, fallback) {
  const previous = new Map();
  for (const row of history) if (row.c.id >= 1 && row.c.id <= 4) previous.set(row.c.id, row);
  const context = [...previous.values()].slice(-2);
  if (context.length !== 2) return fallback;
  const options = [];
  for (const [i, c] of commands.entries()) {
    if (![1, 2, 3, 4].includes(c.id) || previous.has(c.id)) continue;
    const { roles, rank } = views(i);
    const pick = calibrated(rank, roles, c, context);
    if (!pick || pick.shared) continue;
    const role = roles.find((q) => q.role === pick.role);
    if (role.t.contact || role.t.edge) continue;
    options.push({ ...pick, i, clear: role.t.clear });
  }
  return (
    options.sort((a, b) => b.n - a.n || Number(b.clear) - Number(a.clear) || b.p - a.p)[0]?.i ?? fallback
  );
}
export function schedule(model, mode, before, history, last) {
  const expected = [0, 1].map((u) => predictPhase(model, history, { before, u }, last)[mode]);
  return expected[0] === expected[1] ? history.length % 2 : Number(expected[1]);
}
