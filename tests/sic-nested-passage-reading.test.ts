import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { nestedPassageReading } from '../src/sic/nested-passage-reading.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';

// Retained public grids and typed selections, not the viewer's candidate prose.
const archive = new URL('../public/sic-lot-1-review/campaign-2/viewer/gigo.json.gz', import.meta.url);
const { levels, actions } = JSON.parse(gunzipSync(readFileSync(archive)).toString());
const choices = levels.flatMap(level => level.timeline.map(step => step.choice));
const rows = actions.map((a, i) => ({ command: a.command, before: a.before, after: a.after, choice: choices[i] }));
const select = kind => rows.find(x => x.choice.facts.kind === kind);
const intent = r => nestedPassageReading(r.choice, r.command, r.before);
const observed = r => nestedPassageReading(r.choice, r.command, r.before, r.after);

test('nested passage checks every retained choice and abstains at level boundaries', () => {
  const counts = { reason: 0, expectation: 0, result: 0 };
  for (const row of rows) {
    const proposal = intent(row), outcome = observed(row);
    assert.equal(proposal?.result, undefined);
    assert.equal(outcome?.reason, undefined);
    assert.equal(outcome?.expectation, undefined);
    for (const [field, clause] of Object.entries({ ...proposal, ...outcome })) {
      assert.ok(isReasoningClause(clause));
      counts[field]++;
    }
  }
  assert.deepEqual(counts, { reason: 68, expectation: 68, result: 62 });
});

test('a crossing planned for later is separate from the observed opening and source', () => {
  const entry = select('opening');
  const p = intent(entry), result = renderSentence(observed(entry).result);
  assert.match(renderSentence(p.reason), /pixel \(12, 28\)/);
  assert.doesNotMatch(renderSentence(p.expectation), /pixel \(12, 28\)/);
  assert.match(result, /reached pixel \(10, 26\).*needs it at pixel \(12, 28\)/);
  assert.match(result, /source moved from pixel \(40, 30\) to pixel \(40, 32\)/);
  const clearance = select('clear_room');
  assert.match(renderSentence(observed(clearance).result), /from pixel \(17, 32\) to pixel \(42, 32\).*remains unconfirmed/);
});

test('a wrong command, missing reference, detached opening or broken model cannot explain a move', () => {
  const row = select('opening');
  assert.equal(intent({ ...row, command: { id: 3 } }), undefined);
  assert.equal(intent({ ...row, choice: { ...row.choice, evidence: [] } }), undefined);
  for (const invalidate of [
    f => f.opening.projected[0]++,
    f => f.connection.projection.cells.splice(1, 1),
    f => f.room.before[0]++,
    f => f.carriedRooms.pop(),
    f => { f.before = null; },
  ]) {
    const copy = structuredClone(row);
    invalidate(copy.choice.facts);
    assert.equal(intent(copy), undefined);
    assert.equal(observed(copy), undefined);
  }
});

test('a prediction cannot certify its own return or alter either intent field', () => {
  const row = select('opening');
  const copy = structuredClone(row);
  const { opening, source, before } = copy.choice.facts;
  const [x, y] = opening.after;
  copy.after[y][x] = before.layout.highlight;
  assert.equal(observed(copy), undefined);
  assert.deepEqual(intent(copy), intent(row));
  const duplicate = structuredClone(row);
  const [sx,sy] = source.before;
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
    duplicate.after[sy+i][sx+j] = duplicate.before[sy+i][sx+j];
  }
  assert.equal(observed(duplicate), undefined);
  const selection = select('select');
  assert.equal(observed({ ...selection, after: selection.before }), undefined);
  assert.ok(observed(selection));
});
