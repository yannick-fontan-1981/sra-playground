import assert from 'node:assert/strict';
import { test } from 'node:test';
import { linksFor } from '../docs/diagnostics/sic-raisonnement-symbolique/rs06c/links.mjs';
import { orderSettingChange, type SettingChange } from '../src/sic/inner-voice-setting-order.ts';
function change(initial: string, needed: string, next: string): SettingChange {
  const scope = 'scope';
  const fact = (value: string, ref: string) => ({ value, ref, scope });
  return {
    scope,
    start: 'start',
    reader: 'take',
    writer: 'replace',
    current: fact(initial, 'current'),
    required: fact(needed, 'need'),
    produced: fact(next, 'out'),
  };
}
test('emit an order only if it is the sole schedule satisfying the consumer', () => {
  const values = ['left', 'top', 'closed', 'far', 'red', 'boat', 'north', 'low'];
  let cases = 0,
    choices = 0;
  for (const initial of values)
    for (const required of values)
      for (const next of values) {
        const q = change(initial, required, next);
        const links = linksFor(q);
        const ranked = orderSettingChange(q, links);
        const valid = [
          [q.writer, q.reader],
          [q.reader, q.writer],
        ].filter((schedule) => {
          let state = initial;
          for (const op of schedule) {
            if (op === q.reader && state !== required) return false;
            if (op === q.writer) state = next;
          }
          return true;
        });
        assert.deepEqual(ranked?.order, valid.length === 1 ? valid[0] : undefined);
        if (ranked) {
          choices++;
          for (const source of ranked.sources) assert.equal(orderSettingChange(q, links, source), undefined);
          for (const code of ranked.links)
            assert.equal(
              orderSettingChange(
                q,
                links.filter((l: { id: string }) => l.id !== code),
              ),
              undefined,
            );
        }
        cases++;
      }
  assert.equal(cases, 512);
  assert.equal(choices, 112);
});
test('no setting transfer across scopes, stale evidence, or absent facts', () => {
  for (const q of [change('one', 'two', 'two'), change('one', 'one', 'two')]) {
    const links = linksFor(q);
    assert.equal(orderSettingChange({ ...q, scope: 'other' }, links), undefined);
    assert.equal(orderSettingChange({ ...q, writer: q.reader }, links), undefined);
    for (const key of ['current', 'required', 'produced'] as const) {
      for (const patch of [{ scope: 'other' }, { value: '' }, { ref: 'unrelated' }])
        assert.equal(orderSettingChange({ ...q, [key]: { ...q[key], ...patch } }, links), undefined);
    }
  }
});
