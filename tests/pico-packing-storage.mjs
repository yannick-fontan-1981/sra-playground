import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compactOffers, countOffers, offerAt } from '../src/gsa/transport/plan-v2.ts';
import { FourSearch } from '../src/gsa/transport/plan-four.ts';
import { resolveOptions } from '../src/gsa/transport/options.ts';
import { World } from '../src/gsa/transport/world.ts';
import { readGrid } from '../src/gsa/transport/collection.ts';
import { boards } from '../src/games/pico/levels.ts';

test('A short packing offer preserves all boundary bits and falls back before truncation', () => {
  const choices = [
    { from: 255, to: 0, player: 253, key: [260, 127, 255, -16777215], remove: false },
    { from: 0, to: 255, player: 255, key: [259, 64, 128, -1], remove: true },
    { from: 2, to: 7, player: 0, key: [260, 1, 0, -36], remove: false },
  ];
  for (const swap of [
    {},
    { from: 256 },
    { to: 65000 },
    { player: 70000 },
    { key: [260, 128, 0, -1] },
    { key: [259, 0, 0, -1] },
  ]) {
    const before = structuredClone(choices);
    Object.assign(before[0], swap);
    const layout = { boxes: Array(260), choices: before };
    compactOffers(layout);
    assert.equal(layout.buffer.byteLength, (Object.keys(swap).length ? 24 : 8) * before.length);
    assert.equal(countOffers(layout), before.length);
    assert.deepEqual(
      before.map((_, i) => offerAt(layout, i)),
      before,
    );
    assert.equal(offerAt(layout, -1), undefined);
    assert.equal(offerAt(layout, before.length), undefined);
  }
});

test('Packed and materialized proposals retain the same planning heap and witnesses', () => {
  for (const i of [1, 2, 4, 17]) {
    const w = new World(readGrid(boards[i - 1].split('\n')));
    const cfg = resolveOptions({ 'plan4-exp': 650, 'plan4-festsink': 2, 'plan4-keep-parks': 2 });
    const runs = [{}, { onChoice: () => {} }].map((opts) => {
      const trace = [];
      const p = new FourSearch(w, cfg, {
        ...opts,
        onLayout: (n) => trace.push([n.id, n.boxes, n.player, n.via, n.weight, n.free]),
      });
      const plan = p.step().plan();
      return { trace, order: plan.order.write(w), complete: plan.complete, bytes: p.bytes };
    });
    assert.deepEqual(runs[0].trace, runs[1].trace);
    assert.deepEqual(runs[0].order, runs[1].order);
    assert.equal(runs[0].complete, runs[1].complete);
    assert.ok(runs[0].bytes <= runs[1].bytes);
  }
});
