// Same decision primitives with another reader. Reuse archived SS15 and SS10
// forecasts. No backend, no command generation and no new level credit.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
import { exposureTest, reviewExposure } from '../../../../src/sic/inner-voice-exposure.ts';
import { groupFor, pressureTest, revisePressure } from '../../../../src/sic/pressure-hypotheses.ts';
const read = (name) => readFileSync(new URL(name, import.meta.url));
const report = [];
const { src, end, step } = JSON.parse(gunzipSync(read('../rs11b/SS15.observations.gz')));
for (const item of [src, end])
  assert.equal(await publicFrameHash(item.rows), item.o.observation_ref.split(':frame:').at(-1));
const q = {
  source: src.o.observation_ref,
  input: step.input,
  subject: String(step.from),
  origin: step.corner.corner.origin,
  reason: 'pivot/' + step.corner.corner.pivot,
  alternatives: step.forecasts.map((t) => ({ model: t.model, reply: t.outcome })),
};
const test = exposureTest(q);
const actual = [
  end.position.active,
  end.position.state.actors.join(','),
  end.position.state.loads.join(','),
].join('|');
const answer = (value) => reviewExposure(q, test, end.o.observation_ref, value);
assert.equal(answer(actual).unique, 'turn');
assert.equal(answer(null).unique, null);
assert.equal(answer(q.alternatives.find((t) => t.reply !== actual).reply).unique, 'ordinary');
assert.equal(exposureTest({ ...q, origin: '' }), undefined);
report.push({ game: 'SS15', level: src.o.level_epoch, subject: q.subject, observed: answer(actual).unique });
const state = (t) => ({ actors: [], loads: [], reflectors: [], supports: [], subjects: t.active });
// SS10 stores occupancy samples, not the pre-action reader. Compare the
// recorded preparations only. Do not attribute a new command to GSR.
const [ss10] = JSON.parse(read('../rs09u/parcours.json'));
const { roles, samples, effect } = ss10.judgments.at(-1);
const [zero, one, both] = samples;
let group = groupFor(roles, state(zero), false, zero.ref);
for (const [before, after] of [
  [zero, one],
  [one, both],
]) {
  const input = 'occupy/' + after.active.filter((n) => !before.active.includes(n)).join('/');
  const options = group.live.map((t) => ({
    model: t.id,
    reply: t.sites.filter((n) => after.active.includes(n)).length >= t.count ? 'open' : 'closed',
  }));
  const q = {
    source: before.ref,
    origin: zero.ref,
    input,
    subject: effect,
    reason: roles.join('/'),
    alternatives: options,
  };
  const test = exposureTest(q);
  if (test) {
    const answer = reviewExposure(q, test, after.ref, after.gate);
    assert.equal(answer.unique, null);
    const compatible = answer.answers.filter((t) => t.status === 'compatible').map((t) => t.model);
    group.live = group.live.filter((t) => compatible.includes(t.id));
  } else assert.ok(options.every((t) => t.reply === after.gate));
  assert.equal(group.live.length, 2);
  report.push({
    game: ss10.code,
    level: 2,
    preparation: input,
    contrast: !!test,
    retained: group.live.map((t) => t.id),
  });
}
for (const run of JSON.parse(read('../rs09u/parcours.json'))) {
  for (const level of new Set(run.changes.map((t) => t.level))) {
    const rows = run.changes.filter((t) => t.level === level);
    for (const cell of new Set(rows.flatMap((t) => t.groups.map((g) => g.cell)))) {
      const activeRows = rows.filter((r) => r.groups.some((g) => g.cell === cell));
      const { sites, initial } = activeRows[0].groups.find((g) => g.cell === cell);
      let current = initial;
      let group = groupFor(sites, state(initial), initial.gate === 'open', initial.ref);
      assert.ok(group);
      for (const row of activeRows) {
        const result = row.groups.find((g) => g.cell === cell)?.result;
        assert.ok(result);
        const command = { action: row.command, before: state(current), after: state(result) };
        const trial = pressureTest(group, cell, row.ref, command);
        assert.ok(trial);
        const inquiry = {
          source: row.ref,
          subject: String(cell),
          input: row.command,
          reason: 'support/' + sites.join('/'),
          origin: initial.ref,
          alternatives: trial.forecasts.map((t) => ({ model: t.model, reply: t.outcome })),
        };
        const test = exposureTest(inquiry);
        const distinguish = new Set(inquiry.alternatives.map((t) => t.reply)).size > 1;
        assert.equal(!!test, distinguish);
        if (test) {
          const response = reviewExposure(inquiry, test, result.ref, result.gate);
          assert.ok(response);
          const retained = response.answers.filter((x) => x.status === 'compatible').map((t) => t.model);
          report.push({ game: run.code, level, cell, active: result.active, retained });
        }
        const recorded = row.groups.find((g) => g.cell === cell);
        assert.deepEqual(
          trial.forecasts,
          [row.test, ...(row.test.peers ?? [])].find((t) => t.cell === cell).forecasts,
        );
        const next = revisePressure(group, trial, row.ref, result.ref, state(result), result.gate === 'open');
        assert.deepEqual(
          next.live.map((t) => t.id),
          recorded.live,
        );
        if (test) assert.deepEqual(report.at(-1).retained, recorded.live);
        else report.push({ game: run.code, level, cell, distinguish: false });
        group = next;
        current = result;
      }
    }
  }
}
console.log(JSON.stringify(report, null, 2));
