import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { gunzipSync } from 'node:zlib';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
const raw = (n) => readFileSync(new URL(n, import.meta.url)),
  json = (n) => JSON.parse(raw(n + '.json')),
  unpack = (n) => JSON.parse(gunzipSync(raw(n + '.json.gz')));
registerHooks({
  load(url, ctx, next) {
    const m = next(url, ctx);
    if (!url.endsWith('/sic/expected-coherences.ts')) return m;
    const s = String(m.source),
      anchor = 'if (!rule.needs.every';
    assert.equal(s.split(anchor).length, 2);
    return { ...m, source: s.replace(anchor, 'if(globalThis.removeRS===rule.id) continue;' + anchor) };
  },
});
const { parity } = await import('./parite.mjs');
const { sourceRevision } = await import('../rs10g/controle.mjs');
const { chooseReading } = await import('../../../../src/sic/inner-voice-readings.ts');
const { portSignature, locateDisplays } = await import('../../../../src/sic/linked-displays.ts');
const { cases } = unpack('decisions'),
  all = unpack('temoins'),
  summary = json('parcours');
const [ordinary, transpose, mirror, blind, withdraw] = all;
const points = {};
let roots = 0;
for (const [j, x] of all.entries()) {
  const s = summary[j];
  assert.equal(s.mode, x.mode);
  assert.equal(s.revision, '3e56743cd0a55b1068d3fe3feb5077c272fefc3e');
  assert.equal(s.actions, x.tickets.length);
  assert.equal(
    s.actions,
    s.levels.reduce((n, l) => n + l.actions, 0),
  );
  assert.equal(s.credit, s.levels.length);
  assert.ok(s.levels.every((l) => l.won && l.limit === 150 && l.actions <= l.limit && l.ms <= l.cap));
  assert.equal(x.tickets.length, x.frames.length);
  assert.equal(x.decisions.length, x.returns.length);
  for (const [i, t] of x.tickets.entries()) {
    if (i) assert.equal(x.tickets[i - 1].after, t.ref);
    assert.equal(await publicFrameHash(x.frames[i]), t.ref.slice(-16));
    assert.equal(t.index + t.start, sourceRevision(t.ref));
    assert.ok(t.digest && t.index >= 0 && t.index < 16);
  }
  for (const [i, d] of x.decisions.entries()) {
    const t = x.tickets.find((q) => q.ref === d.at);
    assert.equal(t.family, 'sic_measure_and_match');
    assert.deepEqual(d.action.data, t.click);
    assert.equal(t.action, 'ACTION6');
    assert.equal(t.index, 0);
    assert.equal(d.proof.source, d.at);
    assert.ok(d.evidence.every((ref) => x.tickets.some((u) => u.ref === ref && u.start <= t.start)));
    assert.ok(d.proof.origins.every((root) => d.evidence.includes(root.source)));
    const r = x.returns[i];
    assert.equal(r.at, d.at);
    if (d.trial.kind === 'reply') {
      assert.equal(d.proof.projection, undefined);
      assert.deepEqual(d.proof.rules, ['C24', 'C01']);
      assert.ok(['next_request', 'credit'].includes(r.status));
    } else {
      assert.ok(t.calls['inner-voice-experiment-comparison.predictExperiment'] > 0);
      assert.ok(t.checks['inner-voice-experiment-comparison.judgeExperiment'] > 0);
      assert.equal(r.review.acquired, r.status === 'confirmed');
      if (d.proof.correction) {
        assert.ok(t.calls['inner-voice-correction.forecastCorrection'] > 0);
        assert.ok(t.checks['inner-voice-correction.reviewCorrection'] > 0);
        assert.equal(r.review.update.matched, r.status === 'confirmed');
      }
    }
    if (d.proof.rules.length) {
      const ph = x.phases.find((u) => u.at === t.ref);
      assert.equal(ph.after, t.after);
      assert.deepEqual(ph.rules, d.proof.rules);
      assert.deepEqual(ph.proof, d.evidence);
      assert.ok(ph.rules.every((id) => t.requested.includes(id)));
    }
  }
}
for (const [i, c] of cases.entries()) {
  const current = ordinary.decisions[i];
  assert.deepEqual(c.trial, current.trial);
  assert.equal(c.source, current.at);
  assert.deepEqual(c.rows, ordinary.frames[i]);
  if (c.status) assert.equal(c.status, ordinary.returns[i].status);
  const scene = structuredClone(c.scene);
  if (c.prior) {
    const m = locateDisplays(c.rows);
    const matches = scene.links.filter((l) => portSignature(c.rows, m, l.control) === c.prior.signature);
    assert.equal(matches.length, 1);
    scene.links = [...matches, ...scene.links.filter((l) => !matches.includes(l))];
  }
  const decide = (root) => chooseReading(c.source, scene, c.trial.known, new Set(c.rejected), 'all', root);
  const candidate = decide();
  assert.deepEqual(candidate.trial, c.trial);
  assert.deepEqual(candidate.proof, current.proof);
  for (const id of current.proof.rules) {
    globalThis.removeRS = id;
    const dropped = decide();
    globalThis.removeRS = undefined;
    assert.equal(dropped, null);
    points[id] = (points[id] ?? 0) + 1;
  }
  for (const origin of current.proof.origins) {
    assert.equal(decide(origin.source), null);
    roots++;
  }
}
assert.deepEqual(points, { C13: 16, C24: 19, C10: 7, C27: 7, C01: 12 });
assert.deepEqual(
  summary.map((s) => s.actions),
  [28, 28, 30, 30, 10],
);
assert.deepEqual(
  summary[0].levels.map((l) => l.actions),
  json('avant').levels.map((l) => l.actions),
);
assert.deepEqual(
  summary[0].memory.map((r) => [r.order, r.role, r.contrast ?? null]),
  [
    [5, 1, null],
    [9, 5, null],
    [13, 9, null],
    [17, 13, null],
    [24, 17, 20],
  ],
);
assert.deepEqual(
  ordinary.returns.slice(16, 21).map((u) => [u.review.access, u.review.acquired]),
  [
    [true, false],
    [true, false],
    [false, true],
    [false, false],
    [null, true],
  ],
);
assert.deepEqual(ordinary.returns[19].review.update.lost, [ordinary.decisions[19].trial.source]);
assert.deepEqual(
  transpose.returns.map((t) => t.status),
  ordinary.returns.map((t) => t.status),
);
assert.deepEqual(
  mirror.returns.slice(0, 4).map((t) => t.status),
  ['confirmed', 'contradicted', 'access', 'confirmed'],
);
assert.equal(blind.decisions[1].trial.kind, 'reconfigure');
assert.equal(ordinary.decisions[1].trial.kind, 'measure');
assert.deepEqual(blind.frames.slice(0, 2), ordinary.frames.slice(0, 2));
assert.deepEqual(withdraw.frames.slice(0, 3), ordinary.frames.slice(0, 3));
assert.notDeepEqual(blind.tickets[1].click, ordinary.tickets[1].click);
assert.notDeepEqual(withdraw.tickets[2].click, ordinary.tickets[2].click);
assert.ok(withdraw.tickets.slice(2).every((t) => t.family === 'sic_public_input_exploration'));
console.log({ tickets: summary.reduce((n, s) => n + s.actions, 0), points, roots, parity: parity() });
