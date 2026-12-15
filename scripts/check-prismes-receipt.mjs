// Recompute forecasts on already recorded public observations. The official
// credit, action and return always come from the measured active session.
import assert from 'node:assert/strict';
import { openReceipt, requireExecutionAllowed } from './sic-active-receipts.mjs';
import { createMeasureAndMatch } from '../src/sic/measure-and-match.ts';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';

export async function verifyPrismes(saved) {
  const { run, records, frames, origin } = saved;
  assert.equal(run.relations.mode, 'active');
  assert.equal(run.levels, 6);
  assert.equal(run.actions, records.length);
  assert.equal(frames.length, records.length);
  assert.deepEqual(run.recoveries, { undo: 0, reset: 0 });
  const family = createMeasureAndMatch();
  const events = [];
  const seen = await Promise.all(
    frames.map(async (rows, i) => {
      const t = records[i];
      const o = await measureNativeObservation(
        {
          frame_rows: rows,
          frame_hash: await publicFrameHash(rows),
          level: t.level,
          levels_completed: t.level - 1,
          state: 'NOT_FINISHED',
          available_action_refs: ['ACTION6'],
        },
        i + 1,
        records[0].ref.split(':epoch:')[0],
      );
      assert.equal(o.observation_ref, t.ref);
      return o;
    }),
  );
  for (const [i, t] of records.entries()) {
    const b = seen[i],
      effect = run.effects[i];
    const proposal = await family.propose(b, frames[i], [], run.levelStats[t.level - 1].budget.actions);
    assert.equal(proposal?.status, 'proposed');
    assert.equal(t.family, family.id);
    assert.equal(t.actual.outcomeCount, 1);
    assert.equal(t.actual.sealCount, 1);
    assert.equal(t.actual.planId, 'sic-plan:' + t.ref);
    assert.ok(t.digest);
    assert.equal(t.decisionRevision, i + 1);
    assert.equal(t.index, 0);
    assert.equal(family.before(proposal, 0, undefined, b).admitted, true);
    assert.deepEqual(proposal.actions, [{ action_ref: t.actionRef, data: t.data }]);
    assert.deepEqual(t.data, effect[1]);
    const forecast = proposal.coherenceForecast;
    assert.equal(forecast.control, [t.data.x, t.data.y].join(','));
    const actual = t.actual.outcome;
    // The last receipt is the official credit. No image is fabricated for it.
    const a = seen[i + 1] ?? { levels_completed: effect[5], observation_ref: actual.observation_ref };
    assert.equal(a.observation_ref, actual.observation_ref);
    assert.equal(a.levels_completed, effect[5]);
    if (!seen[i + 1]) {
      assert.equal(forecast.kind, 'reply');
      assert.equal(effect[5], run.levels);
    }
    const outcome = family.after(proposal, 0, b, a, frames[i], frames[i + 1]);
    for (const k of ['matched', 'reason', 'seal_prefix']) assert.equal(outcome[k], actual[k]);
    const { why, expected } = proposal.steps[0].resolutionExplanation;
    events.push({
      level: t.level,
      action: [t.data.x, t.data.y],
      observation: t.ref,
      forecast,
      outcome: {
        ...outcome.resolutionObservation,
        matched: actual.matched,
        reason: actual.reason,
        after: actual.observation_ref,
      },
      explanation: { why, expected, observed: outcome.observed },
    });
    if (seen[i + 1]) family.record(b, a, proposal.actions[0], frames[i], frames[i + 1], proposal);
  }
  return {
    outcome: 'win',
    levelsCompleted: run.levels,
    reusedFrom: origin,
    runs: run.levelStats.map(({ level, actions }) => ({ level, actions })),
    events,
  };
}
if (import.meta.main) {
  const prior = openReceipt('PRSM');
  if (prior) {
    const report = await verifyPrismes(prior);
    console.error('GSR PRSM · recorded active actions verified', report.events.length);
    console.log(JSON.stringify(report));
  } else {
    requireExecutionAllowed('PRSM');
    await import('./probe-prismes.mjs');
  }
}
