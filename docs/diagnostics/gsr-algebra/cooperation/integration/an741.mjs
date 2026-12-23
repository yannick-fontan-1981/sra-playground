// Independent audit harness. The forked HID pilot sees public observations only.
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync, existsSync, renameSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { run } from '../../../../../scripts/hid/transfer-run.mjs';
import { deliveryBudgets } from '../../../../../scripts/sic-active-receipts.mjs';
import { PLAYGROUND_GAMES } from '../../../../../src/games/playground-catalog.ts';
import { read } from './an316-io.mjs';
import { hash } from './an313-receipts.mjs';
const [out, selector = 'all', shard = '0/1'] = process.argv.slice(2);
const [index, count] = shard.split('/').map(Number);
const panel = read('AN741-panel.json');
const expected = new Map(PLAYGROUND_GAMES.map((g) => [g.code, g]));
const chosen = panel.filter((g) => selector === 'all' || selector.split(',').includes(g.code));
assert.ok(chosen.length > 0 && index >= 0 && index < count);
const source = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
mkdirSync(out, { recursive: true });
for (const g of chosen.filter((_, i) => i % count === index)) {
  const { code, group, levels, fold, budgets } = g;
  const target = join(out, code + '.json.gz');
  if (existsSync(target)) continue;
  assert.equal(expected.get(code)?.levels, levels);
  assert.deepEqual(
    deliveryBudgets(code, levels).map((t) => t.actions),
    budgets,
  );
  const receipt = await run({ code, group, levels }, fold, budgets);
  const summary = receipt.summary;
  assert.ok(summary.mode === 'gsa-only' && summary.authority === 0 && summary.levels <= levels);
  const body = { source, receipt, sha256: hash(receipt) };
  writeFileSync(target + '.part', gzipSync(JSON.stringify(body)));
  renameSync(target + '.part', target);
  console.log(code, summary.levels, summary.actions, summary.reason);
}
