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
const { createSicFramedReception } = await import('../../../../src/sic/framed-reception.ts');
const { measureNativeObservation, publicFrameHash } = await import(
  '../../../../src/logos-engine/v6-native-observer.ts'
);

const { continuityObservation, requireRecordedTrajectory } = await import(
  '../../../../scripts/sic-continuity-contract.mjs'
);
const baseline = pack('../rs10q/temoins');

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

const { compareReach } = await import('../../../../src/sic/inner-voice-control-reach.ts');
const { issuedConsensus } = await import('../../../../src/sic/inner-voice-continuations.ts');
const { observedCommandKey } = await import('../../../../src/sic/observed-command-frontier.ts');
assert.equal(all.length, 4);
for (const [j, r] of all.entries()) {
  const row = summary[j],
    transposed = r.name === 'transpose';
  const { records, frames, reception: s, phases, probes } = r;
  const prev = baseline.find((x) => x.code === r.code && x.name === r.name);
  assert.equal(r.code, 'GARE');
  assert.equal(row.name, r.name);
  assert.equal(row.revision, 'f91301c5a54becdb31fc4f616cd5aca9bb15654a');
  assert.equal(records.length, row.actions);
  assert.ok(row.levels.every((l) => l.actions <= l.limit && l.ms <= l.cap));
  assert.equal(row.credits, transposed ? 2 : 6);
  assert.equal(row.reason, transposed ? 'level_action_budget' : 'target_levels_completed');
  requireRecordedTrajectory(r.code, records);
  const reader = createSicFramedReception();
  let split = null;
  if (prev) {
    for (const [i, t] of records.entries()) {
      const old = prev.records[i];
      assert.equal(old.ref.slice(-16), t.ref.slice(-16));
      assert.equal(old.family, t.family);
      if (same(old.data, t.data)) continue;
      split = t.order;
      assert.deepEqual(s.find((x) => x.at === t.ref).previous.action.data, old.data);
      break;
    }
    assert.equal(split, { native: 8, mirror: 1, vertical: 2 }[r.name]);
  } else assert.ok(transposed);
  const evidence = [],
    uses = [];
  for (const item of s) {
    const i = records.findIndex((t) => t.ref === item.at),
      t = records[i];
    const first = frames[i],
      second = frames[i + 1];
    const before = await obsFor(t, first),
      after = await obsFor(records[i + 1], second);
    const remaining =
      row.levels[t.level - 1].limit - records.slice(0, i).filter((u) => u.level === t.level).length;
    const p = await reader.propose(before, first, [], remaining);
    assert.equal(t.family, reader.id);
    assert.deepEqual(p.actions[0].data, t.data);
    assert.deepEqual(copy(p.offer), item.offer);
    assert.deepEqual(copy(p.local), item.local);
    const choice = p.steps[0].resolutionExplanation.choice;
    assert.deepEqual(choice, item.choice);
    assert.ok(
      captureChoiceRationale(choice, { observationRef: t.ref, level: t.level, sequence: i, stepIndex: 0 }),
    );
    assert.ok((await reader.before(p, 0, { frame_hash: before.frame_hash }, before)).admitted);
    const receipt = phases.find((x) => x.at === t.ref);
    assert.deepEqual(p.phasePlan, item.phase);
    const original = item.previous.action,
      change = !same(original, p.actions[0]);
    const a = probes.find((x) => x.at === t.ref);
    if (!a) assert.equal(change, false);
    if (item.phase && !a) {
      assert.deepEqual(receipt.rules, ['C01', 'C24']);
      const facts = item.offer.facts;
      assert.equal(facts.analogy_hypotheses.length, 1);
      const claim = facts.analogy_hypotheses[0].observed_claim,
        origin = item.local.origins[claim];
      const action = records.find((t) => t.ref === origin.before);
      assert.equal(action.actual.outcome.observation_ref, origin.after);
      assert.equal(action.level, t.level);
      assert.ok(action.order < t.order);
      assert.equal(
        item.local.receipts.find((q) => q.source_claim_ref === claim).mask_digest,
        facts.framed_reception_locus_mask_digest,
      );
      assert.ok(
        [origin.before, origin.after].every(
          (ref) => receipt.proof.includes(ref) && choice.evidence.includes(ref),
        ),
      );
      if (item.return.receipt)
        assert.equal(item.return.receipt.mask_digest, facts.framed_reception_locus_mask_digest);
      else assert.ok(item.return.witness && item.return.animation);
      uses.push({
        order: t.order,
        origin: action.order,
        return: item.return.receipt ? 'measured' : 'animation',
      });
    }
    const result = await reader.record(
      before,
      after,
      p.actions[0],
      first,
      second,
      p,
      0,
      item.return?.animation ?? [],
    );
    if (item.return?.witness) assert.deepEqual(result.resolutionCompletion, item.return.witness);
    if (item.return?.receipt)
      assert.equal(result.resolutionObservation.claim, item.return.receipt.source_claim_ref);
    if (!a) continue;
    const { test, actual } = a;
    assert.deepEqual(receipt.rules, ['C13', 'C15']);
    assert.deepEqual(copy(p.reach), test);
    assert.deepEqual(result.events, [{ kind: 'sic_control_response', ...actual }]);
    assert.equal(test.original, observedCommandKey(original));
    assert.equal(test.selected, observedCommandKey(p.actions[0]));
    assert.ok(issuedConsensus(p.viability, t.ref, test.selected));
    assert.ok(test.refs.every((ref) => receipt.proof.includes(ref) && choice.evidence.includes(ref)));
    assert.deepEqual(test.prediction.readings, [[0], [1]]);
    assert.equal(test.prediction.contrast.rule, 'C13');
    assert.equal(actual.withinExtent, true);
    assert.equal(actual.after, after.observation_ref);
    assert.deepEqual(actual.models, [1]);
    assert.ok(actual.distance > 0);
    assert.equal(choice.facts.extent, test.probe.reach);
    const counter = {};
    for (const id of ['C13', 'C15', 'last', 'refuted']) {
      const alt = createSicFramedReception(),
        local = structuredClone(item.local);
      if (id === 'refuted') local.extentRefuted = t.ref;
      alt.restore({ state: local });
      const q = await masked(id, () => alt.propose(before, first, [], id === 'last' ? 1 : remaining));
      assert.ok(!q?.reach);
      assert.deepEqual(q?.actions[0], original);
      counter[id] = change;
    }
    const blind = compareReach(
      t.ref,
      test.alternatives.map((t) => t.probe),
      [],
      remaining,
    );
    const extentOnly = test.alternatives.filter((x) => x.probe.reach === test.probe.reach);
    assert.equal(blind?.selected, extentOnly.length > 1 ? undefined : test.selected);
    const infoOnly = test.alternatives.filter((x) => x.follow && x.prediction.contrast);
    evidence.push({
      order: t.order,
      level: t.level,
      candidates: test.alternatives.length,
      measured: test.refs.map((ref) => records.find((t) => t.actual.outcome.observation_ref === ref).order),
      original: test.original,
      selected: test.selected,
      reach: test.probe.reach,
      distance: actual.distance,
      infoOnly: infoOnly.length,
      extentOnly: extentOnly.length,
      changed: counter,
      words: renderSentence(choice.clause),
    });
  }
  assert.equal(probes.length, evidence.length);
  assert.equal(uses.length, 6);
  report.push({ name: r.name, split, compared: s.length, evidence, uses });
}
assert.deepEqual(report, JSON.parse(get('ablation.json')));
console.log(
  'Comparable control probes and observations checked',
  report.map((r) => [r.name, r.compared, r.evidence.length, r.evidence.filter((e) => e.changed.C13).length]),
);
