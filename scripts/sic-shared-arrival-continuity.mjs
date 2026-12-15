// Supplement the historical cohorts with the first mixed passage/launch
// prefix. Consume its native receipts, then check the current reader on
// the same public inputs. No new game is started during this comparison.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { requireExecutedPrefix, continuityObservation } from './sic-continuity-contract.mjs';

const decode = (p) =>
  JSON.parse(gunzipSync(readFileSync(new URL('../docs/diagnostics/' + p + '.json.gz', import.meta.url))));
const archive = () => decode('sic-raisonnement-symbolique/rs10m/temoins').find((r) => r.name === 'ordinaire');
export function requireArrivalPrefix(records) {
  const trajectory = records.filter((r) => r.level <= 2);
  assert.ok(trajectory[0]?.level === 1 && trajectory.every((r) => r.digest));
  let next;
  for (const [i, t] of trajectory.entries()) {
    const o = continuityObservation(t.ref);
    assert.ok(o && o.revision === i + 1 && o.epoch === t.level);
    if (i) assert.equal(next, t.ref);
    next = t.actual.outcome.observation_ref;
    assert.equal(t.actual.outcome.family, t.family);
    assert.equal(t.index + t.decisionRevision, o.revision);
    if (t.index === 0) {
      const plan = trajectory.slice(i, i + t.length);
      assert.ok(t.length >= 1 && t.length <= 16 && plan.length === t.length);
      assert.ok(
        plan.every(
          (r, n) =>
            r.index === n &&
            r.decisionRevision === t.decisionRevision &&
            r.level === t.level &&
            r.actual.planId === t.actual.planId,
        ),
      );
      requireExecutedPrefix(
        'SMLP',
        plan.map((r) => ({ ...r.actual, actionIndex: r.index })),
      );
      assert.equal(plan.at(-1).actual.sealed, plan.length);
    }
  }
  const moves = trajectory.filter((t) => t.level === 2);
  const [last, launch] = moves.slice(-2);
  assert.ok(
    moves.length >= 2 &&
      last.actionRef === 'ACTION6' &&
      launch.actionRef === 'ACTION5' &&
      launch.index === last.index + 1 &&
      last.decisionRevision === launch.decisionRevision &&
      last.actual.outcome.matched === true &&
      last.actual.sealed === null &&
      last.actual.outcome.reason === 'observed_passage_opening' &&
      launch.actual.outcome.reason === 'official_boundary',
    'SMLP L2 lost its confirmed passage opening followed by the credited launch in one decision',
  );
}

export async function checkRecordedArrivals() {
  const { createSicVerifySharedArrival } = await import('../src/sic/shared-arrival.ts');
  const { measureNativeObservation, publicFrameHash } = await import(
    '../src/logos-engine/v6-native-observer.ts'
  );
  const { NativeKnowledgeStore } = await import('../src/logos-engine/v6-knowledge-store.ts');
  const { records, frames } = archive();
  requireArrivalPrefix(records);
  const reader = createSicVerifySharedArrival();
  await reader.attachPrograms(new NativeKnowledgeStore('sic-continued-passages', 'L1'));
  const prior = (i) => decode('sic-clarity-lot-3/evidence-7bd42b/SMLP/action-' + i);
  const palette = prior(1).before.palette;
  const observations = [];
  const short = records.filter((t) => t.level <= 2);
  for (const [i, t] of records.slice(0, short.length + 1).entries()) {
    const { scope, epoch, revision } = continuityObservation(t.ref);
    const rows = frames[i];
    const observation = await measureNativeObservation(
      {
        level: epoch,
        levels_completed: epoch - 1,
        palette,
        available_action_refs: ['ACTION5', 'ACTION6'],
        state: 'NOT_FINISHED',
        frame_rows: rows,
        frame_hash: await publicFrameHash(rows),
      },
      revision,
      scope,
    );
    assert.equal(observation.observation_ref, t.ref);
    observations.push(observation);
  }
  const budgets = JSON.parse(
    readFileSync(
      new URL('../docs/diagnostics/sic-raisonnement-symbolique/rs10m/parcours.json', import.meta.url),
    ),
  ).find((r) => r.name === 'ordinaire').levels;
  let proposal;
  for (const [i, t] of short.entries()) {
    const before = observations[i],
      after = observations[i + 1];
    const first = frames[i],
      second = frames[i + 1];
    const old = t.level === 1 ? prior(i + 1) : undefined;
    if (old) {
      assert.deepEqual(old.before.frame, first);
      assert.deepEqual(old.after.frame, second);
    }
    const animation = old?.after.frames ?? [];
    if (!t.index) {
      proposal = await reader.propose(
        before,
        first,
        [{ action_ref: 'ACTION5', data: {} }],
        budgets[t.level - 1].limit - short.slice(0, i).filter((v) => v.level === t.level).length,
      );
      assert.equal(proposal?.actions.length, t.length);
    }
    const command = proposal.actions[t.index];
    assert.equal(command.action_ref, t.actionRef);
    assert.deepEqual(command.data, t.data);
    assert.equal((await reader.before(proposal, t.index, { frame_rows: first }, before)).admitted, true);
    const verdict = await reader.after(proposal, t.index, before, after, first, second, animation);
    assert.equal(verdict.matched, t.actual.outcome.matched);
    assert.equal(verdict.seal_prefix, t.actual.outcome.seal_prefix);
    assert.equal(verdict.reason, t.actual.outcome.reason);
    await reader.record(before, after, command, first, second, proposal, t.index, animation);
  }
  return {
    code: 'SMLP',
    start: 1,
    protected: 2,
    observations: observations.length,
    commands: short.length,
    continued: short.filter((t) => t.index > 0).length,
  };
}
