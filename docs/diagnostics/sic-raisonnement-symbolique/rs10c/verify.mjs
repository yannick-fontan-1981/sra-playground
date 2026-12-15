import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const here = (t) => new URL(t, import.meta.url);
const read = (t) => JSON.parse(readFileSync(here(t + '.json'), 'utf8'));
const check = registerHooks({
  load(url, c, n) {
    const m = n(url, c);
    if (!url.endsWith('/sic/inner-voice-lineage.ts')) return m;
    const marker = "!expectationFor('C24',";
    assert.equal(String(m.source).split(marker).length, 2);
    return { ...m, source: String(m.source).replace(marker, 'globalThis.noOrigin || ' + marker) };
  },
});
const { perturb } = await import('./perturbations.mjs');
const { recoverInference } = await import('../../../../src/sic/inner-voice-return.ts');
const { traceReadings } = await import('../../../../src/sic/inner-voice-lineage.ts');
check.deregister();
const earlier = read('avant'),
  current = await perturb();
for (const k of ['model', 'pressure', 'click']) assert.deepEqual(current[k], earlier[k]);
for (const k of ['stale', 'invalid'])
  for (const item in earlier[k]) {
    assert.equal(earlier[k][item], true);
    assert.equal(current[k][item], false);
  }
const { revision, cards, pressure } = JSON.parse(gunzipSync(readFileSync(here('observations.json.gz'))));
const ids = new Set(cards.map((x) => x.key));
assert.equal(ids.size, cards.length);
const hash = (r) => r.split(':frame:')[1];
let cuts = 0,
  uses = 0;
function checkTransfer(row, prior, successor, forget) {
  const { at, uses: inputs, trace } = row;
  assert.equal(at.restored, successor.ref);
  assert.notEqual(at.restored, prior);
  assert.equal(hash(at.restored), hash(prior));
  assert.notEqual(hash(at.restored), hash(at.observed));
  assert.equal(successor.index, 0);
  assert.deepEqual(trace, traceReadings(at.restored, inputs, forget ? at.observed : undefined));
  const refs = [...new Set(inputs.map((p) => p.source))];
  const lesson = { kind: 'relation', scope: at.scope, refs, verdict: 'confirmed' };
  if (forget) {
    assert.ok(trace.unresolved.length);
    assert.ok(!(successor.evidence ?? []).includes(at.observed));
    return;
  }
  uses++;
  assert.equal(trace.unresolved.length, 0);
  assert.ok(recoverInference(lesson, inputs, at));
  for (const ref of refs) {
    assert.ok(successor.evidence.includes(ref));
    assert.equal(recoverInference(lesson, inputs, at, ref), undefined);
    cuts++;
  }
  globalThis.noOrigin = true;
  try {
    assert.equal(recoverInference(lesson, inputs, at), undefined);
  } finally {
    delete globalThis.noOrigin;
  }
}

const receipts = [];
const baseline = [...read('../rs10a/parcours'), ...read('../rs09u/parcours')];
function ordinary(code, counts, commands, limit) {
  const ref = baseline.find((t) => t.code === code);
  assert.deepEqual(
    ref.current.levels.map((l) => l.actions),
    counts,
  );
  assert.deepEqual(ref.commands ?? ref.issued, commands);
  receipts.push({
    code,
    reference: ref.revision,
    revision,
    prior: { levels: ref.current.levels },
    current: { levels: counts.map((actions, i) => ({ level: i + 1, actions, limit, won: true })) },
    commands,
  });
}
const move = (t) => (t.undo ? 'undo' : 'ACTION6:' + t.xy.join(','));
const roomResults = [];
for (const row of cards) {
  const { result: t, trace, forget, cap } = row;
  const { code, config, steps } = t;
  assert.equal(steps.length, t.count);

  if (!config) {
    assert.equal(t.credits, 6);
    assert.equal(t.state, 'WIN');
    ordinary(
      code,
      Array.from({ length: t.credits }, (_, i) => steps.filter((t) => t.level === i + 1).length),
      steps.map(move),
      cap,
    );
    continue;
  }
  let j = 0;
  for (const [i, step] of steps.entries())
    if (step.undo) {
      const next = steps[i + 1],
        proof = trace[j++];
      if (!next) {
        assert.ok(forget);
        continue;
      }
      checkTransfer(proof, steps[i - 1].at, { ...next, ref: next.at }, forget);
      assert.equal(next.reused, !forget);
      assert.deepEqual(next.models, forget ? [0, 1] : [config[2]]);
    }
  assert.equal(j, trace.length);
  if (forget || !j) continue;
  const other = cards.find((q) => q.key === JSON.stringify([code, config, cap, true]));
  const pair = cards.find(
    (q) => q.key === JSON.stringify([code, [config[0], config[1], 1 - config[2], config[3]], cap, false]),
  );
  assert.ok(pair && other);
  const changed = steps.findIndex((s, i) => move(s) !== move(other.result.steps[i]));
  const first = steps.findIndex((s) => s.undo);
  assert.equal(first + 1, changed);
  assert.deepEqual(steps.slice(0, changed), other.result.steps.slice(0, changed));
  assert.deepEqual(trace[0].at, other.trace[0].at);
  assert.equal(pair.result.state, 'WIN');
  assert.equal(pair.trace.length, 0);
  assert.equal(t.state, 'WIN');
  assert.equal(j, 1);
  roomResults.push({
    code,
    config,
    cap,
    kept: t.count,
    without: other.result.count,
    state: other.result.state,
    opposite: pair.result.count,
    firstDifference: changed + 1,
  });
}
assert.equal(roomResults.length, 19);
assert.equal(cards.length, 59);
const expected = ['RLAI', 'RSRV', 'RSRV-replication'].flatMap((batch) => {
  const ref = read('../rs05f/' + batch);
  return ref.paired
    .filter((x) => x[9] === 1)
    .map((x) => ({ code: ref.code, config: x.slice(0, 4), cap: x[8] + 2, kept: x[8] }));
});
assert.deepEqual(
  roomResults.map(({ code, config, cap, kept }) => ({ code, config, cap, kept })),
  expected,
);

const cmd = (r) => (r.action === 6 ? [6, r.data.x, r.data.y] : r.action);
const key = (s) => (s.action === 6 ? 'ACTION6:' + s.data.x + ',' + s.data.y : 'ACTION' + s.action);
const { ordinary: direct, probe, forget } = pressure;
assert.equal(direct.credit, 2);
ordinary('SS10', direct.counts, direct.rows.map(key), 150);
for (const row of [probe, forget])
  assert.deepEqual(row.rows.slice(0, 73).map(cmd), direct.rows.slice(0, 73).map(cmd));
const previous = read('../rs05g/replays').final;
const L2 = (row) => row.rows.filter((x) => x.level === 2);
assert.deepEqual(L2(probe).map(cmd), previous.commands);
assert.equal(probe.credit, 2);
assert.deepEqual(L2(probe).slice(0, 62), L2(forget).slice(0, 62));
assert.equal(L2(probe)[62].pressure, 'select');
assert.equal(L2(probe)[63].pressure, 'exit');
assert.equal(L2(forget)[62].pressure, 'contrast');
for (const row of [probe, forget]) {
  const trials = L2(row);
  let j = 0;
  for (const [i, t] of trials.entries())
    if (t.action === 'undo') {
      const x = row.trace[j++],
        prior = trials[i - 1],
        step = trials[i + 1];
      assert.equal(t.receipt.before_observation_ref, x.at.observed);
      assert.equal(t.receipt.observation_ref, x.at.restored);
      assert.equal(prior.review.chosen, 'undo');
      assert.equal(prior.reason, 'pressure_contrast_1_1_closed_verified');
      if (!step) {
        assert.equal(row, forget);
        continue;
      }
      checkTransfer(x, prior.ref, step, row === forget);
      if (row === forget) assert.deepEqual(cmd(prior), cmd(step));
      else assert.ok(step.evidence.includes(x.at.restored));
    }
  assert.equal(j, row.trace.length);
}
assert.equal(forget.credit, 1);
assert.equal(forget.trace.length, 45);
assert.equal(uses, 20);
const brief = {
  revision,
  uses,
  cuts,
  roomResults,
  pressure: ['ordinary', 'probe', 'forget'].map((mode) => {
    const t = pressure[mode];
    return { mode, counts: t.counts, credits: t.credit, returns: t.trace.length };
  }),
};
if (process.argv.includes('--save')) {
  for (const [key, value] of [
    ['parcours', receipts],
    ['controle', brief],
  ])
    writeFileSync(here(key + '.json'), JSON.stringify(value, null, 2) + '\n');
} else {
  assert.deepEqual(read('parcours'), receipts);
  assert.deepEqual(read('controle'), brief);
}
console.log({
  uses,
  cuts,
  pairs: roomResults.length,
  retainedWins: roomResults.length,
  withdrawnWins: roomResults.filter((p) => p.state === 'WIN').length,
  pressure: brief.pressure,
});
