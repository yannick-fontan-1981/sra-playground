// Contrast a predicted remote response with the same measurement in other
// contexts. Time is measured in public transitions (1 = next observation).
import book from './world-stories.json' with { type: 'json' };
const now = book.scenes.commande.horizon;
const blank = () => ({ n: 0, yes: new Map(), sites: new Map() });
function add(table, row) {
  table.n++;
  for (const k of row.changes) {
    table.yes.set(k, (table.yes.get(k) ?? 0) + 1);
    if (!table.sites.has(k)) table.sites.set(k, new Set());
    table.sites.get(k).add(row.site);
  }
}
export class Indicators {
  recent = [];
  banks = Array.from({ length: now }, () => ({ all: blank(), group: new Map() }));

  observe(cause, changes) {
    this.recent.unshift(cause);
    if (this.recent.length > now) this.recent.pop();
    this.recent.forEach((root, i) => {
      const { all, group } = this.banks[i];
      // Keep all contexts as controls. Do not attribute an intervening
      // direct contact with a candidate display to a delayed response.
      const row = {
        site: root.site,
        changes: changes.filter((k) => !this.recent.slice(0, i + 1).some((x) => x.touched?.includes(k))),
      };
      add(all, row);
      if (!root.family) return;
      for (const key of [root.family, root.family + '@' + root.site]) {
        if (!group.has(key)) group.set(key, blank());
        add(group.get(key), row);
      }
    });
  }
  predict({ family, site }) {
    if (!family) return;
    const candidates = [];
    this.banks.forEach(({ all, group }, i) => {
      for (const key of [family, family + '@' + site]) {
        const c = group.get(key);
        if (!c || c.n < 2 || all.n - c.n < 2) continue;
        for (const [target, yes] of c.yes) {
          const sites = c.sites.get(target).size;
          if (yes < 2 || (key === family && sites < 2)) continue;
          const other = (all.yes.get(target) ?? 0) - yes;
          const strength = (yes + 1) / (c.n + 2) - (other + 1) / (all.n - c.n + 2);
          if (strength < 0.4) continue;
          candidates.push({
            target,
            scope: key === family ? 'class' : 'site',
            sites,
            delay: i + 1,
            evidence: [yes, c.n, other, all.n - c.n],
            strength,
          });
        }
      }
    });
    candidates.sort((a, b) => b.strength - a.strength || a.delay - b.delay);
    const top = candidates[0];
    if (!top) return;
    const tied = candidates.filter(
      (x) => x.strength === top.strength && (x.delay !== top.delay || x.target !== top.target),
    );
    if (tied.length) return { ambiguous: true, alternatives: tied.length + 1 };
    return top;
  }
}
