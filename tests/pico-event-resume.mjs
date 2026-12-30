import assert from 'node:assert/strict';
import test from 'node:test';
import { finish } from '../src/gsa/search-coordinator.ts';
import { World, replay } from '../src/gsa/transport/world.ts';
import { readGrid } from '../src/gsa/transport/collection.ts';
import { resolveOptions } from '../src/gsa/transport/options.ts';
import { Run } from '../src/gsa/transport/run.ts';
import { laneWorker } from '../src/gsa/transport/lane-worker.ts';
import { PortfolioState } from '../src/gsa/transport/portfolio-state.ts';
import { fa2 } from '../src/gsa/transport/fa2.ts';
import { EventRing } from '../src/gsa/transport/event-ring.ts';
import { boards } from '../src/games/pico/levels.ts';
const w = new World(
  readGrid(['#########', '#       #', '#@ $ .  #', '#  $ .  #', '#       #', '#########']),
  false,
);
const cfg = resolveOptions({
  mem: 128,
  nodes: 8192,
  procs: 2,
  t: 15,
  'relay-trial': false,
  'revive-root': true,
});
function experiment(c = cfg, lanes = ['fa2']) {
  let n = 0;
  const group = new PortfolioState(
    w,
    c,
    { lanes, seed: [4, 4, 4] },
    { next: () => ++n, discard: () => {} },
    0,
  );
  const lane = group.lanes.get('fa2');
  const first = group.dispatch(lane, 0, 0);
  assert.equal(first.job.prefix, undefined);
  const fail = (d, turns, when) => {
    const outcome = new Run(w, c, 'fa2').end('memory');
    Object.assign(outcome.stats.extra, { fa2_turns: turns, ring_retry: 1 });
    group.receive(lane, { id: d.id, outcome }, when);
  };
  return { group, lane, first, fail };
}
test('A single plan reclaims the ring on a verified intermediate root and rejoins the actual start', () => {
  const { group, lane, first, fail } = experiment();
  fail(first, 3, 100);
  const retry = group.dispatch(lane, 0, 101);
  assert.notEqual(retry.id, first.id);
  assert.deepEqual(retry.job.data.eventPhase, { single: true, used: 3 });
  assert.equal(retry.job.prefix.length, 2);
  const worker = laneWorker();
  try {
    let request = retry;
    for (let at = 102; at < 140; at++) {
      const reply = worker.handle(request);
      group.receive(lane, reply, at);
      if (group.done) break;
      request = group.dispatch(lane, 0, at + 1);
    }
    assert.equal(group.done, true);
    const result = group.result(140);
    assert.ok(result.route);
    assert.ok(replay(w.problem, result.route.commands).solved);
    assert.equal(result.stats.details.portfolio.fa2.stats.details.fa2_won, 'revive');
    assert.ok(result.stats.details.portfolio.fa2.stats.extra.fa2_turns >= 3);
  } finally {
    worker.close();
  }
});
test('Retry requires a remaining turn and a second retry requires a larger quota', () => {
  const budget = { ...cfg, 'fa2-lane-solo': true };
  const spent = experiment(budget);
  spent.fail(spent.first, 8, 100);
  assert.ok(spent.group.done);
  const exhausted = experiment();
  exhausted.fail(exhausted.first, 3, 100);
  exhausted.fail(exhausted.group.dispatch(exhausted.lane, 0, 101), 4, 110);
  assert.ok(exhausted.group.done);
  const freed = experiment(cfg, ['fa2', 'macro']);
  freed.fail(freed.first, 1, 100);
  const retry = freed.group.dispatch(freed.lane, 0, 101);
  const producer = freed.group.lanes.get('macro');
  const m = freed.group.dispatch(producer, 1, 101);
  freed.group.receive(producer, { id: m.id, outcome: new Run(w, cfg, 'macro').end('exhausted') }, 105);
  freed.fail(retry, 2, 110);
  assert.equal(freed.group.done, false);
  assert.equal(freed.group.dispatch(freed.lane, 0, 111).job.phase, 2);
});
test('A delayed plan arrives after the primary trial, or wakes it on producer retirement', () => {
  const c = { ...cfg, 'fa2-plan-stream': false, 'fa2-festplan': false, 'plan4-scope': '' };
  for (const sent of [false, true]) {
    let offered;
    const trials = [];
    function* run(model, cfg, t) {
      trials.push(t.order);
      return new Run(model, cfg, 'fa2').end('exhausted');
    }
    const t = { listen: true, receivePlan: () => offered, lease: { bytes: 1 << 26, mail: [] } };
    const ring = new EventRing(new Run(w, c, 'fa2', t), t, run).solve();
    assert.equal(ring.next().value.idle, true);
    if (sent) offered = { initial: 0, entries: [{ from: 2, to: 3, until: 1 }] };
    assert.equal(ring.next().done, true);
    assert.deepEqual(trials, sent ? [undefined, offered] : [undefined]);
  }
});
test('A positive sub-quantum solo budget grants exactly one handoff', () => {
  const start = new World(readGrid(boards[0].split('\n')));
  const r = finish(fa2(start, { ...cfg, t: 0, nodes: 17, strategy: 'fa2', 'fa2-lane-solo': true }));
  assert.equal(r.end, 'timeout');
  assert.equal(r.stats.nodes, 1024);
  assert.equal(r.stats.extra.fa2_turns, 1);
  assert.equal(r.stats.extra.fa2_p4_nodes, 0);
  assert.equal(r.stats.details.fa2_p4_end, 'fa2: plan4 incomplete');
  assert.equal(r.stats.details.fa2_v2_end, 'timeout');
});
