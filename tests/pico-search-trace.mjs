import assert from 'node:assert/strict';
import test from 'node:test';
import { finish } from '../src/gsa/search-coordinator.ts';
import { World, replay } from '../src/gsa/transport/world.ts';
import { readGrid } from '../src/gsa/transport/collection.ts';
import { knownPath } from '../src/gsa/transport/known-path.ts';
import { nativeLane } from '../src/gsa/transport/native-lane.ts';
import { resolveOptions } from '../src/gsa/transport/options.ts';
import { prepareFiles } from '../src/gsa/transport/interchange.ts';
import { boards } from '../src/games/pico/levels.ts';
const w = new World(readGrid(boards[2].split('\n')));
const cfg = resolveOptions({ strategy: 'macro', nodes: 500, mem: 256, 'macro-alt-plan': false });
const plain = finish(nativeLane('macro', w, cfg));
function probe(lane, inspection, nodes = 500) {
  const rows = [];
  const result = finish(
    nativeLane(
      lane,
      w,
      { ...cfg, strategy: lane, nodes, 'fx-trace': 'events' },
      {
        inspection,
        report: (kind, data) => rows.push({ kind, data }),
      },
    ),
  );
  const by = (kind) => rows.filter((x) => x.kind === kind).map((x) => x.data);
  return { result, by, events: by('fx-trace').join('').trim().split('\n') };
}
test('A diagnostic solution changes no frontier choices or physical commands', () => {
  assert.ok(replay(w.problem, plain.route.commands).solved);
  const boxes = w.start.boxes.map((x) => w.labels[x]).join(' ');
  const { result, by, events } = probe('macro', {
    oracle: plain.route.commands,
    path: plain.route.commands,
    watch: [boxes],
  });
  assert.deepEqual(result.route, plain.route);
  assert.equal(result.stats.best_packed, 40);
  assert.equal(result.stats.nodes, 328);
  assert.equal(events.filter((l) => l.startsWith('X ')).length, result.stats.nodes);
  assert.equal(events.filter((l) => l.startsWith('N ')).length, result.stats.stored);
  assert.ok(events.some((l) => l.startsWith('M 0 ')));
  assert.match(events[0], /^X 1 R 0 -1 0 0 0 71 82 1 \|/);
  const [found] = by('oracle')[0];
  assert.equal(found.lane, 'F1');
  assert.equal(found.Min, 0);
  assert.equal(found.Max, result.route.actions.length);
  assert.equal(found.stored_probed, result.stats.stored);
  assert.match(by('fx-out')[0].body, /macros_in_solution=/);
});
test('Event replay is a diagnosis, including when all proposed macro moves exist', () => {
  const { moves } = knownPath(w, plain.route.commands);
  const input = moves.map((m) => [w.labels[m.from], w.labels[m.to]]);
  const { result, by } = probe('macro', { moves: input });
  assert.equal(result.end, 'observed');
  assert.equal(result.route, undefined);
  assert.equal(by('fx-replay')[0].length, moves.length);
  const rejected = probe('macro', { moves: [[-1, -1]] });
  assert.match(rejected.by('fx-replay')[0][0], /NOTGEN/);
  assert.throws(
    () => prepareFiles(w, { ...cfg, 'fx-replay': 'bad' }, { read: () => 'a 1' }),
    /Expected source/,
  );
  assert.throws(() => prepareFiles(w, { ...cfg, 'fx-sol': 'bad' }, { read: () => 'zzzz' }));
});
test('An incomplete search never returns the observed solution, including backward and novelty lanes', () => {
  for (const [lane, id] of [
    ['pull', 'B3'],
    ['novelty', 'F3'],
    ['macro', 'F1'],
  ]) {
    const { result, by } = probe(lane, { oracle: plain.route.commands }, 10);
    assert.equal(result.route, undefined);
    assert.equal(result.stats.nodes, 10);
    assert.equal(by('oracle')[0][0].lane, id);
  }
});
