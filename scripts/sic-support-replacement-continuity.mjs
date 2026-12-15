import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { checkArchivedReader } from './sic-check-archived.mjs';
import { requireRecordedTrajectory } from './sic-continuity-contract.mjs';

const read = (name) =>
  readFileSync(new URL('../docs/diagnostics/sic-raisonnement-symbolique/rs10n/' + name, import.meta.url));
export function requireReplacementPrefix({ records, outcomes }) {
  requireRecordedTrajectory('HANO', records);
  const handovers = outcomes.filter((o) => o.handover);
  assert.deepEqual(
    handovers.map((o) => records.find((t) => t.ref === o.before)?.level),
    [3, 4],
  );
  for (const { handover: h } of handovers) {
    const from = records.findIndex((t) => t.ref === h.observations[0]);
    const pairs = records.slice(from, from + 4);
    assert.deepEqual(
      pairs.map((t) => t.index),
      [0, 1, 0, 1],
    );
    assert.ok(
      pairs.every((t) => t.actionRef === 'ACTION6' && t.length === 2 && t.actual.outcome.matched === true),
    );
    assert.deepEqual(h.observations, [
      ...pairs.map((t) => t.ref),
      pairs.at(-1).actual.outcome.observation_ref,
    ]);
    assert.equal(h.vacancy, pairs[2].ref);
    assert.deepEqual(h.occupancy, [true, null, false, null, true]);
    assert.deepEqual([h.replaced, h.preserved, h.continuity], ['confirmed', 'confirmed', 'contradicted']);
  }
}

// Re-evaluate placements from the recorded public images. At the final
// boundary we only have the official receipt, not a further decision image.
export async function checkRecordedReplacements() {
  const { createSicSupportTransfer } = await import('../src/sic/support-transfer.ts');
  const { ORDERED_SUPPORT_POLICY } = await import('../src/logos-engine/v6-ordered-support.ts');
  const archive = JSON.parse(gunzipSync(read('temoins.json.gz'))).find((t) => t.name === 'native');
  const { records, outcomes } = archive;
  requireReplacementPrefix(archive);
  const limits = JSON.parse(read('parcours.json')).find((t) => t.name === 'native').levels;
  const reader = createSicSupportTransfer(ORDERED_SUPPORT_POLICY);
  let confirmed = 0;
  const continued = await checkArchivedReader(archive, limits, reader, ['ACTION6'], {
    returned({ t, result }) {
      const expected = outcomes.find((r) => r.before === t.ref)?.handover;
      const observed = result.events.find((e) => e.kind === 'sic_contact_replacement');
      assert.deepEqual(observed, expected);
      if (observed) confirmed++;
    },
  });
  assert.equal(confirmed, 2);
  return { code: 'HANO', start: 1, protected: [3, 4], commands: records.length, continued, confirmed };
}
