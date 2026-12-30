import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveOptions } from '../src/gsa/transport/options.ts';
import { MiB, MemoryGovernor } from '../src/gsa/transport/memory.ts';

function group(settings = {}) {
  return new MemoryGovernor(
    resolveOptions({ mem: 400, ...settings }),
    new Map([
      ['wide', 3],
      ['narrow', 1],
    ]),
  );
}

test('Returning search queues releases loans and redistributes the original weighted allotment', () => {
  const g = group();
  assert.equal(g.grant('wide'), 210 * MiB);
  assert.equal(g.grant('narrow'), 70 * MiB);
  assert.throws(() => g.grant('narrow'), /Concurrent/);
  g.checkpoint('narrow', 64 * MiB, 128 * MiB);
  assert.equal(g.grant('narrow'), 128 * MiB);
  assert.equal(g.loans, 58 * MiB);
  assert.ok(g.committed <= g.limit);
  g.release('wide');
  assert.equal(g.quota('narrow'), 280 * MiB);
  assert.equal(g.committed, 128 * MiB);
  g.checkpoint('narrow', 120 * MiB);
  assert.equal(g.loans, 0);
  assert.equal(g.grant('narrow'), 280 * MiB);
  g.release('narrow');
  assert.equal(g.committed, 0);
  assert.equal(g.tracked, 0);
  assert.throws(() => g.grant('narrow'), /No live/);
});

test('Borrowing respects the mapped threshold, pool, and reservations for live relay searches', () => {
  const g = group();
  g.checkpoint('narrow', 50 * MiB, 130 * MiB);
  assert.equal(g.sample(100, 301 * MiB), true);
  assert.equal(g.grant('narrow'), 70 * MiB);
  g.sample(200);
  g.checkpoint('narrow', 60 * MiB, 235 * MiB);
  assert.equal(g.grant('narrow'), 70 * MiB);
  g.checkpoint('narrow', 60 * MiB, 130 * MiB);
  assert.equal(g.reserve(100 * MiB), true);
  assert.equal(g.grant('wide'), 210 * MiB);
  assert.equal(g.reserve(140 * MiB), false);
  assert.equal(g.grant('narrow'), 70 * MiB);
  assert.equal(g.report().denied, 3);
  assert.equal(group({ 'elastic-pool-pct': 0 }).cap, 8 * MiB);
  assert.equal(group({ 'elastic-mem': false }).cap, 0);
});

test('Governor corrects estimates, GC is optional, fuse requires sustained excess', () => {
  const g = group();
  let collections = 0;
  const gc = () => collections++;
  g.checkpoint('wide', 80 * MiB);
  assert.equal(g.sample(0, 160 * MiB, gc), true);
  assert.equal(g.quota('wide'), Math.floor((210 * MiB * 0.85) / 0.7 / 2));
  assert.ok(g.sample(100, 602 * MiB, gc));
  assert.equal(collections, 1);
  assert.ok(g.sample(185, 120 * MiB, gc));
  assert.ok(g.sample(210, 625 * MiB, gc));
  assert.ok(g.sample(309, 625 * MiB, gc));
  assert.equal(g.sample(310, 625 * MiB, gc), false);
  assert.equal(collections, 2);
  assert.equal(g.report().peak_mapped, 625 * MiB);
  assert.throws(() => g.checkpoint('wide', NaN), /Invalid/);
  const off = group({ 'mem-fuse': 0 });
  for (const at of [0, 150, 300]) assert.ok(off.sample(at, 1024 * MiB));
});
