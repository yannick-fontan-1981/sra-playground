import { unpack } from './an352-io.mjs';
import { read, publish } from './an316-io.mjs';
import { hash } from './an313-receipts.mjs';
import assert from 'node:assert/strict';
const data = unpack('AN465-third');
const avg = (items, fn) =>
  items.length ? items.reduce((s, t) => s + Number(fn(t)), 0) / items.length : null;
const arms = ['equal', 'simple', 'learned', 'reverse'];
const games = [];
for (const [code, rows] of Map.groupBy(data, (t) => t.code)) {
  const { split, fold } = rows[0];
  const inputs = rows.map((t) => ({
    p: t.prediction.p,
    prior: t.prediction.prior,
    simple: t.prediction.defaultScore,
    usable: t.comparable && !t.overlap && t.roles.some((r) => r.actual),
    hit: t.roles.some((r) => r.actual?.some(Boolean)),
  }));
  const complete = inputs.every((e) => e.usable);
  const value = {};
  for (const arm of arms) {
    const score = (e) => (arm === 'equal' ? 0 : arm === 'simple' ? e.simple : arm === 'learned' ? e.p : -e.p);
    const best = Math.max(...inputs.map(score));
    value[arm] = avg(
      inputs.filter((t) => score(t) === best),
      (t) => t.hit,
    );
  }
  games.push({ code, split, fold, complete, inputs, value });
}
function assess(list) {
  const valid = list.filter((t) => t.complete);
  const x = valid.flatMap((t) => t.inputs);
  const informative = valid.filter((t) => t.value.equal > 0 && t.value.equal < 1);
  const scores = (a) => Object.fromEntries(arms.map((k) => [k, avg(a, (g) => g.value[k])]));
  // Resample whole families. Preserve equal weights per game inside each draw.
  const families = [...Map.groupBy(valid, (g) => g.fold).values()];
  const interval = (arm) => {
    if (!families.length) return null;
    let seed = 468;
    const draws = Array.from({ length: 2000 }, () => {
      const sample = families.flatMap(() => {
        seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
        return families[Math.floor((seed / 2 ** 32) * families.length)];
      });
      return avg(sample, (g) => g.value.learned - g.value[arm]);
    }).sort((a, b) => a - b);
    return [draws[49], draws[1949]];
  };
  return {
    intervals: { equal: interval('equal'), simple: interval('simple') },
    loaded: list.length,
    complete: valid.length,
    informative: informative.length,
    actions: x.length,
    positive: x.filter((t) => t.hit).length,
    brier: avg(x, (t) => (t.p - Number(t.hit)) ** 2),
    prior: avg(x, (t) => (t.prior - Number(t.hit)) ** 2),
    games: scores(valid),
    mixed: scores(informative),
    better: valid.filter((g) => g.value.learned > g.value.equal).length,
    worse: valid.filter((g) => g.value.learned < g.value.equal).length,
  };
}
assert.equal(hash(read('AN465c.json').fits), read('AN465-third.json').model);
const total = assess(games),
  reserved = assess(games.filter((g) => g.split !== 'development'));
publish('AN468-reaction.json', { total, reserved, games });
console.log(JSON.stringify(total));
console.log(JSON.stringify(reserved));
