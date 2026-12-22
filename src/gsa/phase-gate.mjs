import { fitPhases, tabulate, phase, output } from './phase-invention.mjs';
const modes = ['time', 'local', 'run', 'parity'];
export function memory(traces) {
  return {
    table: tabulate(traces),
    prior: [0, 1].map((u) => {
      const rows = traces.flatMap((t) => t.events.filter((e) => e.u === u));
      return rows.filter((t) => t.change).length > rows.length / 2;
    }),
  };
}
export function evidence(model, history, input, mode) {
  if ('change' in input || 'after' in input) throw Error('future label');
  const { u, before } = input;
  const counts = model.table.get(before + '/' + u);
  const seen = counts && counts[0] !== counts[1] ? counts[1] > counts[0] : model.prior[u];
  const law = model.rules[u],
    t = phase(history, u, mode),
    v = output(law, t);
  const repeated = history.at(-1) === u;
  const run = phase(history, u, 'run');
  const flags = {
    known: !!counts,
    conflict: !!counts?.every(Boolean),
    repeated,
    streak: run > 1,
    firstUse: !history.includes(u),
    switched: history.length > 0 && !repeated,
    input: !!u,
    publicChange: seen,
    periodic: !!law && law.period > 1,
    transient: !!law && t < law.start,
    afterCycle: !!law && t >= law.start + law.period,
    toggles: !!law && v !== output(law, t + 1),
    even: t % 2 === 0,
    clocksAgree: !!law && v === output(law, history.length) && v === output(law, phase(history, u, 'local')),
  };
  return { seen, clock: v ?? seen, shifted: output(law, t + 1) ?? seen, flags };
}
export function accepts(terms, flags) {
  return Array.isArray(terms) && terms.every(([key, v]) => flags[key] === v);
}
export function decideEvent(model, history, input) {
  const { mode, terms } = model.guard;
  const e = evidence(model, history, input, mode);
  const apply = accepts(terms, e.flags);
  const old = model.previous === 'seen' ? e.seen : evidence(model, history, input, model.previous).clock;
  return {
    public: e.seen,
    old,
    always: e.clock,
    gated: apply ? e.clock : e.seen,
    shifted: apply ? e.shifted : e.seen,
    apply,
  };
}
// Select a short conjunction on disagreements only. No same-prefix
// duplicate contributes twice. A rule must gain on both mixed streams
// and pay one corrected error per literal.
export function synthesize(samples) {
  let best = { terms: null, mode: 'time', score: 0, net: [0, 0] };
  for (const mode of modes) {
    const rows = samples.filter((r) => r.mode === mode && r.seen !== r.clock);
    if (!rows.length) continue;
    const keys = Object.keys(rows[0].flags);
    const search = (terms, subset, start) => {
      const net = [0, 0];
      for (const r of subset) net[r.batch] += r.clock === r.y ? 1 : -1;
      const score = net[0] + net[1] - terms.length;
      if (
        Math.min(...net) > 0 &&
        (score > best.score || (score === best.score && best.terms && terms.length < best.terms.length))
      )
        best = { mode, terms, score, net };
      if (terms.length === 2 || subset.length <= best.score + terms.length) return;
      for (let j = start; j < keys.length; j++)
        for (const v of [true, false]) {
          const part = subset.filter((t) => t.flags[keys[j]] === v);
          if (part.length && part.length < subset.length) search([...terms, [keys[j], v]], part, j + 1);
        }
    };
    search([], rows, 0);
  }
  return best;
}
export function trainGate(trials, previous) {
  const { rules } = fitPhases(trials.slice(0, 2));
  const partial = { rules, ...memory(trials.slice(0, 4)) };
  const prefixes = new Set(),
    samples = [];
  for (const [j, episode] of trials.entries()) {
    const history = [];
    for (const { u, before, change } of episode.events) {
      const id = history.join('') + u;
      if (j >= 4 && !prefixes.has(id))
        for (const mode of modes) {
          const e = evidence(partial, history, { u, before }, mode);
          samples.push({ ...e, mode, batch: j - 4, y: change });
        }
      history.push(u);
      prefixes.add(id);
    }
  }
  return { rules, ...memory(trials), guard: synthesize(samples), previous };
}
