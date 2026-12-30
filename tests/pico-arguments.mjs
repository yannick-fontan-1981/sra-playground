import assert from 'node:assert/strict';
import test from 'node:test';
import { boards } from '../src/games/pico/levels.ts';
import { finish } from '../src/gsa/search-coordinator.ts';
import { readGrid } from '../src/gsa/transport/collection.ts';
import { nativeLane } from '../src/gsa/transport/native-lane.ts';
import { readOptions, resolveOptions } from '../src/gsa/transport/options.ts';
import { World } from '../src/gsa/transport/world.ts';

const read = (...args) => resolveOptions(readOptions(args).values);

test('Alternative integer spellings reach the same reverse search frontier at the same expansion', () => {
  function run(budget) {
    const cfg = read('-strategy=reverse', '-nodes', budget, '-procs=1', '-mem=0x80');
    const w = new World(readGrid(boards[16].split('\n')));
    const { end, stats } = finish(nativeLane('reverse', w, cfg));
    return [end, stats.nodes, stats.stored, stats.best_h, stats.best_packed];
  }
  const reference = run('8');
  assert.equal(reference[1], 8);
  for (const raw of ['010', '0o10', '+0o_10', '0x_8', '0b1_000', '0_1_0']) {
    assert.deepEqual(run(raw), reference, raw);
  }
});

test('The signed and unsigned options use the Go radix and digit rules', () => {
  const cfg = read('-relay-end=-0x_10', '-hf-pull-nodes=1_024', '-dive-mem-w=0b_110', '-seed=0_17');
  assert.deepEqual([cfg['relay-end'], cfg['hf-pull-nodes'], cfg['dive-mem-w'], cfg.seed], [-16, 1024, 6, 15]);
  assert.equal(read('-seed=18_446_744_073_709_551_615').seed, (1n << 64n) - 1n);
  for (const s of [
    '08',
    '09',
    '1e2',
    '1.0',
    ' 1',
    '_1',
    '1__2',
    '0x',
    '0b2',
    '0o_8',
    '1_',
    '0x1_',
    '9007199254740993',
  ])
    assert.throws(() => read('-nodes=' + s), RangeError, s);
  for (const key of ['seed', 'dive-mem-w']) {
    for (const s of ['+1', '-0', '0x10000000000000000'])
      assert.throws(() => read('-' + key + '=' + s), RangeError);
  }
});

test('Fractional strategy weights accept decimal separators and exact binary exponents', () => {
  const cfg = read('-plan4-frac=0x_1.8p-3', '-hub-gen-init=.1_5', '-relay-phi=+1.2_5e-0_1', '-t=0XAp0');
  assert.deepEqual(
    [cfg['plan4-frac'], cfg['hub-gen-init'], cfg['relay-phi'], cfg.t],
    [0.1875, 0.15, 0.125, 10],
  );
  for (const [raw, n] of [
    ['-0X.8p+1', -1],
    ['0x1.00000000000008p0', 1],
    ['0x1.00000000000018p0', 1 + 2 * Number.EPSILON],
    ['0x1.fffffffffffffp1023', Number.MAX_VALUE],
    ['0x3p-1075', 2 * Number.MIN_VALUE],
    ['0x1p-1075', 0],
  ])
    assert.equal(read('-relay-phi=' + raw)['relay-phi'], n);
  for (const raw of ['0x10', '0x1__2p0', '0x1p+_3', '0b10', '1_._2', '1e+_7', '0x1p1024', '1e309'])
    assert.throws(() => read('-t=' + raw), RangeError, raw);
});

test('Duration components truncate to whole nanoseconds before addition and respect int64 bounds', () => {
  assert.equal(read('-festb-unit=1m0.125s500µs')['festb-unit'], 60125.5);
  assert.equal(read('-retarget-slice=1.9ns1.9ns')['retarget-slice'], 2e-6);
  assert.equal(read('-festb-unit=0.9ns0.9ns')['festb-unit'], 0);
  assert.equal(read('-retarget-slice=-1ns')['retarget-slice'], -1e-6);
  for (const raw of ['9223372036854775807ns', '-9223372036854775808ns', '2562047h47m16.854775807s'])
    assert.doesNotThrow(() => read('-retarget-slice=' + raw));
  for (const raw of [
    '9223372036854775808ns',
    '-9223372036854775809ns',
    '2562047h47m16.854775808s',
    '1_000ms',
    '1.2',
  ])
    assert.throws(() => read('-festb-unit=' + raw), RangeError, raw);
});
