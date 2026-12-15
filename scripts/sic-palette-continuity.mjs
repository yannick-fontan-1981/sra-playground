import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { requireRecordedTrajectory } from './sic-continuity-contract.mjs';
import { checkArchivedReader } from './sic-check-archived.mjs';

const read = (name) =>
  readFileSync(new URL('../docs/diagnostics/sic-raisonnement-symbolique/rs10p/' + name, import.meta.url));
const owner = 'sic_legend_recolor';
const foreign = 'sic_test_prepared_effects';

export function requirePalettePrefix({ records, frames, decisions, outcomes }) {
  const index = new Map(records.map((t, i) => [t.ref, i]));
  assert.equal(index.size, records.length);
  const cuts = [];
  requireRecordedTrajectory('HOLE', records, {
    verifiedCut(first, last) {
      assert.equal(first.family, owner);
      const d = decisions.find((d) => d.at === first.ref),
        end = outcomes.find((s) => s.at === last.ref);
      assert.equal(d.steps.length, first.length);
      assert.equal(last.actual.outcome.matched, true);
      assert.equal(last.actual.outcome.observation_ref, end.after);
      const before = frames[index.get(last.ref)],
        after = end.observed ?? frames[index.get(last.ref) + 1];
      if (last.actual.outcome.reason === 'official_boundary') assert.ok(end.witness && end.observed);
      else assert.ok(!end.witness && !end.observed);
      const extra = end.events.filter((e) => e.kind === 'sic_preparation_collateral');
      const suffix = d.steps.slice(last.index + 1);
      assert.ok(suffix.length);
      assert.equal(extra.length, suffix.length);
      assert.equal(new Set(extra.map((e) => e.read.consumer)).size, suffix.length);
      for (const s of suffix) {
        const f = s.choice.facts;
        assert.equal(f.selecting, false);
        assert.equal(f.target, d.steps[last.index].choice.facts.target);
        assert.ok(f.regionCells.some(([x, y]) => before[y][x] !== f.target));
        assert.ok(f.regionCells.every(([x, y]) => after[y][x] === f.target));
        assert.ok(
          extra.some(
            (e) =>
              e.read.consumer === 'paint/' + f.regionBounds.join(',') &&
              e.read.start === first.ref &&
              e.read.last === end.after,
          ),
        );
      }
      cuts.push([last.order, first.length, last.index + 1]);
      return true;
    },
  });
  const owned = records.filter((t) => t.family === owner);
  assert.equal(outcomes.length, owned.length);
  assert.equal(decisions.length, records.filter((t) => !t.index).length);
  for (const [i, t] of records.entries()) {
    assert.equal(t.order, i + 1);
    const d = decisions.find((d) => d.at === t.origin);
    assert.equal(d.family, t.family);
    assert.equal(d.steps.length, t.length);
    const step = d.steps[t.index];
    assert.equal(step.action.action_ref, t.actionRef);
    assert.deepEqual(step.action.data, t.data);
    if (t.family !== owner) {
      assert.equal(t.family, foreign);
      continue;
    }
    if (d.transfer) {
      assert.equal(d.transfer.length, 3);
      const [source, result, obtained] = d.transfer.map((ref) => index.get(ref));
      assert.ok(source < obtained && obtained < result);
      assert.ok(
        d.transfer.every((ref) => index.has(ref) && index.get(ref) <= index.get(d.at) && d.refs.includes(ref)),
      );
    }
  }
  assert.equal(records.at(-1).actual.outcome.reason, 'official_boundary');
  return cuts;
}

export async function checkPaletteReader(archive, levels, callbacks = {}) {
  const { createSicLegendRecolor } = await import('../src/sic/legend-recolor.ts');
  const reader = createSicLegendRecolor();
  return checkArchivedReader(archive, levels, reader, ['ACTION6'], {
    foreign({ t, before, after, first, second, reader }) {
      assert.equal(t.family, foreign);
      assert.equal(t.actionRef, 'ACTION6');
      assert.equal(t.actual.outcome.reason, 'measure_prepared_return');
      assert.equal(t.actual.outcome.matched, null);
      reader.observePublicOutcome(before, after, { action_ref: t.actionRef, data: t.data }, first, second);
      return true;
    },
    framesFor(t) {
      const outcome = archive.outcomes.find((u) => u.at === t.ref);
      if (!outcome.witness) return [];
      assert.equal(outcome.witness.frameIndex, 0);
      return [outcome.observed];
    },
    async proposed(ctx) {
      const { t, proposal: p } = ctx;
      const chosen = archive.decisions.find((d) => d.at === t.ref);
      assert.deepEqual(p.transfer, chosen.transfer);
      assert.deepEqual(p.offers, chosen.offers);
      assert.deepEqual(
        p.actions,
        chosen.steps.map((s) => s.action),
      );
      await callbacks.proposed?.(ctx);
    },
    async returned(ctx) {
      const outcome = archive.outcomes.find((u) => u.at === ctx.t.ref);
      assert.equal(outcome.index, ctx.t.index);
      assert.equal(outcome.after, ctx.after.observation_ref);
      assert.deepEqual(ctx.result.events, outcome.events);
      assert.deepEqual(ctx.result.resolutionCompletion, outcome.witness);
      assert.equal(reader.state().lesson?.after, outcome.lesson);
      await callbacks.returned?.(ctx);
    },
  });
}

export async function checkRecordedPalette() {
  const run = JSON.parse(gunzipSync(read('temoins.json.gz'))).find((x) => x.name === 'native');
  const levels = JSON.parse(read('parcours.json')).find((x) => x.name === 'native').levels;
  const cuts = requirePalettePrefix(run);
  assert.deepEqual(cuts, [
    [67, 4, 3],
    [78, 6, 2],
  ]);
  assert.deepEqual(
    levels.map((l) => run.records.filter((t) => t.level === l.level && !t.index).length),
    [4, 3, 5, 5, 8, 9],
  );
  assert.deepEqual(
    run.records.filter((t) => t.family !== owner).map((t) => t.order),
    [31],
  );
  const continued = await checkPaletteReader(run, levels);
  assert.equal(continued, 44);
  return { credits: levels.length, actions: run.records.length, continued, cuts };
}
