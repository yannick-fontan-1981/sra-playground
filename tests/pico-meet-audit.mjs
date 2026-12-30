import assert from 'node:assert/strict';
import test from 'node:test';
import { finish } from '../src/gsa/search-coordinator.ts';
import { readGrid, decodeRoute } from '../src/gsa/transport/collection.ts';
import { World, replay } from '../src/gsa/transport/world.ts';
import { resolveOptions } from '../src/gsa/transport/options.ts';
import { meetingAudit } from '../src/gsa/transport/meet-audit.ts';
import { boards } from '../src/games/pico/levels.ts';

const config = resolveOptions({ nodes: 500, mem: 256, 'meet-audit': true });
const model = (i) => new World(readGrid(boards[i - 1].split('\n')));
test('The audit records every raw candidate even when it never becomes a ticket', () => {
  const m = finish(meetingAudit(model(1), config));
  assert.equal(m.audit.raw_forward_visits, 2246);
  assert.equal(m.audit.shadow_keys, 752);
  assert.equal(m.audit.forward_fingerprint, 5836405107605631042n);
  assert.equal(m.audit.pull_fingerprint, 9266523525721203779n);
  assert.equal(m.audit.multi_push_visits, 1696);
  assert.equal(m.audit.backward_probes, 1959);
  assert.equal(m.forward_refs, 478);
  assert.equal(m.shadow_never_published, 274);
  assert.equal(m.audit.real_hits, 0);
  assert.equal(m.audit.hits, null);
  assert.throws(() => finish(meetingAudit(model(1), { ...config, nodes: 0 })), /nodes/);
});
test('Matching a meeting key requires a replayable prefix and suffix with the right operator component', () => {
  const w = model(3);
  const result = finish(meetingAudit(w, config));
  const { audit } = result;
  assert.equal(audit.real_hits, 270);
  assert.equal(audit.balanced_hits.length, 16);
  let prev = 0;
  for (const sample of audit.balanced_hits) {
    assert.ok(sample.verified);
    assert.ok(replay(w.problem, decodeRoute(w.problem, sample.solution)).solved);
    const now = Math.max(sample.forward_node, sample.pull_node);
    assert.ok(now >= prev);
    prev = now;
  }
  const path = decodeRoute(w.problem, audit.balanced_hits[0].solution);
  const match = finish(meetingAudit(w, config, { path, targets: audit.balanced_hits }));
  assert.ok(match.geometry.every((x) => x.distance === 0));
  assert.equal(match.path.pushes, replay(w.problem, path).shifts.length);
  assert.equal(match.path.flags.split(' ').length, match.path.pushes + 1);
  const partial = finish(
    meetingAudit(
      w,
      { ...config, nodes: 100, 'meet-audit-pull-nodes': 259 },
      { targets: audit.balanced_hits },
    ),
  );
  assert.equal(partial.macro_nodes, 100);
  assert.equal(partial.pull_nodes, 259);
  assert.ok(partial.geometry.some((x) => x.distance !== 0));
  assert.ok(partial.geometry.every((x) => x.distance <= 2));
});
