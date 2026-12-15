// Change only the named presupposition. All candidates are recomputed on
// the same public images, with the same search budget and sensor readings.
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { writeFileSync } from 'node:fs';
import {
  measureNativeObservation,
  publicFrameHash,
} from '../../../../src/logos-engine/v6-native-observer.ts';
globalThis.withdrawJointQuestion = false;
const hook = registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    if (!url.endsWith('/sic/expected-coherences.ts')) return mod;
    const src = String(mod.source),
      marker = 'const facts = relations.map';
    assert.equal(src.split(marker).length, 2);
    return {
      ...mod,
      source: src.replace(marker, "if(globalThis.withdrawJointQuestion && id==='C28') return; " + marker),
    };
  },
});
const { chooseCascade, readCascade, measureLogicCascade } = await import(
  '../../../../src/sic/logic-cascade.ts'
);
const { projectCascade } = await import('../../../../src/sic/joint-cascade.ts');
const { read, replay } = await import('./replay.mjs');
const { directCascade, gateHypotheses } = await import('./direct.mjs');
hook.deregister();

const [baseline] = read('frozen'),
  [active] = read('active');
assert.equal(active.trace, baseline.trace);
assert.deepEqual(
  active.actions.map((a) => a.action),
  baseline.actions.map((a) => a.action),
);
assert.equal(baseline.bank.length + active.bank.length, 0);
const panels = await replay(active);
const tests = [];
function compare(p) {
  const { layout, rows, samples, current, ref, blocked, remaining } = p;
  const args = [rows, layout, samples, current, blocked, remaining];
  const withProof = chooseCascade(...args, ref);
  const direct = chooseCascade(...args);
  globalThis.withdrawJointQuestion = true;
  const without = chooseCascade(...args, ref);
  globalThis.withdrawJointQuestion = false;
  const truth = directCascade(p);
  const models = layout.gates.map((g, i) => gateHypotheses(rows, layout, samples, i));
  const result = projectCascade(
    layout.controls.length,
    models,
    layout.terminals?.map((t) => t.gate) ?? [layout.terminal],
  );
  if (truth.missing !== undefined) {
    assert.equal(result, undefined);
    assert.equal(withProof.joint, undefined);
  } else {
    assert.equal(result.status, 'supported');
    const order = (a, b) => a - b;
    assert.deepEqual([...result.assignments.keys()].sort(order), truth.possible);
    assert.deepEqual(
      [...result.assignments]
        .filter(([, o]) => !o.counter)
        .map(([i]) => i)
        .sort(order),
      truth.robust,
    );
    assert.deepEqual(
      result.fixed.map((t) => [t.index, t.value]),
      truth.fixed,
    );
    assert.ok(truth.possible.includes(withProof.ranking.goalSetting));
    assert.equal(withProof.joint.possible, truth.possible.length);
    assert.equal(!withProof.joint.counter, truth.robust.includes(withProof.ranking.goalSetting));
  }
  return {
    choice: withProof,
    trial: {
      n: p.n,
      level: p.level,
      before: direct.index,
      with: withProof.index,
      withoutC28: without.index,
      possible: truth.possible?.length,
      robust: truth.robust,
      fixed: truth.fixed,
      missing: truth.missing,
      goal: withProof.ranking.goalSetting,
    },
  };
}
const point = (box) => ({ x: Math.floor((box[0] + box[2]) / 2), y: Math.floor((box[1] + box[3]) / 2) });
for (const p of panels) {
  const { choice, trial } = compare(p);
  const actual = active.actions[p.n - 1];
  assert.deepEqual(actual.decision, choice.joint);
  assert.deepEqual(actual.action, { id: 6, data: point(p.layout.controls[choice.index]) });
  if (choice.joint) {
    assert.deepEqual([...new Set([p.ref, ...p.sources])].sort(), actual.refs.toSorted());
    if (choice.joint.required.length) assert.ok(actual.questions.includes('C28'));
  }
  tests.push(trial);
}
assert.equal(tests.filter((t) => t.possible).length, 16);
assert.equal(tests.filter((t) => t.with !== t.withoutC28).length, 0);
const joint = panels.find((p) => p.n === 14);
assert.equal(active.actions[13].refs.length, 7);
const remove = joint.samples.slice(1, -1).map((s, i) => {
  const candidate = { ...joint, samples: joint.samples.filter((_, k) => k !== i + 1) };
  return { removed: s.setting, ...compare(candidate).trial };
});
assert.deepEqual(remove[0].fixed, [[4, 1]]);
assert.equal(remove[0].possible, 16);

const transformed = [];
for (const [reflect, dx, dy, shift] of [
  [true, 0, 1, 5],
  [false, 1, 1, 6],
]) {
  const frames = panels
    .filter((t) => t.level === joint.level)
    .map(({ rows }) =>
      rows.map((row, y) =>
        row.map((_, x) => (rows[(y + 64 - dy) % 64][((reflect ? 63 - x : x) + 64 - dx) % 64] + shift) % 16),
      ),
    );
  const initial = frames[0];
  const start = await measureNativeObservation(
    {
      frame_rows: initial,
      frame_hash: await publicFrameHash(initial),
      level: 1,
      levels_completed: 0,
      state: 'NOT_FINISHED',
      palette: Array.from({ length: 16 }, (_, i) => String(i)),
      available_action_refs: ['ACTION6'],
    },
    1,
    'transformed',
  );
  const layout = measureLogicCascade(start, initial);
  assert.ok(layout);
  const samples = frames.slice(0, 7).map((rows) => readCascade(rows, layout));
  const rows = frames[6],
    ref = 'transformed:' + (await publicFrameHash(rows));
  const { choice, trial } = compare({ ...joint, layout, rows, samples, ref, current: samples.at(-1) });
  const click = point(layout.controls[choice.index]);
  assert.deepEqual(click, {
    x: (reflect ? 63 - joint.action.data.x : joint.action.data.x) + dx,
    y: joint.action.data.y + dy,
  });
  assert.equal(readCascade(frames[7], layout).setting, choice.setting);
  assert.equal(trial.possible, 6);
  assert.deepEqual(choice.joint.required, [reflect ? 5 : 0]);
  if (reflect) {
    assert.equal(trial.before, 0);
    assert.equal(trial.withoutC28, 0);
    assert.equal(trial.with, 5);
  }
  transformed.push({ reflect, dx, dy, shift, click, ...trial });
}
console.log(tests.length, remove.length, transformed);
writeFileSync(
  new URL('contrastes.json', import.meta.url),
  JSON.stringify({ tests, remove, transformed }, null, 2) + '\n',
);
