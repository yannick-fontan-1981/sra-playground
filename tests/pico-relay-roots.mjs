import test from 'node:test';
import assert from 'node:assert/strict';
import { finish } from '../src/gsa/search-coordinator.ts';
import { resolveOptions } from '../src/gsa/transport/options.ts';
import { World, replay } from '../src/gsa/transport/world.ts';
import { readGrid } from '../src/gsa/transport/collection.ts';
import { RelayBank } from '../src/gsa/transport/relay-store.ts';
import { RelayBudget } from '../src/gsa/transport/relay-budget.ts';
import { RelayObserver } from '../src/gsa/transport/relay-observer.ts';
import { macroLane } from '../src/gsa/transport/macro.ts';
import { hubPull } from '../src/gsa/transport/hub-pull.ts';

const w = new World(
  readGrid(['#########', '#       #', '#@ $ .  #', '#  $ .  #', '#       #', '#########']),
  false,
);
const cfg = resolveOptions({ strategy: 'all', mem: 512, t: 360 });
const [a, b] = w.start.boxes;
const prefix = [
  { from: a, dir: 3 },
  { from: a + 1, dir: 3 },
];
const suffix = [
  { from: b, dir: 3 },
  { from: b + 1, dir: 3 },
];
const state = w.follow(w.start, prefix);
const forward = { source: 'macro', actions: prefix, state, on: 1, expanded: 32 };
const backward = { source: 'hub-pull', actions: suffix, state, depth: 2, on: 1, expanded: 500 };
test('An inverse relay dump restores the child with the required final operator side', () => {
  const files = new Map();
  const bank = new RelayBank(w, cfg, (f, body) => files.set(f, body), 0, 'back');
  assert.ok(!bank.submit({ ...backward, actions: suffix.slice(0, 1) }));
  assert.equal(files.size, 0);
  assert.ok(bank.submit(backward));
  const body = files.get('back/back-00-hub-pull-d2-end' + w.labels[state.player] + '.xsb');
  const child = new World(readGrid(body.trimEnd().split('\n')), false);
  assert.deepEqual(child.start, w.start);
  assert.deepEqual(
    child.goals,
    [...state.boxes].sort((a, b) => a - b),
  );
  assert.ok(child.solved(child.follow(child.start, prefix).boxes));
});
test('Workers post physical prefixes and inverse suffixes to separate indexes', () => {
  const bank = new RelayBank(w, cfg);
  assert.ok(bank.submit(forward));
  assert.ok(bank.submit(backward));
  assert.equal(bank.submit({ ...forward, source: 'novelty' }), false);
  assert.equal(bank.report().dups, 1);
  assert.equal(bank.submit({ ...forward, state: w.start }), false);
  assert.equal(bank.submit({ ...backward, actions: suffix.slice(0, 1) }), false);
  assert.equal(bank.report().bad, 2);
  for (const [delivery, path] of [
    [bank.boards[0], suffix],
    [bank.boards[1], prefix],
  ]) {
    const { route } = bank.compose(delivery, path);
    assert.ok(replay(w.problem, route.commands).solved);
    assert.deepEqual(route.actions, prefix.concat(suffix));
  }
  assert.ok(bank.recover(suffix));
  assert.equal(bank.recover(prefix), undefined);
});
test('A bridge arriving on the wrong side never wins, but can seed a fresh forward trial', () => {
  const hall = new World(readGrid(['#########', '#.@$    #', '#########']), false);
  const bank = new RelayBank(hall, cfg);
  const [p] = hall.start.boxes;
  const next = { boxes: [p + 1], player: p + 2 };
  assert.ok(
    bank.submit({
      source: 'pull',
      state: next,
      on: 0,
      depth: 3,
      expanded: 8,
      actions: [
        { from: p + 1, dir: 2 },
        { from: p, dir: 2 },
        { from: p - 1, dir: 2 },
      ],
    }),
  );
  const child = [{ from: p, dir: 3 }];
  const result = bank.compose(bank.boards[0], child);
  assert.equal(result.error, 'back-region');
  assert.equal(result.route, undefined);
  assert.equal(bank.boards.at(-1).post.source, 'back-end');
});
test('The child portfolio obeys time credit, headroom and single-use reverse posts', () => {
  const bank = new RelayBank(w, cfg, undefined, 0);
  bank.submit(forward);
  bank.submit(backward);
  const diagnostics = [];
  const budget = new RelayBudget(bank, 240000, (x) => diagnostics.push(x));
  assert.equal(budget.ready(0, 1000), undefined);
  assert.equal(budget.ready(500 * 1048576, 21000), undefined);
  assert.equal(budget.skipped, 1);
  const one = budget.ready(0, 22000);
  assert.equal(one.picked.id, 0);
  assert.equal(one.cfg.mem, 64);
  assert.equal(one.cfg['relay-child'], true);
  assert.equal(one.cfg['relay-trial'], false);
  assert.equal(budget.ready(0, 22100), undefined);
  budget.finish(one, undefined, 23200);
  assert.equal(budget.spent, 1200);
  assert.match(diagnostics[0], /^relay: trial board 0 .*killed .*spent 1\.2/);
  assert.throws(() => budget.finish(one), /closed/);
  const two = budget.ready(0, 40000);
  assert.equal(two.end, state.player);
  assert.equal(two.picked.id, 1);
  const solved = finish(macroLane(two.w, two.cfg));
  const route = budget.finish(two, solved, 40600);
  assert.ok(replay(w.problem, route.commands).solved);
  assert.equal(bank.candidate().id, 0);
  assert.equal(budget.report(41000).trials.length, 2);
});
test('Independent rings try unseen roots newest first, with odd-phase and all-phase modes', () => {
  const bank = new RelayBank(w, { ...cfg, 'revive-root': true });
  const s = w.follow(w.start, prefix.slice(0, 1));
  assert.ok(bank.submit({ ...forward, actions: prefix.slice(0, 1), state: s, on: 0 }));
  assert.ok(bank.submit(forward));
  assert.equal(bank.pick('full', 0), undefined);
  assert.equal(bank.pick('full', 1).id, 1);
  assert.equal(bank.pick('full', 3).id, 0);
  assert.equal(bank.pick('reverse', 1).id, 1);
  assert.equal(bank.pick('full', 5).id, 1);
  const all = new RelayBank(w, { ...cfg, 'revive-root': true, 'revive-root-all': true });
  assert.ok(all.seed(bank.boards[0].commands));
  assert.equal(all.pick('macro', 0).id, 0);
  assert.equal(all.seed([16]), false);
});
test('Posting milestones use expanded routes and independently verifiable suffixes', () => {
  const settings = { ...cfg, nodes: 1000, 'revive-root': true, 'revive-root-first': 1, 'relay-dump': 'test' };
  const dump = new Map();
  const bank = new RelayBank(w, settings, (p, s) => dump.set(p, s));
  const solved = finish(macroLane(w, settings, { observer: new RelayObserver(bank) }));
  assert.ok(solved.route);
  assert.ok(bank.boards.length);
  for (const d of bank.boards)
    assert.deepEqual(replay(w.problem, d.commands).state.player, d.post.state.player);
  assert.match([...dump.values()].join(' '), /prefix_ok true/);
  const other = new RelayBank(w, cfg);
  finish(hubPull(w, { ...cfg, nodes: 100 }, { observer: new RelayObserver(other) }));
  assert.ok(other.boards.length);
  for (const d of other.boards) assert.ok(w.solved(w.follow(d.post.state, d.post.actions).boxes));
});
