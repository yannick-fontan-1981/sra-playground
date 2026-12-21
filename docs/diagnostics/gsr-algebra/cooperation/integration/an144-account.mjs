import assert from 'node:assert/strict';
import patterns from '../../../../../src/sic/coherence-patterns.json' with { type: 'json' };
export function investigationLedger() {
  const rows = Object.fromEntries(
    patterns.map((x) => [
      x.id,
      {
        grounded: 0,
        bound: 0,
        sampled: 0,
        support: 0,
        against: 0,
        unknown: 0,
        passive: 0,
        follow: 0,
        decisive: 0,
        protected: 0,
        missing: 0,
      },
    ]),
  );
  const trajectories = {},
    games = {},
    variants = {};
  function check(arm, k, v, result) {
    const a = v.library.agenda,
      ret = result.validation.agenda,
      r = ret.experiments;
    const sum = (m) => m.support + m.against + m.unknown;
    assert.deepEqual(a.plan.map((x) => x.id).sort(), a.fired.toSorted());
    assert.deepEqual(
      a.plan
        .filter((x) => x.ready)
        .map((x) => x.id)
        .sort(),
      a.covered.toSorted(),
    );
    assert.deepEqual(Object.keys(r.summary).sort(), a.issued.toSorted());
    assert.deepEqual(
      r.counter.toSorted(),
      Object.keys(r.summary)
        .filter((id) => r.summary[id].against)
        .sort(),
    );
    assert.equal(
      r.complete,
      !!a.issued.length && Object.values(r.summary).every((t) => t.support + t.against > 0),
    );
    const stats = (variants[arm] ??= {
      decisions: 0,
      programs: 0,
      measured: 0,
      known: 0,
      override: 0,
      routes: 0,
      contrasts: 0,
      follows: 0,
      initial: 0,
      early: 0,
      physical: {},
      credit: 0,
    });
    stats.decisions++;
    const g = (games[arm + '/' + k] ??= { step: 0, issued: 0, known: 0, override: 0, attempts: 0 });
    g.step++;
    for (const x of a.plan) {
      const row = rows[x.id],
        q = patterns.find((t) => t.id === x.id);
      assert(x.n >= x.ready && x.ready >= x.issued && x.n > 0);
      assert.equal(x.probe[0], q.essai.split(' ')[0]);
      assert.equal(x.predict[0][0], q.attente.split(' ')[0]);
      const t = r.summary[x.id];
      if (x.issued) {
        assert.equal(x.control, v.command);
        assert.equal(x.state, 'test');
        assert.equal(sum(t), x.issued);
        if (t.support + t.against) g.known++;
      }
      stats.programs += x.n;
      stats.measured += x.issued;
      stats.known += (t?.support ?? 0) + (t?.against ?? 0);
      if (arm === 'active') {
        row.grounded += x.n;
        row.bound += x.ready;
        row.sampled += x.issued;
        row.protected += Number(x.state === 'protected');
        row.missing += Number(x.state === 'missing-control');
        if (t) for (const f of ['support', 'against', 'unknown']) row[f] += t[f];
        if (r.passive[x.id]) row.passive += r.passive[x.id].support + r.passive[x.id].against;
        if (v.command !== a.incumbent && a.question === x.id) row.decisive++;
      }
    }
    if (r.follow) {
      stats.follows++;
      if (arm === 'active') rows[r.follow.id].follow++;
    }
    if (a.issued.length) g.issued++;
    if (v.command !== a.incumbent) {
      stats.override++;
      g.override++;
    }
    if (a.kind === 'contrast') stats.contrasts++;
    if (!a.trajectory) return;
    const t = a.trajectory;
    assert(t.alternatives.some(([n, c]) => n === t.legs && c === t.cost));
    const path = (trajectories[arm + '/' + k] ??= []);
    path.push({
      step: g.step,
      command: v.command,
      admitted: a.kind === 'route',
      ...t,
      response: ret.physical,
    });
    if (a.kind !== 'route') return;
    assert(ret.physical);
    stats.routes++;
    g.attempts++;
    if (t.legs > 1) {
      if (t.early) stats.early++;
      if (g.step === 1) stats.initial++;
      assert(v.library.calls.includes('S01'));
    }
    stats.physical[ret.physical] = (stats.physical[ret.physical] ?? 0) + 1;
    if (ret.physical === 'credit') {
      assert.equal(result.outcome, 'credit');
      stats.credit++;
    }
  }
  return { check, rows, trajectories, games, variants };
}
