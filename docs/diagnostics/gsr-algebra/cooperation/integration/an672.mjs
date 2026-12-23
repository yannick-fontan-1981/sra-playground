import assert from 'node:assert/strict';
import first, { evaluate } from './an670.mjs';
import { publish, read } from './an316-io.mjs';
const sum = (rows, fn) => rows.reduce((n, r) => n + fn(r), 0);
const count = (rows, fn) => rows.filter(fn).length;
const dev = read('AN665.json'),
  games = read('AN313.json').games;
const series = [false, true].map((alt) => {
  const s = alt ? '-alt' : '';
  const review = read('AN663' + s + '.json'),
    main = first.series[Number(alt)],
    extra = evaluate(alt, true);
  const audit = (name, result) => {
    const data = read(name + s + '.json');
    assert.equal(data.digest, result.digest);
    assert.deepEqual(
      data.wins.map((w) => w.code),
      result.stats.joint.won,
    );
    assert.equal(data.checks.length, result.stats.joint.skipped);
    const silent = data.checks.filter((r) => r.reason === 'silent'),
      common = data.checks.filter((r) => r.reason === 'common');
    return {
      silent: silent.length,
      unchanged: count(silent, (r) => r.equal),
      common: common.length,
      matchedSize: count(common, (r) => r.actual === r.expected),
      matchedControl: count(common, (r) => r.paired),
      recovered: count(data.checks, (r) => !r.won && r.restored),
      preserved: count(data.checks, (r) => r.won && r.restored),
    };
  };
  const replay = read('AN672-replay' + s + '.json'),
    stress = read('AN672-stress' + s + '.json');
  assert.equal(replay.digest, extra.digest);
  assert.equal(stress.digest, extra.digest);
  assert.deepEqual(
    replay.wins.filter((r) => r.arm === 'joint').map((r) => r.code),
    extra.stats.joint.won,
  );
  const transfers = replay.checks.map((g) => {
    const t = stress.out.find((r) => r.code === g.code);
    const decisive = t.ablations
      .filter(
        (a) => !a.inverted.pass && a.at.includes(false) && g.drops.some((d) => d.id === a.id && !d.pass),
      )
      .map((a) => ({
        fold: a.id,
        games: games.filter((x) => x.fold === a.id && x.split === 'development').map((x) => x.code),
        necessaryAt: a.at.flatMap((pass, i) => (pass ? [] : [i + 1])),
        alone: a.alone.pass,
      }));
    const pivotal = g.swaps
      .filter((x) => x.changed && x.won === 0 && g.successful.every((l) => l.includes(x.j)))
      .map((x) => x.j + 1);
    const reliesOnModel =
      extra.candidates.includes(g.code) &&
      !g.withoutObservations.pass &&
      g.withoutPrior.pass &&
      t.fresh.pass &&
      !!pivotal.length;
    return {
      code: g.code,
      split: g.split,
      pivotal,
      decisive,
      reliesOnModel,
      strict: reliesOnModel && decisive.length > 0,
      shuffledWins: t.random.filter(Boolean).length,
      shuffledTrials: t.random.length,
    };
  });
  const offline = {
    wins: review.length,
    cost: sum(review, (t) => t.calls),
    shorter: count(review, (r) => r.length > r.successes[0].length),
    before: sum(review, (r) => r.length),
    after: sum(review, (r) => r.successes[0].length),
  };
  return {
    offline,
    initial: audit('AN671-audit', main),
    exploratory: audit('AN672-audit', extra),
    ...extra,
    transfers,
  };
});
const replicated = series[0].transfers
  .filter(
    (x) =>
      x.strict &&
      series[1].transfers.some(
        (y) =>
          y.strict && x.code === y.code && y.decisive.some((a) => x.decisive.some((b) => b.fold === a.fold)),
      ),
  )
  .map((x) => x.code);
const result = {
  calibration: { games: dev.length, local: sum(dev, (r) => r.local), transfer: sum(dev, (r) => r.transfer) },
  series,
  replicated,
};
publish('AN672.json', result);
export default result;
