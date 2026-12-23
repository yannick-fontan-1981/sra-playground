import assert from 'node:assert/strict';
import results, { cat } from './an658.mjs';
import { read, publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
const games = read('AN313.json').games;
const sources = unpack('AN653');
const series = results.series.map((r, j) => {
  const suffix = j ? '-alt' : '';
  const [replay, masks, details] = ['AN659', 'AN659B', 'AN659C'].map((k) => read(k + suffix + '.json'));
  for (const x of [replay, masks, details]) assert.equal(x.digest, r.digest);
  const data = cat(j ? 657 : 656);
  const wins = r.stats.analogy.won;
  assert.ok(wins.every((code) => replay.wins.some((w) => w.code === code && w.completed > 0)));
  const attribution = [];
  for (const code of r.candidates) {
    const g = data.find((q) => q.code === code);
    const t = replay.checks.find((q) => q.code === code),
      m = masks.checks.find((q) => q.code === code),
      c = details.cases.find((q) => q.code === code);
    assert.ok(t && m && c && g.pointer);
    const without = t.withdrawals.at(-1),
      path = g.branches.analogy.events;
    const essential = c.ablations.map((a) => ({
      fold: a.id,
      sources: [...new Set(sources.filter((x) => x.fold === a.id).map((x) => games[x.idx].code))],
      isolated: a.alone.pass,
      necessaryAt: a.events.flatMap((e, i) => (e.pass ? [] : [i + 1])),
      levels: a.levels.map((l) => ({ level: l.level, removed: l.removed, retained: l.retained })),
    }));
    const pivotal = t.interventions
      .filter((x) => !x.omitted && x.changed > 0 && x.won === 0 && !x.truncated)
      .map((x) => x.j + 1);
    const exclusive = !!(
      essential.some((a) => a.necessaryAt.length) &&
      !without.pass &&
      pivotal.length &&
      m.audit.unchanged.pass &&
      !m.audit.withoutContext.pass &&
      !m.audit.withoutResponse.pass &&
      !m.audit.withoutRelation.pass &&
      c.short.length
    );
    attribution.push({
      code,
      split: g.split,
      gestures: path.length,
      essential,
      pivotal,
      shortestSubsequence: c.short[0]?.map((i) => i + 1),
      randomWins: m.random.filter(Boolean).length,
      randomTrials: m.random.length,
      exclusive,
    });
  }
  return { paths: replay.wins.length, attribution };
});
const replicated = series[0].attribution
  .filter(
    (x) =>
      x.exclusive &&
      series[1].attribution.some(
        (y) =>
          y.code === x.code &&
          y.exclusive &&
          y.essential.some((b) => x.essential.some((a) => a.fold === b.fold)),
      ),
  )
  .map((x) => x.code);
const result = { series, replicated };
publish('AN660.json', result);
export default result;
