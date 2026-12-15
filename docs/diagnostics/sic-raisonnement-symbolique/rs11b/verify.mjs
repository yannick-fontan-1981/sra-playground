import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const hook = registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    if (url.endsWith('/sic/expected-coherences.ts')) {
      const tag = 'const facts = relations.map';
      assert.ok(String(mod.source).includes(tag));
      return { ...mod, source: String(mod.source).replace(tag, 'if(globalThis.exclude===id)return; ' + tag) };
    }
    if (url.endsWith('/sic/inner-voice-paired-movement.ts')) {
      const tag = 'if (a === b) return;';
      assert.ok(String(mod.source).includes(tag));
      return {
        ...mod,
        source: String(mod.source).replace(
          tag,
          'globalThis.observedPairs?.push([a,b]);if(globalThis.exclude==="movement")return; ' + tag,
        ),
      };
    }
    return mod;
  },
});
const { nextMotion, admitMotion, checkMotion, recordMotion } = await import(
  '../../../../src/sic/motion-study.ts'
);
const { startHandles, nextHandles, handleCheck, recordHandle, handleGuard } = await import(
  '../../../../src/sic/handle-study.ts'
);
const { handlePoint } = await import('../../../../src/sic/handle-observations.ts');
const { publicFrameHash } = await import('../../../../src/logos-engine/v6-native-observer.ts');
const { loadHandlePolicy } = await import('../../../../src/logos-engine/v6-handle.ts');
hook.deregister();
const read = (name) => readFileSync(new URL(name, import.meta.url));
const policy = await loadHandlePolicy();
const original = JSON.parse(read('./HDL2.json'));
const { frames, records } = JSON.parse(gunzipSync(read('./HDL2.observations.gz')));
const obs = (i) => ({
  observation_ref: records[i].ref,
  level_epoch: records[i].level,
  available_action_refs: Array.from({ length: 7 }, (_, i) => 'ACTION' + (i + 1)),
});
assert.equal(original.levelStats[1].prefixHash, JSON.parse(read('../rs11a/HDL2.json')).trace);
assert.deepEqual(
  original.levelStats.map((l) => [l.won, l.actions]),
  [
    [true, 48],
    [true, 41],
    [true, 8],
  ],
);
assert.deepEqual(original.recoveries, { undo: 0, reset: 0 });
assert.equal(records.length, 97);
const report = { plans: [], steps: [], withdrawals: [], errors: [] };
const proposal = (state, i, n) => nextHandles(state, frames[i], obs(i), 80 - n, policy);
// Shadow judgement only. The live reader uses review (P30). Never feed
// the answer to the archived trajectory or back into the handle memory.
const { adjudicate, explanationFor } = await import('../../../../src/sic/inner-voice-refutations.ts');
const { accessPose } = await import('../../../../src/sic/handle-access.ts');
const { tile } = await import('../../../../src/sic/handle-layers.ts');
const shadow = [];
function contrast(level, turn, trial, after, forecasts, value) {
  const test = { ...trial, predictions: forecasts.map((f) => ({ model: f.model, values: [f.outcome] })) };
  const result = { ...trial, after, value };
  const verdict = adjudicate(test, result);
  assert.ok(verdict);
  for (const key of ['source', 'input', 'subject'])
    assert.equal(adjudicate(test, { ...result, [key]: 'wrong' }), undefined);
  assert.equal(adjudicate(test, { ...result, after: trial.source }), undefined);
  assert.equal(adjudicate(test, { ...result, value: null }).unique, null);
  if (verdict.unique) {
    const graph = explanationFor(verdict, true);
    const claim = 'prefer/' + verdict.unique;
    assert.ok(graph.explain(claim).positive.length > 0);
    assert.equal(graph.withdraw('after/' + after).explain(claim).positive.length, 0);
  }
  shadow.push({
    level,
    turn,
    input: trial.input,
    unique: verdict.unique,
    alternatives: verdict.answers.map((a) => [a.model, a.status]),
  });
  return verdict;
}
function judge(m, s, i, turn) {
  const right = frames[i + 1],
    after = records[i + 1].ref,
    trial = { source: records[i].ref, input: s.input };
  if (s.predictions) {
    const { site, terrain } = m.access.link;
    const pixels = tile(right, m.grid, site);
    const values = terrain.visible.map((k) => pixels[k]).filter((v) => !m.colors.includes(v));
    const value = !values.length
      ? null
      : values.every((v) => v === terrain.floor)
        ? 'open'
        : values.every((v) => v === terrain.wall)
          ? 'closed'
          : null;
    const verdict = contrast(
      records[i].level,
      turn,
      { ...trial, subject: 'site/' + site },
      after,
      s.predictions,
      value,
    );
    return verdict.answers.filter((a) => a.status === 'compatible').map((a) => a.model);
  }
  if (records[i].level !== 3 || !(s.activation || s.test?.includes(':group/'))) return;
  const pose = (p) => JSON.stringify([p.active, p.bodies, p.actors]);
  const yes = accessPose(m, s.after, right),
    no = accessPose(m, s.before, right);
  const model = s.activation ? 'exchange' : 'joint';
  const verdict = contrast(
    3,
    turn,
    { ...trial, subject: 'pose/' + pose(s.before) },
    after,
    [
      { model, outcome: pose(s.after) },
      { model: 'blocked', outcome: pose(s.before) },
    ],
    yes === no ? null : pose(yes ? s.after : s.before),
  );
  assert.equal(verdict.unique, model);
}
let previous, prior;
for (const [start, end] of [
  [0, 48],
  [48, 89],
  [89, 97],
]) {
  const begin = (memory) => startHandles(frames[start], obs(start), policy, memory);
  const study = begin(previous);
  if (start === 89) prior = previous;
  let plans = 0;
  for (let i = start; i < end; ) {
    const n = i - start;
    const path = proposal(study, i, n);
    assert.equal(path?.length, records[i].length);
    plans++;
    if (start === 89) {
      if (n === 0) {
        assert.deepEqual(path[0].proofs, [records[23].ref, records[41].ref]);
        assert.equal(path[0].input, prior.transfer.input);
        for (const field of ['cargo', 'subject', 'input', 'pattern']) {
          const copy = structuredClone(prior);
          copy.transfer[field] = '';
          const fresh = begin(copy);
          assert.ok(!fresh?.access?.passage);
          assert.ok(!fresh || !proposal(fresh, i, n));
          report.withdrawals.push({ turn: 1, field });
        }
      }
      for (const key of n === 0 ? ['C01', 'C08', 'C13', 'C20', 'C24', 'movement'] : n === 5 ? ['C13'] : []) {
        globalThis.exclude = key;
        const q = n ? structuredClone(study) : begin(previous);
        assert.ok(!q || !proposal(q, i, n));
        globalThis.exclude = undefined;
        report.withdrawals.push({ turn: n + 1, key });
      }
      if (n === 3 || n === 6) {
        const proofs = study.access.passage.proofs;
        assert.equal(proofs.length, 3);
        for (const [j] of proofs.entries()) {
          const clone = structuredClone(study);
          clone.access.passage.proofs.splice(j, 1);
          assert.equal(proposal(clone, i, n), undefined);
        }
        report.withdrawals.push({ turn: n + 1, individualOpenings: proofs.length });
      }
    }
    for (const [j, s] of path.entries()) {
      const ticket = records[i],
        reply = ticket.actual.outcome;
      assert.equal(ticket.index, j);
      assert.equal(ticket.actual.outcomeCount, 1);
      assert.equal(await publicFrameHash(frames[i]), ticket.ref.split(':frame:').at(-1));
      assert.equal(s.input, ticket.actionRef);
      if (s.selection)
        assert.deepEqual([ticket.data.x, ticket.data.y], handlePoint(study.grid, s.after.actors[s.actor]));
      assert.ok(handleGuard(study, s, frames[i], ticket.ref, policy));
      if (start === 89) {
        report.steps.push({
          turn: n + 1,
          input: s.input,
          pose: s.after,
          sources: s.proofs.map((ref) => records.findIndex((t) => t.ref === ref)),
          test: s.test,
        });
      }
      if (i === end - 1) {
        assert.equal(reply.reason, 'official_boundary');
        i++;
        break;
      }
      assert.equal(reply.observation_ref, records[i + 1].ref);
      const checked = handleCheck(study, s, frames[i + 1], records[i + 1].ref, policy);
      assert.equal(checked, reply.matched);
      if (!checked) report.errors.push(i + 1);
      if (start === 89) {
        const revise = (r, ref) => {
          const copy = structuredClone(study);
          recordHandle(copy, s, frames[i], r, obs(i), { ...obs(i + 1), observation_ref: ref }, policy);
          return copy;
        };
        if (n === 0) {
          const blank = frames[i + 1].map((row) => row.map(() => study.grid.floor));
          const ambiguous = revise(blank, 'missing');
          assert.ok(ambiguous.suspended);
          const blocked = revise(frames[i], 'unchanged');
          assert.ok(!blocked.suspended && !blocked.access.carried);
          assert.deepEqual(blocked.pose, study.pose);
          assert.deepEqual(blocked.known, study.known);
          assert.deepEqual(blocked.transfer, study.transfer);
          assert.ok(
            !nextHandles(blocked, frames[i], { ...obs(i), observation_ref: 'unchanged' }, 79, policy),
          );
          const obscured = structuredClone(frames[i]);
          const anchor = study.surfaces[0];
          const [x, y] = handlePoint(study.grid, anchor.at);
          const dot = anchor.pattern.indexOf('1'),
            w = study.grid.pitch;
          obscured[y + Math.floor(dot / w) - (w >> 1)][x + (dot % w) - (w >> 1)] = study.grid.floor;
          assert.equal(handleGuard(study, s, obscured, records[i].ref, policy), false);
          report.negative = { blank: 'suspended', unchanged: 'rejected', erased: 'guard' };
        }
        if (n === 2) {
          for (const key of ['C11', 'C13', 'C21', 'C25']) {
            globalThis.exclude = key;
            assert.ok(revise(frames[i + 1], records[i + 1].ref).suspended);
            globalThis.exclude = undefined;
            report.withdrawals.push({ turn: n + 1, key, opening: false });
          }
          for (const site of study.access.passage.sites) {
            const partial = structuredClone(frames[i + 1]);
            const [x, y] = handlePoint(study.grid, site);
            partial[y][x] = frames[i][y][x];
            assert.equal(handleCheck(study, s, partial, 'mixed', policy), false);
            assert.ok(revise(partial, 'mixed').suspended);
          }
          report.negative.oneMixedCell = study.access.passage.sites.length;
        }
      }
      const survivors = judge(study, s, i, i - start + 1);
      recordHandle(study, s, frames[i], frames[i + 1], obs(i), obs(i + 1), policy);
      if (survivors)
        assert.deepEqual(
          survivors,
          study.access.circuit.group.live.map((t) => t.id),
        );
      assert.ok(!study.suspended);
      if (start === 89 && n === 6) {
        assert.ok(s.proofs.includes(records[95].ref));
        assert.deepEqual(
          new Set(study.access.passage.sites),
          new Set(
            [...s.after.actors, ...s.after.bodies].filter((x) => study.access.passage.sites.includes(x)),
          ),
        );
      }
      i++;
      if (!checked) break;
    }
  }
  previous = study;
  report.plans.push(plans);
}
assert.deepEqual(report.errors, [34]);
assert.deepEqual(report.plans, [22, 18, 8]);
export {
  previous,
  prior,
  publicFrameHash,
  policy,
  handlePoint,
  startHandles,
  nextHandles,
  handleGuard,
  handleCheck,
  recordHandle,
};
if (import.meta.main) {
  const { src, end, step } = JSON.parse(gunzipSync(read('./SS15.observations.gz')));
  const { study, o, rows, remaining } = src;
  assert.equal(o.level_epoch, 4);
  for (const b of [src, end])
    assert.equal(await publicFrameHash(b.rows), b.o.observation_ref.split(':frame:').at(-1));
  const copy = structuredClone(study);
  globalThis.observedPairs = [];
  const trial = await nextMotion(copy, o, rows, remaining);
  assert.deepEqual(trial, [step]);
  assert.deepEqual(globalThis.observedPairs, [[step.from, step.to]]);
  delete globalThis.observedPairs;
  assert.ok(admitMotion(copy, step, rows));
  assert.ok(checkMotion(copy, step, end.rows, false).matched);
  recordMotion(copy, step, o, end.o, end.rows);
  assert.deepEqual(copy.position, end.position);
  globalThis.exclude = 'movement';
  const absent = await nextMotion(structuredClone(study), o, rows, remaining);
  delete globalThis.exclude;
  assert.ok(!absent);
  const actual = [
    end.position.active,
    end.position.state.actors.join(','),
    end.position.state.loads.join(','),
  ].join('|');
  assert.equal(actual, step.expected);
  const other = contrast(
    'SS15 L4',
    45,
    { source: o.observation_ref, input: step.input, subject: String(step.from) },
    end.o.observation_ref,
    step.forecasts,
    actual,
  );
  assert.equal(other.unique, 'turn');
  report.shadowP26 = shadow;
  report.SS15 = {
    level: o.level_epoch,
    turn: 45,
    action: step.input,
    from: step.from,
    to: step.to,
    unchanged: true,
    withoutMovement: null,
  };
  console.log(JSON.stringify(report, null, 2));
}
