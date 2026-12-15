import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inferControlTable, type ControlReading } from '../src/sic/inner-voice-control-table.ts';
function sample(state: string, output: boolean | null, ref = state): ControlReading {
  return { inputs: [...state].map((c) => (c === '?' ? null : c === '1')), output, ref };
}
test('one to three controls agree with exhaustive Boolean functions on every partial table', () => {
  let count = 0;
  for (const width of [1, 2, 3]) {
    const n = 2 ** width,
      states = Array.from({ length: n }, (_, i) => i.toString(2).padStart(width, '0'));
    const all = Array.from({ length: 2 ** n }, (_, bits) => states.map((_, i) => Boolean((bits >> i) & 1)));
    for (let code = 0; code < 3 ** n; code++) {
      const rows = states.map((s, i) => sample(s, [null, false, true][Math.floor(code / 3 ** i) % 3]!));
      const valid = all.filter((fn) => rows.every((r, i) => r.output === null || r.output === fn[i]));
      const r = inferControlTable(width, rows);
      assert.notEqual(r.status, 'inconsistent');
      if (r.status === 'inconsistent') throw Error();
      assert.equal(r.remaining, valid.length);
      assert.equal(r.questions.length > 0, valid.length > 1);
      for (const q of r.questions) {
        const index = states.indexOf(q);
        assert.equal(valid.filter((fn) => fn[index]).length, r.worstRemaining);
      }
      assert.equal(
        r.direct.length,
        valid.filter((fn) =>
          rows[0]!.inputs.some(
            (_, k) =>
              rows.every((row, i) => row.inputs[k] === fn[i]) ||
              rows.every((row, i) => row.inputs[k] !== fn[i]),
          ),
        ).length,
      );
      count++;
    }
  }
  assert.equal(count, 6651);
});
test('unreadable, unreferenced and repeated observations do not eliminate explanations', () => {
  const r = inferControlTable(2, [
    sample('11', true),
    sample('11', true, 'other'),
    sample('10', null),
    sample('?1', false),
    sample('00', true, ''),
  ]);
  assert.equal(r.remaining, 8);
  assert.equal(r.changes.length, 1);
  assert.equal(r.missing, 3);
});
test('a conflicting observation exposes both witnesses instead of promoting a surviving guess', () => {
  const r = inferControlTable(2, [sample('00', true, 'a'), sample('00', false, 'b')]);
  assert.equal(r.status, 'inconsistent');
  assert.deepEqual(r.refs, ['a', 'b']);
});
test('a conjunction defeats all single switches while one unmeasured case stays open', () => {
  const start = [sample('00', false), sample('01', false), sample('10', false)];
  const p = inferControlTable(2, start);
  assert.equal(p.status, 'partial');
  assert.deepEqual(p.questions, ['11']);
  assert.equal(p.remaining, 2);
  const c = inferControlTable(2, [...start, sample('11', true)].reverse());
  assert.equal(c.status, 'determined');
  assert.deepEqual(c.direct, []);
  assert.equal(c.causal, false);
});
test('scope cannot change arity and tables are bounded', () => {
  assert.throws(() => inferControlTable(1, [sample('01', true)]), RangeError);
  assert.equal(inferControlTable(4, []).remaining, 65536);
  for (const width of [0, 1.5, 5]) assert.throws(() => inferControlTable(width, []), RangeError);
});
