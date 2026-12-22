import { unpack } from './an352-io.mjs';
import { read, publish } from './an316-io.mjs';
import { hash } from './an313-receipts.mjs';
import assert from 'node:assert/strict';
const programs = unpack('AN513'),
  baseline = unpack('AN491'),
  measure = unpack('AN505');
const runs = new Map([0, 1, 2].flatMap((i) => unpack('AN514-' + i)).map((t) => [t.code, t]));
const sum = (a, f) => a.reduce((s, t) => s + Number(f(t)), 0);
const methods = ['causal', 'raw', 'simple'];
assert.equal(runs.size, 137);
const games = programs.map(({ code, fold, split, plans, seal }, j) => {
  const g = runs.get(code);
  assert.equal(hash(plans), seal);
  assert.equal(g.seal, seal);
  const ref = baseline[j].branches.actor;
  assert.equal(baseline[j].code, code);
  assert.equal(measure[j].code, code);
  const probeWin = measure[j].blocks.some((t) => t.results.some((r) => r?.pass));
  const scores = {};
  for (const k of methods) {
    const trials = g.branches[k];
    assert.equal(trials.length, 3);
    for (const [i, r] of trials.entries()) {
      assert.ok(r.steps.length <= 8);
      assert.deepEqual(
        r.steps.map((t) => t.i),
        plans[k][i].path.slice(0, r.steps.length),
      );
      if (r.pass) assert.ok(r.steps.at(-1).status[1] > 0);
    }
    const win = trials.findIndex((t) => t.pass);
    const predictions = trials.flatMap((t) => (t.forecast ? [t.forecast] : []));
    scores[k] = {
      actions: sum(trials, (t) => t.steps.length),
      win: win >= 0,
      first: trials[0].pass,
      solution:
        win >= 0
          ? { kind: plans[k][win].kind, commands: trials[win].steps.map((t) => measure[j].commands[t.i]) }
          : null,
      contact: predictions.length,
      tracked: sum(predictions, (t) => t.read === t.length),
      exact: sum(predictions, (t) => t.consistent),
      multistep: sum(predictions, (t) => t.length >= 2 && t.consistent),
    };
  }
  const changed = plans.causal.some((p, i) => p.path.join() !== plans.raw[i].path.join());
  return {
    code,
    fold,
    split,
    probeWin,
    reference: ref.pass,
    referenceSteps: ref.steps.length,
    changed,
    physical: g.physical,
    actions: g.actions,
    scores,
  };
});
function panel(a) {
  const codes = (f) => a.filter(f).map((g) => g.code);
  const report = {
    games: a.length,
    reference: codes((g) => g.reference),
    referenceSteps: sum(a, (g) => g.referenceSteps),
    probeWins: codes((g) => g.probeWin),
    changed: sum(a, (g) => g.changed),
    physical: sum(a, (t) => t.physical),
    actions: sum(a, (t) => t.actions),
  };
  for (const k of methods) {
    const b = a.map((g) => g.scores[k]);
    report[k] = {
      actions: sum(b, (t) => t.actions),
      first: codes((g) => g.scores[k].first),
      wins: codes((g) => g.scores[k].win),
      wonInAddition: codes((g) => g.scores[k].win && !g.reference),
      lostIfReplaced: codes((g) => !g.scores[k].win && g.reference),
      combined: codes((g) => g.scores[k].win || g.reference),
      contact: sum(b, (t) => t.contact),
      tracked: sum(b, (t) => t.tracked),
      exact: sum(b, (t) => t.exact),
      multistep: sum(b, (t) => t.multistep),
    };
  }
  return report;
}
const total = panel(games),
  reserved = panel(games.filter((g) => g.split !== 'development'));
const swaps = unpack('AN515').flatMap((t) => t.swaps.flatMap((r) => r.alternatives));
const validation = {
  alternatives: swaps.length,
  legal: sum(swaps, (t) => t.legal),
  stillPass: sum(swaps, (t) => !!t.pass),
};
const calibration = {
  ...read('AN505.json').stats,
  loads: read('AN505.json').stats.branches + read('AN505.json').stats.checks,
};
publish('AN516.json', { total, reserved, calibration, validation, games, player: false });
for (const k of methods) console.log(k, JSON.stringify(total[k]));
console.log(total.changed, total.physical, total.actions, reserved.causal.wins);
