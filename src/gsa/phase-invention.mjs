import { update } from './event-state.mjs';

// Infer a binary output automaton. A loop must reproduce two full
// periods after its transient; no one-pass memorisation as a cycle.
export function inventCycle(bits) {
  const n = bits.length;
  if (!n) return null;
  const candidates = [];
  for (let start = 0; start < n; start++)
    for (let period = 1; start + period * 2 <= n; period++) {
      const ok = bits.every((b, i) => i < start + period || b === bits[i - period]);
      if (ok) candidates.push({ start, period, word: bits.slice(0, start + period) });
    }
  candidates.sort((a, b) => a.word.length - b.word.length || a.start - b.start);
  return candidates[0] ?? null;
}
export function output(rule, t) {
  if (!rule) return null;
  const { start, period, word } = rule;
  return word[t < start ? t : start + ((t - start) % period)];
}
export function phase(history, u, mode) {
  if (mode === 'time') return history.length;
  if (mode === 'local') return history.filter((x) => x === u).length;
  if (mode === 'parity')
    return Number(history.reduce((s, v) => update({ mode: 'odd', symbol: u }, s, v), false));
  if (mode === 'run') {
    let i = history.length;
    while (i && history[i - 1] === u) i--;
    return history.length - i;
  }
  throw Error('unbound clock');
}
const key = (e) => e.before + '/' + e.u;
export function tabulate(episodes) {
  const labels = new Map();
  for (const t of episodes)
    for (const e of t.events) {
      const k = key(e),
        a = labels.get(k) ?? [0, 0];
      a[+e.change]++;
      labels.set(k, a);
    }
  return labels;
}
const vote = (a, backup) => (!a || a[0] === a[1] ? backup : a[1] > a[0]);
export function fitPhases(constants) {
  const rules = [],
    prior = [];
  for (const { events } of constants) {
    const u = events[0].u;
    if (events.some((e) => e.u !== u)) throw Error('mixed training stream');
    const bits = events.map((e) => e.change);
    rules[u] = inventCycle(bits);
    prior[u] = bits.filter(Boolean).length * 2 > bits.length;
  }
  return { rules, prior, table: tabulate(constants) };
}
// Predict a single next event. Only the visible observation and past
// commands may reach the estimator, never the current outcome.
export function predictPhase(model, history, input, last) {
  if ('change' in input || 'after' in input) throw Error('future');
  const { u } = input;
  const seen = vote(model.table.get(key(input)), model.prior[u]);
  const predict = (mode) => output(model.rules[u], phase(history, u, mode)) ?? seen;
  return {
    seen,
    last: last ?? seen,
    base: model.prior[u],
    time: predict('time'),
    local: predict('local'),
    run: predict('run'),
    parity: predict('parity'),
  };
}
export function selectPhase(model, examples) {
  const modes = ['seen', 'time', 'local', 'run', 'parity'];
  const errors = modes.map((mode) => ({ mode, errors: examples.filter((t) => t.pred[mode] !== t.y).length }));
  return errors.sort((a, b) => a.errors - b.errors)[0].mode;
}
