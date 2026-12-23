import assert from 'node:assert/strict';
import { read, publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { hash } from './an313-receipts.mjs';
const sum = (a, f) => a.reduce((s, x) => s + Number(f(x)), 0);
const count = (rs, f) => rs.filter(f).length;
const codes = (rs) => rs.map((t) => t.code).sort();
const modes = ['reference', 'contrast', 'goal', 'combined'];
const series = [false, true].map((alt) => {
  const suffix = alt ? '-alt-' : '-';
  const rows = [0, 1, 2].flatMap((i) => unpack('AN739' + suffix + i));
  const previous = [0, 1, 2].flatMap((i) => unpack('AN731' + suffix + i));
  assert.equal(new Set(codes(rows)).size, 138);
  const held = (r) => ['validation', 'confirmation'].includes(r.split);
  assert.equal(count(rows, held), 35);
  for (const [j, g] of rows.entries()) {
    assert.equal(g.code, previous[j].code);
    assert.equal(g.root, previous[j].root);
    assert.equal(hash(g.arms.reference), hash(previous[j].arms.localRevision));
    for (const r of Object.values(g.arms)) {
      assert.ok(r.calls <= 24 && r.checks.every((t) => t.path.length <= 8));
      assert.equal(
        sum(r.checks, (t) => t.charged),
        r.calls,
      );
      assert.equal(
        r.pass,
        r.checks.some((t) => t.pass),
      );
      assert.ok(r.checks.every((t) => ![t.source, ...t.from, ...t.recovered].includes(g.fold)));
    }
  }
  const stats = {};
  for (const mode of modes) {
    const pick = (g) => g.arms[mode],
      wins = rows.filter((g) => pick(g).pass);
    const metrics = rows.flatMap((g) => pick(g).log);
    const compare = (m) => ({
      gains: codes(wins.filter((t) => !t.arms[m].pass)),
      losses: codes(rows.filter((t) => !pick(t).pass && t.arms[m].pass)),
      changed: count(
        rows,
        (t) => hash(pick(t).checks.map((c) => c.path)) !== hash(t.arms[m].checks.map((c) => c.path)),
      ),
    });
    const triggered = metrics.filter((t) => t.probe && t.probe.verdict !== 'none');
    const contrast = {};
    for (const v of ['supported', 'opposed', 'tied', 'unknown'])
      contrast[v] = count(triggered, (t) => t.probe.verdict === v);
    const score = (stats[mode] = {
      wins: codes(wins),
      held: count(wins, held),
      calls: sum(rows, (t) => pick(t).calls),
      checks: metrics.length,
      vsReference: compare('reference'),
      vsContrast: compare('contrast'),
      vsGoal: compare('goal'),
      contrast,
      inquiries: count(
        triggered,
        (t) => t.probe.verdict === 'unknown' && t.probe.bonus !== 0 && mode !== 'goal',
      ),
      activeGoals: count(metrics, (t) => Math.abs(t.goal ?? 0) > 1e-10),
      matched: count(metrics, (t) => t.response === 'different' || t.response === 'equal'),
      differentGrid: count(metrics, (t) => t.response === 'different'),
      differentChange: count(metrics, (t) => t.binary === 'different'),
    });
    console.log(
      mode,
      score.wins.length,
      score.calls,
      '+',
      score.vsReference.gains.join(','),
      '-',
      score.vsReference.losses.join(','),
      'changed',
      score.vsReference.changed,
    );
  }
  const observations = read(alt ? 'AN737-alt.json' : 'AN737.json');
  const paired = observations.filter((t) => t.opposite);
  const both = paired.filter((t) => t.same);
  const fresh = paired.filter((r) => !r.selected.seen && !r.opposite.seen);
  const intervention = {
    fresh: fresh.length,
    freshAligned: count(
      fresh,
      (t) => t.selected.changed !== t.opposite.changed && t.selected.changed === t.positive,
    ),
    freshReversed: count(
      fresh,
      (t) => t.selected.changed !== t.opposite.changed && t.selected.changed !== t.positive,
    ),
    activated: observations.length,
    calls: sum(observations, (t) => t.calls),
    paired: paired.length,
    aligned: count(
      paired,
      (t) => t.selected.changed !== t.opposite.changed && t.selected.changed === t.positive,
    ),
    reversed: count(
      paired,
      (t) => t.selected.changed !== t.opposite.changed && t.selected.changed !== t.positive,
    ),
    equal: count(paired, (t) => t.selected.changed === t.opposite.changed),
    both: both.length,
    oppositeFlip: count(both, (t) => t.opposite.changed !== t.selected.changed),
    sameFlip: count(both, (t) => t.same.changed !== t.selected.changed),
    alternateWins: codes(observations.filter((t) => t.opposite?.pass || t.same?.pass)),
  };
  return {
    stats,
    intervention,
    byGame: rows.map((g) => [g.code, ...modes.map((m) => (g.arms[m].pass ? g.arms[m].calls : 0))]),
  };
});
const exploration = [false, true].map((alt) => {
  const tag = alt ? '-alt-' : '-';
  const base = [0, 1, 2].flatMap((i) => unpack('AN739' + tag + i));
  const trials = [0, 1, 2].flatMap((i) => unpack('AN740-repair' + tag + i));
  assert.deepEqual(
    trials.map((t) => [t.code, t.root]),
    base.map((t) => [t.code, t.root]),
  );
  return Object.fromEntries(
    ['provisional', 'screened', 'joint'].map((k) => {
      const pick = (r) => r.arms[k],
        wins = trials.filter((r) => pick(r).pass);

      const log = trials.flatMap((t) => pick(t).log);
      return [
        k,
        {
          wins: codes(wins),
          calls: sum(trials, (t) => pick(t).calls),
          held: count(wins, (t) => ['confirmation', 'validation'].includes(t.split)),
          changed: trials.filter(
            (g, i) =>
              hash(pick(g).checks.map((c) => c.path)) !==
              hash(base[i].arms.reference.checks.map((c) => c.path)),
          ).length,
          activeGoals: count(log, (t) => Math.abs(t.goal) > 1e-10),
          reached: wins.map((t) => [t.code, pick(t).calls]),
        },
      ];
    }),
  );
});
publish('AN740.json', { modes, series, exploration });
