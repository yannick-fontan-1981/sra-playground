import test from 'node:test';
import assert from 'node:assert/strict';
import { InquiryMap } from '../../../../../src/gsa/inquiry-map.mjs';
import { read } from './an316-io.mjs';
test('An unexpected outcome requires a return path. Passive evidence survives', () => {
  const g = new InquiryMap();
  g.record('now', 'goto', 'goal');
  g.record('now', 'test', 'other');
  assert.equal(g.choose('now', 'goal', 3).mode, 'direct');
  g.record('other', 'return', 'now');
  const p = g.choose('now', 'goal', 3);
  assert.equal(p.mode, 'probe');
  assert.equal(g.choose('now', 'goal', 2).mode, 'direct');
  assert.equal(g.choose('now', 'goal', 3, { uncertain: true }).mode, 'direct');
  assert.equal(g.choose('now', 'goal', 3, { extra: ['trap'] }).mode, 'direct');
  assert.equal(g.after(p, 'trap', 'goal', 2).mode, 'suspend');
  g.record('now', 'test', 'now');
  assert.deepEqual(g.after(p, 'now', 'goal', 2).path, p.direct);
  assert.equal(g.choose('now', 'goal', 3).mode, 'direct');
});
test('One native trajectory per arm, no invented waiting step, common start and budget', () => {
  const { out, excluded } = read('AN342.json');
  const { choices } = read('AN339.json');
  assert.equal(choices.length, out.length + excluded.length);
  for (const o of out) {
    const spec = choices.find((x) => x.code === o.code);
    assert.equal(o.active.start, o.direct.start);
    assert.equal(spec.avoid.mode, 'direct');
    assert.ok(o.active.log.length <= spec.plan.cost);
    assert.deepEqual(o.active.log[0].command, spec.plan.probe.action);
    assert.notDeepEqual(o.direct.log[0].command, o.active.log[0].command);
  }
});
