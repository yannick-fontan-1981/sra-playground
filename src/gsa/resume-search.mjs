import { controller } from './goal-search.mjs';
import { catalog } from './response-chain.mjs';
import { identity } from './response-search.mjs';
import { affordances } from './interaction-evidence.mjs';
// Recover a suffix after divergence. At least one demonstrated sensitive
// transition must align. A failed substitution is not a universal necessity.
export function continuations(bank, menu, history, rotate = false) {
  const votes = new Map();
  if (!history.length || history.at(-1).effect === 'still') return votes;
  for (const { fold, steps } of bank) {
    if (steps[0].menu !== menu) continue;
    for (let i = 1; i < steps.length; i++) {
      if (steps[i - 1].label !== 'sensitive') continue;
      let depth = 0;
      while (depth < Math.min(history.length, i)) {
        const t = history.at(-1 - depth),
          s = steps[i - 1 - depth];
        if (s.role !== t.role || s.effect !== t.effect) break;
        depth++;
      }
      if (!depth) continue;
      const role = steps[rotate ? (i + 1) % steps.length : i].role;
      if (!votes.has(role)) votes.set(role, new Map());
      const byGroup = votes.get(role),
        prev = byGroup.get(fold);
      if (!prev || prev.depth < depth) byGroup.set(fold, { depth, finish: i === steps.length - 1 });
    }
  }
  return votes;
}
export function resume(programs, variant) {
  return (lessons, gates, fold, arm, drop = []) => {
    const base = controller(lessons, gates, fold, arm, drop);
    const bank = arm === 'local' || variant === 'noSuffix' ? [] : catalog(programs, fold, drop);
    const outcomes = new Map();
    const mode = (c) => (c.id === 6 ? 'pointer' : 'key');
    function observe(c, effect) {
      const id = mode(c);
      const track = outcomes.get(id) ?? { silent: 0, changed: 0 };
      track[effect === 'still' ? 'silent' : 'changed']++;
      outcomes.set(id, track);
    }
    return {
      ...base,
      open(frame, ids, paid, parent, pick) {
        const n = base.open(frame, ids, paid, parent, pick);
        if (!parent) for (const e of paid) observe(e.cmd, e.effect);
        else observe(pick.cmd, n.history.at(-1).effect);
        const votes = continuations(bank, affordances(ids), n.history, arm === 'scramble');
        for (const p of n.offers) {
          const match = votes.get(p.role) ?? new Map(),
            all = [...match.values()];
          const depth = Math.max(0, ...all.map((a) => a.depth));
          p.recovered = [...match.keys()];
          p.claim = p.claim && all.some((a) => a.finish);
          if (depth) p.rank += 2 + Math.min(depth, 3) + Math.log2(1 + match.size);
        }
        return n;
      },
      choose(nodes, remaining, live) {
        // Temporary costs use only responses already paid for. Never suppress a legal command.
        const tmp = [];
        for (const n of live ? [live] : nodes) {
          if (
            variant === 'noBalance' ||
            !n.offers.some((p) => p.cmd.id === 6) ||
            !n.offers.some((p) => p.cmd.id !== 6)
          )
            continue;
          for (const p of n.offers) {
            const t = outcomes.get(mode(p.cmd));
            const silent = t ? Math.log2(1 + t.silent / (1 + t.changed)) : 0;
            const copy = n.history.at(-1);
            const repeat = copy?.effect === 'still' && identity(copy.cmd) === identity(p.cmd);
            tmp.push([p, p.rank]);
            p.rank -= 2 * silent + Number(repeat) * 2;
          }
        }
        const r = base.choose(nodes, remaining, live);
        for (const [p, rank] of tmp) p.rank = rank;
        return r;
      },
    };
  };
}
