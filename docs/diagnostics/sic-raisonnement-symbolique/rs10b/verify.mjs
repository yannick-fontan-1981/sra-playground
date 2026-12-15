import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { read } from './archive.mjs';
import { attributeMark, reflectedOutline, without } from './lecteur.mjs';
import { geometricComponents, publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
const { readLinkedMarkerScene, measureLinkedMarkerLayout } = await import(
  '../../../../src/sic/linked-midpoint.ts'
);

const runs = read('parcours');
assert.deepEqual(
  runs.map((t) => t.code),
  ['CLRS', 'R11L', 'HDLE'],
);
const hash = (r) => r.split(':frame:')[1];
const at = (frame, p) => {
  const [x, y] = p.split(',').map(Number);
  return String(frame[y][x]);
};
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
let count = 0;
function verify(study, result) {
  assert.deepEqual(attributeMark(study), result);
  assert.equal(without(attributeMark, [study], 'C01')?.status, 'unknown');
  const occluded = structuredClone(study);
  occluded.inspected.find((t) => t.site === result.site).sign = null;
  assert.equal(attributeMark(occluded).status, 'unknown');
  const conflicting = structuredClone(study);
  conflicting.inspected.find((t) => t.site !== result.site).sign = study.initial.sign;
  assert.equal(attributeMark(conflicting).status, 'ambiguous');
  const absent = structuredClone(study);
  absent.inspected.find((t) => t.site === result.site).sign = false;
  assert.equal(attributeMark(absent).status, 'contradicted');
  count++;
}
for (const t of runs) {
  assert.deepEqual(t.current, t.prior);
  assert.equal(
    t.current.levels.every((l) => l.won && l.actions <= l.limit),
    true,
  );
  if (t.code === 'HDLE') {
    const { order, study, result, step, pose, fact } = t.probes[0];
    assert.equal(order, 140);
    assert.deepEqual(pose, step.after);
    const i = step.contact;
    assert.equal(step.before.bodies[i], fact.body);
    assert.notEqual(step.before.bodies[i], pose.bodies[i]);
    assert.equal(result.site, String(step.before.bodies[i]));
    assert.ok(study.inspected.some((r) => r.site === String(pose.bodies[i]) && r.sign === false));
    assert.equal(fact.source, study.after);
    assert.equal(fact.predicate, 'fixed');
    assert.equal(result.status, 'fixed');
    verify(study, result);
    continue;
  }
  const { boards, physical, tickets, claims } = JSON.parse(
    gunzipSync(readFileSync(new URL(t.code + '.json.gz', import.meta.url))),
  );
  const layout =
    t.code === 'R11L'
      ? measureLinkedMarkerLayout(geometricComponents(boards[0].frame), boards[0].frame, boards[0].source)
      : null;
  const linked = (rows) => readLinkedMarkerScene(geometricComponents(rows), layout);
  const marks = (frame) => {
    const scene = linked(frame);
    if (!scene) return null;
    return new Map([scene.active, scene.passive].map((m) => [m.point.join(','), String(m.color)]));
  };
  let mirrored = 0,
    positions = 0;
  for (const [i, b] of boards.entries()) {
    const r = tickets[i],
      p = physical[i],
      after = r.outcome.observation_ref;
    assert.equal(b.source, r.at);
    assert.equal(b.source, p.source);
    assert.equal(hash(b.source), await publicFrameHash(b.frame));
    const actual = r.action === 'ACTION6' ? r.action + ':' + r.data.x + ',' + r.data.y : r.action;
    assert.equal(t.commands[i], actual);
    if (p.done === r.level - 1) assert.equal(hash(after), await publicFrameHash(p.frame));
  }
  for (const { name, args, result } of claims) {
    if (name === 'reflectedOutline') {
      assert.deepEqual(reflectedOutline(...args) ?? null, result);
      if (!result) continue;
      const [ref, center, points] = args;
      const b = boards.find((b) => b.source === ref);
      assert.ok(b);
      assert.equal(new Set(points.map(([x, y]) => b.frame[y][x])).size, 1);
      assert.equal(without(reflectedOutline, args, 'C03'), undefined);
      for (const { axis, entity, other } of result) {
        const [c, n] = JSON.parse(axis),
          pair = entity.split(',').map(Number);
        assert.equal(n, center[c]);
        assert.notEqual(pair[c], n);
        pair[c] = 2 * n - pair[c];
        assert.equal(pair.join(','), other);
        assert.ok(points.some((p) => same(p, pair)));
      }
      const shortened = points.filter((p) => p.join(',') !== result[0].other);
      assert.equal(reflectedOutline(ref, center, shortened), undefined);
      mirrored++;
      continue;
    }
    const [study] = args,
      i = tickets.findIndex((t) => t.at === study.before);
    assert.ok(i >= 0 && tickets[i].outcome.matched);
    assert.equal(study.after, tickets[i].outcome.observation_ref);
    const first = boards[i].frame,
      second = physical[i];
    if (t.code === 'CLRS') {
      assert.equal(result.status, 'relocated');
      assert.equal(at(first, study.initial.site), study.initial.sign);
      for (const witness of study.inspected) assert.equal(at(second.frame, witness.site), witness.sign);
      assert.notEqual(at(first, result.site), study.initial.sign);
      assert.ok(boards[i + 1].proof.includes(study.after));
    } else {
      assert.equal(marks(first).get(study.initial.site), study.initial.sign);
      const displays = second.done === tickets[i].level ? second.frames : [second.frame];
      assert.ok(
        displays.some((frame) => {
          const readings = marks(frame);
          return readings && study.inspected.every((r) => (readings.get(r.site) ?? false) === r.sign);
        }),
      );
    }
    positions++;
    verify(study, result);
  }
  console.log(t.code, { positions, mirrored });
}
assert.equal(count, 15);
const controls = read('retraits');
for (const trial of controls) {
  const run = runs.find((r) => r.code === trial.code);
  assert.equal(run.revision, trial.revision);
  assert.equal(trial.current.limit, trial.prior.limit);
  assert.equal(trial.current.won, false);
  assert.equal(trial.current.actions, trial.current.limit);
  assert.equal(trial.issued.length, trial.returns.length);
  assert.equal(trial.delta, trial.issued.findIndex((c, i) => c !== run.commands[i]) + 1);
}
assert.deepEqual(
  controls.map((t) => [t.rule, t.code, t.delta]),
  [
    ['C01', 'CLRS', 3],
    ['C01', 'R11L', 2],
    ['C03', 'R11L', 1],
  ],
);
console.log({ count, controls: controls.length });
