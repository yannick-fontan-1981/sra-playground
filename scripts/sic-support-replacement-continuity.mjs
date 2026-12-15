import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { continuityObservation, requireRecordedTrajectory } from './sic-continuity-contract.mjs';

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
  const { measureNativeObservation, publicFrameHash } = await import(
    '../src/logos-engine/v6-native-observer.ts'
  );
  const archive = JSON.parse(gunzipSync(read('temoins.json.gz'))).find((t) => t.name === 'native');
  const { records, frames, outcomes } = archive;
  requireReplacementPrefix(archive);
  const limits = JSON.parse(read('parcours.json')).find((t) => t.name === 'native').levels;
  assert.deepEqual(
    limits.map((l) => records.filter((t) => t.level === l.level).length),
    limits.map((l) => l.actions),
  );
  const reader = createSicSupportTransfer(ORDERED_SUPPORT_POLICY);
  let proposal,
    continued = 0,
    confirmed = 0;
  for (const [i, t] of records.entries()) {
    const { scope, epoch, revision } = continuityObservation(t.ref);
    const first = frames[i],
      second = frames[i + 1] ?? [];
    const before = await measureNativeObservation(
      {
        level: epoch,
        levels_completed: epoch - 1,
        state: 'NOT_FINISHED',
        frame_rows: first,
        frame_hash: await publicFrameHash(first),
        available_action_refs: ['ACTION6'],
        palette: [],
      },
      revision,
      scope,
    );
    assert.equal(before.observation_ref, t.ref);
    const receipt = t.actual.outcome,
      ref = receipt.observation_ref,
      meta = continuityObservation(ref);
    const after = {
      observation_ref: ref,
      level_epoch: meta.epoch,
      revision: meta.revision,
      frame_hash: meta.frame,
      levels_completed: epoch - 1 + Number(receipt.reason === 'official_boundary'),
      state: second.length ? 'NOT_FINISHED' : 'WIN',
    };
    if (!t.index) {
      const remaining =
        limits[t.level - 1].limit - records.slice(0, i).filter((r) => r.level === t.level).length;
      proposal = await reader.propose(before, first, [], remaining);
      assert.equal(proposal?.actions.length, t.length);
    } else continued++;
    const cmd = proposal.actions[t.index];
    assert.equal(cmd.action_ref, t.actionRef);
    assert.deepEqual(cmd.data, t.data);
    assert.ok(reader.before(proposal, t.index, { frame_rows: first }, before).admitted);
    const check = await reader.after(proposal, t.index, before, after, first, second, []);
    for (const field of ['matched', 'seal_prefix', 'reason']) assert.equal(check[field], receipt[field]);
    const result = await reader.record(before, after, cmd, first, second, proposal, t.index, []);
    const expected = outcomes.find((r) => r.before === t.ref)?.handover;
    const observed = result.events.find((e) => e.kind === 'sic_contact_replacement');
    assert.deepEqual(observed, expected);
    if (observed) confirmed++;
  }
  assert.equal(confirmed, 2);
  return { code: 'HANO', start: 1, protected: [3, 4], commands: records.length, continued, confirmed };
}
