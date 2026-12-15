#!/usr/bin/env node
// Run from scripts after integration, or pass a project root and engine module:
// node scripts/check-hdl2-solo-exchange.mjs [project-root] [engine-module]
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(process.argv[2] || fileURLToPath(new URL('..', import.meta.url)));
const enginePath = path.resolve(process.argv[3] || path.join(root, 'src/games/hdl2/engine.mjs'));
const { default: HDL2Engine } = await import(pathToFileURL(enginePath));
const { default: levels } = await import(pathToFileURL(path.join(root, 'src/games/hdl2/levels.mjs')));
const witnesses = JSON.parse(await fs.readFile(path.join(root, 'docs/games/hdl2-witnesses.json'), 'utf8')).levels;
const checks = [];

function check(name, run) {
  run();
  checks.push(name);
}

function world(engine) {
  const { moves, ...state } = engine.state;
  return structuredClone(state);
}

function actor(engine, id) { return engine.state.actors.find((item) => item.id === id); }
function crate(engine, id) { return engine.state.crates.find((item) => item.id === id); }
function position(item) { return [item.x, item.y]; }
function gripIds(engine, id) { return engine.getGrips(id).map((grip) => grip.actorId).sort(); }

function replayPrefix(engine, level, count) {
  const commands = witnesses.find((entry) => entry.level === level).actions.slice(0, count);
  assert.equal(commands.length, count);
  for (const [index, command] of commands.entries()) {
    const event = typeof command === 'number' ? engine.step(command) : engine.step(command.action, command);
    assert.equal(event.blocked, false, 'L' + level + ' preparation blocked at command ' + (index + 1));
  }
}

function transferred(event) {
  assert.equal(event.kind, 'mechanisms');
  assert.equal(event.blocked, false, event.reason);
  assert.equal(event.changed, true);
}

function heldActor(id, x, y) { return { id, x, y, released: false }; }
function greenCrate(id, x, y, sides) {
  return { id, color: 'green', x, y, handles: sides.map((side) => ({ side, type: 'push' })) };
}

function fixture({ actors, crates, stations = [[3, 3], [8, 3]], mechanisms = [], plates = [], gates = [] }) {
  return new HDL2Engine([{
    id: 'solo-exchange-fixture',
    floor: Array.from({ length: 12 }, () => '.'.repeat(12)),
    actors,
    crates,
    targets: crates.map((item, index) => ({ color: item.color, x: 1 + index * 2, y: 10 })),
    mechanisms: [...stations.map(([x, y]) => ({ x, y, kind: 'exchange' })), ...mechanisms],
    plates,
    gates
  }]);
}

check('L1: transfer while holding, without release click; undo restores the grip', () => {
  const engine = new HDL2Engine([levels[0]]);
  replayPrefix(engine, 1, 32);
  const before = world(engine);
  const historyLength = engine.history.length;
  assert.deepEqual(position(actor(engine, 'b')), [3, 9]);
  assert.deepEqual(gripIds(engine, 'g1'), ['b']);

  transferred(engine.step(5));
  assert.deepEqual(position(actor(engine, 'b')), [9, 9]);
  assert.equal(actor(engine, 'b').released, true);
  assert.deepEqual(actor(engine, 'a'), before.actors.find((item) => item.id === 'a'));
  assert.deepEqual(engine.state.crates, before.crates);
  assert.deepEqual(gripIds(engine, 'g1'), []);
  assert.equal(engine.history.length, historyLength + 1);

  assert.equal(engine.step(7).changed, true);
  assert.deepEqual(world(engine), before);
  assert.deepEqual(gripIds(engine, 'g1'), ['b']);
  assert.equal(engine.history.length, historyLength);
});

check('L7: actor on the pad leaves the held brown crate and the other two actors in place', () => {
  const engine = new HDL2Engine([levels[6]]);
  replayPrefix(engine, 7, 15);
  const before = world(engine);
  assert.deepEqual(position(actor(engine, 'c')), [8, 5]);
  assert.deepEqual(position(crate(engine, 'm1')), [9, 5]);
  assert.deepEqual(gripIds(engine, 'm1'), ['a', 'b', 'c']);

  transferred(engine.step(5));
  assert.deepEqual(position(actor(engine, 'c')), [5, 4]);
  assert.equal(actor(engine, 'c').released, true);
  assert.deepEqual(engine.state.crates, before.crates);
  for (const id of ['a', 'b']) assert.deepEqual(actor(engine, id), before.actors.find((item) => item.id === id));
  assert.deepEqual(gripIds(engine, 'm1'), ['a', 'b']);
});

check('Solo arrival beside a new handle stays detached until a successful walking step', () => {
  const engine = fixture({
    actors: [heldActor('a', 3, 3)],
    crates: [greenCrate('source', 4, 3, ['W']), greenCrate('destination', 9, 3, ['W'])]
  });
  const before = world(engine);
  assert.deepEqual(gripIds(engine, 'source'), ['a']);

  transferred(engine.step(5));
  assert.deepEqual(position(actor(engine, 'a')), [8, 3]);
  assert.equal(actor(engine, 'a').released, true);
  assert.deepEqual(engine.state.crates, before.crates);
  assert.deepEqual(gripIds(engine, 'destination'), []);

  // Walking toward the adjacent crate must not push it on arrival.
  const arrived = world(engine);
  const historyLength = engine.history.length;
  const blocked = engine.step(4);
  assert.equal(blocked.blocked, true);
  assert.equal(blocked.kind, 'collision');
  assert.deepEqual(world(engine), arrived);
  assert.equal(engine.history.length, historyLength);
  assert.equal(engine.step(3).blocked, false);
  assert.deepEqual(position(actor(engine, 'a')), [7, 3]);
  assert.equal(actor(engine, 'a').released, false);
  assert.deepEqual(engine.state.crates, before.crates);
});

check('Two centered actors swap while both held outside crates remain stationary', () => {
  const engine = fixture({
    actors: [heldActor('a', 3, 3), heldActor('b', 8, 3)],
    crates: [greenCrate('left', 3, 4, ['N']), greenCrate('right', 8, 4, ['N'])]
  });
  const before = world(engine);
  assert.deepEqual(gripIds(engine, 'left'), ['a']);
  assert.deepEqual(gripIds(engine, 'right'), ['b']);

  transferred(engine.step(5));
  assert.deepEqual(position(actor(engine, 'a')), [8, 3]);
  assert.deepEqual(position(actor(engine, 'b')), [3, 3]);
  assert.equal(actor(engine, 'a').released, true);
  assert.equal(actor(engine, 'b').released, true);
  assert.deepEqual(engine.state.crates, before.crates);
  assert.deepEqual(gripIds(engine, 'left'), []);
  assert.deepEqual(gripIds(engine, 'right'), []);
});

check('A centered actor has priority over the opposite crate crew; ordinary carriers keep holding', () => {
  const engine = fixture({
    stations: [[3, 3], [4, 3]],
    actors: [heldActor('solo', 3, 3), heldActor('carrier', 4, 2)],
    crates: [greenCrate('moving', 4, 3, ['W', 'N', 'E'])]
  });
  assert.deepEqual(gripIds(engine, 'moving'), ['carrier', 'solo']);

  transferred(engine.step(5));
  assert.deepEqual(position(crate(engine, 'moving')), [3, 3]);
  assert.deepEqual(position(actor(engine, 'solo')), [4, 3]);
  assert.equal(actor(engine, 'solo').released, true);
  assert.deepEqual(position(actor(engine, 'carrier')), [3, 2]);
  assert.equal(actor(engine, 'carrier').released, false);
  assert.deepEqual(gripIds(engine, 'moving'), ['carrier']);
});

check('A failed exchange leaves positions, grips, rotation and undo history unchanged', () => {
  const engine = fixture({
    stations: [[3, 3], [4, 3]],
    actors: [heldActor('solo', 3, 3), heldActor('carrier', 5, 3)],
    crates: [greenCrate('moving', 4, 3, ['W', 'E']), greenCrate('rotating', 7, 7, ['N']), greenCrate('gate-weight', 8, 8, [])],
    mechanisms: [{ x: 7, y: 7, kind: 'rotate' }],
    plates: [{ x: 5, y: 3, color: 6 }],
    gates: [{ x: 8, y: 8, color: 6 }]
  });
  const before = world(engine);
  const historyLength = engine.history.length;
  const moves = engine.state.moves;
  const event = engine.step(5);
  // The carrier and solo actor would collide, and the carrier leaving the
  // plate would close a gate beneath a crate. Both checks must still run.
  assert.equal(event.changed, false);
  assert.equal(event.blocked, true);
  assert.match(event.reason, /Another actor is in the way/);
  assert.deepEqual(event.flash.gates, [0]);
  assert.deepEqual(event.flash.plates, [0]);
  assert.deepEqual(world(engine), before);
  assert.deepEqual(gripIds(engine, 'moving'), ['carrier', 'solo']);
  assert.equal(engine.history.length, historyLength);
  assert.equal(engine.state.moves, moves + 1);
});

console.log(JSON.stringify({ status: 'PASS', checks: checks.length, cases: checks }, null, 2));
