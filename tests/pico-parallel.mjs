import test from 'node:test';
import assert from 'node:assert/strict';
import { Worker as Thread } from 'node:worker_threads';
import { coordinate, serveSearch, finish } from '../src/gsa/search-coordinator.ts';
import { parallelTransport } from '../src/gsa/parallel-transport.ts';
import { featureSteps, featureSearch } from '../src/gsa/feature-search.ts';
import { readTransport } from '../src/gsa/observed-transport.ts';
import { createPicoBackend } from '../src/games/pico/backend.ts';
import { refineWitness } from '../src/gsa/refine-witness.ts';

test('An incumbent can be improved inside its resource neighborhood without a board', () => {
  const edges = {
    idle: [
      ['air', 12],
      ['rail', 3],
      ['outside', 1],
    ],
    air: [['done', 1]],
    rail: [['done', 4]],
    outside: [['done', 1]],
    done: [],
  };
  const model = {
    key: String,
    solved: (s) => s === 'done',
    advance: (_, a) => a,
    projections: (s) => [s === 'rail' ? 'air' : s],
    successors: (s) => edges[s].map(([action, cost]) => ({ state: action, action, cost })),
  };
  const run = (n, lease) => finish(refineWitness(model, 'idle', ['air', 'done'], 13, n, lease));
  assert.deepEqual(run(8).actions, ['rail', 'done']);
  assert.equal(run(1).actions, undefined);
  assert.equal(run(8, { bytes: 16, mail: [] }).actions, undefined);
});

test('Both experimental workers independently earn level 17 in at most 600 commands', async (t) => {
  const { transportLanes, experimentalLanes } = await import('../src/gsa/parallel-transport.ts');
  const game = createPicoBackend();
  const load = () => game.dispatch({ type: 'load', code: 'PICO', level: 17 });
  const b = readTransport(load().frame);
  const all = transportLanes(b, b.start, 4, 600);
  assert.equal(
    all.reduce((sum, l) => sum + l.job.limit, 0),
    600000,
  );
  const features = experimentalLanes(b, b.start, 600);
  assert.ok(features.every((l) => l.job.mode === 'features'));
  assert.equal(features.length, 2);
  for (const lane of features) {
    const { result, stats } = await coordinate({
      lanes: [lane],
      worker: thread,
      bytes: 96 * 1024 * 1024,
      timeoutMs: 120000,
      accept: (r) => r.status === 'solved',
    });
    assert.equal(stats.failed + stats.timeouts, 0);
    assert.equal(result?.strategy, 'features');
    assert.ok(result.expanded <= lane.job.limit);
    assert.ok(result.moves.length <= 600);
    let o = load();
    for (const actionId of result.moves) o = game.dispatch({ type: 'action', actionId });
    assert.equal(o.state, 'WIN');
    assert.equal(o.levelsCompleted, 1);
    t.diagnostic(lane.job.tuning.policies.join(', ') + ' — ' + result.moves.length + ' commands');
  }
});

// Run the same module as the browser in isolated Node threads.
function thread() {
  return moduleThread(new URL('../src/gsa/transport-worker.ts', import.meta.url));
}
function moduleThread(entry) {
  const source = `
    import {parentPort} from 'node:worker_threads';
    globalThis.self=globalThis;
    self.postMessage=m=>parentPort.postMessage(m);
    await import(${JSON.stringify(entry.href)});
    parentPort.on('message',data=>self.onmessage({data}));
  `;
  const worker = new Thread(new URL('data:text/javascript,' + encodeURIComponent(source)));
  worker.on('message', (data) => worker.onmessage({ data }));
  worker.on('error', (error) => worker.onerror({ preventDefault() {}, error }));
  return worker;
}

test('Different relay portfolios share negative certificates and replay the winning route', async (t) => {
  const { relayTeam } = await import('../src/sic/relay-team.ts');
  const game = createPicoBackend();
  let o = game.dispatch({ type: 'load', code: 'PICO', level: 1 });
  const b = readTransport(o.frame);
  const { result, stats } = await relayTeam(b, b.start, 600, {
    worker: () => moduleThread(new URL('../src/sic/relay-worker.ts', import.meta.url)),
  });
  t.diagnostic(JSON.stringify(stats));
  assert.equal(stats.failed + stats.timeouts + stats.proofsRejected, 0);
  assert.equal(stats.started, 2);
  assert.equal(stats.forwarded, 0);
  assert.ok(stats.proofsSent > 0);
  assert.ok(result.moves.length <= 600);
  assert.ok(['retarget', 'retarget-base', 'anytime'].includes(result.strategy));
  for (const actionId of result.moves) o = game.dispatch({ type: 'action', actionId });
  assert.equal(o.levelsCompleted, 1);
});

test('The target worker releases its probe graph before the full forward phase on level 10', async () => {
  const { relayTeam } = await import('../src/sic/relay-team.ts');
  const game = createPicoBackend();
  let o = game.dispatch({ type: 'load', code: 'PICO', level: 10 });
  const b = readTransport(o.frame);
  const { result, stats } = await relayTeam(b, b.start, 600, {
    trials: [{ variant: 'retarget', proofs: 'read' }],
    bytes: 96 * 1024 * 1024,
    worker: () => moduleThread(new URL('../src/sic/relay-worker.ts', import.meta.url)),
  });
  assert.equal(stats.failed + stats.timeouts, 0);
  assert.ok(result.expanded <= 60000);
  assert.ok(result.moves.length <= 600);
  for (const actionId of result.moves) o = game.dispatch({ type: 'action', actionId });
  assert.equal(o.state, 'WIN');
});

test('Two isolated workers solve from the observed graph and release both leases', async () => {
  const game = createPicoBackend();
  let o = game.dispatch({ type: 'load', code: 'PICO' });
  const b = readTransport(o.frame);
  const { stats, result } = await parallelTransport(b, b.start, 600, {
    threads: 2,
    worker: thread,
    bytes: 24 * 1024 * 1024,
  });
  assert.equal(stats.started, 2);
  assert.equal(stats.failed, 0);
  assert.equal(stats.timeouts, 0);
  assert.ok(stats.peak <= 24 * 1024 * 1024);
  assert.ok(stats.released >= stats.peak);
  assert.equal(result.status, 'solved');
  for (const actionId of result.moves) o = game.dispatch({ type: 'action', actionId });
  assert.equal(o.levelsCompleted, 1);
});

function endpoint(run) {
  const advance = serveSearch(run);
  return {
    dead: false,
    terminate() {
      this.dead = true;
    },
    postMessage(message) {
      queueMicrotask(() => {
        if (!this.dead) this.onmessage({ data: advance(structuredClone(message)) });
      });
    },
  };
}
const checkpoint = (stored, request, witnesses = []) => ({ stored, request, expanded: 1, witnesses });

test('An idle lane releases its reservation while another is suspended', async () => {
  const history = [];
  const { result, stats } = await coordinate({
    bytes: 100,
    lanes: [
      { job: 'first', share: 1 },
      { job: 'second', share: 1 },
    ],
    worker: () =>
      endpoint(function* (name, lease) {
        history.push([name, lease.bytes]);
        if (name === 'second') return 'invalid';
        yield checkpoint(39, 90);
        history.push([name, lease.bytes]);
        return lease.bytes >= 90 ? 'verified' : 'budget';
      }),
    accept: (r) => r === 'verified',
  });
  assert.deepEqual(history, [
    ['first', 40],
    ['second', 40],
    ['first', 90],
  ]);
  assert.equal(result, 'verified');
  assert.equal(stats.grants, 1);
  assert.equal(stats.peak, 90);
});

test('All lanes at capacity retire without exceeding the ceiling or proving a deadlock', async () => {
  const { stats, result } = await coordinate({
    bytes: 100,
    lanes: [
      { job: 0, share: 1 },
      { job: 1, share: 1 },
    ],
    worker: () =>
      endpoint(function* (_, lease) {
        yield checkpoint(40, 110);
        assert.ok(lease.bytes < 110);
        return 'budget';
      }),
    accept: (r) => r !== 'budget',
  });
  assert.equal(result, undefined);
  assert.equal(stats.finished, 2);
  assert.equal(stats.timeouts, 0);
  assert.ok(stats.peak <= 100);
});

test('Mail only joins compatible models, in executable order', async () => {
  const proof = { key: 'account-enabled', reverse: true, actions: ['publish'] };
  const { result, stats } = await coordinate({
    bytes: 1000,
    lanes: [
      { job: 'back', share: 1, channel: 'delivery' },
      { job: 'other', share: 1, channel: 'other' },
      { job: 'front', share: 1, channel: 'delivery' },
    ],
    worker: () =>
      endpoint(function* (name, lease) {
        yield checkpoint(1, 20, name === 'back' ? [proof] : []);
        if (name !== 'front') {
          assert.deepEqual(lease.mail, []);
          return [];
        }
        assert.deepEqual(lease.mail, [proof]);
        return ['enable', ...lease.mail[0].actions];
      }),
    accept: (r) => r.length === 2,
  });
  assert.deepEqual(result, ['enable', 'publish']);
  assert.equal(stats.forwarded, 1);
});

test('An inverse witness completes a forward chain of numbered prerequisites', () => {
  const model = {
    key: String,
    solved: (n) => n === 300,
    features: (n) => ({
      distance: 300 - n,
      remaining: 300 - n,
      regions: 1,
      nearest: 1,
      mobility: 1,
      landmarks: 0,
      inaccessible: 0,
      spread: 0,
      prefixes: [n],
      atoms: [n],
      capabilities: [-n - 1],
    }),
    *moves(n) {
      yield { state: n + 1, actions: [n + 1] };
    },
  };
  const lease = { bytes: 4000000, mail: [] };
  const run = featureSteps(
    model,
    0,
    { limit: 270, policies: ['novelty'], experiments: { accessNovelty: true } },
    lease,
  );
  const first = run.next();
  assert.equal(first.done, false);
  assert.equal(first.value.expanded, 256);
  lease.mail.push({ key: '260', reverse: true, actions: Array.from({ length: 40 }, (_, i) => 261 + i) });
  const { value, done } = run.next();
  assert.ok(done);
  assert.equal(value.joins, 1);
  assert.deepEqual(
    value.actions,
    Array.from({ length: 300 }, (_, i) => i + 1),
  );
  assert.equal(featureSearch(model, 0, { limit: 270 }).status, 'budget');
});

test('Cancellation and worker failure release every worker', async () => {
  const abort = new AbortController(),
    workers = [];
  const run = coordinate({
    lanes: [
      { job: 1, share: 1 },
      { job: 2, share: 1 },
    ],
    bytes: 100,
    signal: abort.signal,
    worker: (i) => {
      if (i === 1) throw Error('unsupported');
      const w = {
        terminate() {
          this.dead = true;
        },
        postMessage() {},
      };
      workers.push(w);
      return w;
    },
    accept: () => true,
  });
  abort.abort();
  await assert.rejects(run, { name: 'AbortError' });
  assert.ok(workers.every((w) => w.dead));
});

test('An invalid short answer never wins over a replayable answer', async () => {
  const b = readTransport(createPicoBackend().dispatch({ type: 'load', code: 'PICO' }).frame);
  let count = 0;
  const { result, stats } = await parallelTransport(b, b.start, 600, {
    threads: 2,
    worker: () =>
      count++
        ? thread()
        : endpoint(function* () {
            return { status: 'solved', moves: [3], strategy: 'invalid' };
          }),
  });
  assert.equal(stats.finished, 2);
  assert.equal(result.strategy, 'compact-meet');
  assert.ok(b.solved(result.moves.reduce((s, id) => b.step(s, id), b.start)));
});
test('Every experimental configuration works on a graph outside compact capacity', async () => {
  const { transportLanes } = await import('../src/gsa/parallel-transport.ts');
  const { board } = await import('../src/games/pico/board.ts');
  const wall = '#'.repeat(261);
  const b = board([wall, '#@ $' + ' '.repeat(255) + '.#', wall].join('\n'));
  const lanes = transportLanes(b, b.start, 4);
  assert.equal(lanes.length, 4);
  assert.equal(
    lanes.reduce((n, l) => n + l.job.limit, 0),
    600000,
  );
  assert.ok(lanes.every((l) => l.job.mode === 'features'));
  for (const lane of lanes) {
    const { result, stats } = await coordinate({
      lanes: [lane],
      bytes: 16 * 1024 * 1024,
      worker: thread,
      accept: (r) => r.status === 'solved' && b.solved(r.moves.reduce((s, id) => b.step(s, id), b.start)),
    });
    assert.equal(stats.failed, 0);
    assert.equal(result?.strategy, 'features', JSON.stringify(lane.job.tuning));
  }
});

test('Feature workers exchange paths on a real observed board without either compact lane', async () => {
  const { transportLanes } = await import('../src/gsa/parallel-transport.ts');
  const game = createPicoBackend();
  const first = game.dispatch({ type: 'load', code: 'PICO', level: 1 });
  const b = readTransport(first.frame);
  const lanes = transportLanes(b, b.start, 4).filter((l) => l.job.mode === 'features');
  assert.equal(lanes.length, 2);
  const { stats, result } = await coordinate({
    lanes,
    bytes: 128 * 1024 * 1024,
    worker: thread,
    accept: (r) =>
      r.status === 'solved' &&
      r.moves.length <= 600 &&
      b.solved(r.moves.reduce((s, id) => b.step(s, id), b.start)),
  });
  assert.equal(stats.failed, 0);
  assert.ok(stats.forwarded > 0);
  assert.ok(stats.proofsSent > 0);
  assert.equal(stats.proofsRejected, 0);
  assert.equal(result?.status, 'solved');
  let o = first;
  for (const actionId of result.moves) o = game.dispatch({ type: 'action', actionId });
  assert.equal(o.levelsCompleted, 1);
});
