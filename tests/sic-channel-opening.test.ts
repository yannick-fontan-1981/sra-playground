import test from 'node:test';
import assert from 'node:assert/strict';
import { channelOpeningEffect, nextChannelTile } from '../src/sic/paired-channels.ts';
import type { NativePoint, NativeBox } from '../src/logos-engine/v6-native-types.ts';

for (const [vertical, pitch, left, top, closed, open, ink] of [
  [false, 4, 3, 7, 5, 3, 9],
  [true, 5, 6, 1, 12, 2, 8],
] as const) {
  test(
    'The chosen passage refers to the precise click, separate from the terminal response ' + vertical,
    () => {
      const rows = Array.from({ length: 36 }, () => Array(36).fill(0) as number[]);
      const tile = (index: number, color: number) => {
        const x = left + (vertical ? 0 : index * pitch),
          y = top + (vertical ? index * pitch : 0);
        const point: NativePoint = [x, y],
          box: NativeBox = [x, y, x + pitch - 1, y + pitch - 1];
        for (let i = x; i < x + pitch; i++) for (let j = y; j < y + pitch; j++) rows[j]![i] = color;
        return { point, box, color, count: pitch * pitch, accents: [] };
      };
      const from = tile(0, ink),
        a = tile(1, closed),
        b = tile(2, closed),
        to = tile(3, open);
      const pair = { from, to, color: ink };
      const layout = { pitch, tiles: [from, a, b, to], pairs: [pair], closed, open, reserve: 4 };
      const plan = { layout, threads: [{ pair, clicks: [a, b] }] };
      const aim = ([l, t, r, d]: NativeBox): NativePoint => (vertical ? [l, d] : [r, t]);
      const first = nextChannelTile(rows, plan, 'first', aim);
      assert.ok(first);
      assert.equal(first.questions.length, 1);
      assert.deepEqual(first.questions[0]?.probe, ['varier', 'ACTION6/' + aim(a.box).join(',')]);
      assert.deepEqual(first.questions[0]?.forecasts, [
        ['praticable', 'tile/' + a.point.join(',')],
        ['impraticable', 'tile/' + a.point.join(',')],
      ]);
      assert.equal(nextChannelTile(rows, plan, '', aim), null);
      assert.equal(
        nextChannelTile(rows, plan, 'first', ([l, t]) => [l - 1, t]),
        null,
      );
      assert.equal(channelOpeningEffect(rows, rows, layout, first).matched, false);
      const before = structuredClone(rows);
      tile(1, ink);
      assert.deepEqual(channelOpeningEffect(before, rows, layout, first), {
        separated: true,
        opened: true,
        reached: false,
        matched: true,
      });
      const last = nextChannelTile(rows, plan, 'second', aim);
      assert.ok(last?.completes);
      const prior = structuredClone(rows);
      tile(2, ink);
      assert.deepEqual(channelOpeningEffect(prior, rows, layout, last), {
        separated: true,
        opened: true,
        reached: false,
        matched: false,
      });
      tile(3, ink);
      assert.equal(channelOpeningEffect(prior, rows, layout, last).matched, true);
      assert.equal(nextChannelTile(rows, plan, 'end', aim), null);
    },
  );
}
