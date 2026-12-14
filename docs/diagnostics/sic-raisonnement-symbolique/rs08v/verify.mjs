import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';
import { tile } from '../../../../src/sic/motion-corner.ts';
import { visibleGate } from '../../../../src/sic/motion-transfer.ts';
import { dir, level, ledger, log, events, doc, save } from './passage.mjs';
const current = JSON.parse(readFileSync(join(dir, '08V/start/SS15-active.json')));
const prior = doc('../rs08u/resultat.json')[0],
  before = log('U', '');
assert.equal(current.revision, 'f9f20873f9c183680df115696bf9ed87724eaa2a');
assert.equal(current.mode, 'active');
assert.equal(current.workers, 1);
assert.equal(current.cap, 240);
assert.equal(current.target, 8);
assert.deepEqual(events, current.audit.events);
const revision = (t) => Number(t.ref.split(':revision:')[1].split(':')[0]);
const host = createGameDispatcher(async () => {
  throw Error('unexpected backend');
});
let board = await host.dispatch({ type: 'load', code: current.code, level: 1 });
const sha = createHash('sha256');
const stamp = (a) =>
  sha.update(
    JSON.stringify([a, board.frame, board.frames, board.state, board.level, board.levelsCompleted]) + '\n',
  );
const m = ledger.find((t) => t.kind === 'handoff').study;
const glyphs = doc('contrastes.json').uncertain;
const glyph = tile(m, ledger.find((t) => t.kind === 'handoff').rows, glyphs[0]);
const tracked = doc('passage.json').legs;
const passageGate = m.gates.find((g) => g.cell === m.corner.gate);
const samples = [],
  recoveries = [],
  changes = [];
const cells = [...new Set([...m.floor, ...m.water, ...glyphs])];
const levels = [];
for (const [i, l] of current.levels.entries()) {
  const e = events.filter((t) => t.level === l.level),
    prev = before.filter((t) => t.level === l.level);
  assert.equal(l.actions, e.length);
  if (i < 3) {
    assert.deepEqual(e, prev);
    for (const key of ['tickets', 'trace', 'won', 'actions', 'undo', 'reset'])
      assert.equal(l[key], prior.levels[i][key]);
  } else {
    assert.equal(
      e.findIndex((t, k) => JSON.stringify(t.action) !== JSON.stringify(prev[k].action)),
      65,
    );
    assert.deepEqual(
      e.slice(0, 66).map((t) => t.ref),
      prev.slice(0, 66).map((t) => t.ref),
    );
  }
  const seen = new Set();
  let repeats = 0,
    local = 0,
    reset = 0;
  for (const [k, t] of e.entries()) {
    const a = t.action;
    assert.ok(t.ref && t.plan && t.digest && t.index < 16);
    if (t.index) {
      assert.equal(e[k - 1].index + 1, t.index);
      assert.equal(e[k - 1].plan, t.plan);
    }
    if (k && revision(t) !== revision(e[k - 1]) + 1) {
      assert.equal(revision(t), revision(e[k - 1]) + 2);
      assert.equal(board.state, 'GAME_OVER');
      board = await host.dispatch({ type: 'reset' });
      stamp('reset');
      reset++;
      recoveries.push({ after: k, next: k + 1, ref: t.ref });
      seen.clear();
    }
    const key = JSON.stringify([t.ref.split(':frame:')[1], a]);
    if (seen.has(key)) local++;
    seen.add(key);
    const old = board.frame;
    board = await host.dispatch({ type: 'action', actionId: a.id, data: a.data });
    stamp(a);
    if (i !== 3) continue;
    const open = visibleGate(m, passageGate, board.frame);
    if (open !== visibleGate(m, passageGate, old)) changes.push({ gesture: k + 1, open });
    if (k >= 65 && k < 91) {
      assert.equal(open, true);
      const effect = ledger.find((r) => r.kind === 'effect' && r.b.observation_ref === t.ref);
      assert.deepEqual(board.frame, effect.rows);
      assert.equal(effect.a.observation_ref, tracked[k - 65].after);
    }
    if (k < 91) continue;
    const mot = cells.filter((n) => tile(m, board.frame, n).join() === glyph.join());
    const actors = m.inks.map((ink) =>
      cells.filter((n) => {
        const patch = tile(m, board.frame, n);
        return (
          patch[(m.shape.pitch ** 2 - 1) / 2] === ink &&
          m.shape.mask.filter((i) => patch[i] === ink).length >= m.shape.mask.length - 1
        );
      }),
    );
    if (k < 109 || k >= 200 || board.state === 'GAME_OVER')
      samples.push({ gesture: k + 1, state: board.state, ref: t.ref, action: a, actors, mot, open });
  }
  assert.equal(l.undo, 0);
  assert.equal(l.reset, reset);
  assert.equal(sha.copy().digest('hex'), l.trace);
  repeats = e.length - new Set(e.map((t) => JSON.stringify([t.ref.split(':frame:')[1], t.action]))).size;
  levels.push({
    ...l,
    cap: current.cap,
    continued: e.filter((t) => t.index).length,
    repeats,
    withinAttempts: local,
    previous: prior.levels[i].actions,
    previousRepeats: prior.levels[i].repeats,
    previousContinued: prior.levels[i].continued,
  });
}
const first = level.slice(0, 109),
  repeat = level.slice(109);
const different = repeat.findIndex(
  (t, i) => !first[i] || JSON.stringify(t.action) !== JSON.stringify(first[i].action),
);
const repeated = different < 0 ? repeat.length : different;
assert.ok(samples.some((t) => t.gesture === 109 && t.state === 'GAME_OVER'));
assert.equal(samples.find((t) => t.gesture === 100).actors[0][0], glyphs[0]);
assert.ok(
  samples.find((t) => t.gesture === 100).mot.includes(samples.find((t) => t.gesture === 99).actors[0][0]),
);
save('reprise.json', { changes, samples, recoveries, repeated });
save('resultat.json', [
  {
    code: current.code,
    credit: current.credit,
    revision: current.revision,
    baseline: prior.revision,
    reason: current.reason,
    levels,
  },
]);
console.log(levels.at(-1), recoveries, repeated, changes);
