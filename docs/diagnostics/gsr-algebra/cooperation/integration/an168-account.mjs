import assert from 'node:assert/strict';
import folds from './I9-training.json' with { type: 'json' };
import frozen from '../../../../../src/gsa/inquiry-sources.json' with { type: 'json' };
import { version } from './an96-versions.mjs';
// Independent vote reconstruction. A donor may match a strict subset of local
// co-bindings. Its two signs are counted at most once each, as in relationalMemory.
export function meaningLedger() {
  assert.equal(frozen.source, version('AN144').sha);
  const votes = new Map(),
    games = {},
    totals = {},
    swaps = [];
  function verify(fold, f) {
    if (!f) return;
    const k = fold + '/' + f.signature;
    if (!votes.has(k)) {
      const [id, mode, kind, prev, joined] = f.signature.split('/');
      const expected = { signature: f.signature };
      for (const [i, metric] of ['response', 'expectation'].entries()) {
        const yes = new Set(),
          no = new Set();
        for (const [sig, group, ...nums] of frozen.records) {
          const [a, b, c, d, links] = sig.split('/');
          if (
            group === fold ||
            id !== a ||
            mode !== b ||
            kind !== c ||
            prev !== d ||
            links
              .split('+')
              .filter(Boolean)
              .some((x) => !joined.split('+').includes(x))
          )
            continue;
          const [u, v] = nums.slice(2 * i);
          if (u > v) yes.add(group);
          if (u < v) no.add(group);
        }
        if (yes.size + no.size) expected[metric] = { yes: yes.size, no: no.size };
      }
      votes.set(k, expected);
    }
    assert.deepEqual(f, votes.get(k));
  }
  function check(arm, code, level, v, result) {
    const a = v.library.agenda,
      t = a.meaning,
      r = result.validation.agenda.meaning;
    const k = arm + '/' + code;
    const g = (games[k] ??= {
      arm,
      code,
      decisions: 0,
      masks: 0,
      open: 0,
      actionable: 0,
      waiting: 0,
      reconsidered: 0,
      stable: 0,
      changed: 0,
      unknown: 0,
      proposals: 0,
      ranked: 0,
      swaps: 0,
      direct: 0,
      local: 0,
      elsewhere: 0,
      nulls: 0,
      contrasts: 0,
      calls: 0,
      vetoes: 0,
      hits: 0,
      misses: 0,
      complex: 0,
      cycles: 0,
      questions: 0,
    });
    assert(t && r);
    assert.equal(t.seen, t.open + t.examined);
    assert.equal(t.open, t.actionable + t.waiting);
    assert(t.reconsidered <= t.open);
    g.decisions++;
    g.masks += t.seen;
    for (const f of ['open', 'actionable', 'waiting', 'reconsidered']) g[f] += t[f];
    if (t.open) g.questions++;
    const fold = folds.index[code];
    verify(fold, t.forecast);
    if (t.forecast?.response || t.forecast?.expectation) g.calls++;
    if (result.outcome !== 'credit') {
      assert.equal(t.open, r.passive.changed + r.passive.stable + r.passive.unknown);
      for (const f of ['changed', 'stable', 'unknown']) g[f] += r.passive[f];
      const score = t.forecast?.response;
      if (score && score.yes !== score.no && score.yes + score.no >= 2) {
        const hit = score.yes > score.no === (result.validation.outcome === 'change');
        assert.equal(r.response, hit ? 'hit' : 'miss');
        if (hit) g.hits++;
        else g.misses++;
      } else assert(!r.response);
    } else assert(!r.passive);
    if (t.ballot) {
      const b = t.ballot;
      verify(fold, b.projectedEvidence);
      verify(fold, b.localEvidence);
      assert.equal(a.kind, 'role');
      assert.equal(v.command, b.adopted);
      if (t.tree) {
        assert.equal(t.tree.vote.prior, b.projected);
        if (t.world) {
          assert.equal(t.world.vote.prior, t.tree.vote.projected);
          assert.equal(v.command, t.roles || arm === 'active' ? t.world.vote.projected : t.world.vote.prior);
        } else assert.equal(v.command, arm === 'active' ? t.tree.vote.projected : b.projected);
      } else assert.equal(v.command, arm === 'active' ? b.projected : b.local);
      assert(b.candidates >= 1 && b.votes <= b.candidates);
      g.proposals++;
      g.vetoes += b.vetoed;
      if (b.votes > 0) g.ranked++;
      if (b.projected !== b.local) {
        assert(b.votes > 0);
        g.swaps++;
        if (arm === 'active')
          swaps.push({
            code,
            level,
            ticket: v.ticket,
            local: b.local,
            projected: b.projected,
            question: a.question,
            return: r.role ?? result.outcome,
          });
      }
    }
    if (t.role) {
      g.direct++;
      if (result.outcome !== 'credit') assert(r.role);
    }
    if (r.role === 'local-response') g.local++;
    if (r.role === 'elsewhere') g.elsewhere++;
    if (r.role === 'no-response') g.nulls++;
    if (r.contrast) g.contrasts++;
    if (a.kind === 'route') {
      if (a.trajectory.legs >= 3) g.complex++;
      if (a.trajectory.repeat) {
        assert(v.library.calls.includes('I07'));
        g.cycles++;
      }
    }
  }
  function finish() {
    const panel = Object.values(games);
    for (const arm of ['observe', 'active']) {
      const group = panel.filter((x) => x.arm === arm);
      assert.equal(group.length, 137);
      totals[arm] = Object.fromEntries(
        Object.keys(group[0])
          .slice(2)
          .map((k) => [k, group.reduce((a, b) => a + b[k], 0)]),
      );
    }
    return { totals, panel, swaps };
  }
  return { check, finish };
}
