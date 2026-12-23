import { flatten, actionRole, kind, outcome, affordances, regions } from './interaction-evidence.mjs';
import { position, identity } from './response-search.mjs';
export { flatten };
export function transition(grid, next, c, prev) {
  const at = position(c);
  return {
    cmd: c,
    role: actionRole(c.id, prev && { id: prev.id, at: position(prev) }, at),
    effect: outcome(grid, next, c.id, at, false),
    grid,
  };
}
function delta(a, b) {
  let count = 0;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) count++;
  return count;
}
const trend = (a, b) => (a === b ? 'equal' : a > b ? 'up' : 'down');
// Only properties available before issuing the command. Relative counts,
// temporal relations and public roles, never an entity or scene identifier.
export function describe(grid, ids, events) {
  const n = events.length,
    last = events.at(-1),
    prior = events.at(-2);
  const base = events[0]?.grid ?? grid,
    previous = last?.grid ?? grid;
  const changes = delta(base, grid),
    size = delta(previous, grid);
  const r = regions(grid);
  const distinct = new Set(events.map((t) => identity(t.cmd))).size;
  const signals = new Set(events.map((t) => t.effect));
  const facts = [
    'depth/' + n,
    'distinct/' + distinct,
    'responses/' + signals.size,
    'modalities/' + new Set(events.map((t) => kind(t.cmd.id))).size,
  ];
  if (n) {
    const recent = prior ? delta(prior.grid, previous) : 0;
    facts.push(
      'last/' + last.role,
      'effect/' + last.effect,
      'novel/' + !events.some((e) => e.grid === grid),
      'changed/' + (changes > 0),
      'fresh/' + trend(changes, delta(base, previous)),
      'spread/' + trend(changes, size),
      'front/' + trend(size, recent),
      'colors/' + trend(new Set(grid).size, new Set(base).size),
      'silent/' + signals.has('still'),
      'multiple/' + (n > 1),
      'repeat/' + (distinct < n),
      'prev/' + (prior?.role ?? 'none'),
      'prevEffect/' + (prior?.effect ?? 'none'),
    );
    for (const role of ['move', 'point', 'operate'])
      facts.push('used/' + role + '/' + events.filter((e) => kind(e.cmd.id) === role).length);
  }
  return (c) => {
    const at = position(c),
      role = actionRole(c.id, last && { id: last.cmd.id, at: position(last.cmd) }, at);
    const seen = events.filter((t) => identity(t.cmd) === identity(c));
    const tags = [
      ...facts,
      'role/' + role,
      'touches/' + seen.length,
      'bind/' + (seen.length > 0),
      'modeShift/' + (!!last && kind(last.cmd.id) !== kind(c.id)),
    ];
    if (c.id === 6) {
      const p = r.parts[r.labels[at]];
      tags.push(
        ...p.features.map((f) => 'site/' + f),
        'mutated/' + (base[at] !== grid[at]),
        'recent/' + (previous[at] !== grid[at]),
      );
      if (last?.cmd.id === 6) {
        const x = last.cmd.data;
        tags.push(
          'line/' + (x.x === c.data.x || x.y === c.data.y),
          'sameColour/' + (grid[position(last.cmd)] === grid[at]),
        );
      }
    }
    return { menu: affordances(ids), role, facts: tags };
  };
}
// A conjunction is necessary only on its positive examples. Keep only
// literals with an explicit failed intervention as witness. Complementary
// literals are selected greedily, not claimed to be a minimum basis.
export function induceGate(examples) {
  const train = examples.filter((e) => ['reference', 'remove', 'replace'].includes(e.method));
  const wins = train.filter((e) => e.pass),
    fail = train.filter((e) => !e.pass);
  if (!wins.length || !fail.length) return [];
  const common = wins[0].facts.filter((f) => wins.every((t) => t.facts.includes(f)));
  const literals = [];
  let rest = fail;
  while (rest.length && literals.length < 3) {
    const choices = common
      .map((f) => {
        const denied = rest.filter((e) => !e.facts.includes(f));
        const weight = denied.reduce((n, t) => n + (t.method === 'replace' ? 2 : 1), 0);
        return { f, denied, weight, shortcut: /^(depth|used|distinct|touches)\//.test(f) };
      })
      .filter((c) => c.weight)
      .sort(
        (a, b) =>
          b.weight - a.weight || Number(a.shortcut) - Number(b.shortcut) || a.f.localeCompare(b.f, 'en'),
      );
    if (!choices.length) break;
    const { f, denied } = choices[0];
    literals.push({ fact: f, witnesses: denied.map((t) => [t.method, t.at]) });
    rest = rest.filter((t) => t.facts.includes(f));
  }
  return literals;
}
export const admits = (gate, record) => gate.every((f) => record.facts.includes(f));
export function examine(row) {
  const { examples, fold } = row;
  const proposed = induceGate(examples);
  const gate = proposed.map((p) => p.fact);
  const held = examples.filter((t) => ['pair', 'swap'].includes(t.method));
  const checked = held.map((t) => ({ method: t.method, pass: t.pass, admitted: admits(gate, t) }));
  const refuted = gate.filter((f) => held.some((t) => t.pass && !t.facts.includes(f)));
  const kept = gate.filter((f) => !refuted.includes(f));
  const reference = examples[0];
  // Discard contradicted properties. No learning from the target game's results.
  const certified =
    kept.length > 0 &&
    held.some((t) => !t.pass && !admits(kept, t)) &&
    examples.some((t) => t.method === 'replace' && !t.pass && !admits(kept, t));
  return { fold, menu: reference.menu, role: reference.role, proposed, checked, refuted, kept, certified };
}
export function guardsFor(rows, fold, drop = []) {
  return rows.filter((t) => t.certified && t.fold !== fold && !drop.includes(t.fold));
}
// Use a matching source only once. Different explanations can predict
// the same action, independently of the number of demonstrations per fold.
export function assess(record, gates, mode = 'transfer') {
  const byFamily = new Map();
  for (const t of gates) {
    if (t.role !== record.role) continue;
    const match = t.menu === record.menu;
    const active = mode === 'unfiltered' || admits(t.kept, record);
    if (!active) continue;
    const vote = (match ? 2 : 1) + Math.min(t.kept.length, 3) / 4;
    byFamily.set(t.fold, Math.max(vote, byFamily.get(t.fold) ?? 0));
  }
  const top = [...byFamily].sort((a, b) => b[1] - a[1]).slice(0, 3);
  return { support: top.map(([fold]) => fold), score: top.reduce((n, [, x]) => n + x, 0) };
}
