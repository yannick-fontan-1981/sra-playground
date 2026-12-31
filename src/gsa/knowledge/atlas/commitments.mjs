// Rediscover a proof for a remaining project after learning. Both models
// see exactly the same public command. Only projected states are replayed.
import { projection } from '../../factors/role-dynamics.mjs';
import { wins, identify } from '../../factors/processes.mjs';
import { move } from '../../factors/scene.mjs';
import { labels } from './learning.mjs';

// Keep the controls and the target distinct from incidental positions.
// The first route to the conclusion requires exact trajectory agreement.
// A second proof can be enabled explicitly when intermediate placements
// are not themselves part of the goal and have no required checkpoints.
export function compareCommitments(prior, next, obligations, ledger, relaxed = false) {
  if (!prior.length || prior.length !== next.length || prior.length + obligations.length > 512)
    return { keep: false, reason: 'missing-certificate' };
  const ids = labels(prior.concat(next)),
    n = prior.length;
  const before = ids.slice(0, n).concat(obligations.map(() => 1));
  const after = ids.slice(n).concat(obligations.map(Number));
  const dependencies = [before.map((_, i) => i)];
  if (relaxed) dependencies.push(obligations.map((_, i) => n + i));
  const result = ledger.ask(
    'revision.rebuild',
    {
      'revision.depends': dependencies,
      'revision.then': before,
      'revision.now': after,
      'revision.proofs': [dependencies.map((_, i) => i)]
    },
    'continuity'
  );
  return {
    keep: result.status === 'found' && result.value.length === 0,
    reason: result.status,
    changed: prior.flatMap((s, i) => (s !== next[i] ? [i] : [])),
    failed: obligations.flatMap((ok, i) => (ok ? [] : [i])),
    alternatives: dependencies.length
  };
}

export function revalidate(m, plan, budget, ledger, measure, relaxed = false) {
  if (plan?.intent !== 'complete' || !plan.footprint || plan.footprint.length !== plan.path.length)
    return { keep: false, reason: 'no-complete-trajectory' };
  const n = plan.path.length - 1;
  if (n < 1 || n > 508 || !budget.walks || n > budget.search || n > budget.edges)
    return { keep: false, reason: 'recheck-limit' };
  const old = plan.footprint.slice(1);
  const { g } = m;
  const states = plan.foreseen && [],
    next = [],
    required = new Set();
  let s = m.state,
    safe = true,
    premature = false;
  // One walk. Each checked continuation consumes both a node and an edge.
  // No extra simulator budget is attached to the continuity test.
  budget.walks--;
  budget.search -= n;
  budget.edges -= n;
  measure('search', () => {
    for (const d of plan.path.slice(1)) {
      if (move(d)) required.add(s.turn);
      const rule = m.candidates[s.turn]?.[plan.assumptions[s.turn]];
      const p = projection(g, s, d, rule ?? {});
      if (p.risk) safe = false;
      s = p.state;
      next.push(identify(s));
      states?.push(s);
      if (next.length < n && wins(g, s)) premature = true;
    }
  });
  const compatible = [...required].every((i) =>
    m.live[i]?.includes(m.candidates[i]?.[plan.assumptions[i]])
  );
  const result = compareCommitments(old, next, [compatible, safe, !premature, wins(g, s)], ledger, relaxed);
  if (result.keep) {
    plan.footprint = [identify(m.state), ...next];
    if (states) plan.foreseen = [m.state, ...states];
  }
  return { ...result, checked: n, compatible, safe, premature, goal: wins(g, s) };
}
