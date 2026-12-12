import test from 'node:test';
import assert from 'node:assert/strict';
import { stationaryCursorMark, preparedChoiceRationale } from '../src/sic/choice-prepared-rationale.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
import type { Experiment } from '../src/sic/preparation-experiments.ts';
import type { NativePoint } from '../src/logos-engine/v6-native-types.ts';

const ref = 'cursor:epoch:1:revision:4:frame:a11ce';
const palette = ['#000000', '#FFFFFF', '#ef4141', '#2765d3'];
function example(vertical = false) {
  const rows = Array.from({ length: 12 }, () => Array<number>(15).fill(0));
  const source = vertical ? [1, 1, 4, 3] as const : [2, 7, 4, 9] as const;
  const target = vertical ? [9, 1, 12, 3] as const : [2, 1, 4, 3] as const;
  for (const [l, t, r, b] of [source, target])
    for (let y = t; y <= b; y++) for (let x = l; x <= r; x++) rows[y]![x] = 1;
  const offsets: NativePoint[] = vertical ? [[-1, 1], [-1, 0]] : [[0, 3], [1, 3], [2, 3]];
  const ink = vertical ? 2 : 3;
  for (const [x, y] of offsets) rows[source[1] + y]![source[0] + x] = ink;
  const point: NativePoint = [target[0], target[1] + 1];
  const command = 'ACTION6:' + point.join(',');
  const cursor: NonNullable<Experiment['cursorTrial']> = {
    stage: 'select', source: { box: source, ink: 1 }, target: { box: target, ink: 1 },
    command, point, offsets, ink, evidence: [], shape: 'body',
  };
  const trial: Experiment = { phase: 'selectMarkedCursor', cursorTrial: cursor,
    origin: -1, a: command, b: command, rule: 'test_selection', refs: [] };
  return { rows, cursor, trial };
}

function explain({ rows, trial }: ReturnType<typeof example>) {
  const choice = preparedChoiceRationale(trial, 0, [ref], undefined, rows);
  const captured = captureChoiceRationale(choice, { observationRef: ref, sequence: 3, level: 1, stepIndex: 0 });
  assert.ok(captured);
  assert.equal(captured.criterion, 'prepared.cursor_select');
  assert.deepEqual(captured.evidence, [ref]);
  return { why: resolutionSentence(captured.clause, palette, captured),
    check: resolutionSentence(captured.expected, palette, captured) };
}

test('a line below the piece is translated by its real offsets, without a returned board', () => {
  const input = example();
  const saved = structuredClone(input);
  const result = explain(input);
  assert.deepEqual(input, saved);
  assert.match(result.why!, /blue line at pixel \(3, 11\).*lower piece.*matching piece at pixel \(3, 3\)/);
  assert.match(result.why!, /whether the line follows the selection/);
  assert.equal(result.check, 'Check whether the horizontal line of 3 blue pixels moves from pixel (3, 11) to pixel (3, 5).');
});

test('a vertical accent left of a different shape uses negative offsets, independent of their order', () => {
  const input = example(true);
  const result = explain(input);
  assert.match(result.why!, /red line at pixel \(1, 2\).*matching piece at pixel \(10, 3\)/);
  assert.equal(result.check, 'Check whether the vertical line of 2 red pixels moves from pixel (1, 2) to pixel (9, 2).');
  input.cursor.offsets.reverse();
  assert.deepEqual(explain(input), result);
});

test('missing, ambiguous, mismatched and off-board evidence retains the former wording and no check', () => {
  const original = example();
  const fallback = preparedChoiceRationale(original.trial, 0, [ref])!;
  assert.equal(fallback.expected, undefined);
  const edits: ((fixture: ReturnType<typeof example>) => void)[] = [
    ({ cursor }) => { cursor.offsets = []; },
    ({ cursor }) => { cursor.offsets.push([0, 3]); },
    ({ cursor }) => { cursor.offsets.splice(1, 1); },
    ({ cursor }) => { cursor.offsets.pop(); },
    ({ cursor }) => { cursor.offsets = [[0, -2]]; },
    ({ rows }) => { rows[4]![2] = 3; },
    ({ rows }) => { rows[10]![3] = 0; },
    ({ rows }) => { rows[2]![2] = 0; },
    ({ cursor }) => { cursor.basis = 'motor_scale'; },
    ({ cursor }) => { cursor.point = [3, 2]; },
    ({ cursor }) => { cursor.target.box = cursor.source.box; },
    ({ cursor }) => { cursor.target.box = [2, 9, 4, 11]; cursor.point = [2, 9]; },
  ];
  for (const edit of edits) {
    const input = example();
    edit(input);
    assert.deepEqual(preparedChoiceRationale(input.trial, 0, [ref], undefined, input.rows),
      preparedChoiceRationale(input.trial, 0, [ref]));
  }
});

test('the clicked piece fits the board but the projected mark would lie beyond the left edge', () => {
  const { cursor, trial, rows } = example(true);
  cursor.target.box = [0, 6, 3, 8];
  cursor.point = [0, 7];
  trial.a = trial.b = cursor.command = 'ACTION6:0,7';
  for (let y = 6; y <= 8; y++) rows[y]!.fill(1, 0, 4);
  assert.deepEqual(preparedChoiceRationale(trial, 0, [ref], undefined, rows),
    preparedChoiceRationale(trial, 0, [ref]));
});

test('a stationary mark leaves the selection unresolved and transient motion defeats the claim',()=>{
  const {rows,cursor}=example();
  const result=stationaryCursorMark(cursor,rows,rows,[rows]);
  assert.match(resolutionSentence(result,palette)!,/line stayed at pixel.*did not confirm a change of the selection/);
  const moved=structuredClone(rows);
  moved[10]![2]=0;
  assert.equal(stationaryCursorMark(cursor,rows,rows,[moved,rows]),undefined);
  assert.equal(stationaryCursorMark(cursor,rows,rows,[]),undefined);
});
