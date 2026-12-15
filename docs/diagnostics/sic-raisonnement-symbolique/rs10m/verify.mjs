import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const get = (n) => readFileSync(new URL(n, import.meta.url));
const pack = (n) => JSON.parse(gunzipSync(get(n + '.json.gz')));
const packet = (i) => pack('../../sic-clarity-lot-3/evidence-7bd42b/SMLP/action-' + i);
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
const { createSicVerifySharedArrival } = await import('../../../../src/sic/shared-arrival.ts');
const { NativeKnowledgeStore } = await import('../../../../src/logos-engine/v6-knowledge-store.ts');
const { captureChoiceRationale } = await import('../../../../src/sic/choice-rationale.ts');
const { renderSentence } = await import('../../../../src/sic/reasoning-english.ts');
const { publicFrameHash, measureNativeObservation } = await import(
  '../../../../src/logos-engine/v6-native-observer.ts'
);

const { routeChange, arrangePassages, routeSteps, checkPassage } = await import(
  '../../../../src/sic/arrival-passage.ts'
);
const { jointArrival } = await import('../../../../src/sic/inner-voice-joint-arrival.ts');
const { configuredScene } = await import('../../../../src/logos-engine/v6-configured-arrivals.ts');
const { sourceRevision } = await import('../rs10g/controle.mjs');
const frameRef = (ref, level) => ({
  level,
  level_epoch: level,
  levels_completed: level - 1,
  revision: sourceRevision(ref),
  frame_hash: ref.slice(-16),
  observation_ref: ref,
  state: 'NOT_FINISHED',
  available_action_refs: ['ACTION5', 'ACTION6'],
});
const launch = [{ action_ref: 'ACTION5', data: {} }];
const masked = async (id, operation) => {
  globalThis.removeRS = id;
  try {
    return await operation();
  } finally {
    globalThis.removeRS = undefined;
  }
};
async function rethink(run) {
  const { records, frames } = run;
  const budgets = summary.find((s) => s.name === run.name).levels;
  const family = createSicVerifySharedArrival();
  await family.attachPrograms(new NativeKnowledgeStore('rs10m', 'reconsider'));
  const cuts = [];
  let proposal;
  for (const [i, t] of records.entries()) {
    const before = frameRef(t.ref, t.level),
      after = frameRef(
        t.actual.outcome.observation_ref,
        t.level + Number(t.actual.outcome.reason === 'official_boundary'),
      );
    const rows = frames[i],
      next = frames[i + 1] ?? [];
    const earlier = t.level === 2 ? null : packet(i + 1 + (t.level === 1 ? 0 : 25));
    if (earlier) assert.deepEqual(rows, earlier.before.frame);
    const animation = earlier ? earlier.after.frames : [];
    if (!t.index) {
      const observation = await measureNativeObservation(
        { ...before, frame_rows: rows, palette: packet(1).before.palette },
        before.revision,
        t.ref.split(':epoch:')[0],
      );
      assert.equal(observation.observation_ref, before.observation_ref);
      const select = () =>
        family.propose(
          observation,
          rows,
          launch,
          budgets[t.level - 1].limit - records.slice(0, i).filter((r) => r.level === t.level).length,
        );
      proposal = await select();
      assert.ok(proposal, 'unavailable ' + (i + 1));
      assert.equal(proposal.actions.length, t.length);
      const record = { at: i + 1, level: t.level, phase: proposal.strategy, control: proposal.actions[0] };
      for (const id of ['C07', 'C14', 'C23', ...(proposal.passages ? ['C01', 'C24', 'C26'] : [])]) {
        const changed = await masked(id, select);
        const status = !changed
          ? 'suspended'
          : JSON.stringify(changed.actions[0]) !== JSON.stringify(proposal.actions[0])
            ? 'command'
            : changed.strategy !== proposal.strategy
              ? 'strategy'
              : 'same';
        record[id] = status;
        if (status === 'command') {
          assert.equal(changed.actions[0].action_ref, 'ACTION5');
          assert.equal(proposal.actions[0].action_ref, 'ACTION6');
        }
      }
      cuts.push(record);
    }
    assert.equal(proposal.actions[t.index].action_ref, t.actionRef);
    assert.deepEqual(proposal.actions[t.index].data, t.data);
    const check = await family.after(proposal, t.index, before, after, rows, next, animation);
    assert.equal(check.reason, t.actual.outcome.reason);
    assert.equal(check.matched, t.actual.outcome.matched);
    await family.record(before, after, proposal.actions[t.index], rows, next, proposal, t.index, animation);
  }
  return cuts;
}
const { requireArrivalPrefix } = await import('../../../../scripts/sic-shared-arrival-continuity.mjs');
const { parity } = await import('./parite.mjs');
const previous = JSON.parse(get('avant.json')),
  summary = JSON.parse(get('parcours.json'));
const all = pack('temoins');
const [native, mirror, axes, withoutRole, withoutGoal, slow, slowMirror] = all;
const orig = '75e34d5633b61e20a579c9c0c45dde24f5e064a5',
  fast = '151cfa1a657f5e9e9a9ee8e2c6b9adeda2385e5f';
const count = (xs) =>
  Object.fromEntries(Object.entries(Object.groupBy(xs, (x) => x)).map(([k, v]) => [k, v.length]));
assert.deepEqual(
  summary.map((s) => s.actions),
  [34, 34, 34, 32, 31, 34, 34, 32],
);
assert.deepEqual(
  summary.map((s) => s.credits),
  [6, 6, 6, 2, 2, 6, 6, 5],
);
assert.equal(summary[7].reason, 'level_wall_time_budget');
assert.equal(summary[7].levels.at(-1).cap, 46000);
assert.equal(summary[7].levels.at(-1).won, false);
assert.equal(all.length, 7);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
let tickets = 0,
  judgements = 0;
for (const [j, run] of all.entries()) {
  const s = summary[j];
  assert.equal(s.name, run.name);
  assert.equal(s.mask, run.mode);
  assert.equal(s.revision, j < 3 ? fast : orig);
  assert.deepEqual(s.counts, count(run.phases.flatMap((p) => p.rules)));
  assert.ok(
    s.levels.every(
      (l, i) =>
        l.won &&
        l.actions <= l.limit &&
        l.ms <= l.cap &&
        l.limit === previous.levels[i].limit &&
        l.cap === previous.levels[i].cap,
    ),
  );
  assert.equal(
    s.actions,
    s.levels.reduce((n, l) => n + l.actions, 0),
  );
  assert.equal(s.actions, run.records.length);
  assert.equal(s.decisions, run.decisions.length);
  for (const [i, t] of run.records.entries()) {
    tickets++;
    assert.equal(t.order, i + 1);
    assert.equal(sourceRevision(t.ref), t.decisionRevision + t.index);
    assert.ok(t.digest && t.length > 0 && t.length <= 16 && t.index < t.length);
    if (i) assert.equal(run.records[i - 1].actual.outcome.observation_ref, t.ref);
    assert.equal(await publicFrameHash(run.frames[i]), t.ref.slice(-16));
    assert.equal(t.actual.outcomeCount, 1);
    assert.equal(t.actual.sealCount, Number(t.index + 1 === t.length));
    if (t.family === 'sic_verify_shared_arrival_configuration') {
      const decision = run.decisions.find((d) => d.at === t.origin);
      assert.ok(decision);
      assert.deepEqual(decision.steps[t.index].action, { action_ref: t.actionRef, data: t.data });
      const step = decision.phase.steps[t.index];
      assert.ok(run.phases.some((p) => p.order === i + 1 && same(p.rules, step.rules)));
      if (!t.index) assert.ok(t.rules.includes('C14'));
    }
  }
  if (s.credits < 6) continue;
  assert.deepEqual(
    s.levels.map((l) => l.actions),
    [3, 3, 6, 7, 6, 9],
  );
  assert.equal(s.levels.at(-1).cap, 46000);
  const decision = run.records[s.firstSetting.order - 1];
  assert.equal(s.firstSetting.histories, decision.calls['inner-voice-histories.compareHistories']);
  assert.equal(s.firstSetting.meetings, decision.calls['inner-voice-windows.simultaneous']);
  assert.equal(s.firstSetting.histories, j < 3 ? 7 : 11487);
  requireArrivalPrefix(run.records);
  const scene = (i) => configuredScene(run.frames[i]);
  const changed = routeChange(
    scene(1),
    scene(2),
    Object.values(run.records[1].data),
    run.records[1].ref,
    run.records[2].ref,
  );
  assert.equal(changed.opening, false);
  for (const i of [3, 4]) {
    const current = run.records[i],
      d = run.decisions[i],
      p = d.series;
    assert.equal(d.at, current.ref);
    assert.ok(current.checks.includes('C11'));
    assert.ok(current.rules.includes('C26') && current.calls['inner-voice-proof-transfer.transferProof']);
    assert.equal(!!p.verified, i === 4);
    const role = { ...changed.change, applied: run.records[2].ref, credited: run.records[3].ref };
    assert.deepEqual(p.role, role);
    assert.ok(p.refs.every((ref) => d.refs.includes(ref)));
    const a = scene(i),
      group = jointArrival(
        d.at,
        'receiver/' + d.receiver,
        d.actors.map(([ink, x, y]) => ({
          criterion: 'arrival/' + ink,
          contributor: 'route/' + [x, y],
          variable: true,
        })),
      );
    const predict = (root) =>
      arrangePassages(a, group, role, p.verified, [], s.levels[1].limit - (i - 3), () => false, root);
    assert.deepEqual(predict(), p);
    for (const root of p.refs) {
      assert.equal(predict(root), undefined);
      judgements++;
    }
    assert.equal(
      await masked('C11', () =>
        routeChange(
          scene(1),
          scene(2),
          Object.values(run.records[1].data),
          run.records[1].ref,
          run.records[2].ref,
        ),
      ),
      undefined,
    );
    assert.equal(checkPassage(p, 0, a, scene(i + 1), d.at, current.actual.outcome.observation_ref), true);
    const actual = run.outcomes.find((y) => y.at === d.at);
    const measurement = actual.physical.resolutionObservation;
    assert.equal(measurement.kind, 'passage');
    assert.deepEqual(measurement.distances, routeSteps(scene(i + 1)));
    assert.equal(measurement.frameIndex, actual.comparison.frameIndex);
    const raw = d.steps[0].choice;
    const choice = captureChoiceRationale(raw, { level: 2, observationRef: d.at, sequence: i, stepIndex: 0 });
    assert.ok(choice?.goal && choice.expected);
    assert.equal(renderSentence(choice.clause), d.steps[0].why);
    assert.deepEqual(choice.facts.projected, measurement.distances);
  }
}
for (const [a, b] of [
  [native, slow],
  [mirror, slowMirror],
]) {
  assert.deepEqual(a.frames, b.frames);
  assert.deepEqual(
    a.records.map((t) => [t.actionRef, t.data]),
    b.records.map((t) => [t.actionRef, t.data]),
  );
  assert.deepEqual(
    summary.find((s) => s.name === a.name).levels.map((l) => l.hash),
    summary.find((s) => s.name === b.name).levels.map((l) => l.hash),
  );
}
for (const other of [withoutRole, withoutGoal]) {
  assert.deepEqual(native.frames.slice(0, 4), other.frames.slice(0, 4));
  assert.equal(other.records[3].actionRef, 'ACTION5');
  assert.equal(native.records[3].actionRef, 'ACTION6');
}
assert.equal(withoutRole.records[3].family, 'sic_verify_shared_arrival_configuration');
assert.equal(withoutGoal.records[3].family, 'sic_public_input_exploration');
assert.equal(
  previous.decisions.filter(
    (t) => t.questions.includes('C07') && t.questions.includes('C14') && t.questions.includes('C23'),
  ).length,
  31,
);
assert.equal(
  previous.decisions.filter((t) => t.level === 2 && t.family === 'sic_public_input_exploration').length,
  28,
);
for (const [i, r] of native.records.entries()) {
  if (r.level === 2) continue;
  const old = previous.decisions[i + (r.level > 2 ? 25 : 0)];
  assert.equal(r.ref.slice(-16), old.hash);
  assert.equal(r.actionRef, old.action);
  assert.deepEqual(r.data, old.data);
}
const verdicts = await rethink(native);
const effects = Object.fromEntries(
  ['C14', 'C07', 'C23', 'C26', 'C01', 'C24'].map((id) => [
    id,
    count(verdicts.map((d) => d[id]).filter(Boolean)),
  ]),
);
assert.deepEqual(effects.C14, { suspended: 33 });
assert.deepEqual(effects.C07, { same: 26, suspended: 2, command: 2, strategy: 3 });
assert.deepEqual(effects.C23, effects.C07);
for (const id of ['C26', 'C01', 'C24']) assert.deepEqual(effects[id], { command: 2 });
if (process.argv.includes('--save')) {
  const { writeFileSync } = await import('node:fs');
  writeFileSync(new URL('retraits.json', import.meta.url), JSON.stringify(verdicts, null, 2) + '\n');
} else assert.deepEqual(verdicts, JSON.parse(get('retraits.json')));
console.log({ tickets, judgements, effects, parity: parity() });
