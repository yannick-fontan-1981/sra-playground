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

const { sourceRevision } = await import('../rs10g/controle.mjs');
const { portSignature, locateDisplays, observeLinks, fieldState, reading } = await import(
  '../../../../src/sic/linked-displays.ts'
);
const { separationOutcome, acceptMeasurement } = await import('../../../../src/sic/expected-coherence.ts');
const { studyPort, measurePort, bindAccess, avoidRepeat, updatePortResults } = await import(
  '../../../../src/sic/inner-voice-port-evidence.ts'
);
const { chooseReading } = await import('../../../../src/sic/inner-voice-readings.ts');
const all = unpack('temoins'),
  old = unpack('../rs10k/temoins'),
  summary = json('parcours');
let transfers = 0,
  against = 0,
  roleCount = 0,
  roots = 0,
  verdicts = 0;
const no = (id, run) => {
  globalThis.removeRS = id;
  try {
    return run();
  } finally {
    globalThis.removeRS = undefined;
  }
};
for (const [j, x] of all.entries()) {
  const s = summary[j];
  assert.equal(s.mode, x.mode);
  assert.equal(s.revision, 'cb49ec3e6c4cff9eefcaee942cf0ae2f18abb020');
  assert.equal(s.credit, 6);
  assert.ok(s.levels.every((l) => l.won && l.limit === 150 && l.actions <= l.limit && l.ms <= l.cap));
  assert.equal(
    s.levels.reduce((n, l) => n + l.actions, 0),
    s.actions,
  );
  for (const rows of [x.frames, x.tickets, x.returns, x.decisions, x.phases])
    assert.equal(rows.length, s.actions);
  let reports = [],
    sceneLayout,
    latest,
    excluded = new Map();
  for (const [i, d] of x.decisions.entries()) {
    const t = x.tickets[i],
      r = x.returns[i],
      frame = x.frames[i],
      at = d.at;
    if (i) assert.equal(x.tickets[i - 1].after, t.ref);
    assert.ok(t.digest && t.index === 0 && t.action === 'ACTION6' && t.family === 'sic_measure_and_match');
    assert.equal(await publicFrameHash(frame), at.slice(-16));
    assert.equal(t.ref, at);
    assert.equal(t.start, sourceRevision(at));
    assert.deepEqual(t.click, d.action.data);
    assert.equal(d.proof.source, at);
    assert.equal(r.at, at);
    assert.ok(d.evidence.every((ref) => x.tickets.some((o) => o.ref === ref && o.start <= t.start)));
    const beginning = !i || x.tickets[i - 1].level !== t.level;
    if (beginning) {
      reports = [];
      excluded.clear();
      sceneLayout = locateDisplays(frame);
    }
    const scene = observeLinks(frame, sceneLayout);
    const { trial: q } = d;
    const ports = scene.links.map((l) => ({
      input: l.control,
      site: l.source,
      mark: portSignature(frame, sceneLayout, l.control),
    }));
    const context = JSON.stringify([scene.links, scene.requests, q.known.map((f) => f.source)]);
    const tried = excluded.get(context) ?? new Set();
    const select = (first) =>
      chooseReading(
        at,
        {
          ...scene,
          links: [
            ...scene.links.filter((l) => l.control === first),
            ...scene.links.filter((l) => l.control !== first),
          ],
        },
        q.known,
        tried,
      );
    const cites = (trial) => {
      assert.ok(
        d.evidence.includes(trial.before) &&
          d.evidence.includes(trial.after) &&
          d.primary.includes(trial.after),
      );
      assert.ok(t.requested.includes('C24'));
    };
    if (d.prior) {
      assert.ok(
        beginning &&
          !q.known.length &&
          t.calls['inner-voice-proof-transfer.transferProof'] &&
          t.requested.includes('C01'),
      );
      assert.ok(!['without-transfer', 'without-both'].includes(s.mask));
      assert.deepEqual(d.prior, latest);
      const recall = (root) => bindAccess(d.prior, at, ports, root);
      assert.equal(recall(), q.control);
      cites(d.prior);
      for (const root of [d.prior.before, d.prior.after]) {
        assert.equal(recall(root), undefined);
        roots++;
      }
      for (const id of ['C01', 'C24']) assert.equal(no(id, recall), undefined);
      transfers++;
    }
    if (d.preference) {
      assert.ok(!['without-preference', 'without-both'].includes(s.mask));
      const priorChoice = select().trial;
      const negative = d.preference.against;
      assert.equal(priorChoice.control, negative.input);
      assert.equal(negative.verified, false);
      cites(negative);
      assert.ok(!d.why.includes('equally informative'));
      const gain = priorChoice.alternatives.find((k) => k.control === priorChoice.control).gain;
      const eligible = priorChoice.alternatives.filter((k) => k.gain === gain).map((k) => k.control);
      const challenge = (root) =>
        avoidRepeat(
          at,
          ports,
          reports,
          priorChoice.control,
          priorChoice.kind === 'measure' ? 'reading' : 'separation',
          eligible,
          root,
        );
      assert.deepEqual(challenge(), d.preference);
      assert.equal(d.preference.alternative, q.control);
      assert.notEqual(q.control, priorChoice.control);
      for (const root of [negative.before, negative.after]) {
        assert.equal(challenge(root), undefined);
        roots++;
      }
      assert.equal(no('C24', challenge), undefined);
      against++;
    }
    assert.deepEqual(select(d.prior || d.preference ? q.control : undefined).trial, q);
    tried.add(q.control);
    excluded.set(context, tried);
    if (q.kind === 'reply') {
      assert.ok(!d.study && ['credit', 'next_request'].includes(r.status));
      continue;
    }
    const next = x.frames[i + 1],
      future = observeLinks(next, sceneLayout);
    const study = studyPort(at, ports, q.control, q.kind === 'measure');
    assert.deepEqual(d.study, study);
    const assessment = x.assessments.find((u) => u.source === at);
    assert.ok(assessment && t.checks['inner-voice-refutations.adjudicate']);
    const split = separationOutcome(scene, future);
    if (q.kind === 'measure') {
      const first = fieldState(frame, sceneLayout),
        second = fieldState(next, sceneLayout);
      const touched = scene.sources.filter(
        (site, k) =>
          first[k] !== second[k] && (!future.choices.length || !q.known.some((f) => f.source === site)),
      );
      const receipt = acceptMeasurement(q.known, q.source, touched, reading(next, sceneLayout), at, t.after);
      assert.equal(receipt.status, r.status);
      assert.equal(r.review.acquired, r.status === 'confirmed');
    }
    const measured = () =>
      measurePort(study, t.after, {
        reading: r.review.acquired,
        separation: split === 'confirmed' ? true : split === 'contradicted' ? false : null,
      });
    const { reports: results, role } = measured();
    assert.deepEqual(results, assessment.reports);
    assert.deepEqual(role, assessment.role);
    reports = updatePortResults(reports, results);
    verdicts += results.length;
    if (role) {
      assert.ok(t.observed.includes('C11') && t.checks['inner-voice-role-transfer.learnRole']);
      const without = no('C11', measured);
      assert.deepEqual(without.reports, results);
      assert.equal(without.role, undefined);
      latest = role;
      roleCount++;
    } else if (!q.known.length && split === 'contradicted' && latest?.signature === study.port.mark)
      latest = undefined;
  }
}
const diff = (a, b) => {
  const k = a.tickets.findIndex((t, i) => JSON.stringify(t.click) !== JSON.stringify(b.tickets[i]?.click));
  if (k === -1) {
    assert.equal(a.tickets.length, b.tickets.length);
    assert.deepEqual(a.frames, b.frames);
    return null;
  }
  assert.deepEqual(a.frames.slice(0, k + 1), b.frames.slice(0, k + 1));
  return k + 1;
};
const [ordinary, noContest, noTransfer, neither, mirror, transpose, mirrorNoContest, mirrorNoTransfer] = all;
const first = [
  diff(ordinary, old[0]),
  diff(ordinary, noContest),
  diff(ordinary, noTransfer),
  diff(ordinary, neither),
  diff(mirror, old[2]),
  diff(transpose, old[1]),
  diff(mirror, mirrorNoContest),
  diff(mirror, mirrorNoTransfer),
];
assert.equal(diff(noContest, old[0]), null);
assert.deepEqual(first, [18, 18, 9, 9, 2, 18, 2, 6]);
assert.deepEqual(
  summary.map((s) => s.actions),
  [26, 28, 29, 33, 27, 26, 30, 29],
);
assert.deepEqual([verdicts, roleCount, transfers, against, roots], [186, 48, 25, 15, 80]);
assert.equal(diff(mirrorNoContest, old[2]), null);
assert.deepEqual(
  summary.map((s) => s.roles),
  all.map((x) => x.assessments.filter((a) => a.role).length),
);
assert.deepEqual(
  summary.map((s) => s.judgements),
  all.map((x) => x.assessments.reduce((n, a) => n + a.reports.length, 0)),
);
assert.deepEqual(
  summary.map((s) => s.memory),
  all.map((x) =>
    x.decisions
      .filter((d) => d.prior)
      .map((d) => ({ order: sourceRevision(d.at), role: sourceRevision(d.prior.before) })),
  ),
);
assert.deepEqual(
  summary.map((s) => s.preferences),
  all.map((x) =>
    x.decisions
      .filter((d) => d.preference)
      .map((d) => ({
        order: sourceRevision(d.at),
        effect: d.preference.against.property,
        trial: sourceRevision(d.preference.against.before),
      })),
  ),
);
assert.deepEqual(
  summary[0].memory.map((r) => [r.order, r.role]),
  [
    [5, 1],
    [9, 5],
    [13, 9],
    [17, 13],
    [22, 17],
  ],
);
assert.deepEqual(
  summary[0].preferences.map((r) => [r.order, r.effect, r.trial]),
  [
    [18, 'reading', 17],
    [19, 'reading', 17],
  ],
);
assert.deepEqual(
  ordinary.returns.slice(16, 19).map((t) => [t.review.access, t.review.acquired]),
  [
    [true, false],
    [false, true],
    [null, true],
  ],
);
assert.deepEqual(
  transpose.returns.map((r) => r.status),
  ordinary.returns.map((r) => r.status),
);
assert.deepEqual(
  mirror.returns.slice(0, 3).map((r) => r.status),
  ['confirmed', 'access', 'confirmed'],
);
console.log({
  actions: summary.map((t) => t.actions),
  first,
  tickets: summary.reduce((n, x) => n + x.actions, 0),
  verdicts,
  roleCount,
  transfers,
  against,
  roots,
});
