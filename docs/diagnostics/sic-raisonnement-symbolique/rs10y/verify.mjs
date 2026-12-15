// Rebuild the explanations from archived observations, with no game backend.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
import { loadHandlePolicy } from '../../../../src/logos-engine/v6-handle.ts';
import {
  startHandles,
  nextHandles,
  recordHandle,
  handleGuard,
  handleCheck,
} from '../../../../src/sic/handle-study.ts';
import { handlePoint } from '../../../../src/sic/handle-observations.ts';
import {
  contrastParticipation,
  resolveParticipation,
} from '../../../../src/sic/inner-voice-participation.ts';
const gz = (path) => JSON.parse(gunzipSync(readFileSync(new URL(path, import.meta.url))));
const { frames, records } = gz('./HDLE.observations.gz');
const run = gz('../../gsr/receipts/HDLE.json.gz').packet.run;
const previous = gz('../rs10w/HDLE.observations.gz');
const policy = await loadHandlePolicy();
const observation = (i) => ({
  observation_ref: records[i].ref,
  level_epoch: records[i].level,
  available_action_refs: Array.from({ length: 7 }, (_, i) => 'ACTION' + (i + 1)),
});
const report = { levels: [], trials: [], activations: [] };
let prior;
for (let level = 1; level <= run.levels; level++) {
  const first = records.findIndex((t) => t.level === level);
  const length = records.filter((t) => t.level === level).length;
  assert.equal(length, run.levelStats[level - 1].actions);
  const study = startHandles(frames[first], observation(first), policy, prior);
  assert.ok(study);
  let plans = 0,
    matched = 0,
    continued,
    comparison,
    correction;
  for (let i = first; i < first + length; ) {
    const path = nextHandles(
      study,
      frames[i],
      observation(i),
      run.levelStats[level - 1].budget.actions - (i - first),
      policy,
    );
    assert.ok(path?.length, 'plan ' + (i + 1));
    assert.equal(path.length, records[i].length);
    const terminal = path.at(-1);
    const support = study.linked?.sufficient?.[terminal.contact];
    if (support && terminal.before.bodies[terminal.contact] !== terminal.after.bodies[terminal.contact]) {
      const carriers = terminal.after.actors.filter((n, j) => n !== terminal.before.actors[j]).length;
      const slots = study.marks.filter((t) => t.index === terminal.contact).length;
      if (carriers < slots && terminal.proofs.includes(support.source)) {
        const removed = structuredClone(study);
        delete removed.linked.sufficient[terminal.contact];
        const alternative = nextHandles(
          removed,
          frames[i],
          observation(i),
          run.levelStats[level - 1].budget.actions - (i - first),
          policy,
        );
        report.subset = {
          level,
          decision: i - first + 1,
          step: i - first + path.length,
          source: support.source,
          witnessed: support.count,
          slots,
          plannedCarriers: carriers,
          withSupport: path.map((t) => t.input),
          withoutSupport: alternative?.map((t) => t.input) ?? [],
          result: records[i + path.length - 1].actual.outcome.reason,
        };
      }
    }
    plans++;
    for (const [j, step] of path.entries()) {
      const ticket = records[i],
        next = records[i + 1],
        reply = ticket.actual.outcome;
      assert.equal(ticket.index, j);
      assert.equal(ticket.actionRef, step.input);
      assert.equal(ticket.actual.outcomeCount, 1);
      assert.equal(ticket.ref.split(':frame:').at(-1), await publicFrameHash(frames[i]));
      if (level <= 3) {
        const old = previous.records[i];
        assert.equal(old.actionRef, ticket.actionRef);
        assert.deepEqual(old.data, ticket.data);
        assert.equal(old.ref.split(':frame:').at(-1), ticket.ref.split(':frame:').at(-1));
      }
      if (step.selection)
        assert.deepEqual(handlePoint(study.grid, step.after.actors[step.actor]), [
          ticket.data.x,
          ticket.data.y,
        ]);
      assert.equal(reply.observation_ref, next.ref);
      assert.ok(handleGuard(study, step, frames[i], ticket.ref, policy));
      if (reply.matched) matched++;
      if (correction && !continued) {
        assert.ok(step.proofs.includes(correction));
        continued = { at: i - first + 1, proof: correction, actions: path.map((s) => s.input) };
      }
      if (i + 1 === first + length) {
        assert.equal(reply.reason, 'official_boundary');
        i++;
        break;
      }
      assert.equal(handleCheck(study, step, frames[i + 1], next.ref, policy), reply.matched);
      const saved = step.test && study.known[step.test];
      recordHandle(study, step, frames[i], frames[i + 1], observation(i), observation(i + 1), policy);
      assert.ok(!study.suspended);
      if (step.groupTrial) {
        const q = step.groupTrial.question,
          result = study.exceptions?.[step.groupTrial.context];
        report.trials.push({
          level,
          step: i - first + 1,
          choices: q.predictions.map((p) => p.model),
          outcome: result?.outcome,
          source: saved?.source,
          proofs: step.proofs,
        });
        if (result) {
          assert.equal(path.length, 1);
          assert.deepEqual(study.known[step.test], saved);
          assert.equal(result.source, next.ref);
          correction = result.source;
        }
      }
      if (step.activation)
        report.activations.push({
          level,
          step: i - first + 1,
          effect: study.linked?.outcome,
          contacts: study.marks.length,
        });
      if (
        step.contact !== undefined &&
        step.before.bodies[step.contact] !== step.after.bodies[step.contact]
      ) {
        const count = step.before.actors.filter((v, k) => v !== step.after.actors[k]).length;
        const support = study.linked?.sufficient?.[step.contact];
        if (
          support &&
          support.count < study.marks.filter((t) => t.index === step.contact).length &&
          step.proofs.includes(support.source)
        ) {
          comparison = {
            step: i - first + 1,
            actors: count,
            source: support.source,
            contacts: study.marks.filter((t) => t.index === step.contact).length,
          };
        }
      }
      i++;
      if (reply.seal_prefix || records[i].index === 0) break;
    }
  }
  const { known, changes, teams, commands, interact } = study;
  prior = structuredClone({ known, changes, teams, commands, interact });
  report.levels.push({ level, actions: length, plans, matched, continued, comparison });
}
assert.ok(report.trials.some((t) => t.outcome === '100'));
assert.ok(report.subset?.plannedCarriers < report.subset?.slots);
assert.notDeepEqual(report.subset.withSupport, report.subset.withoutSupport);
const test = { source: 'earlier', subject: 'other roles', input: 'request' };
const q = contrastParticipation(test, 3, (bits) => String(bits[0] + bits[1] + bits[2]));
assert.equal(resolveParticipation(q, test, 'later', '2'), null);
assert.equal(resolveParticipation(q, test, 'later', null), null);
assert.equal(resolveParticipation(q, test, 'later', '3'), '111');
assert.equal(resolveParticipation(q, { ...test, input: 'another' }, 'later', '3'), undefined);
const pr = gz('../../gsr/receipts/PRSM.json.gz').packet;
import { createMeasureAndMatch } from '../../../../src/sic/measure-and-match.ts';
import { measureNativeObservation } from '../../../../src/logos-engine/v6-native-observer.ts';
const reader = createMeasureAndMatch();
const display = async (i) => {
  const t = pr.records[i],
    frame = pr.frames[i],
    hash = await publicFrameHash(frame);
  assert.equal(hash, t.ref.split(':frame:').at(-1));
  return {
    ...(await measureNativeObservation(
      {
        frame_rows: frame,
        frame_hash: hash,
        available_action_refs: ['ACTION6'],
        level: t.level,
        levels_completed: t.level - 1,
        state: 'NOT_FINISHED',
      },
      t.decisionRevision,
    )),
    observation_ref: t.ref,
  };
};
report.display = [];
for (let i = 0; i + 1 < pr.records.length; i++) {
  const b = await display(i),
    a = await display(i + 1),
    first = pr.frames[i],
    second = pr.frames[i + 1],
    offer = await reader.propose(b, first, [], 16);
  const c = offer.actions[0];
  assert.deepEqual(c.data, pr.records[i].data);
  const check = (q) => reader.after(q, 0, b, a, first, second).reason;
  const observed = check(offer);
  assert.equal(observed, pr.records[i].actual.outcome.reason);
  if (offer.participation)
    report.display.push({
      step: i + 1,
      level: pr.records[i].level,
      claims: offer.participation.predictions.length,
      observed,
      without: check({ ...offer, participation: undefined }),
    });
  reader.record(b, a, c, first, second, offer);
}
console.log(JSON.stringify(report, null, 2));
