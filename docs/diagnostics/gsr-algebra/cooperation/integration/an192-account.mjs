import assert from 'node:assert/strict';
import frozen from '../../../../../src/gsa/relational-sources.json' with { type: 'json' };
import folds from './I9-training.json' with { type: 'json' };
import { version } from './an96-versions.mjs';
// Independent recount from raw frequency records, without instantiating a policy.
export function treeLedger() {
  assert.equal(frozen.source, version('AN168b').sha);
  const cache = new Map(),
    games = {},
    echoed = new Set(),
    used = new Set(),
    paths = {},
    gaps = {},
    outcomes = {};
  const check = (fold, h) => {
    if (!h) return;
    const key = fold + '#' + h.path;
    if (!cache.has(key)) {
      const donors = new Map();
      for (const [path, f, y, n] of frozen.records) {
        if (f === fold || !(path === h.path || path.startsWith(h.path + '/'))) continue;
        donors.set(f, (donors.get(f) ?? 0) + y - n);
      }
      const votes = [...donors.values()];
      cache.set(key, [votes.filter((x) => x > 0).length, votes.filter((x) => x < 0).length]);
    }
    assert.deepEqual([h.yes, h.no], cache.get(key));
    assert(h.yes + h.no > 0);
  };
  function accept({ code, level, v, result }) {
    const a = v.library.agenda,
      t = a.meaning.tree,
      f = folds.index[code];
    const g = (games[code] ??= {
      decisions: 0,
      matches: 0,
      issued: 0,
      forecasts: 0,
      alwaysSupport: 0,
      aligned: 0,
      wrong: 0,
      abstain: 0,
      veto: 0,
      probes: 0,
      reordered: 0,
      offers: 0,
    });
    g.decisions++;
    // Separate lack of an intervention from a missing or ambiguous response.
    for (const x of a.plan) {
      const r = (gaps[x.id] ??= {
        unbound: 0,
        passiveYes: 0,
        passiveNo: 0,
        passiveUnknown: 0,
        pending: 0,
        issued: 0,
        indeterminate: 0,
        families: new Set(),
      });
      const passive = result.validation.agenda.experiments.passive[x.id];
      r.passiveYes += passive?.support ?? 0;
      r.passiveNo += passive?.against ?? 0;
      r.passiveUnknown += passive?.unknown ?? 0;
      if (!x.ready) r.unbound++;
      else if (!x.issued) r.pending++;
      else {
        r.issued++;
        const test = result.validation.agenda.experiments.summary[x.id];
        if (!test.support && !test.against) r.indeterminate++;
        else r.families.add(f);
      }
    }
    assert(t.questions === a.plan.length);
    if (t.echoed.length) g.matches++;
    if (t.used.length) g.issued++;
    for (const id of t.echoed) {
      assert(a.fired.includes(id));
      echoed.add(id);
    }
    for (const h of t.used) {
      check(f, h);
      const id = h.path.split('/')[1];
      assert(a.issued.includes(id));
      used.add(id);
      if (h.veto) {
        g.veto++;
        continue;
      }
      if (h.yes === h.no) continue;
      const r = result.validation.agenda.experiments.summary[id];
      const sign = Number(!!r.support) - Number(!!r.against);
      const verdict = sign === 0 ? 'abstain' : sign === Math.sign(h.yes - h.no) ? 'aligned' : 'wrong';
      g.forecasts++;
      if (sign === 1) g.alwaysSupport++;
      const path = (paths[h.path] ??= { aligned: 0, wrong: 0, abstain: 0, positive: 0, games: new Set() });
      path[verdict]++;
      if (sign === 1) path.positive++;
      path.games.add(code);
      g[verdict]++;
      const o = (outcomes[id] ??= { aligned: 0, wrong: 0, abstain: 0 });
      o[verdict]++;
    }
    if (t.vote) {
      check(f, t.vote.before);
      check(f, t.vote.after);
      g.probes++;
      if (t.vote.projected !== t.vote.prior) g.reordered++;
    }
    const u = a.trajectory;
    if (u?.vote) {
      check(f, u.vote.bridge);
      assert(u.vote.span[1] <= u.vote.span[0]);
      if (!u.locked && a.kind === 'route') {
        g.offers++;
        assert.deepEqual(u.trail, u.vote.projected);
      }
    }
  }
  function finish() {
    const totals = {};
    for (const g of Object.values(games))
      for (const [k, n] of Object.entries(g)) totals[k] = (totals[k] ?? 0) + n;
    return {
      totals,
      withMatch: Object.values(games).filter((g) => g.matches).length,
      withIssued: Object.values(games).filter((g) => g.issued).length,
      echoed: [...echoed].sort(),
      used: [...used].sort(),
      paths: Object.entries(paths).map(([name, p]) => ({ name, ...p, games: p.games.size })),
      gaps: Object.fromEntries(
        Object.entries(gaps).map(([k, x]) => [k, { ...x, families: x.families.size }]),
      ),
      outcomes,
      games,
    };
  }
  return { accept, finish };
}
// A plan can diverge several moves before two commands diverge.
export function decision(p, step) {
  const a = p.active[step],
    b = p.observe[step];
  if (a.vote) {
    assert.deepEqual(a.vote, b.vote);
    assert.equal(a.vote.prior, b.command);
    assert.equal(a.vote.projected, a.command);
    return { kind: 'role', vote: a.vote };
  }
  for (let i = step; i >= 0; i--) {
    const x = p.active[i].route,
      y = p.observe[i].route;
    if (!x?.vote || x.locked || y?.locked || !y?.vote) continue;
    if (x.vote.prior.join('/') === x.vote.projected.join('/')) continue;
    assert.deepEqual(x.vote, y.vote);
    assert.deepEqual(x.vote.projected, x.trail);
    assert.deepEqual(x.vote.prior, y.trail);
    return { kind: 'detour', proposal: i + 1, vote: x.vote };
  }
  throw Error('Unexplained fork');
}
