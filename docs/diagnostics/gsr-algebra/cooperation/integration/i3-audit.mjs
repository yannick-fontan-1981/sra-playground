// With a directory: archive native receipts. Without it: verify tracked receipts offline.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync, gunzipSync } from 'node:zlib';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
const path = (name) => new URL(name, import.meta.url);
const dir = process.argv[2];
const read = (name) => readFileSync(join(dir, name), 'utf8').trim();
const hash = (x) => createHash('sha256').update(JSON.stringify(x)).digest('hex');
const archive = path('I3.json.gz');
const evidence = dir
  ? {
      native: read('check3')
        .split('\n')
        .map((line) => JSON.parse(line)),
      paired: ['recheck-2', 'recheck-3', 'confirm-5', 'final3-6', 'final3-5'].map((name) =>
        JSON.parse(read(name)),
      ),
    }
  : JSON.parse(gunzipSync(readFileSync(archive)));

function inspect(r) {
  assert.equal(r.actions, r.authority);
  assert.equal(r.log.length, r.actions + 1);
  assert.equal(r.levels, r.log.at(-1).credits);
  const records = r.events.filter((x) => x.stage === 'record');
  assert.equal(records.length, r.records);
  assert.equal(new Set(records.map((x) => x.at)).size, r.records);
  for (const e of records) {
    const ticket = r.log[e.at].ticket;
    assert(ticket && e.aligned && ticket === r.log[e.reconciledAt].ticket);
    assert.equal(r.log.findIndex((row) => row.ticket === ticket) + e.index, e.at);
    assert.equal(e.action, 'ACTION' + r.log[e.at].action);
    assert(e.ref.endsWith(':frame:' + r.log[e.at - 1].frame.slice(0, 16)));
    assert(e.after.endsWith(':frame:' + r.log[e.at].frame.slice(0, 16)));
    if (e.contact) assert.equal(e.after, e.contact.ref);
  }
  return {
    credits: r.levels,
    commands: r.actions,
    ms: r.ms,
    reason: r.reason,
    returns: r.records,
    stops: records.filter((e) => e.stopped).length,
    links: records.filter((e) => e.linked).length,
    probes: records.filter((e) => e.motion.probe).length,
    tracked: records.filter((e) => e.contact).map((e) => e.at),
    revisions: records.filter((e) => e.contact?.mode).map((e) => [e.at, e.contact.mode]),
    predictedPushes: records.filter((e) => e.motion.push).length,
    trajectory: hash(r.log.slice(1).map((x) => [x.action, x.data])),
  };
}
function compare({ code, start, arms }, i) {
  const [left, right] = i < 2 ? ['only', 'withdraw'] : ['active', i === 4 ? 'no-revision' : 'before-i3'];
  const a = arms[left],
    b = arms[right];
  assert.deepEqual(a.log[0], b.log[0]);
  assert.deepEqual(a.budget, b.budget);
  const change = a.log.findIndex(
    (x, j) => x.action !== b.log[j]?.action || hash(x.data ?? null) !== hash(b.log[j]?.data ?? null),
  );
  assert(change > 0 && b.log[change]);
  assert.deepEqual(
    a.log.slice(0, change).map((x) => x.frame),
    b.log.slice(0, change).map((x) => x.frame),
  );
  const result = {
    code,
    start,
    budget: a.budget,
    [left]: inspect(a),
    [right]: inspect(b),
    change,
    firstActions: [a.log[change].action, b.log[change].action],
    effectsDiffer: a.log[change].frame !== b.log[change].frame,
    delta: a.levels - b.levels,
  };
  assert.equal(a.levels, 1);
  assert.equal(a.records, a.actions);
  assert.equal(a.stops, 0);
  if (i < 2) {
    assert.equal(b.levels, 1);
    assert(result.effectsDiffer);
    assert.notEqual(result.only.predictedPushes, result.withdraw.predictedPushes);
  } else {
    const native = evidence.native.find((r) => r.code === code);
    assert.equal(native.levels, 1);
    assert.equal(native.actions, native.authority);
    assert.deepEqual(
      native.effects.map((x) => x[0]),
      a.log.slice(1).map((x) => x.action),
    );
    assert.equal(result.delta, 1);
    result.native = { commands: native.actions, ms: native.levelStats[0].ms, usage: native.usage };
  }
  return result;
}
const report = {
  engine: '785b7b761d8fd9908311c63c32661819785936bd',
  comparisons: evidence.paired.map(compare),
};
if (dir) {
  writeFileSync(archive, gzipSync(JSON.stringify(evidence), { level: 9 }));
  writeFileSync(path('I3.json'), JSON.stringify(report, null, 2) + '\n');
} else assert.deepEqual(report, JSON.parse(readFileSync(path('I3.json'))));
console.table(report.comparisons.map(({ code, change, delta }) => ({ code, change, delta })));
