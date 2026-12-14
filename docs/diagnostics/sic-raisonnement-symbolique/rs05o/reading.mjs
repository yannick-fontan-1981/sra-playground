import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readReusePlan, readReuseOutcome } from '../../../../src/sic/inner-voice-reuse-reading.ts';
import { forecast, render } from './compose.mjs';
const { runs } = JSON.parse(readFileSync(new URL('receipts.json', import.meta.url)));
const rows = [];
for (const { code, prior, episode: e } of runs.filter((r) => r.label === 'joint')) {
  let previous;
  for (const p of e.plans) {
    assert.equal(p.count, p.projections.length);
    for (const [j, projection] of p.projections.entries()) {
      const n = p.start + j,
        source = e.executed[n].before;
      const f = { source, ...forecast(projection, e.gates) };
      if (!j && p.trial) {
        const { expected, alternative: avoid, uses } = e.policies.complete;
        f.test = { expected, avoid, uses };
      }
      if (!j && p.reuse) {
        const { before, after, remaining } = e.reading;
        assert.equal(after, source);
        assert.equal(previous.source, before);
        assert.ok(p.refs.includes(before) && p.refs.includes(after));
        assert.deepEqual(remaining, ['joint']);
        const piece = e.comparison.actor;
        const peer = previous.movements.find((m) => m.piece !== null && m.piece !== piece);
        f.dependency = {
          source: before,
          observation: after,
          piece,
          peer: peer.piece,
          from: peer.from,
          to: peer.to,
        };
      }
      const before = readReusePlan(f).map(render);
      const receipt = e.executed[n];
      assert.ok(before.every((x) => !x.sources.includes(receipt.after)));
      const after = render(readReuseOutcome(f, { ...receipt, level: prior + 1 }));
      rows.push({ code, level: prior + 1, step: n + 1, plan: p.ref, before, after });
      previous = f;
    }
  }
}
assert.equal(rows.length, 128);
assert.ok(rows.every((r) => r.before.some((x) => x.field === 'check')));
const why = rows.filter((r) => r.before.some((x) => x.field === 'why')).length;
console.log(JSON.stringify({ checks: rows.length, observed: rows.length, why, rows }, null, 2));
