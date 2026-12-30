import test from 'node:test';
import assert from 'node:assert/strict';
import { revivingService } from '../src/gsa/revive-search.ts';
import { reviveTransport, revivingTransportService } from '../src/gsa/revive-transport.ts';
import { transportLanes } from '../src/gsa/parallel-transport.ts';
import { board } from '../src/games/pico/board.ts';

test('Verified closures and outgoing publications survive a denied grant, never a new job', async () => {
  function* run(job, lease) {
    if (job.phase) {
      assert.equal(lease.proofs.known('r', 'x'), true);
      lease.proofs.publish('r', new Set(['z']));
      return { status: 'solved', expanded: 1 };
    }
    assert.equal(lease.proofs.known('r', 'x'), false);
    yield { stored: 4, request: 32, expanded: 1, witnesses: [] };
    assert.ok(
      lease.proofs.blocked(
        'r',
        'x',
        String,
        () => false,
        () => [],
      ),
    );
    lease.proofs.publish('r', new Set(['y']));
    return { status: 'budget', expanded: 2 };
  }
  const advance = revivingService(run, (job, phase) => ({ ...job, phase }), { sleep: async () => {} });
  const msg = { lease: { bytes: 8, mail: [] }, exchange: { mode: 'exchange', proofs: [] } };
  const start = { ...msg, job: { limit: 5 } };
  await advance(start);
  const end = await advance({
    ...msg,
    exchange: { mode: 'exchange', proofs: [{ rule: 'r', states: ['x'] }] },
  });
  assert.deepEqual(end.exchange, {
    proofs: [
      { rule: 'r', states: ['y'] },
      { rule: 'r', states: ['z'] },
    ],
    accepted: 1,
    hits: 2,
    rejected: 0,
  });
  assert.equal((await advance(start)).done, false);
});

test('Revival retains one budget and paces short failures after a denied grant', async () => {
  const budgets = [],
    delays = [];
  function* run(job, lease) {
    budgets.push(job.limit);
    yield { expanded: 1, stored: 8, request: 32, witnesses: [] };
    if (lease.bytes === 32) return { status: 'solved', expanded: 2 };
    return { status: 'budget', expanded: 2 };
  }
  const service = revivingService(run, (job, phase) => ({ ...job, phase }), {
    now: () => 0,
    sleep: async (n) => {
      delays.push(n);
    },
  });
  const msg = (bytes) => ({ lease: { bytes, mail: [] } });
  assert.equal((await service({ ...msg(8), job: { limit: 7 } })).value.expanded, 1);
  assert.equal((await service(msg(8))).value.expanded, 3);
  assert.equal((await service(msg(8))).value.expanded, 5);
  assert.deepEqual(await service(msg(32)), { done: true, value: { expanded: 6, status: 'solved' } });
  assert.deepEqual(budgets, [7, 5, 3]);
  assert.deepEqual(delays, [20, 40]);
});
test('No revival for exhaustion, ordinary limits, or exact policies', async () => {
  for (const status of ['budget', 'exhausted']) {
    const service = revivingService(
      function* () {
        return { status, expanded: 2 };
      },
      () => {
        throw Error('revived');
      },
    );
    assert.equal(
      (await service({ job: { limit: 10 }, lease: { bytes: 10, mail: [] } })).value.status,
      status,
    );
  }
  assert.equal(reviveTransport({ mode: 'compact' }, 1), undefined);
});
test('New phases change exploration and replay a real solution without changing their parent', async () => {
  const b = board('#######\n#@ $ .#\n#######');
  const { job } = transportLanes(b, b.start, 4).find((l) => l.job.mode === 'features');
  const before = structuredClone(job);
  const next = reviveTransport(job, 1);
  assert.deepEqual(job, before);
  assert.notDeepEqual(next.tuning.policies, job.tuning.policies);
  const advance = revivingTransportService();
  const lease = { bytes: 8 * 1024 * 1024, mail: [] };
  let point = await advance({ job: next, lease });
  while (!point.done) point = await advance({ lease });
  assert.equal(point.value.status, 'solved');
  assert.ok(b.solved(point.value.moves.reduce((s, a) => b.step(s, a), b.start)));
});
