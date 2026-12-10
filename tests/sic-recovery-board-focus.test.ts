import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { recoveryBoardFocus } from '../src/sic/recovery-board-focus.ts';

const packet = JSON.parse(gunzipSync(readFileSync(new URL('../docs/diagnostics/sic-choice-rationale-109/recovery-f-editorial-source-proof.json.gz', import.meta.url))).toString());
const row = packet.recoveries.find((item: any) => item.raw.game === 'SS08').raw;

test('retained recovery positions locate the two contrary passages and the displaced reflector on the actual before board', () => {
  const focus = recoveryBoardFocus(row.choice, row.before.frame, new Set(row.knownEvidence));
  assert.deepEqual(focus.find(item => item.label === 'Reflector position before recovery')?.box, [8, 41, 10, 43]);
  assert.deepEqual(focus.find(item => item.label.startsWith('Support 1'))?.box, [14, 29, 16, 31]);
  assert.deepEqual(focus.find(item => item.label.startsWith('Passage open'))?.box, [35, 38, 37, 40]);
  assert.deepEqual(focus.find(item => item.label.startsWith('Passage closed'))?.box, [50, 44, 52, 46]);
  assert.equal(focus.filter(item => item.label === 'Observed destination').length, 2);
  assert.equal(focus.filter(item => item.label.startsWith('Support')).length, 1);
  assert.ok(focus.every(item => {
    const [left, top, right, bottom] = item.box;
    return new Set(row.before.frame.slice(top, bottom + 1).flatMap((line: number[]) => line.slice(left, right + 1))).size > 1;
  }), 'every focus contains a visible structured mark in the retained public image');
});

test('recovery locations follow a translated grid and never infer an initial reflector identity', () => {
  const choice = structuredClone(row.choice);
  choice.facts.cause.revisionDetail.grid.phase = [3, 4];
  const original = recoveryBoardFocus(row.choice, row.before.frame, new Set(row.knownEvidence));
  const moved = recoveryBoardFocus(choice, row.before.frame, new Set(row.knownEvidence));
  assert.equal(moved.length, original.length);
  for (let i = 0; i < moved.length; i++) assert.deepEqual(moved[i]!.box,
    original[i]!.box.map((n, index) => n + (index % 2 ? 2 : 1)));
  assert.ok(moved.every(item => !/initial|baseline/.test(item.label)));
});

test('unknown recovery observations and missing passage evidence cannot create highlights', () => {
  assert.deepEqual(recoveryBoardFocus(row.choice, row.before.frame, new Set()), []);
  const known = new Set<string>(row.knownEvidence);
  for (const law of row.choice.facts.cause.revisionDetail.gateLaws) for (const ref of law.evidence) known.delete(ref);
  const narrowed = recoveryBoardFocus(row.choice, row.before.frame, known);
  assert.ok(narrowed.length > 0);
  assert.equal(narrowed.filter(item => /Passage|Support/.test(item.label)).length, 0);
  const future = structuredClone(row.choice);
  future.facts.cause.revisionDetail.current.observation += ':future';
  assert.deepEqual(recoveryBoardFocus(future, row.before.frame, new Set(row.knownEvidence)), []);
  for (const item of packet.recoveries.filter((item: any) => !item.raw.choice.facts.cause?.revisionDetail))
    assert.deepEqual(recoveryBoardFocus(item.raw.choice, item.raw.before.frame, new Set(item.raw.knownEvidence)), []);
});
