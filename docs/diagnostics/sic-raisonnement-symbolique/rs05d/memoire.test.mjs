import test from 'node:test';
import assert from 'node:assert/strict';
import { FunctionalMemory, scopeQuestion, reuseScope } from '../../../../src/sic/functional-memory.ts';
import { supposer } from '../rs04/supposer.mjs';

function experiment({ x = 1, y = 2, ink = 4, size = 1, owner = 'locator', reader = 'scope' } = {}) {
  const memory = new FunctionalMemory();
  const frame = Array.from({ length: 12 }, () => Array(12).fill(0));
  for (let r = y; r < y + size; r++) for (let c = x; c < x + size; c++) frame[r][c] = ink;
  const scene = {
    universe_ref: 'U',
    boxes: [
      [x, y, x + size - 1, y + size - 1],
      [0, 1, 0, 1],
    ],
    focus: [0, 1],
  };
  const site = { group: [0], point: [x, y], shape: 'rectangle' + size };
  const ask = (rows) => scopeQuestion(scene, site, rows);
  const action = { action_ref: 'ACTION6', data: { x, y } };
  const obs = (i, frame_hash = 'a') => ({
    observation_ref: 'state-' + i,
    level_epoch: 1,
    levels_completed: 0,
    state: 'PLAYING',
    frame_hash,
    available_action_refs: ['ACTION6'],
  });
  const run = (frames = [frame]) => memory.record(owner, ask(frame), action, obs(1), obs(2), frame, frame, frames);
  const read = (at = obs(2), rows = frame) => reuseScope(memory.read(at), reader, ask(rows));
  return { memory, frame, scene, site, owner, reader, ask, action, obs, run, read };
}

test('Restitution à une autre stratégie sur un groupe conservé, même après modification externe', () => {
  for (const data of [
    {},
    { x: 5, y: 3, ink: 11, size: 2 },
    { x: 3, y: 7, ink: 6, size: 3, owner: 'a', reader: 'b' },
  ]) {
    const f = experiment(data);
    assert.equal(f.read(), undefined);
    f.run();
    assert.equal(f.read().owner, f.owner);
    assert.equal(f.read().reader, f.reader);
    assert.equal(f.read().repeated, true);
    const moved = structuredClone(f.frame);
    moved[11][11] = 12;
    const now = f.obs(3, 'b');
    f.memory.record(
      'other',
      undefined,
      { action_ref: 'ACTION6', data: { x: 11, y: 11 } },
      f.obs(2),
      now,
      f.frame,
      moved,
      [moved],
    );
    const record = f.read(now, moved);
    assert.equal(record.repeated, false);
    assert.equal(record.conserved, true);
    assert.equal(record.before, 'state-1');
    assert.equal(record.after, 'state-2');
    moved[f.site.point[1]][f.site.point[0]]++;
    assert.equal(f.read(now, moved), undefined);
  }
});

test('Animation avec retour au même plateau, trame absente et question différente', () => {
  const f = experiment();
  const animated = structuredClone(f.frame);
  animated[0][1] = 8;
  f.run([animated, f.frame]);
  assert.equal(f.read(), undefined);
  const g = experiment();
  g.run([]);
  assert.equal(g.read(), undefined);
  const k = experiment();
  k.run();
  assert.equal(
    reuseScope(k.memory.read(k.obs(2)), k.reader, scopeQuestion(k.scene, { ...k.site, group: [1] }, k.frame)),
    undefined,
  );
  assert.equal(reuseScope(k.memory.read(k.obs(2)), k.owner, k.ask(k.frame)), undefined);
});

test('Une contradiction retire uniquement le témoin concerné', () => {
  const f = experiment();
  f.run();
  const point = [0, 1],
    q = scopeQuestion(f.scene, { point, group: [1] }, f.frame);
  f.memory.record(
    'locator',
    q,
    { action_ref: 'ACTION6', data: { x: 0, y: 1 } },
    f.obs(2),
    f.obs(3),
    f.frame,
    f.frame,
    [f.frame],
  );
  const flash = structuredClone(f.frame);
  flash[2][1] = 1;
  f.memory.record('probe', f.ask(f.frame), f.action, f.obs(3), f.obs(4), f.frame, f.frame, [flash, f.frame]);
  assert.equal(f.read(f.obs(4)), undefined);
  assert.equal(reuseScope(f.memory.read(f.obs(4)), f.reader, q).before, 'state-2');
});

test('Aucune autorité ni transfert sur un autre niveau, une autre interface ou après une rupture', () => {
  const f = experiment();
  f.run();
  assert.equal(f.read(f.obs(3)), undefined);
  assert.equal(f.read({ ...f.obs(2), level_epoch: 2 }), undefined);
  assert.equal(f.read({ ...f.obs(2), available_action_refs: ['ACTION1'] }), undefined);
  f.memory.record(
    'other',
    undefined,
    { action_ref: 'ACTION6', data: { x: 0, y: 1 } },
    f.obs(8),
    f.obs(9),
    f.frame,
    f.frame,
    [f.frame],
  );
  assert.equal(f.read(f.obs(9)), undefined);
});

test('Une interruption efface les preuves même si le plateau visible revient', () => {
  for (const command of ['RESET', 'ACTION7', 'ACTION1']) {
    const f = experiment();
    f.run();
    assert.ok(f.read());
    f.memory.record('other', undefined, { action_ref: command, data: {} }, f.obs(2), f.obs(3), f.frame, f.frame, [
      f.frame,
    ]);
    assert.equal(f.read(f.obs(3)), undefined);
  }
});

test('Une mémoire par session, avec une preuve attribuée uniquement au clic enregistré', () => {
  const a = experiment(),
    b = experiment();
  a.run();
  assert.ok(a.read());
  assert.equal(b.read(), undefined);
  b.memory.record(
    b.owner,
    b.ask(b.frame),
    { action_ref: 'ACTION6', data: { x: 0, y: 1 } },
    b.obs(1),
    b.obs(2),
    b.frame,
    b.frame,
    [b.frame],
  );
  assert.equal(b.read(), undefined);
  for (const changes of [{ universe_ref: 'V' }, { focus: [1] }]) {
    const changed = scopeQuestion({ ...a.scene, ...changes }, a.site, a.frame);
    assert.equal(reuseScope(a.memory.read(a.obs(2)), a.reader, changed), undefined);
  }
});

test('C13 et C24 sur les preuves observées', () => {
  const f = experiment();
  f.run();
  const reuse = f.read();
  const facts = [
    ['prévoit', 'visible', reuse.action, 'changed'],
    ['prévoit', 'silence', reuse.action, 'stable'],
    ['disponible', reuse.action],
    ['origine', reuse.after, reuse.owner],
    ['utilisation', reuse.reader, reuse.after],
  ];
  const hypotheses = supposer(
    facts.map((fait) => ({ fait, instant: 1, ref: reuse.after, contexte: 'focus' })),
    { instant: 1, contexte: 'focus' },
  );
  for (const id of ['C13', 'C24']) assert.ok(hypotheses.some((h) => h.id === id));
});
