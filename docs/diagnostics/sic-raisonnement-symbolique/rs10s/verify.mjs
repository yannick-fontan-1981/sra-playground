import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const get = (n) => readFileSync(new URL(n, import.meta.url));
const pack = (n) => JSON.parse(gunzipSync(get(n + '.json.gz')));
registerHooks({
  load(url, ctx, next) {
    const m = next(url, ctx);
    if (!url.endsWith('/sic/expected-coherences.ts')) return m;
    const s = String(m.source),
      anchor = 'if (!rule.needs.every';
    assert.equal(s.split(anchor).length, 2);
    return { ...m, source: s.replace(anchor, 'if(globalThis.removeRS===rule.id)continue;' + anchor) };
  },
});

const { captureChoiceRationale } = await import('../../../../src/sic/choice-rationale.ts');
const { renderSentence } = await import('../../../../src/sic/reasoning-english.ts');

const masked = async (id, operation) => {
  globalThis.removeRS = id;
  try {
    return await operation();
  } finally {
    globalThis.removeRS = undefined;
  }
};

const all = pack('temoins'),
  summary = JSON.parse(get('parcours.json'));

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const report = [];
const { createSicObservedRailTransfers, readRailReturnBoard } = await import(
  '../../../../src/sic/observed-rail-transfers.ts'
);
const { railFinding } = await import('../../../../src/sic/choice-rail-return.ts');
const { measureNativeObservation, publicFrameHash } = await import(
  '../../../../src/logos-engine/v6-native-observer.ts'
);

const { continuityObservation, requireRecordedTrajectory } = await import(
  '../../../../scripts/sic-continuity-contract.mjs'
);
const baseline = pack('../rs10r/temoins');

const copy = (x) => JSON.parse(JSON.stringify(x));

const obsFor = async (t, rows) => {
  const { scope, revision, epoch } = continuityObservation(t.ref);
  const o = await measureNativeObservation(
    {
      level: epoch,
      levels_completed: epoch - 1,
      frame_rows: rows,
      frame_hash: await publicFrameHash(rows),
      state: 'NOT_FINISHED',
      available_action_refs: ['ACTION6'],
      palette: [],
    },
    revision,
    scope,
  );
  assert.equal(o.observation_ref, t.ref);
  return o;
};

const revised = ['144d98c57a60f70287586ca774f7a164a9b4a95f', '67b59739dd274c281a1d8eaff7ba1f25734103bb'];
const oldRows = JSON.parse(get('../rs10r/parcours.json'));
assert.equal(all.length, 4);
for (const [j, r] of all.entries()) {
  const row = summary[j],
    { records, frames, choices, phases } = r;
  const prev = baseline.find((x) => x.code === r.code && x.name === r.name);
  assert.equal(r.code, 'GARE');
  assert.equal(row.name, r.name);
  assert.equal(row.revision, revised[+(j > 1)]);
  assert.equal(records.length, row.actions);
  assert.ok(row.levels.every((l) => l.actions <= l.limit && l.ms <= l.cap));
  assert.equal(row.credits, 6);
  assert.equal(row.reason, 'target_levels_completed');
  requireRecordedTrajectory(r.code, records);
  const family = createSicObservedRailTransfers();
  const reduced = (t) => [
    t.level,
    t.family,
    t.data,
    t.ref.slice(-16),
    t.actual.outcome.observation_ref.slice(-16),
  ];
  if (prev) {
    const n = r.name === 'native' ? records.length : 15;
    assert.deepEqual(records.slice(0, n).map(reduced), prev.records.slice(0, n).map(reduced));
    if (r.name === 'native') assert.equal(row.trace, oldRows.find((a) => a.name === r.name).trace);
    else assert.notEqual(records[n].family, prev.records[n].family);
  }
  const turns = [],
    exchanges = [],
    returns = [],
    evidence = [];
  const look = async (i) => obsFor(records[i], frames[i]);
  for (const [i, t] of records.entries()) {
    const first = frames[i],
      a = choices.find((x) => x.at === t.ref);
    if (!a) {
      assert.ok(t.level <= 2);
      if (records[i + 1].level !== t.level) {
        const before = await look(i),
          after = await look(i + 1);
        family.observePublicOutcome(before, after, { action_ref: 'ACTION6', data: t.data }, first);
        const w = family.state().witness;
        assert.equal(w.wins, t.level);
        assert.equal(w.lesson.before, t.ref);
        assert.equal(w.lesson.after, after.observation_ref);
      }
      continue;
    }
    assert.equal(t.family, family.id);
    const before = await look(i),
      final = !records[i + 1],
      second = frames[i + 1] ?? a.frames.at(-1);
    const after = final
      ? {
          ...(await obsFor({ ref: t.actual.outcome.observation_ref }, second)),
          levels_completed: t.level,
          state: 'WIN',
        }
      : await look(i + 1);
    const limit =
      row.levels[t.level - 1].limit - records.slice(0, i).filter((u) => u.level === t.level).length;
    const cached = structuredClone(family.state());
    const p = await family.propose(before, first, [], limit);
    assert.deepEqual(p.actions[0].data, t.data);
    for (const k of [
      'contact',
      'grid',
      'move',
      'phasePlan',
      'reciprocal',
      'responseTests',
      'roleProof',
      'responseChoice',
    ])
      assert.deepEqual(copy(p)[k], a[k]);
    const phase = phases.find((e) => e.at === t.ref);
    assert.deepEqual(phase.rules, p.phasePlan.steps[0].rules);
    assert.ok(phase.rules.includes('C05'));
    const d = p.steps[0].resolutionExplanation;
    assert.deepEqual(copy(d.choice), a.choice);
    assert.deepEqual(copy(d.boardFocus), a.focus);
    const target = p.sicSituationCard.target;
    assert.ok(
      target[0] <= t.data.x && target[1] <= t.data.y && target[2] >= t.data.x && target[3] >= t.data.y,
    );
    const q = captureChoiceRationale(d.choice, {
      observationRef: t.ref,
      level: t.level,
      sequence: i,
      stepIndex: 0,
    });
    assert.ok(q);
    const alt = async (key) => {
      const other = createSicObservedRailTransfers(),
        v = structuredClone(cached);
      if (key === 'source')
        v.witness.evidence = v.witness.evidence.filter((s) => s !== v.witness.lesson.before);
      if (key === 'mark') v.witness.lesson.appearance.mark = 'incompatible';
      if (key === 'relation')
        v.witness.lesson.rule.needs.push({
          source: v.witness.lesson.before,
          pattern: ['anotherRelation', '?0'],
        });
      if (key === 'exchange') v.exchange = null;
      other.restore(v);
      return masked(key, () => other.propose(before, first, [], limit));
    };
    assert.ok(!(await alt('C05')));
    assert.ok((await family.before(p, 0, {}, before)).admitted);
    const actual = family.after(p, 0, before, after, first, second);
    assert.equal(actual.matched, true);
    const got = await family.record(before, after, p.actions[0], first, second, p, 0, a.frames ?? []);
    const info = got.resolutionObservation;
    assert.deepEqual(copy(info), a.observed);
    assert.equal(info.confirmed, true);
    const won = info.officialCompleted;
    const direction = {
      command: 6,
      clickPosition: [t.data.x, t.data.y],
      nativeCheck: {
        matched: true,
        family: family.id,
        observationRef: info.afterObservationRef,
        observationFacts: info,
      },
    };
    const finding = railFinding(direction, q, won, { before: first, after: second, frames: a.frames });
    assert.ok(finding);
    const swapped = railFinding({ ...direction, clickPosition: [t.data.x + 1, t.data.y] }, q, won, {
      before: first,
      after: second,
      frames: a.frames,
    });
    assert.equal(swapped, undefined);
    if (won) returns.push({ order: t.order, frame: info.frameIndex });
    const test = t.level !== records[i - 1].level;
    assert.equal(!!a.roleProof, test);
    if (test) {
      assert.deepEqual(a.roleProof, [records[i - 1].ref, t.ref]);
      assert.ok(a.roleProof.every((s) => phase.proof.includes(s) && q.evidence.includes(s)));
      assert.ok(!family.state().witness.pending);
      for (const k of ['C01', 'C24', 'mark', 'source', 'relation']) assert.ok(!(await alt(k)));
      turns.push({
        order: t.order,
        level: t.level,
        prior: records[i - 1].order,
        control: t.data,
        columns: !!a.grid.columns,
        links: a.contact.path.length,
        claim: renderSentence(q.clause),
        finding: renderSentence(finding),
      });
    }
    if (phase.rules.includes('C16')) {
      assert.ok(phase.rules.includes('C13'));
      const without = {};
      for (const key of ['C16', 'C13', 'exchange']) {
        const other = await alt(key);
        assert.ok(other);
        if (key === 'C13') assert.equal(other.responseChoice.selected.distinguishes, 0);
        else assert.equal(other.responseTests.length, 0);
        without[key] = !same(p.actions, other.actions);
      }
      const attempts = info.reactions;
      assert.ok(attempts?.every((r) => r.result === 'conditional-only' && r.review.observed === 'transfer'));
      const changed = await familyPreview(p, before, after, first, second, a.frames, cached);
      assert.ok(changed.every((r) => r.result === 'unknown' || r.result === 'independent-only'));
      exchanges.push({
        order: t.order,
        level: t.level,
        origin: records.find((t) => t.ref === phase.origin).order,
        tied: p.responseChoice.options.length,
        selected: p.responseChoice.selected.input,
        observed: attempts.map((r) => r.result),
        removal: without,
        masked: changed.map((r) => r.result),
      });
    }
    evidence.push(t.order);
  }
  assert.equal(evidence.length, choices.length);
  assert.equal(returns.length, 4);
  assert.equal(turns.length, 4);
  report.push({ name: r.name, checked: evidence.length, turns, exchanges, returns });
}
async function familyPreview(p, before, after, first, second, frames, state) {
  const alt = createSicObservedRailTransfers();
  alt.restore(state);
  const change = second.map((line) => line.map(() => 0));
  const result = await alt.record(before, after, p.actions[0], first, change, p, 0, frames ?? []);
  return result.resolutionObservation.reactions;
}
const sample = all[0].frames[6],
  swapped = sample[0].map((_, i) => sample.map((r) => r[i]));
const joined = sample.map((r, i) => [...r, ...swapped[i]]);
const normal = readRailReturnBoard(sample).grid;
assert.ok(readRailReturnBoard(joined, normal));
const offset = (normal.y + sample[0].length) % normal.pitch;
assert.ok(readRailReturnBoard(joined, { ...normal, y: offset, columns: true }));
assert.equal(readRailReturnBoard(joined), null);
for (const r of report) {
  assert.ok(
    r.exchanges.every(
      (e) =>
        e.tied === 1 && Object.values(e.removal).every((v) => !v) && e.masked.every((m) => m === 'unknown'),
    ),
  );
}
assert.deepEqual(report, JSON.parse(get('ablation.json')));
console.log(report.map((r) => [r.name, r.checked, r.turns.length, r.exchanges.length, r.returns.length]));
