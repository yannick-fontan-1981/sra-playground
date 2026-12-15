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

const { createSicLegendRecolor } = await import('../../../../src/sic/legend-recolor.ts');
const { captureChoiceRationale } = await import('../../../../src/sic/choice-rationale.ts');
const { renderSentence } = await import('../../../../src/sic/reasoning-english.ts');
const { checkPaletteReader, requirePalettePrefix } = await import(
  '../../../../scripts/sic-palette-continuity.mjs'
);
const masked = async (id, operation) => {
  globalThis.removeRS = id;
  try {
    return await operation();
  } finally {
    globalThis.removeRS = undefined;
  }
};

const all = pack('temoins'),
  summary = JSON.parse(get('parcours.json')),
  prior = JSON.parse(get('avant.json'));

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const report = [];
const { createSicFramedReception } = await import('../../../../src/sic/framed-reception.ts');
const { measureNativeObservation, publicFrameHash } = await import(
  '../../../../src/logos-engine/v6-native-observer.ts'
);
const { legendLayout } = await import('../../../../src/sic/legend-layout.ts');
const { continuityObservation, requireRecordedTrajectory } = await import(
  '../../../../scripts/sic-continuity-contract.mjs'
);
const baseline = pack('../rs10p/temoins');
const oldLevels = JSON.parse(get('../rs10p/parcours.json'));
const copy = (x) => JSON.parse(JSON.stringify(x));
const clicks = (ts) => ts.map((t) => [t.level, t.family, t.data.x, t.data.y]);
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
const count = (rows, key) => rows.filter((t) => t[key]).length;
async function palette(r, row) {
  const { records: ts, decisions, frames } = r;
  const variant = r.name === 'transpose',
    old = baseline.find((x) => x.name === (variant ? 'native' : r.name));
  const a = old.records;
  assert.equal(row.credits, 6);
  const cuts = requirePalettePrefix(r);
  assert.equal(ts.length, a.length);
  assert.deepEqual(
    clicks(ts),
    clicks(a).map(([l, f, x, y]) => [l, f, variant ? y : x, variant ? x : y]),
  );
  for (const [i, ref] of frames.entries()) {
    const orig = old.frames[i];
    assert.deepEqual(ref, variant ? orig[0].map((_, x) => orig.map((line) => (line[x] + 4) % 16)) : orig);
  }
  const switches = [],
    changed = [],
    questions = [],
    stops = [],
    texts = [];
  let grammar = 0;
  const continued = await checkPaletteReader(r, row.levels, {
    async proposed({ proposal: p, t, reader, before, first, remaining }) {
      const d = decisions.find((v) => v.at === t.ref);
      assert.deepEqual(p.phasePlan, d.phase);
      if (variant && p.local.count === 0) {
        assert.equal(legendLayout(first, before, false), null);
        assert.equal(await masked('C03', () => legendLayout(first, before, true)), null);
        const broken = structuredClone(before);
        const e = broken.entities.find((e) => p.local.scene.column.boxes.some((b) => same(b, e.bbox)));
        e.mask.pop();
        assert.equal(legendLayout(first, broken, true), null);
        questions.push(t.level);
      }
      const snapshot = reader.state();
      const trial = (code, invalid = false) => {
        const h = createSicLegendRecolor(),
          state = structuredClone(snapshot);
        if (invalid) state.lesson.appearance.mark += '.';
        h.restore(state);
        return masked(code, () => h.propose(before, first, [], remaining));
      };
      if (!p.transfer) return;
      const id = p.phasePlan.steps[0].rules.includes('C01') ? 'C01' : 'C20';
      const withdrawn = await trial(id),
        competing = await trial(id === 'C01' ? 'C20' : 'C01');
      assert.deepEqual(withdrawn.actions, p.actions.slice(0, 1));
      assert.deepEqual(competing.actions, p.actions);
      stops.push([id, t.order]);
      if (id === 'C01') {
        assert.equal((await trial('mark', true)).actions.length, 1);
        const target = d.steps[0].choice.facts,
          initial = decisions[0].steps[0].choice.facts;
        const mask = (f) =>
          f.regionCells.map(([x, y]) => [x - f.regionBounds[0], y - f.regionBounds[1]]).sort();
        assert.deepEqual(mask(target), mask(initial));
        assert.notEqual(target.target, initial.target);
        assert.equal(a[t.order - 1].length, 1);
        changed.push([t.order, initial.target, target.target]);
        assert.equal(p.actions.length, 2);
      }
    },
    returned({ t, i, proposal: p }) {
      const f = p.steps[t.index].resolutionExplanation.choice;
      assert.deepEqual(f, decisions.find((d) => d.at === t.origin).steps[t.index].choice);
      const captured = captureChoiceRationale(f, {
        observationRef: t.ref,
        sequence: i,
        level: t.level,
        stepIndex: t.index,
      });
      assert.ok(captured?.expected);
      const msg = renderSentence(captured.clause);
      assert.ok(msg.length > 24);
      grammar++;
      if (f.facts.roleBasis === 'C01' || (i === 0 && variant)) texts.push([t.order, msg]);
      assert.equal(!!f.facts.selectorColumn, variant);
      if (t.index !== a[i].index) switches.push(t.order);
    },
  });
  assert.deepEqual(questions, variant ? [1, 2, 3, 4, 5, 6] : []);
  assert.equal(stops.length, row.transfers);
  assert.equal(switches.length, variant ? 0 : 1);
  assert.equal(decisions.length, old.decisions.length - switches.length);
  assert.deepEqual(changed, variant ? [] : r.name === 'mirror' ? [[12, 12, 0]] : [[17, 12, 13]]);
  return {
    case: r.name,
    code: r.code,
    actions: ts.length,
    before: old.decisions.length,
    after: decisions.length,
    continued,
    cuts,
    transfers: stops.length,
    direct: changed,
    affectedTickets: switches,
    recognition: questions,
    grammar,
    texts,
  };
}
async function reception(r, row) {
  const { records, frames, reception: s, phases } = r;
  const normal = r.name === 'native';
  requireRecordedTrajectory(r.code, records);
  assert.equal(row.credits, normal ? 6 : 0);
  assert.equal(row.actions, normal ? 56 : 80);
  assert.equal(row.reason, normal ? 'target_levels_completed' : 'level_action_budget');
  if (normal)
    assert.deepEqual(
      records.map((t) => [t.level, t.family, t.ref.slice(-16), t.data]),
      prior.decisions.map((h) => [h.level, h.family, h.hash, h.data]),
    );
  assert.equal(s.length, normal ? 16 : 24);
  const evidence = [],
    observations = [];
  const reader = createSicFramedReception();
  for (const [i, t] of records.entries()) {
    if (i > s.length) break;
    observations.push(await obsFor(t, frames[i]));
  }
  for (const [i, item] of s.entries()) {
    const t = records[i];
    assert.equal(t.family, reader.id);
    const before = observations[i],
      after = observations[i + 1],
      first = frames[i],
      second = frames[i + 1];
    const remaining =
      row.levels[t.level - 1].limit - records.slice(0, i).filter((u) => u.level === t.level).length;
    const p = await reader.propose(before, first, [], remaining);
    assert.equal(item.at, t.ref);
    assert.deepEqual(p.actions[0], item.previous.action);
    assert.deepEqual(p.actions[0].data, t.data);
    assert.equal(p.sicSituationCard.strategy, item.previous.strategy);
    assert.deepEqual(copy(p.offer), item.offer);
    assert.deepEqual(copy(p.local), item.local);
    const choice = p.steps[0].resolutionExplanation.choice;
    assert.deepEqual(choice, item.choice);
    assert.ok(
      captureChoiceRationale(choice, { observationRef: t.ref, level: t.level, sequence: i, stepIndex: 0 }),
    );
    assert.ok((await reader.before(p, 0, { frame_hash: before.frame_hash }, before)).admitted);
    if (item.phase) {
      const receipt = phases.find((x) => x.at === t.ref);
      assert.deepEqual(p.phasePlan, item.phase);
      assert.deepEqual(receipt.rules, ['C01', 'C24']);
      const { facts: f } = item.offer;
      assert.equal(f.analogy_hypotheses.length, 1);
      const measured = item.previous.claims.map((h) =>
        item.local.receipts.find((u) => u.source_claim_ref === h.observed_claim),
      );
      const exact = measured.filter((m) => m.mask_digest === f.framed_reception_locus_mask_digest);
      assert.equal(exact.length, 1);
      const claim = exact[0].source_claim_ref;
      assert.equal(f.analogy_hypotheses[0].observed_claim, claim);
      const origin = item.local.origins[claim];
      const action = records.find((e) => e.ref === origin.before);
      assert.equal(action.actual.outcome.observation_ref, origin.after);
      assert.equal(origin.input, 'point/' + [action.data.x, action.data.y].join(','));
      assert.equal(action.level, t.level);
      assert.ok(action.order < t.order);
      assert.ok(
        [origin.before, origin.after].every(
          (ref) => receipt.proof.includes(ref) && choice.evidence.includes(ref),
        ),
      );
      assert.ok(choice.facts.support.some((s) => s.kind === 'motion'));
      assert.deepEqual(
        choice.facts.support.filter((s) => s.kind === 'reception').map((s) => s.claim),
        [claim],
      );
      const probe = async (key) => {
        const alt = createSicFramedReception(),
          local = structuredClone(item.local);
        if (key === 'origin') delete local.origins[claim];
        if (key === 'receipt') local.receipts = local.receipts.filter((u) => u.source_claim_ref !== claim);
        if (key === 'mark')
          local.receipts.find((u) => u.source_claim_ref === claim).mask_digest = 'different';
        if (key === 'other')
          local.receipts = local.receipts.filter(
            (u) =>
              !measured.some(
                (b) => b.source_claim_ref === u.source_claim_ref && b.source_claim_ref !== claim,
              ),
          );
        alt.restore({ state: local });
        return masked(key, () => alt.propose(before, first, [], remaining));
      };
      const counter = {};
      for (const id of ['C01', 'C24', 'origin', 'receipt', 'mark', 'other']) {
        const q = await probe(id);
        if (id === 'other') {
          assert.deepEqual(q?.actions, p.actions);
          assert.deepEqual(q?.phasePlan, p.phasePlan);
          continue;
        }
        assert.ok(!q?.offer.facts.analogy_hypotheses?.some((h) => h.observed_claim === claim));
        counter[id] = !q ? 'suspended' : same(q.actions, p.actions) ? 'same point' : 'other point';
      }
      const proof = item.return;
      if (proof.receipt) {
        assert.equal(proof.receipt.mask_digest, f.framed_reception_locus_mask_digest);
        assert.equal(proof.receipt.tracking_lineage_agrees, true);
      } else assert.ok(proof.witness && proof.animation);
      const result = proof.receipt ? 'measured' : 'animation';
      evidence.push({
        order: t.order,
        origin: action.order,
        claims: measured.length,
        excluded: measured.length - 1,
        result,
        counter,
      });
    }
    const animation = item.return?.animation ?? [];
    const result = await reader.record(before, after, p.actions[0], first, second, p, 0, animation);
    if (item.return?.witness) assert.deepEqual(result.resolutionCompletion, item.return.witness);
    if (item.return?.receipt)
      assert.equal(result.resolutionObservation.claim, item.return.receipt.source_claim_ref);
  }
  return {
    case: r.name,
    code: r.code,
    actions: records.length,
    credits: row.credits,
    earlierCompared: s.length,
    evidence,
  };
}
assert.equal(all.length, 6);
for (const [i, r] of all.entries()) {
  const row = summary[i];
  assert.equal(row.name, r.name);
  assert.equal(row.code, r.code);
  assert.equal(row.revision, '51c47473460a84ac27ddd579e25985759617abc7');
  assert.equal(r.records.length, row.actions);
  assert.ok(row.levels.every((l) => l.actions <= l.limit && l.ms <= l.cap));
  report.push(await (r.code === 'HOLE' ? palette(r, row) : reception(r, row)));
}
assert.deepEqual(report, JSON.parse(get('ablation.json')));
assert.ok(report.flatMap(entry => entry.evidence ?? []).every(e =>
  Object.values(e.counter).every(c => c === 'other point')));
console.log(JSON.stringify(report, null, 2));
