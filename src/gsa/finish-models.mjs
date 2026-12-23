import { induce, inspect } from './applicability.mjs';
import { groups } from './goal-views.mjs';
export function fitViews(source, exclude) {
  const pool = source.filter((g) => g.split === 'development' && g.fold !== exclude && g.train.length);
  const trees = {};
  for (const kind of groups) {
    const rows = pool.flatMap((g) =>
      g.train.flatMap((m, j) => {
        const all = m.earlier.concat(m.menu);
        const yes = all.filter((r) => r.pass).length;
        return all.map((r) => ({
          ref: g.fold + '/' + j,
          f: g.fold,
          t: r[kind],
          y: r.pass ? 1 : 2,
          w: 6 / (g.train.length * (r.pass ? yes : all.length - yes)),
        }));
      }),
    );
    if (!rows.length) throw Error('empty training');
    const fit = induce(rows, { depth: 4, budget: 4096 });
    if (fit.interrupted) throw Error('partial tree');
    trees[kind] = fit.tree;
  }
  return { exclude, folds: [...new Set(pool.map((g) => g.fold))], trees };
}
export function selectViews(fits, fold) {
  const f = fits.find((x) => x.exclude === fold) ?? fits.find((x) => x.exclude === null);
  if (!f || f.folds.includes(fold)) throw Error('training overlap');
  return f.trees;
}
export function scoreViews(trees, r) {
  return groups.map((k) => {
    const leaf = inspect(trees[k], r[k]);
    if (leaf.missing) throw Error('absent predicate ' + leaf.missing);
    return { p: leaf.p, key: k + JSON.stringify(leaf.path) };
  });
}
