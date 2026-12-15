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
const history = prior.decisions;
assert.ok(history.length === 78 && history.every((h) => h.index === 0 && h.length === 1));
assert.deepEqual(
  all.map((r) => r.name),
  ['native', 'mirror', 'vertical'],
);
for (const [k, r] of all.entries()) {
  const row = summary[k],
    { records: ts, frames, decisions, outcomes, phases } = r;
  assert.equal(row.name, r.name);
  assert.equal(row.revision, 'c891f923672169667de5d1700e7adb5d2acb84cf');
  assert.equal(row.reason, 'target_levels_completed');
  assert.equal(row.credits, 6);
  assert.deepEqual(
    row.levels.map((l) => [l.limit, l.cap]),
    prior.levels.map((l) => [l.limit, l.cap]),
  );
  assert.ok(row.levels.every((l) => l.won && l.actions <= l.limit && l.ms <= l.cap));
  if (!k)
    assert.deepEqual(
      ts.map((t) => [t.level, t.family, t.ref.slice(-16), t.data]),
      history.map((h) => [h.level, h.family, h.hash, h.data]),
    );
  const cuts = requirePalettePrefix(r);
  assert.equal(row.decisions, decisions.length);
  assert.equal(phases.length, outcomes.length);
  assert.equal(outcomes.filter((t) => t.witness).length, 6);
  const first = outcomes[1];
  assert.equal(first.at, ts[1].ref);
  assert.equal(first.lesson, ts[2].ref);
  assert.equal(first.events[0].read.status, 'used');
  assert.equal(first.events[0].present, true);
  const points = [];
  const changed = {},
    examples = [];
  const track = (label, value) => {
    if (value) changed[label] = (changed[label] ?? 0) + 1;
  };
  const reduced = ['C20', 'C21', 'C24', 'C28', 'C09', 'lesson', 'before', 'after', 'acquisition'];
  let spoken = 0,
    learned = 0,
    retested = 0,
    expected = 0;
  const continued = await checkPaletteReader(r, row.levels, {
    async proposed({ i, t, proposal: p, reader, before, after, first, second, remaining }) {
      const d = decisions.find((d) => d.at === t.ref);
      assert.deepEqual(p.phasePlan, d.phase);
      const snapshot = reader.state();
      async function alternate(label, limit = remaining) {
        const other = createSicLegendRecolor(),
          snap = structuredClone(snapshot);
        if (label === 'lesson') delete snap.lesson;
        if (['before', 'after', 'acquisition'].includes(label) && snap.lesson) delete snap.lesson[label];
        other.restore(snap);
        return masked(label, () => other.propose(before, first, [], limit));
      }
      for (const label of reduced) {
        const q = await alternate(label);
        track(label + ' / suspended', !q);
        track(label + ' / shorter', q && q.actions.length < p.actions.length);
        track(
          label + ' / changed citation',
          q &&
            q.actions.length === p.actions.length &&
            !!p.steps[0].resolutionExplanation.choice.facts.preparedBy &&
            !q.steps[0].resolutionExplanation.choice.facts.preparedBy,
        );
        if (q) assert.deepEqual(q.actions[0], p.actions[0]);
        if (p.transfer && label !== 'C09') {
          if (['C21', 'C28'].includes(label)) assert.equal(q, null);
          else assert.equal(q.actions.length, 1);
        }
      }
      if (p.transfer) {
        assert.deepEqual(p.transfer, [ts[0].ref, ts[2].ref, ts[1].ref]);
        assert.equal(p.actions.length, Math.min(16, remaining, 32 - p.local.count, p.offers.length + 1));
        points.push(i + 1);
        for (const cap of [1, 2]) {
          const limited = await alternate('budget', cap);
          assert.deepEqual(limited.actions, p.actions.slice(0, cap));
        }
        const probe = async (rows, withdraw) =>
          masked(withdraw, async () => {
            const other = createSicLegendRecolor();
            const ret = await other.after(p, 0, before, after, first, rows);
            const guard = await other.before(p, 1, { frame_rows: rows }, after);
            return [ret.matched, ret.seal_prefix, guard.admitted];
          });
        assert.deepEqual(await probe(second), [true, false, true]);
        assert.deepEqual(await probe(second, 'C09'), [true, true, false]);
        track('C09 / stop before application', true);
        const [x, y] = p.local.scene.legend;
        const altered = structuredClone(second);
        altered[y][x] = (altered[y][x] + 1) % 16;
        assert.deepEqual(await probe(altered), [true, true, false]);
        assert.deepEqual(await probe(first), [false, true, false]);
        const ambiguous = structuredClone(second);
        for (const well of p.local.scene.wells) {
          const [x, y] = well.bbox;
          ambiguous[y - 1][x] = (ambiguous[y - 1][x] + 1) % 16;
        }
        assert.deepEqual(await probe(ambiguous), [false, true, false]);
        const beforeReturn = createSicLegendRecolor();
        assert.equal((await beforeReturn.before(p, 1, { frame_rows: second }, after)).admitted, false);
        retested++;
      } else if (p.offers && i > 0) {
        const f = p.body,
          [x, y, w, h] = f.bbox;
        assert.equal(snapshot.lesson.appearance.shape, [w - x + 1, h - y + 1, f.cells.length].join('/'));
        track('same form / separate', true);
      }
    },
    async returned({ t, i, proposal: p, before, after, first, second, cmd, result }) {
      const phase = phases.find((q) => q.at === t.ref);
      assert.equal(phase.source, t.origin);
      assert.equal(phase.index, t.index);
      assert.equal(phase.after, after.observation_ref);
      assert.ok(phase.matched && phase.closed === !!t.actual.sealCount);
      const own = p.steps[t.index].resolutionExplanation.choice;
      const raw = decisions.find((d) => d.at === t.origin).steps[t.index].choice;
      assert.deepEqual(own, raw);
      const choice = captureChoiceRationale(
        raw,
        { observationRef: t.ref, sequence: i, stepIndex: t.index, level: t.level },
        t.index
          ? {
              observationRef: t.ref,
              action: i,
              matched: true,
              guard: 'legend_recolor_bound',
              reason: ts[i - 1].actual.outcome.reason,
            }
          : undefined,
      );
      assert.ok(choice && choice.expected);
      const f = choice.facts;
      assert.deepEqual(f.click, [cmd.data.x, cmd.data.y]);
      assert.ok(f.regionCells.some(([x, y]) => x === f.regionAnchor[0] && y === f.regionAnchor[1]));
      const words = renderSentence(choice.clause);
      assert.ok(words.length > 15 && renderSentence(choice.expected).length > 12);
      spoken++;
      if (p.transfer) {
        assert.equal(phase.origin, ts[0].ref);
        assert.ok(['C20', 'C21', 'C24', 'C28'].every((c) => phase.rules.includes(c)));
        assert.equal(f.retainedAfter, ts[2].ref);
        assert.equal(f.preparedInPrefix, t.index > 0);
        assert.equal(f.applications, p.actions.length - 1);
        assert.ok(choice.evidence.includes(f.retainedAfter));
        learned++;
        if (!k && [4, 44, 50].includes(t.order)) examples.push({ order: t.order, words });
      }
      const output = outcomes.find((x) => x.at === t.ref);
      for (const item of result.events) {
        const e = item.read;
        assert.equal(e.last, after.observation_ref);
        const start = ts.find((x) => x.ref === e.start);
        assert.deepEqual(
          e.observations,
          ts.slice(start.order - 1, i + 1).map((x) => x.actual.outcome.observation_ref),
        );
        assert.equal(e.priorMissing, true);
        assert.deepEqual(e.links, ['C21', 'C28']);
        if (item.kind === 'sic_preparation_collateral') {
          assert.notEqual(e.consumer, item.cause);
          assert.equal(e.status, 'available');
          continue;
        }
        assert.equal(e.consumer, 'paint/' + f.regionBounds.join(','));
        assert.equal(e.status, 'used');
        assert.equal(item.present, true);
        const rows = output.observed ?? second;
        assert.ok(f.regionCells.every(([x, y]) => rows[y][x] === f.target));
        assert.ok(f.regionCells.some(([x, y]) => first[y][x] !== f.target));
        expected++;
      }
      if (t.index && t.actual.outcome.reason === 'official_boundary') {
        const ghost = createSicLegendRecolor();
        const end = await ghost.record(before, after, cmd, first, second, p, t.index, []);
        assert.equal(end.resolutionCompletion, undefined);
        assert.ok(end.events.every((e) => e.read.status === 'unknown'));
      }
    },
  });
  assert.equal(ts.length - continued, decisions.length);
  assert.equal(expected, row.uses.used);
  assert.equal(retested, row.transfers);
  assert.equal(learned, continued + retested);
  assert.equal(spoken, phases.length);
  report.push({
    view: r.name,
    actions: ts.length,
    decisions: decisions.length,
    transfer: retested,
    firstReuse: points[0],
    continued,
    physicalUses: expected,
    collateral: row.uses.collateral,
    spoken,
    learned,
    cuts,
    changed,
    examples,
  });
}
assert.deepEqual(
  report.map((x) => x.decisions),
  [34, 33, 37],
);
assert.deepEqual(
  report.map((x) => x.physicalUses),
  [46, 45, 42],
);
assert.deepEqual(
  report.map((x) => x.transfer),
  [28, 26, 24],
);
assert.deepEqual(report, JSON.parse(get('ablation.json')));
const { requireRecordedTrajectory } = await import('../../../../scripts/sic-continuity-contract.mjs');
assert.throws(() => requireRecordedTrajectory('HOLE', all[0].records), /shortened/);
for (const corrupt of [
  (a) => a.outcomes.find((o) => o.at === a.records[66].ref).events.pop(),
  (a) => (a.records[66].actual.sealCount = 0),
  (a) => a.records[66].actual.sealed++,
  (a) => (a.records[65].actual.outcome.matched = false),
  (a) => (a.outcomes.at(-1).observed = structuredClone(a.frames.at(-1))),
  (a) => (a.decisions.find((d) => d.transfer).transfer[0] = a.records.at(-1).ref),
]) {
  const bad = structuredClone(all[0]);
  corrupt(bad);
  assert.throws(() => requirePalettePrefix(bad), assert.AssertionError);
}
console.log(JSON.stringify(report, null, 2));
