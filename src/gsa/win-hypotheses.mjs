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
