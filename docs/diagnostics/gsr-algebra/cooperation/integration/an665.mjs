import { contrasts, exemplars, estimate } from '../../../../../src/gsa/action-contrast.mjs';
import { unpack } from './an352-io.mjs';
import { publish } from './an316-io.mjs';
import assert from 'node:assert/strict';
const data = [0, 1, 2].flatMap((i) => unpack('AN664-' + i));
const rows = [];
for (const g of data) {
  const model = exemplars(data, g.fold);
  const cs = contrasts(g.probes);
  if (!cs.length) continue;
  const scores = cs.map((c) => estimate(c.shape, model));
  assert.ok(scores.every((t) => !t.from.includes(g.fold)));
  const top = (k) => scores.reduce((j, t, i) => (t[k] > scores[j][k] ? i : j), 0);
  rows.push({
    idx: g.idx,
    n: cs.length,
    active: cs.filter((p) => p.active).length,
    remote: cs.filter((p) => p.remote).length,
    local: +cs[0].active,
    transfer: +cs[top('active')].active,
    distal: +cs[top('remote')].remote,
    firstDistal: +cs[0].remote,
  });
}
publish('AN665.json', rows);
console.log(
  rows.length,
  ...['active', 'local', 'transfer', 'remote', 'distal', 'firstDistal'].map(
    (k) => k + '=' + rows.reduce((a, r) => a + r[k], 0),
  ),
);
