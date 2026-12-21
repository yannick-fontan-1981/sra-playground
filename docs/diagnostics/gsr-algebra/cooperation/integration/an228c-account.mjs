// Independent readout of expected effects. Compare with the same level's
// history only. A new level starts a fresh clock, even in the same game.
import assert from 'node:assert/strict';
const empty = () => ({
  gestures: 0,
  indicators: 0,
  ambiguous: 0,
  local: 0,
  shared: 0,
  delay: [0, 0, 0],
  support: 0,
  against: 0,
  unknown: 0,
  loss: 0,
  marginalLoss: 0,
  delayedSupport: 0,
  delayedAgainst: 0,
  visits: 0,
  consumed: 0,
  restored: 0,
  unreadable: 0,
  impasse: 0,
  participation: 0,
  changed: 0,
  credit: 0,
});
export function modelAudit() {
  const byLevel = {},
    pending = new Map(),
    routes = [],
    branches = [];
  const near = (a, b) => assert(Math.abs(a - b) < 1e-9);
  function record({ arm, code, level, v, result }) {
    const m = v.library.agenda.model;
    const outcome = result.validation.agenda.model;
    if (['base', 'off'].includes(arm)) {
      assert(!m && !outcome);
      return;
    }
    const k = [arm, code, level].join('/');
    const row = (byLevel[k] ??= empty());
    assert.equal(m.t, ++row.gestures);
    if (m.signal?.ambiguous) row.ambiguous++;
    if (m.signal?.target) {
      const s = m.signal;
      const [y, n, a, b] = s.evidence;
      assert(y >= 2 && y <= n && b >= 2 && a <= b && s.strength >= 0.4);
      near(s.strength, (y + 1) / (n + 2) - (a + 1) / (b + 2));
      assert([1, 2, 3].includes(s.delay));
      assert.equal(m.expectation.id, 'commande');
      assert(!m.expectation.missing.length);
      assert(s.scope === 'site' || s.sites >= 2);
      row[s.scope === 'site' ? 'local' : 'shared']++;
      row.delay[s.delay - 1]++;
      row.indicators++;
      pending.set(k + '/' + m.t, s);
    }
    for (const x of outcome.checks ?? []) {
      const id = k + '/' + x.from;
      const s = pending.get(id);
      assert(s && s.target === x.target && x.from + s.delay - 1 === m.t);
      assert(['support', 'against', 'unknown'].includes(x.result));
      row[x.result]++;
      if (x.result !== 'unknown') {
        const [yes, n, other, b] = s.evidence;
        const observed = Number(x.result === 'support');
        row.loss += ((yes + 1) / (n + 2) - observed) ** 2;
        row.marginalLoss += ((yes + other + 1) / (n + b + 2) - observed) ** 2;
      }
      if (s.delay > 1 && x.result !== 'unknown')
        row[x.result === 'support' ? 'delayedSupport' : 'delayedAgainst']++;
      pending.delete(id);
    }
    const p = m.proposal;
    if (p) {
      assert.equal(p.active, arm === 'active');
      assert.equal(v.command, p.active ? p.projected : p.prior);
      assert.notEqual(p.prior, p.projected);
      const first = p.options[0];
      assert.equal(first.cmd, p.projected);
      for (const item of p.options) {
        assert.equal(item.proof.missing.length, 0);
        assert(item.proof.proof.replicated >= 2);
        near(item.value.net, item.value.advance - item.value.cost);
        assert(item.value.net > 0 && item.value.net <= first.value.net);
      }
      if (p.active) {
        row[first.proof.id]++;
        row.changed += Number(result.validation.outcome === 'change');
        row.credit += Number(result.validation.outcome === 'credit');
        branches.push({
          code,
          level,
          step: m.t,
          prior: p.prior,
          cmd: v.command,
          proof: first.proof,
          value: first.value,
          forecast: first.signal,
          outcome: result.validation.outcome,
        });
      }
    }
    if (m.visit) {
      const q = m.visit,
        r = outcome.movement;
      assert.equal(arm, 'active');
      assert.equal(q.proof.returnPath.length, q.distance);
      assert.equal(q.to, q.proof.returnPath[0]);
      assert.equal(q.goal, q.proof.returnPath.at(-1));
      for (const site of q.remaining) assert(q.proof.returnPath.includes(site));
      assert.equal(v.command, 'ACTION6:' + q.to);
      assert(q.observed >= 2);
      row.visits++;
      if (r.witness) row[r.witness.outcome === 'unknown' ? 'unreadable' : r.witness.outcome]++;
      if (r.result === 'credit') assert.equal(result.validation.outcome, 'credit');
      routes.push({ code, level, step: m.t, q, r });
    }
  }
  function finish() {
    const totals = { active: empty(), observe: empty() };
    for (const [k, r] of Object.entries(byLevel)) {
      const dest = totals[k.split('/')[0]];
      for (const key of Object.keys(dest)) {
        if (key === 'delay') r.delay.forEach((x, i) => (dest.delay[i] += x));
        else dest[key] += r[key];
      }
    }
    for (const t of Object.values(totals)) {
      t.censored = t.indicators - t.support - t.against - t.unknown;
      t.brier = t.loss / (t.support + t.against);
      t.baseline = t.marginalLoss / (t.support + t.against);
    }
    return { totals, routes, branches, byLevel };
  }
  return { record, finish };
}
