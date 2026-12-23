import { inspect } from './applicability.mjs';
import { opportunities, withContext } from './objective-relations.mjs';

export function selectModel(models, fold) {
  const fit = models.find((m) => m.exclude === fold) ?? models.find((m) => m.exclude === null);
  if (!fit || fit.folds.includes(fold)) throw Error('training family overlap');
  return fit;
}
const visible = (k) =>
  k.startsWith('has_') ||
  ['touch', 'clear', 'filled', 'balance', 'mirrorX', 'mirrorY', 'line', 'simultaneous', 'combined'].includes(
    k,
  );
const terms = (t) =>
  Object.keys(t)
    .filter((k) => t[k])
    .sort();
// Positive conjunctions learned across families. Count an origin at most once
// for support, regardless of its menu size or number of winning paths.
export function inventRules(games, exclude) {
  const rules = new Map();
  for (const g of games) {
    if (g.fold === exclude || g.split !== 'development') continue;
    for (const x of g.train)
      for (const r of [...x.answers, ...x.earlier]) {
        const keys = terms(r.t);
        for (const a of keys.filter(visible))
          for (const b of keys) {
            const need = a === b ? [a] : [a, b].sort();
            if (visible(b) && b < a) continue;
            const id = need.join('&');
            const row = rules.get(id) ?? { need, yes: 0, no: 0, support: new Set() };
            if (r.pass) {
              row.yes++;
              row.support.add(g.fold);
            } else row.no++;
            rules.set(id, row);
          }
      }
  }
  return [...rules.values()]
    .filter((r) => r.support.size >= 2)
    .map((r) => ({ ...r, support: [...r.support], strength: (r.yes + 1) / (r.yes + r.no + 2) }))
    .sort(
      (a, b) =>
        b.strength - a.strength || b.support.length - a.support.length || a.need.length - b.need.length,
    );
}
export function rank(rows, fit) {
  return rows
    .map(({ t, i, goals, volume }) => {
      const prior = inspect(fit.prior, t),
        context = inspect(fit.context, t);
      const rule = fit.rules.find((r) => r.need.every((k) => t[k]));
      const strength = rule?.strength ?? 0;
      const score = (prior.p + context.p) / 2 + 0.5 * strength;
      const alert = !!rule && strength >= 0.5 && prior.p >= 0.5;
      return {
        i,
        goals,
        volume,
        prior: prior.p,
        context: context.p,
        need: rule?.need,
        strength,
        alert,
        score,
      };
    })
    .sort((a, b) => b.score - a.score || a.i - b.i);
}
export function hypothesize(s, qs, origin, history, commands, fit) {
  const { rows, pairs } = opportunities(s, qs, history, commands);
  return { ranking: rank(withContext(rows, origin, s), fit), pairs };
}

// One grounded relation, or a conjunction of newly achievable relations.
// A pair is only a proposal. Applying one action may invalidate the other.
export function candidates({ ranking, pairs }, budget, blocked = new Set()) {
  const at = (i) => ranking.find((r) => r.i === i);
  const list = [];
  function offer(facts, path, value) {
    const goals = facts.filter((g) => !blocked.has(g));
    if (!goals.length || path.length > budget) return;
    const key = goals.join('&');
    if (!blocked.has(key)) list.push({ goals, path, key, score: value + Math.min(3, goals.length) * 0.15 });
  }
  for (const r of ranking) offer(r.goals, [r.i], r.strength + r.score);
  for (const p of pairs) {
    const a = at(p.a),
      b = at(p.b);
    offer(p.goals, a.score >= b.score ? [a.i, b.i] : [b.i, a.i], (a.score + b.score) / 2 + 0.25);
  }
  return list.sort((a, b) => b.score - a.score || a.path.length - b.path.length);
}

export function openings(commands, belief, root, state, fit) {
  const first = commands.map((_, i) => belief.predict(root, i, state, []));
  const ideas = hypothesize(root, first, root, [], commands, fit);
  const proposals = candidates(ideas, 2);
  const plans = [];
  // At least two gestures to leave the two calibration origins.
  for (const p of proposals) {
    const path = p.path.slice();
    if (path.length === 1) path.push(path[0]);
    if (!plans.some((t) => t.path[0] === path[0])) plans.push({ path, goal: p.goals });
    if (plans.length === 2) break;
  }
  for (const r of ideas.ranking) {
    if (plans.length === 2) break;
    if (plans.some((t) => t.path[0] === r.i)) continue;
    const alt = ideas.ranking.filter((t) => t.i !== r.i).sort((a, b) => b.volume - a.volume)[0];
    plans.push({ path: [r.i, alt?.i ?? r.i], goal: [] });
  }
  return plans;
}
