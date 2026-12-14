import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import {
  declaredSupportOrders,
  materializeOrderedSupportTransferWitnesses,
} from '../../../../src/logos-engine/v6-ordered-support.ts';
registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (url.endsWith('/sic/learn-support-moves.ts')) r.source = String(r.source) + '\nexport {nextTransfer};';
    return r;
  },
});
const { nextTransfer } = await import('../../../../src/sic/learn-support-moves.ts');
const g = JSON.parse(readFileSync(join(process.argv[2], '06V/HANO.jsonl'), 'utf8'));
const table = [];
for (const { stacks: configuration } of g.experiment.resources) {
  const key = JSON.stringify(configuration);
  const ids = [...configuration.keys()];
  for (const target of ids) {
    const scene = { configuration, target };
    const orders = declaredSupportOrders(ids.length, target, [
      'canonical',
      'reverse_canonical',
      'endpoint_outward',
    ]);
    for (const [states, depth] of [
      [1, 128],
      [4, 2],
      [65536, 128],
    ]) {
      const result = materializeOrderedSupportTransferWitnesses({
        configuration: { support_extents: configuration },
        endpoint_support_index: target,
        traversal_orders: orders,
        maximum_state_expansions: states,
        maximum_transfer_depth: depth,
      });
      table.push(['ordered', scene, states, depth, result]);
    }
    for (const selected of [null, ...ids.map((source) => ({ key, source })), { key: 'stale', source: 0 }]) {
      const direct = nextTransfer(scene, { selected, refused: [] });
      table.push(['first', scene, selected, direct]);
      if (direct) {
        if (selected?.key === key) assert.equal(direct.source, selected.source);
        const refused = [JSON.stringify([key, direct.source, direct.destination])];
        const next = nextTransfer(scene, { selected, refused });
        assert.notDeepEqual(next, direct);
        table.push(['refused', scene, selected, next]);
      }
      assert.equal(JSON.stringify(configuration), key);
    }
  }
}
const output = Object.fromEntries(
  ['ordered', 'first', 'refused'].map((kind) => {
    const results = table.filter((row) => row[0] === kind);
    return [
      kind,
      { count: results.length, sha256: createHash('sha256').update(JSON.stringify(results)).digest('hex') },
    ];
  }),
);
if (process.argv[3]) assert.deepEqual(output, JSON.parse(readFileSync(process.argv[3], 'utf8')));
console.log(JSON.stringify(output, null, 2));
