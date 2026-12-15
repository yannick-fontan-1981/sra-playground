import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
import { cases } from './serie.mjs';
import { beforeUndo } from './avant.mjs';
import { compareRecovery, examineRecovery } from '../../../../src/sic/inner-voice-recovery-value.ts';
const here = (name) => new URL(name, import.meta.url);
const read = (name) => JSON.parse(readFileSync(here(name + '.json'), 'utf8'));
const { revision, cards, routes, pressure } = JSON.parse(
  gunzipSync(readFileSync(here('observations.json.gz'))),
);
assert.equal(revision, 'f837f237890d20aae061d31bc52a94dc373c44c2');
const initial = read('avant').data,
  changes = await beforeUndo();
assert.equal(changes.length, 5);
for (const [i, c] of changes.entries()) {
  assert.equal(c.change, initial[i].change);
  assert.equal(initial[i].decision, 'undo');
  assert.equal(c.reusable, i === 0);
  assert.equal(c.decision, i === 0 ? 'undo' : 'continue');
}
const key = (code, cfg) => JSON.stringify([code, cfg]);
const map = new Map(routes.map((t) => [key(t.code, t.config), t]));
assert.equal(map.size, 640);
assert.equal(routes.length, map.size);
const games = ['RLAI', 'RSRV'];
const overview = [];
const selected = [];
for (const code of games) {
  const images = new Set();
  let wins = 0,
    total = 0,
    assessed = 0,
    undos = 0;
  for (let d = 2; d <= 6; d++)
    for (let seed = 201; seed <= 232; seed++) {
      let previous;
      for (const side of [0, 1]) {
        const t = map.get(key(code, [d, seed, side, 2]));
        assert.ok(t);
        if (previous) {
          assert.equal(t.initial, previous.initial);
          assert.equal(t.commands[0], previous.commands[0]);
        }
        previous = t;
        images.add(t.initial);
        wins += Number(t.state === 'WIN');
        total += t.commands.length;
        const a = t.analysis;
        if (!a) continue;
        assessed++;
        assert.ok(a.opposite && a.transferable);
        const check = compareRecovery(a.keep, a.restored, 50 - a.at);
        assert.equal(check.keepCost, a.costs.keepCost);
        assert.equal(check.undoCost, a.costs.undoCost);
        assert.equal(a.direct, a.decision);
        assert.equal(a.decision, check.undo ? 'undo' : 'continue');
        assert.equal(a.decision === 'undo', t.commands.includes('undo'));
        if (check.undo) {
          assert.equal(a.keep, null);
          assert.equal(a.at, 1);
          selected.push(t);
          undos++;
        }
      }
    }
  overview.push({ code, images: images.size, wins, total, assessed, undos });
}
assert.equal(selected.length, 20);
const prior = read('../rs10c/parcours'),
  parcours = [];
function ordinary(code, actions, limit) {
  const previous = prior.find((r) => r.code === code);
  assert.deepEqual(
    actions.map((a) => a.cmd),
    previous.commands,
  );
  const levels = previous.current.levels.map((p) => ({
    level: p.level,
    actions: actions.filter((a) => a.level === p.level).length,
    limit,
    won: true,
  }));
  assert.deepEqual(levels, previous.current.levels);
  parcours.push({
    code,
    revision,
    reference: previous.revision,
    prior: previous.current,
    current: { levels },
    commands: previous.commands,
  });
}
const proof = (r, variant) => {
  assert.equal(r.available, true);
  assert.equal(r.analysis.opposite, variant !== 'C17');
  assert.equal(r.analysis.transferable, variant !== 'C24');
  const control = examineRecovery(r.trial, r.available);
  assert.ok(control.opposite && control.transferable);
  assert.equal(r.trial.priorImage, r.trial.before.split(':frame:')[1]);
  assert.equal(r.trial.returnedImage, r.trial.after.split(':frame:')[1]);
};
const command = (s) => (s.undo ? 'undo' : 'ACTION6:' + s.xy.join(','));
const outcomes = [];
for (const code of games) {
  const native = cards.find((t) => t.condition === 'ordinary' && t.result.code === code);
  assert.equal(native.result.credits, 6);
  assert.equal(native.transfer.length, 0);
  for (const r of native.review) {
    if (r.trial.uses.length) proof(r, 'ordinary');
    else {
      assert.equal(code, 'RSRV');
      assert.equal(r.analysis.transferable, false);
      const action = native.result.steps.find((s) => s.at === r.trial.before);
      assert.equal(action.level, 5);
      assert.equal(action.index, 1);
      assert.equal(action.review.choice, 'continue');
      assert.equal(action.review.keepCost, 2);
    }
  }
  ordinary(
    code,
    native.result.steps.map((s) => ({ level: s.level, cmd: command(s) })),
    50,
  );
}
const live = new Map(cards.map((t) => [t.key, t]));
assert.equal(live.size, 2 + 4 * selected.length);
assert.equal(live.size, cards.length);
for (const t of selected) {
  const [d, s, m, k] = t.config;
  const data = { code: t.code, config: t.config };
  let acquired;
  for (const choice of ['probe', 'C17', 'C24', 'opposite']) {
    const cfg = choice === 'opposite' ? [d, s, 1 - m, k] : t.config;
    const record = live.get(JSON.stringify([t.code, cfg, choice]));
    const { result: r, review, transfer } = record;
    assert.equal(review.length, 1);
    const [reading] = review;
    proof(reading, choice);
    assert.equal(reading.trial.before, r.steps[0].at);
    assert.equal(reading.trial.executed, command(r.steps[0]));
    assert.equal(command(r.steps[0]), t.commands[0]);
    assert.equal(transfer.length, Number(choice === 'probe'));
    if (choice === 'probe') {
      acquired = reading.trial;
      assert.ok(r.steps[1].undo && r.steps[2].reused);
      assert.equal(r.steps[2].at, transfer[0].at.restored);
      assert.ok(r.steps[2].evidence.includes(reading.trial.after));
    }
    if (choice !== 'opposite') assert.deepEqual(reading.trial, acquired);
    if (choice === 'opposite' || choice === 'probe') {
      assert.deepEqual(r.steps.map(command), map.get(key(t.code, cfg)).commands);
    } else assert.ok(!r.steps[1].undo);
    data[choice] = { won: r.state === 'WIN', count: r.count };
  }
  outcomes.push(data);
}
const physical = (rows) =>
  rows.map((r) => ({
    cmd: r.action === 6 ? 'ACTION6:' + r.data.x + ',' + r.data.y : 'ACTION' + r.action,
    level: r.level,
  }));
assert.equal(pressure.ordinary.credit, 2);
ordinary('SS10', physical(pressure.ordinary.rows), 150);
const experimental = [];
for (const variant of ['probe', 'C17', 'C24']) {
  const t = pressure[variant];
  const full = variant === 'probe';
  assert.equal(t.credit, 2);
  assert.deepEqual(t.counts, [73, full ? 85 : 114]);
  const step = t.rows[133];
  const review = step.review;
  const [exam, restoration] = t.checks;
  assert.equal(exam.stage, 'choose');
  proof(exam, variant);
  assert.deepEqual(physical(t.rows.slice(0, 134)), physical(pressure.probe.rows.slice(0, 134)));
  assert.deepEqual(exam.trial, pressure.probe.checks[0].trial);
  assert.equal(exam.trial.before, step.ref);
  assert.equal(exam.trial.executed, 'ACTION' + step.action);
  assert.equal(review.chosen, full ? 'undo' : 'route');
  assert.deepEqual(review.recovery, exam.analysis);
  assert.equal(review.comparison.keepCost, 23);
  assert.equal(review.comparison.projected, 1);
  assert.equal(review.comparison.undoCost, full ? 1 : null);
  if (full) {
    assert.equal(restoration.stage, 'recover');
    assert.equal(exam.trial.after, restoration.at.observed);
    assert.equal(t.rows[134].action, 'undo');
    assert.equal(t.rows[135].ref, restoration.at.restored);
    assert.ok(exam.analysis.sources.every((s) => t.rows[135].evidence.includes(s)));
  } else {
    assert.ok(!restoration);
    assert.equal(t.rows[134].pressure, 'move');
    assert.deepEqual(physical(t.rows), physical(pressure.C24.rows));
    assert.equal(t.rows[156].reason, 'pressure_placement_2_2_open_verified');
  }
  experimental.push({
    variant,
    counts: t.counts,
    credits: t.credit,
    chosen: review.chosen,
    comparison: review.comparison,
  });
}
const summary = { revision, changes, overview, outcomes, experimental };
if (process.argv.includes('--save')) {
  for (const [name, data] of [
    ['parcours', parcours],
    ['comparaison', summary],
  ])
    writeFileSync(here(name + '.json'), JSON.stringify(data, null, 2) + '\n');
} else {
  assert.deepEqual(parcours, read('parcours'));
  assert.deepEqual(summary, read('comparaison'));
}
const late = read('reprise'),
  seen = cases();
assert.equal(late.revision, 'e2841b4a6dc00db711835faea1e9c657585527c3');
assert.equal(late.result.count, 18);
assert.equal(late.result.credits, 6);
const normal = cards.find((x) => x.condition === 'ordinary' && x.result.code === 'RSRV');
assert.deepEqual(
  late.result.steps.map((s) => [s.at, command(s), s.index]),
  normal.result.steps.map((s) => [s.at, command(s), s.index]),
);
for (const row of late.review) proof(row, 'ordinary');
const changed = normal.review.filter((q) => !q.analysis.transferable);
assert.equal(changed.length, 1);
const revised = late.review.find((r) => r.trial.before === changed[0].trial.before);
assert.deepEqual(revised.analysis.sources, [revised.trial.before, revised.trial.after]);
const step = late.result.steps.find((s) => s.at === revised.trial.before);
assert.equal(step.index, 1);
assert.equal(step.level, 5);
const { choice, ...costs } = step.review;
assert.equal(choice, 'continue');
assert.deepEqual(costs, seen[0].price);
assert.equal(costs.undoCost, 4);
console.log(overview);
for (const variant of ['probe', 'C17', 'C24', 'opposite'])
  console.log(
    variant,
    outcomes.filter((t) => t[variant].won).length,
    outcomes.reduce((n, t) => n + t[variant].count, 0),
  );
