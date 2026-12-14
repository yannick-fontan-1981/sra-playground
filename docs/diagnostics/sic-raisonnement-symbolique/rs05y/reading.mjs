import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { action, check, noun, relate, site } from '../../../../src/sic/reasoning-english.ts';
import { readReusePlan, readReuseOutcome } from '../../../../src/sic/inner-voice-reuse-reading.ts';
import { forecast, render } from '../rs05o/compose.mjs';
const [run] = JSON.parse(readFileSync(new URL('receipts.json', import.meta.url)));
const { episode: e } = run;
const [test, handover] = e.stages;
const at = (n) => site((n % 64) + 1, (n >> 6) + 1);
const mark = noun('mark', { location: at(test.subject) });
const plates = (tense) =>
  test.inputs
    .map((n) => action('be', { subject: noun('plate', { location: at(n) }), state: 'occupied', tense }))
    .reduce((a, b) => relate('and', a, b));
const rows = [];
for (const p of e.plans) {
  for (const [offset, t] of p.projections.entries()) {
    const j = p.start + offset,
      receipt = e.executed[j];
    const f = { source: receipt.before, ...forecast(t, []) };
    const before = readReusePlan(f);
    const outcome = readReuseOutcome(f, { ...receipt, level: run.credit });
    if (
      j === handover.start - 1 &&
      test.hypotheses.some((h) => h.id === 'C23') &&
      test.hypotheses.some((h) => h.id === 'C13')
    ) {
      const refs = [...new Set([test.ref, f.source])];
      assert.ok(p.refs.includes(test.ref));
      const expectation = relate(
        'when',
        action('change', { subject: mark, tense: 'may' }),
        plates('present'),
      );
      before.push({ field: 'why', sources: refs, clause: expectation });
      before.push({
        field: 'check',
        sources: refs,
        clause: check(action('change', { subject: mark, tense: 'present' })),
      });
      const signal = handover.read.changes.find((c) => c.ref === receipt.after);
      assert.ok(signal?.output && signal.state === test.expected && receipt.result === 'match');
      outcome.clause = relate('and', outcome.clause, action('change', { subject: mark, tense: 'past' }));
    }
    if (j === handover.start) {
      const evidence = handover.read.changes.find((c) => c.output && c.ref === receipt.before);
      if (evidence && p.refs.includes(evidence.ref) && p.refs.includes(test.ref)) {
        const seen = relate('when', action('change', { subject: mark, tense: 'past' }), plates('past'));
        before.push({ field: 'why', sources: [test.ref, evidence.ref], clause: seen });
      }
    }
    assert.ok(before.every((v) => !v.sources.includes(receipt.after)));
    rows.push({ step: j + 1, before: before.map(render), after: render(outcome) });
  }
}
const count = (field) => rows.filter((r) => r.before.some((v) => v.field === field)).length;
assert.equal(count('check'), e.executed.length);
assert.equal(count('why'), 2);
console.log(
  JSON.stringify({ checks: count('check'), why: count('why'), observed: rows.length, rows }, null, 2),
);
