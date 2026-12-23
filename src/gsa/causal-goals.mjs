import { learner } from './revise-search.mjs';
import { testConcept } from './concept-invention.mjs';
import { support } from './victory-concepts.mjs';
import { flatten } from './goal-conditions.mjs';
// A public change at a single prefix does not distinguish an actuator from
// an independent clock. Re-score each new split on already paid siblings.
export function contrast(records, rule, kind) {
  let positive = 0,
    negative = 0,
    same = 0;
  for (const rows of records) {
    const a = [],
      b = [];
    for (const r of rows)
      if (r.kind === kind) {
        const side = testConcept(rule, r.m);
        if (side !== null) (side ? a : b).push(+r.changed);
      }
    if (!a.length || !b.length) continue;
    const diff = a.reduce((s, x) => s + x, 0) * b.length - b.reduce((s, x) => s + x, 0) * a.length;
    if (diff > 0) positive++;
    else if (diff < 0) negative++;
    else same++;
  }
  return { positive, negative, same };
}
export function causalSearch(rules, mode, log, options = {}) {
  const controlled = mode === 'contrast' || mode === 'combined';
  const targeted = mode === 'goal' || mode === 'combined';
  return (lessons, gates, fold, arm, drop = []) => {
    const library = rules.filter((r) => r.fold !== fold && !drop.includes(r.fold));
    const records = new Map();
    let memo;
    function scale(t, n, p, bonus) {
      let factor = 1;
      if (t && bonus) {
        if (!memo.has(t)) memo.set(t, contrast(records.values(), t, p.modality));
        const evidence = memo.get(t);
        const side = testConcept(t, p.m);
        const expected = Math.sign(bonus) * (side ? 1 : -1);
        const pro = expected > 0 ? evidence.positive : evidence.negative;
        const con = expected > 0 ? evidence.negative : evidence.positive;
        const verdict = con ? 'opposed' : pro ? 'supported' : evidence.same ? 'tied' : 'unknown';
        // Without support, steer one informative opposition if the node
        // already has a tested side. Otherwise abstain on that predicate.
        if (controlled && options.provisional) {
          // Lack of a paired trial is not an adverse result.
          factor = verdict === 'opposed' ? 0 : verdict === 'tied' ? 0.5 : 1;
        } else if (controlled) {
          factor = verdict === 'supported' ? 1 : 0;
          if (verdict === 'unknown' && side !== null) {
            const seen = (records.get(n) ?? [])
              .filter((r) => r.kind === p.modality)
              .map((r) => testConcept(t, r.m))
              .filter((x) => x !== null);
            if (seen.length && !seen.includes(side)) factor = 0.5 / bonus;
          }
        }
        p.probe = { verdict, factor, bonus: bonus * factor };
      } else p.probe = { verdict: 'none', factor: 1, bonus: 0 };
      return factor;
    }
    const base = learner({}, 'localRevision', log, scale)(lessons, gates, fold, arm, drop);
    return {
      ...base,
      open(...args) {
        const n = base.open(...args);
        for (const p of n.offers) {
          const vote = support(library, p.m);
          p.recovered = vote.from;
          p.vote = vote.from.length >= 2 ? vote.score : 0;
        }
        // Compare only siblings of the same modality when the proposal
        // contains a possible finish or a visible response has been observed.
        for (const kind of new Set(n.offers.map((p) => p.modality))) {
          const pool = n.offers.filter((p) => p.modality === kind);
          const avg = pool.reduce((s, p) => s + p.vote, 0) / pool.length;
          const eligible =
            (!options.terminalOnly && n.history.some((t) => t.effect !== 'still')) ||
            pool.some((p) => p.expect === 'credit');
          for (const p of pool) {
            p.goal = eligible ? (p.vote - avg) * (options.direction ?? 1) : 0;
            if (targeted) p.rank += p.goal;
          }
        }
        if (options.reverse) n.offers.reverse();
        return n;
      },
      choose(...args) {
        memo = new Map();
        return base.choose(...args);
      },
      feedback(n, p, frame, pass) {
        const prior = records.get(n) ?? [],
          next = flatten(frame),
          changed = next !== n.grid;
        const alternatives = prior.filter((r) => r.kind === p.modality);
        const response = !alternatives.length
          ? 'untested'
          : alternatives.some((r) => r.next !== next)
            ? 'different'
            : 'equal';
        const binary = !alternatives.length
          ? 'untested'
          : alternatives.some((r) => r.changed !== changed)
            ? 'different'
            : 'equal';
        base.feedback(n, p, frame, pass);
        Object.assign(log.at(-1), {
          probe: p.probe,
          goal: targeted ? p.goal : 0,
          vote: p.vote,
          response,
          binary,
        });
        if (!pass) records.set(n, [...prior, { m: p.m, kind: p.modality, changed, next }]);
      },
    };
  };
}
