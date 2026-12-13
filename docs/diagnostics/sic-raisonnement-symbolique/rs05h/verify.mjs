import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
const spatial = {};
const ref = JSON.parse(readFileSync(new URL('../rs05g/replays.json', import.meta.url)));
const extract = (r) => (r.data ? [r.action, r.data.x, r.data.y] : r.action);
for (const name of ['full', 'manual', 'mirror', 'palette', 'contrast', 'vertical']) {
  const run = JSON.parse(readFileSync(process.argv[2] + '/' + name + 'H.json'));
  const l2 = run.rows.filter((r) => r.level === 2);
  const checks = l2.flatMap((r, i) => (r.reason?.startsWith('pressure_') ? [[i + 1, r.reason]] : []));
  const commands = l2.map(extract);
  const first = l2.find((r) => r.information)?.information;
  const continued = l2.filter((r) => r.index > 0).length;
  if (name === 'vertical') {
    assert.equal(run.credit, 0);
    assert.equal(l2.length, 0);
  } else if (name === 'contrast') {
    assert.deepEqual(commands, ref.final.commands);
    assert.deepEqual(run.counts, [73, 85]);
    assert.equal(run.credit, 2);
    assert.equal(l2[60].review.chosen, 'undo');
    assert.equal(l2[61].action, 'undo');
    assert.ok(l2[62].evidence.includes(l2[61].receipt.observation_ref));
  } else {
    assert.equal(run.credit, run.counts.length);
    assert.deepEqual(run.counts.slice(0, 2), [73, 61]);
    assert.deepEqual(checks, ref.direct.checks);
    assert.equal(first.value.decision, 'common');
    assert.equal(first.value.rescued, 0);
    assert.equal(first.exitSteps, 15);
    assert.equal(first.probeSteps, 15);
    assert.equal(l2[46].information, first);
    assert.ok(l2.slice(46).every((r) => ['select', 'exit'].includes(r.pressure)));
    assert.equal(continued, 40);
    if (name === 'full' || name === 'manual') assert.deepEqual(commands, ref.direct.commands);
    if (name === 'full') assert.deepEqual(run.counts, [73, 61, 62, 41, 18, 73, 82]);
  }
  spatial[name] = {
    counts: run.counts,
    credits: run.credit,
    continued,
    checks,
    commands,
    ...(first
      ? { information: { ...first, evidence: first.evidence.map((id) => id.slice(id.indexOf('epoch:'))) } }
      : {}),
  };
}
writeFileSync(new URL('spatial.json', import.meta.url), JSON.stringify(spatial, null, 2) + '\n');
