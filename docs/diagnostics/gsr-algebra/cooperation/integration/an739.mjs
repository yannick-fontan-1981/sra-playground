import assert from 'node:assert/strict';
import { start } from './an469-native.mjs';
import { publish, read } from './an316-io.mjs';
import { unpack, store } from './an352-io.mjs';
import { investigate } from './an704-native.mjs';
import { hash } from './an313-receipts.mjs';
import { learner } from '../../../../../src/gsa/revise-search.mjs';
import { causalSearch } from '../../../../../src/gsa/causal-goals.mjs';
const alt = process.argv.includes('--replicate'),
  shard = Number(process.argv.find((t) => t.startsWith('--part='))?.slice(7));
assert.ok([0, 1, 2].includes(shard));
const suffix = (alt ? '-alt-' : '-') + shard,
  rows = unpack('AN731' + suffix);
const repair = process.argv.includes('--repair');
const { rules } = read('AN736.json');
const screened = read('AN735.json')
  .validation.filter((t) => t.rule && t.tp > t.fn && t.tn > t.fp)
  .map((t) => t.rule);
const modes = repair ? ['provisional', 'screened', 'joint'] : ['reference', 'contrast', 'goal', 'combined'];

const results = [];
for (const { code, root, fold, split, arms: old } of rows) {
  const s = await start(code, 1, alt ? 'AN623/v1/' : undefined);
  assert.equal(s.root, root);
  const arms = {};
  for (const mode of modes) {
    const log = [];
    const factory = repair
      ? causalSearch(screened, { provisional: 'contrast', screened: 'goal', joint: 'combined' }[mode], log, {
          provisional: true,
          terminalOnly: true,
        })
      : mode === 'reference'
        ? learner({}, 'localRevision', log)
        : causalSearch(rules, mode, log);
    const r = await investigate(s, [], fold, 'transfer', 24, [], { factory });
    assert.equal(log.length, r.checks.length);
    assert.ok(r.calls <= 24 && r.checks.every((t) => !t.recovered.includes(fold)));
    arms[mode] = { ...r, log };
    if (mode === 'reference') assert.equal(hash(arms[mode]), hash(old.localRevision));
  }
  results.push({ code, fold, root, split, arms });
}
const id = (repair ? 'AN740-repair' : 'AN739') + suffix;
publish(id + '.json', { digest: store(id, results), games: results.length });
console.log(
  id,
  results.length,
  ...Object.keys(results[0].arms).map(
    (k) =>
      k +
      '=' +
      results
        .filter((t) => t.arms[k].pass)
        .map((t) => t.code)
        .join(','),
  ),
);
