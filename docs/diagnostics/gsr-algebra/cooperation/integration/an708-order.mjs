import assert from 'node:assert/strict';
import { start } from './an469-native.mjs';
import { unpack } from './an352-io.mjs';
import { read, publish } from './an316-io.mjs';
import { observe } from './an689-trial.mjs';
import { investigate } from './an704-native.mjs';
const shard = Number(process.argv.find((a) => a.startsWith('--part='))?.slice(7));
assert.ok(shard >= 0 && shard < 6);
const cat = (n) => [0, 1, 2].flatMap((i) => unpack('AN' + n + '-' + i));
const old = cat(656),
  long = cat(706);
const audits = read('AN707.json'),
  family = [...new Set(old.map((t) => t.fold))];
const permutations = (a) =>
  !a.length ? [[]] : a.flatMap((n, i) => permutations(a.toSpliced(i, 1)).map((t) => [n, ...t]));
const all = permutations([1, 2, 3, 4]),
  data = [];
for (const a of audits.filter(
  (t) =>
    t.wins.includes('transfer') &&
    !t.wins.includes('local') &&
    !t.wins.includes('scramble') &&
    !t.removed.pass,
)) {
  const row = old.find((g) => g.code === a.code);
  const s = await start(a.code, 1),
    paid = await observe(s, row.tests);
  assert.deepEqual(s.b.availableActionIds.filter((i) => i <= 6).sort(), [1, 2, 3, 4]);
  for (const { id } of a.single.filter((t) => !t.pass)) {
    for (const [i, order] of all.entries()) {
      if (i % 6 !== shard) continue;
      const test = async (arm, drop = [], extra = {}) => {
        const r = await investigate(s, paid, a.fold, arm, 256, drop, { order, ...extra });
        return { pass: r.pass, calls: r.calls, length: r.path?.length };
      };
      if (process.argv.includes('--rules')) {
        const rules = { removePatterns: family, removeConditions: family.filter((f) => f !== id) };
        const filtered = await test('transfer', [], rules),
          roleOnly = await test('unfiltered', [], rules);
        data.push({ code: a.code, source: id, order, filtered, roleOnly });
        continue;
      }
      const transfer = await test('transfer'),
        local = await test('local'),
        without = await test('transfer', [id]);
      const result = { code: a.code, source: id, order, transfer, local, without };
      if (i === 0) {
        const t = long.find((g) => g.code === a.code);
        assert.equal(t.arms.transfer.calls, transfer.calls);
        assert.equal(t.arms.local.calls, local.calls);
        assert.equal(transfer.pass, true);
        assert.equal(without.pass, false);
        result.isolation = {
          only: await test(
            'transfer',
            family.filter((f) => f !== id),
          ),
          withoutPatterns: await test('transfer', [], { removePatterns: [id] }),
          withoutConditions: await test('transfer', [], { removeConditions: [id] }),
          unfilteredWithout: await test('unfiltered', [id]),
          noGuards: await test('transfer', [], { removeConditions: family }),
          noPatterns: await test('transfer', [], { removePatterns: family }),
        };
      }
      data.push(result);
    }
  }
}
publish((process.argv.includes('--rules') ? 'AN708-rules-' : 'AN708-order-') + shard + '.json', data);
console.log('orders', shard, data.length);
