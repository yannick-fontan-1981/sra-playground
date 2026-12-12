import assert from 'node:assert/strict';
import test from 'node:test';
import { workshopFinding } from '../src/sic/workshop-finding.ts';
import type { DirectionalReturn } from '../src/sic/directional-return.ts';
import type { CapturedChoiceRationale } from '../src/sic/choice-rationale.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';

const beforeRef = 'previous', afterRef = 'current';
const palette = ['#FFFFFF', '#CCCCCC', '#999999', '#666666', '#333333', '#000000', '#E53AA3', '#FF7BCC', '#F93C31', '#1E93FF'];
function read(family: string, criterion: string, reason: string, clickPosition: number[] | undefined,
  choice: object, facts: object, before: number[][], after: number[][], frames?: number[][][]) {
  const receipt = { command: clickPosition ? 6 : 5, clickPosition, sequence: 2, fromLevel: 1, nativeCheck: {
    family, reason, matched: reason === 'official_boundary' ? null : true, observationRef: afterRef,
    observationFacts: { beforeRef, afterRef, ...facts } } } as unknown as DirectionalReturn;
  const bound = { criterion, facts: choice, capturedAt: { observationRef: beforeRef }, continuation: {
    action: 1, matched: true, observationRef: beforeRef, guard: 'ordered_member_and_receiver_verified',
    reason: 'check_transfer_selection' } } as unknown as CapturedChoiceRationale;
  const clause = workshopFinding(receipt, bound, reason === 'official_boundary', { before, after, frames });
  if (!clause) return;
  assert.ok(isReasoningClause(clause));
  return renderSentence(clause, palette);
}

test('entry needs the actual prefix, appended tile and a consistent palette', () => {
  const entry = (after: number[][], extra = {}) => read('sic_verify_ordered_feedback', 'feedback.preserve_trial',
    'ordered_tile_appended', [0, 1], { command: 'ACTION6', prefix: [9], value: 8, slots: 2, palettePoint: [0, 1] },
    { schema: 'sic.feedback-return.v1', command: 'ACTION6', kind: 'entry', xs: [0, 1], size: [1, 1], y: 0,
      values: [9, 8], empty: 3, beforePalette: [8, 9], afterPalette: [9], paletteY: 1, ...extra }, [[9, 3], [8, 9]], after);
  const visible = [[9, 8], [9, 5]];
  assert.match(entry(visible)!, /pixel \(2, 1\).*disappeared from the palette/);
  const full = entry([[9, 8], [8, 9]], { afterPalette: [8, 9] })!;
  assert.match(full, /Both slots are filled/);
  assert.doesNotMatch(full, /additional selection/);
  const partial = read('sic_verify_ordered_feedback', 'feedback.minimax_trial', 'ordered_tile_appended', [0, 1],
    { command: 'ACTION6', prefix: [], value: 8, slots: 2, palettePoint: [0, 1] },
    { schema: 'sic.feedback-return.v1', command: 'ACTION6', kind: 'entry', xs: [0, 1], size: [1, 1], y: 0,
      values: [8], empty: 3, beforePalette: [8, 9], afterPalette: [8, 9], paletteY: 1 }, [[3, 3], [8, 9]], [[8, 3], [8, 9]]);
  assert.match(partial!, /palette kept the red tile for an additional selection/);
  assert.equal(entry([[8, 9], [9, 5]]), undefined);
  assert.equal(entry(visible, { beforeRef: 'stale' }), undefined);
  assert.equal(entry(visible, { afterPalette: [8] }), undefined);
});

test('feedback reports the copied trial and cleared row without decoding the marks', () => {
  const result = (returned: number[]) => read('sic_verify_ordered_feedback', 'feedback.reuse_submission',
    'measure_entry_or_feedback_return', undefined, { command: 'ACTION5', prefix: [9, 8], value: null, slots: 2,
      slotPoints: [[0, 2], [1, 2]] }, { schema: 'sic.feedback-return.v1', command: 'ACTION5', kind: 'feedback',
      xs: [0, 1], size: [1, 1], y: 1, values: [9, 8], empty: 3, entryY: 2, marks: ['style:a', 'style:b'] },
    [[3, 3], [3, 3], [9, 8]], [[8, 9], [9, 8], returned]);
  assert.match(result([3, 3])!, /2 marks.*cleared for the next trial/);
  assert.equal(result([3, 8]), undefined);
});

test('winning stack needs an actual frame and the measured order on the target', () => {
  const placed = (configuration: number[][], frames?: number[][][]) => read('sic_ordered_support_transfer',
    'supports.place_on_wider_or_empty_receiver', 'official_boundary', [4, 0], { selection: false, extent: 1,
      memberInk: 8, target: 1, source: 0, destination: 1, configuration: [[1], [3]], expected: [[], [3, 1]],
      supportPoints: [[0, 0], [4, 0]] }, { schema: 'sic.support-return.v1', kind: 'placed', frameIndex: 0,
      member: { value: 8, bbox: [0, 0, 0, 0] }, target: 1, configuration }, [[8]], [[5]], frames);
  const frame = [[[5, 5, 5, 5, 8, 5], [5, 5, 5, 9, 9, 9]]];
  assert.match(placed([[], [3, 1]], frame)!, /Frame 1 showed.*marked support at pixel \(5, 1\).*3 pixels to 1 pixel/);
  assert.equal(placed([[], [3, 1]]), undefined);
  assert.equal(placed([[], [1, 3]], frame), undefined);
});

test('a repeated product cannot spend a copy already in stock', () => {
  const result = (after: number[]) => read('sic_follow_and_verify_visible_instruction',
    'symbols.apply_indicated_transformation', 'operands_consumed_and_recipe_outputs_observed', [1, 0],
    { transferred: true, instruction: 'apply_indicated_transformation', target: [1, 0], recipe: { left_values: [8], right_values: [9, 9] } },
    { schema: 'sic.symbol-return.v1', confirmation: 'operands_consumed_and_recipe_outputs_observed',
      instruction: 'apply_indicated_transformation', target: [1, 0], outline: 0, before: 4, after: 4,
      stock: { before: [9], after, seats: [{ box: [0, 0, 0, 0], empty: 3 }] } }, [[8, 4]], [[3, 4]]);
  assert.match(result([9, 9, 9])!, /received 2 .*symbols/);
  assert.equal(result([9, 9]), undefined);
});

test('a guided operation needs a unique recipe and a genuinely new product', () => {
  const first = Array.from({ length: 20 }, () => Array<number>(24).fill(5));
  const diagram = ['22222222222222222222', '28884999447466644442', '28884999477466644442',
    '28884999447466644442', '24444444444444444442', '22222222222222222222'];
  diagram.forEach((line, y) => first[y + 1]!.splice(1, line.length, ...[...line].map(Number)));
  function square(rows: number[][], x: number, y: number, size: number, ink: number) {
    for (let j = 0; j < size; j++) rows[y + j]!.fill(ink, x, x + size);
  }
  for (const [x, ink] of [[1, 8], [9, 9]] as const) {
    square(first, x, 9, 5, 2);
    square(first, x + 1, 10, 3, ink);
  }
  first[15]![16] = 7;
  const result = (second: number[][], matches = 1) => read('sic_follow_and_verify_visible_instruction',
    'symbols.apply_indicated_transformation', 'symbol_contribution_observed', [16, 15],
    { transferred: false, guidedRecipeRef: beforeRef, instruction: 'apply_indicated_transformation', target: [16, 15],
      recipe: { left_values: [8, 9], right_values: [6], symbol_extent: 3, branch_value: 7 } },
    { schema: 'sic.symbol-return.v1', confirmation: 'symbol_contribution_observed', diagramMatches: matches,
      instruction: 'apply_indicated_transformation', target: [16, 15], outline: 0, before: 7 }, first, second);
  const second = structuredClone(first);
  for (const x of [2, 10]) square(second, x, 10, 3, 5);
  assert.equal(result(second), undefined);
  square(second, 18, 10, 3, 6);
  assert.match(result(second)!, /changed together.*included 1 .*symbol/);
  assert.equal(result(second, 2), undefined);
});

test('selection and placement stay bound to the chosen support and every other stack', () => {
  const member = { value: 8, bbox: [0, 0, 0, 0] };
  const choice = { selection: true, extent: 1, memberInk: 8, target: 2, source: 0, destination: 1,
    configuration: [[1], [], [3]], expected: [[], [1], [3]], supportPoints: [[0, 0], [2, 0], [4, 0]] };
  const select = (after: number[][]) => read('sic_ordered_support_transfer', 'supports.select_exposed_transfer',
    'check_transfer_selection', [0, 0], choice, { schema: 'sic.support-return.v1', kind: 'selected', member },
    [[3, 5, 3, 5, 9]], after);
  assert.match(select([[8, 5, 3, 5, 9]])!, /leftmost support/);
  assert.equal(select([[3, 5, 8, 5, 9]]), undefined);
  const place = (configuration: number[][]) => read('sic_ordered_support_transfer', 'supports.place_on_wider_or_empty_receiver',
    'check_ordered_transfer', [2, 0], { ...choice, selection: false }, { schema: 'sic.support-return.v1',
      kind: 'placed', member, target: 2, configuration }, [[8, 5, 3, 5, 9]], [[3, 5, 8, 5, 9]]);
  assert.match(place([[], [1], [3]])!, /leftmost support to the central support/);
  assert.equal(place([[], [1], []]), undefined);
});
