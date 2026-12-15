// Reconstruct state once from the old trace. Fork only the missed choices.
// These are diagnostic controls, not additional solver sessions.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
import { HDL3Game } from '../../../../src/games/hdl3/engine.mjs';
import { LEVELS } from '../../../../src/games/hdl3/levels.mjs';
import { compareRecovery } from '../../../../src/sic/inner-voice-recovery-value.ts';
import { expectationFor } from '../../../../src/sic/expected-coherences.ts';
const read = (name) => readFileSync(new URL(name, import.meta.url));
const { records } = JSON.parse(gunzipSync(read('before.observations.gz')));
const native = JSON.parse(read('before.json'));
const g = new HDL3Game(LEVELS);
const controls = [],
  report = { commands: 0, noChange: 0, canUndo: 0, events: {}, controls };
const fork = () => Object.assign(Object.create(Object.getPrototypeOf(g)), structuredClone(g));
for (const [i, [input, data]] of native.effects.entries()) {
  const rec = records[i],
    before = await publicFrameHash(g.render());
  assert.equal(rec.ref.split(':frame:').at(-1), before);
  assert.equal(rec.actionRef, 'ACTION' + input);
  if (g.observe().canUndo) report.canUndo++;
  const result = g.step(input, data ?? {});
  report.commands++;
  const image = await publicFrameHash(g.render());
  if (image === before) report.noChange++;
  report.events[result.event.kind] = (report.events[result.event.kind] ?? 0) + 1;
  if (i === 3) assert.equal(fork().step(input).event.kind, 'join');
  if (![70, 74].includes(i)) continue;
  const undo = fork(),
    walk = fork(),
    reset = fork();
  const inverse = [0, 2, 1, 4, 3][input];
  const next = records[i + 1].ref;
  assert.ok(
    expectationFor(
      'C17',
      next,
      ['transition', rec.ref, next, rec.actionRef],
      ['opposé', rec.actionRef, 'ACTION' + inverse],
      ['disponible', 'ACTION' + inverse],
    ),
  );
  walk.step(inverse);
  undo.step(7);
  reset.step(0);
  assert.equal(await publicFrameHash(walk.render()), before);
  assert.equal(await publicFrameHash(undo.render()), before);
  assert.equal(await publicFrameHash(reset.render()), records[0].ref.split(':frame:').at(-1));
  assert.equal(walk.step(5).event.ids.length, 1);
  assert.equal(undo.step(5).event.ids.length, 1);
  const answer = await publicFrameHash(walk.render());
  assert.equal(answer, await publicFrameHash(undo.render()));
  assert.notEqual(answer, before);
  const cost = compareRecovery(2, 1, 80 - i - 1);
  assert.equal(cost.reason, 'tie');
  controls.push({ after: i + 1, walk: [inverse, 5], undo: [7, 5], before, answer, cost });
}
assert.equal(controls.length, 2);
assert.equal(report.noChange, 51);
console.log(JSON.stringify(report, null, 2));
