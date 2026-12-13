import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FunctionalMemory } from '../../../../src/sic/functional-memory.ts';
import { compareControls } from '../../../../src/sic/control-memory.ts';

function board({ x = 2, y = 2, w = 7, h = 9, vertical = false, inks = [3, 6, 9], rim = 5 } = {}) {
  const rows = Array.from({ length: 52 }, () => Array(52).fill(0));
  const clicks = inks.map((ink, i) => {
    const l = x + (vertical ? 0 : i * (w + 2)),
      t = y + (vertical ? i * (h + 2) : 0);
    for (let a = 0; a < w; a++)
      for (let b = 0; b < h; b++) {
        if (!a || !b || a === w - 1 || b === h - 1) rows[t + b][l + a] = rim;
        else if (a >= 2 && b >= 2 && a < w - 2 && b < h - 2) rows[t + b][l + a] = ink;
      }
    return { action_ref: 'ACTION6', data: { x: l + Math.floor(w / 2), y: t + Math.floor(h / 2) } };
  });
  return { rows, clicks };
}
function run(scene, extra = 'ACTION5') {
  const bank = new FunctionalMemory();
  let { rows } = scene;
  const state = (i, level) => ({
    observation_ref: 'r' + i,
    frame_hash: 'f' + i,
    level_epoch: level,
    levels_completed: level - 1,
    state: 'PLAYING',
    available_action_refs: ['ACTION6', extra],
  });
  let i = 1,
    obs = state(1, 1);
  function act(owner, command, next, level = obs.level_epoch, frames = [next]) {
    const after = state(++i, level);
    bank.record(owner, undefined, command, obs, after, rows, next, frames);
    obs = after;
    rows = next;
  }
  const click = (command, owner = 'writer') => {
    const next = structuredClone(rows);
    next[0][0] ^= 1;
    act(owner, command, next);
  };
  const change = (target) => act('other', { action_ref: extra, data: {} }, target.rows, 2);
  const read = () => bank.read(obs)?.controls;
  function choose(target = scene, reader = 'reader') {
    const targets = new Map(
      target.clicks.map((command) => ['ACTION6:' + command.data.x + ',' + command.data.y, { command }]),
    );
    return compareControls(read(), reader, rows, [extra, ...targets.keys()], targets);
  }
  return { click, act, change, read, choose };
}
for (const [p, q, extra] of [
  [{}, { x: 13, y: 26, inks: [9, 6, 3] }, 'ACTION5'],
  [
    { w: 9, h: 7, vertical: true, inks: [11, 12, 4], rim: 2 },
    { w: 9, h: 7, vertical: true, inks: [4, 11, 12], rim: 2, x: 31, y: 9 },
    'ACTION3',
  ],
]) {
  test('Réidentifier après déplacement et permutation avec ' + extra, () => {
    const source = board(p),
      target = board(q),
      r = run(source, extra);
    r.click(source.clicks[2]);
    r.change(target);
    const test = r.choose(target);
    assert.equal(test.ref, 'r1');
    assert.equal(test.evidence, 'r2');
    assert.equal(test.rule, 'C13');
    assert.equal(test.controlBank.novel, true);
    const expected = target.clicks[1].data;
    assert.equal(test.action, 'ACTION6:' + expected.x + ',' + expected.y);
    assert.deepEqual(
      test.predictions.map((p) => p.outcome),
      ['changed', 'stable'],
    );
    assert.equal(r.choose(target, 'writer'), undefined);
  });
}

test('Une confirmation par le lecteur préserve la preuve du producteur', () => {
  const s = board(),
    r = run(s);
  r.click(s.clicks[2]);
  for (const c of s.clicks) r.click(c, 'reader');
  const test = r.choose();
  assert.equal(test.producer, 'writer');
  assert.equal(test.evidence, 'r2');
  assert.equal(test.controlBank.novel, false);
});
test('Un démenti retire uniquement la liaison concernée pour tous les auteurs', () => {
  const s = board(),
    r = run(s);
  r.click(s.clicks[2]);
  r.click(s.clicks[0]);
  r.click(s.clicks[0], 'reader');
  const next = structuredClone(s.rows);
  next[0][0] = 1;
  r.act('reader', s.clicks[0], next);
  const test = r.choose();
  assert.deepEqual(test.controlBank.rejected, [3]);
  assert.equal(test.controlBank.target, 6);
  assert.equal(test.controlBank.source, 9);
});
test('Pas de transfert sans trame, après annulation ou sur une autre palette', () => {
  const s = board(),
    r = run(s);
  const changed = structuredClone(s.rows);
  changed[0][0] = 1;
  r.act('writer', s.clicks[2], changed, 1, []);
  assert.equal(r.choose(), undefined);
  r.click(s.clicks[2]);
  r.act('other', { action_ref: 'ACTION7', data: {} }, s.rows);
  assert.equal(r.choose(), undefined);
  r.click(s.clicks[2]);
  const target = board({ inks: [3, 6, 8] });
  r.change(target);
  assert.equal(r.choose(target), undefined);
});
test('Deux panneaux compatibles ou une réaction interne ne justifient pas un transfert', () => {
  const s = board(),
    r = run(s);
  const next = structuredClone(s.rows);
  next[2][2] = 0;
  r.act('writer', s.clicks[0], next);
  assert.equal(r.choose(), undefined);
  const v = run(s);
  v.click(s.clicks[0]);
  const other = board({ y: 27 });
  for (let y = 0; y < 16; y++) other.rows[y] = s.rows[y];
  v.change(other);
  assert.equal(v.choose(other), undefined);
});
