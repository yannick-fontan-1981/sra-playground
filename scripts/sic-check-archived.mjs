import assert from 'node:assert/strict';
import { continuityObservation } from './sic-continuity-contract.mjs';

// Recheck the current reader on the original public decision images.
// The final ticket has no successor decision image. Only its official
// boundary can be checked. No final pixels or animation are synthesized.
export async function checkArchivedReader(
  { records, frames },
  limits,
  reader,
  available,
  { proposed, returned, foreign, framesFor } = {},
) {
  const { measureNativeObservation, publicFrameHash } = await import(
    '../src/logos-engine/v6-native-observer.ts'
  );
  assert.deepEqual(
    limits.map((l) => records.filter((t) => t.level === l.level).length),
    limits.map((l) => l.actions),
  );
  assert.equal(frames.length, records.length);
  const observations = [];
  for (const [i, t] of records.entries()) {
    const { scope, epoch, revision } = continuityObservation(t.ref);
    const o = await measureNativeObservation(
      {
        level: epoch,
        levels_completed: epoch - 1,
        state: 'NOT_FINISHED',
        frame_rows: frames[i],
        frame_hash: await publicFrameHash(frames[i]),
        available_action_refs: available,
        palette: [],
      },
      revision,
      scope,
    );
    assert.equal(o.observation_ref, t.ref);
    observations.push(o);
  }
  const last = records.at(-1),
    ref = last.actual.outcome.observation_ref,
    meta = continuityObservation(ref);
  assert.equal(last.actual.outcome.reason, 'official_boundary');
  observations.push({
    observation_ref: ref,
    level_epoch: meta.epoch,
    revision: meta.revision,
    frame_hash: meta.frame,
    levels_completed: last.level,
    state: 'WIN',
  });
  let proposal,
    continued = 0;
  const attempts = new Map();
  for (const [i, t] of records.entries()) {
    const before = observations[i],
      after = observations[i + 1],
      first = frames[i],
      second = frames[i + 1] ?? [];
    const receipt = t.actual.outcome;
    assert.equal(receipt.observation_ref, after.observation_ref);
    const count = attempts.get(t.level) ?? 0;
    const remaining = limits[t.level - 1].limit - count;
    assert.ok(remaining > 0);
    attempts.set(t.level, count + 1);
    if (t.family !== reader.id && foreign) {
      assert.equal(t.index, 0);
      assert.equal(t.length, 1);
      assert.equal(await foreign({ t, i, before, after, first, second, reader }), true);
      proposal = undefined;
      continue;
    }
    assert.equal(t.family, reader.id);
    if (!t.index) {
      proposal = await reader.propose(before, first, [], remaining);
      assert.equal(proposal?.actions.length, t.length);
      assert.ok(t.length <= remaining);
      await proposed?.({ t, i, proposal, before, after, first, second, remaining, reader });
    } else continued++;
    const cmd = proposal.actions[t.index];
    assert.equal(cmd.action_ref, t.actionRef);
    assert.deepEqual(cmd.data, t.data);
    assert.ok((await reader.before(proposal, t.index, { frame_rows: first }, before)).admitted);
    const animation = framesFor?.(t) ?? [];
    const check = await reader.after(proposal, t.index, before, after, first, second, animation);
    for (const field of ['matched', 'seal_prefix', 'reason']) assert.equal(check[field], receipt[field]);
    const result = await reader.record(before, after, cmd, first, second, proposal, t.index, animation);
    await returned?.({ t, i, proposal, before, after, first, second, cmd, check, result, reader });
  }
  return continued;
}
