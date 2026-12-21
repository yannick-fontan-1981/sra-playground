// A knowledge branch stores roles and effects, not the path through a game.
import { Beliefs } from './revisable-world.mjs';
import { frames, guardKey, complexity, project, primitives, dynamic } from './vector-laws.mjs';
export const meaning = (when, law) => ({
  version: 1,
  units: 'cell/step',
  roles: ['subject', 'companion', 'reference'],
  when,
  law,
});
export const identity = (m) => JSON.stringify([m.version, m.units, m.roles, m.when, m.law]);
export function explain(rule) {
  const g = new Beliefs();
  const root = g.define('question', { role: 'subject', missing: 'what displacement under this condition?' });
  const predicate = g.define('when', rule.meaning.when);
  const effect = g.define('effect', rule.meaning.law);
  for (const w of rule.proofs) {
    const id = 'w/' + w.ref;
    g.define(id, { ref: w.ref });
    g.justify('observed/' + id, id, [], w.ref);
    g.justify('guard/' + id, predicate, [id]);
    g.justify('model/' + id, effect, [id, predicate]);
  }
  g.justify('conditional', root, [effect, predicate], {
    rivals: ['inertia', 'independent response'],
    counter: rule.counter,
  });
  return g;
}
// Reconstruct per target from elementary evidence only. No pre-fitted thresholds,
// pooled normalization, or winner may cross the withheld family boundary.
export function rebuild(journal, excluded, removed = new Set(), width = 1) {
  if (!Number.isInteger(width) || width < 1) throw Error('Invalid width');
  if (journal.version !== 1) throw Error('Unknown schema');
  const groups = new Map(),
    seen = new Set(),
    prefixes = new Set();
  const n = journal.programs.length;
  for (const e of journal.events) {
    if (e.fold === excluded || seen.has(e.ref) || removed.has(e.ref)) continue;
    seen.add(e.ref);
    prefixes.add(e.prefix);
    for (const when of frames(e)) {
      const key = guardKey(when);
      let b = groups.get(key);
      if (!b) {
        b = { when, net: new Int32Array(n), votes: new Map(), negative: new Map() };
        groups.set(key, b);
      }
      for (const i of e.hits) {
        b.net[i]++;
        if (!b.votes.has(i)) b.votes.set(i, new Map());
        const votes = b.votes.get(i);
        if (!votes.has(e.fold)) votes.set(e.fold, { fold: e.fold, ref: e.ref });
      }
      for (const i of e.misses) {
        b.net[i]--;
        if (!b.negative.has(i)) b.negative.set(i, e.ref);
      }
    }
  }
  const rules = [];
  for (const b of groups.values()) {
    const best = [[], []];
    for (const [id, votes] of b.votes) {
      const law = journal.programs[id],
        cost = complexity(law),
        net = b.net[id];
      if (net < 2 || votes.size < 2) continue;
      const score = net - (cost - 1) * 0.5;
      if (score <= 0) continue;
      const k = +!primitives.includes(law);
      best[k].push({
        meaning: meaning(b.when, law),
        score,
        cost,
        net,
        proofs: [...votes.values()],
        counter: b.negative.get(id) ?? null,
        induced: !!k,
      });
      best[k].sort((a, b) => b.score - a.score || a.cost - b.cost);
      if (best[k].length > width) best[k].pop();
    }
    rules.push(...best.flat());
  }
  return { rules, prefixes, sourceCount: seen.size };
}
export class Atlas {
  constructor(rules) {
    this.rules = rules;
    this.root = new Map();
    this.ids = new Set();
    for (const rule of rules) {
      const m = rule.meaning;
      if (m.version !== 1 || m.units !== 'cell/step' || !m.when.length || this.ids.has(identity(m)))
        throw Error('Invalid or duplicate meaning');
      this.ids.add(identity(m));
      let node = this.root;
      for (const term of m.when) {
        const key = JSON.stringify(term);
        if (!node.has(key)) node.set(key, new Map());
        node = node.get(key);
      }
      if (!node.has('models')) node.set('models', []);
      node.get('models').push(rule);
    }
  }
  recall(x, { flat = false, allow = true, blocked = new Set() } = {}) {
    if (!dynamic(x)) return { checks: 0 };
    let checks = 0;
    const found = [];
    if (flat) {
      for (const r of this.rules) {
        checks++;
        if (r.meaning.when.every(([role, k]) => x.relation[role] === k)) found.push(r);
      }
    } else {
      // Visit each matching prefix only once, regardless of the number of descendants.
      const visited = new Set();
      for (const when of frames(x)) {
        let node = this.root;
        for (const term of when) {
          node = node.get(JSON.stringify(term));
          if (!node) break;
          if (visited.has(node)) continue;
          visited.add(node);
          for (const r of node.get('models') ?? []) {
            checks++;
            found.push(r);
          }
        }
      }
    }
    const results = [];
    for (const rule of found) {
      if ((!allow && rule.induced) || blocked.has(identity(rule.meaning))) continue;
      const v = project(rule.meaning.law, x);
      if (v) results.push({ rule, v });
    }
    results.sort(
      (a, b) =>
        b.rule.meaning.when.length - a.rule.meaning.when.length ||
        b.rule.score - a.rule.score ||
        a.rule.cost - b.rule.cost ||
        identity(a.rule.meaning).localeCompare(identity(b.rule.meaning)),
    );
    return {
      checks,
      candidates: results,
      ...results[0],
      alternative: results.find((r) => r.v.some((x, i) => results[0].v[i] !== x)),
    };
  }
}
