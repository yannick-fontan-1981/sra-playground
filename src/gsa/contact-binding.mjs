import { regions } from './interaction-evidence.mjs';
import { position } from './response-search.mjs';
import { applies } from './victory-concepts.mjs';
// Lift an equality on positions to rival equivalence relations on observations.
// Use only frames available before each command or the current public frame.
export function bindings(history, grid, c) {
  const p = position(c);
  if (p === undefined) return {};
  const labels = regions(grid).labels;
  const counts = { componentThen: 0, componentNow: 0, colorThen: 0, colorNow: 0, adjacent: 0 };
  for (const event of history) {
    const q = position(event.cmd);
    if (q === undefined) continue;
    const past = regions(event.grid).labels;
    counts.componentThen += Number(past[p] === past[q]);
    counts.componentNow += Number(labels[p] === labels[q]);
    counts.colorThen += Number(event.grid[p] === event.grid[q]);
    counts.colorNow += Number(grid[p] === grid[q]);
    counts.adjacent += Number(Math.abs((p % 64) - (q % 64)) + Math.abs((p >> 6) - (q >> 6)) <= 1);
  }
  return counts;
}
export function compete(rule, m, counts) {
  const hypotheses = {
    exact: applies(rule, m),
    drop: applies(
      { ...rule, terms: rule.terms.filter((t) => t.left !== 'visits' && t.right !== 'visits') },
      m,
    ),
  };
  for (const [k, visits] of Object.entries(counts)) hypotheses[k] = applies(rule, { ...m, visits });
  return hypotheses;
}
export function select(rows) {
  if (!rows.length) return null;
  const errors = Object.keys(rows[0].votes).map((name) => ({
    name,
    n: rows.filter((t) => t.votes[name] !== t.pass).length,
  }));
  const winner = errors.reduce((a, b) => (a.n <= b.n ? a : b));
  return { name: winner.name, errors };
}
