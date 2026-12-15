import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
const [dir, out] = process.argv.slice(2);
const read = (path) => JSON.parse(readFileSync(path, 'utf8'));
const history = read(new URL('../rs06o/transfer.json', import.meta.url));
const key = (xy) => 'ACTION6:' + xy.join(',');
function load(name) {
  const trials = read(join(dir, name + '.json'));
  assert.deepEqual(
    trials.map((t) => t.vertical),
    name === 'order' ? [false] : [false, true],
  );
  return trials;
}
const trace = load('order')[0];
const active = load('active');
const newLayout = load('holdout');
const legacy = load('holdout-legacy');
const cut = load('holdout-withdrawn');
const contradiction = load('contradiction');
assert.equal(trace.receipts[0].result, 'unselected');
assert.deepEqual(trace.path, history.find((t) => !t.vertical && t.mode === 'ambiguous').path);
assert.deepEqual(trace.rows, active[0].rows);
const decisions = [];
for (const [i, t] of [...active, ...newLayout].entries()) {
  const n = i < 2 ? 4 : 5;
  const original =
    n === 4 ? history.find((o) => o.vertical === t.vertical && o.mode === 'ambiguous') : legacy[i - 2];
  assert.equal(t.credits, 1);
  assert.equal(t.path.length, n + 1);
  assert.equal(original.credits, 0);
  assert.equal(original.path.length, 6);
  assert.deepEqual(t.path.slice(0, n), original.path.slice(0, n));
  assert.equal(t.rows.length, 1);
  const [tie] = t.rows;
  assert.equal(tie.depth, 0);
  assert.ok(tie.discriminator);
  assert.equal(tie.available.length, n);
  assert.ok(tie.available.every((x) => x.tried === 1 && !x.deferred));
  assert.equal(tie.first, key(original.path[n]));
  assert.equal(tie.relation, key(t.path[n]));
  assert.notEqual(tie.first, tie.relation);
  assert.equal(tie.prior.length, 1);
  assert.equal(tie.prior[0].state, tie.prior[0].after);
  assert.notEqual(tie.current, tie.prior[0].state);
  assert.equal(t.receipts.length, 1);
  const [r] = t.receipts;
  assert.ok(r.applied && r.domain === 'peers' && r.result === 'credit' && r.actual === tie.relation);
  assert.equal(t.proofs.length, 1);
  const [p] = t.proofs;
  const [d] = p.dependencies;
  assert.equal(p.order, n + 1);
  assert.ok(p.credit);
  assert.equal(d.from, n);
  assert.equal(d.source.command, key(t.path[n - 1]));
  assert.equal(d.source.after, p.at);
  assert.equal(d.source.before.split(':frame:').at(-1), tie.prior[0].state.split(':')[0]);
  assert.equal(p.at.split(':frame:').at(-1), tie.current.split(':')[0]);
  assert.equal(p.command, r.actual);
  assert.equal(d.withProof, r.actual);
  assert.equal(d.withoutProof, null);
  assert.deepEqual(
    d.premises.basis.map((x) => x.id),
    ['C02', 'C11', 'C13', 'C25'],
  );
  const row = {
    vertical: t.vertical,
    size: n,
    before: original.path,
    after: t.path,
    seenIn: tie.prior[0].state,
    now: tie.current,
    source: d.from,
    retry: p.order,
    proposal: d.withProof,
    returned: r.result,
    forecast: d.predicts,
  };
  if (n === 5) {
    const lost = cut[i - 2];
    assert.deepEqual(original.rows, t.rows);
    assert.equal(original.receipts[0].result, 'unselected');
    assert.equal(lost.credits, 0);
    assert.deepEqual(lost.path, original.path);
    assert.equal(lost.receipts.length, 0);
    assert.equal(lost.proofs.length, 0);
    assert.equal(t.direct.length, 1);
    // A silent sixth command leaves the unique exception visible again.
    assert.deepEqual(lost.direct, [t.direct[0], t.direct[0]]);
    assert.deepEqual(original.direct, lost.direct);
    assert.equal(t.direct[0].command, r.actual);
    Object.assign(row, { withoutC24: lost.path, direct: t.direct[0] });
  }
  decisions.push(row);
}
for (const t of contradiction) {
  const known = history.find((o) => o.vertical === t.vertical && o.mode === 'contradiction');
  assert.equal(t.credits, 0);
  assert.deepEqual(t.path, known.path);
  assert.equal(t.receipts.length, 1);
  assert.equal(t.receipts[0].result, 'contradicted');
  assert.equal(t.proofs[0].order, 3);
  assert.equal(t.proofs[0].dependencies[0].from, 2);
}
console.log(decisions.map((d) => [d.size, d.vertical, d.source, d.retry, d.proposal, d.returned]));
if (out) {
  const data =
    JSON.stringify(
      {
        decisions,
        negative: contradiction.map((t) => ({
          vertical: t.vertical,
          path: t.path,
          verdict: t.receipts[0].result,
        })),
      },
      null,
      2,
    ) + '\n';
  if (existsSync(out)) assert.equal(readFileSync(out, 'utf8').replaceAll('\r', ''), data);
  else writeFileSync(out, data, { flag: 'wx' });
}
