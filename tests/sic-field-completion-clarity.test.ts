import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { projectResolutionReasoning } from '../src/sic/resolution-reasoning.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { ResolutionHistory } from '../src/sic/resolution-summary.ts';

const source = JSON.parse(readFileSync(new URL('../docs/diagnostics/sic-choice-rationale-109/ft09-next-source-acceptance.json', import.meta.url), 'utf8'));
const examples = new Map<number, any>(source.examples.map((row: any) => [row.sequence, row]));
const returns = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-ft09-public-returns.json.gz', import.meta.url))).toString());
const endings = returns.examples.filter((row: any) => row.after.levelsCompleted > row.before.levelsCompleted);
const planFor = (choice: any): any => ({ family: 'sic_reconcile_observed_fields', resolutionEvidence: { choice, observations: [], alternatives: [] } });
const reasoningFor = (row: any, frames = row.after.frames) => projectResolutionReasoning(row.receipt,
  planFor(examples.get(row.sequence).choice), true,
  { before: row.before.frame, after: row.after.frame, frames })!;

test('all six completed fields name the actual winning change, preserved field and official level', () => {
  assert.equal(endings.length, 6);
  for (const row of endings) {
    const reasoning = reasoningFor(row), text = renderSentence(reasoning.finding!, row.before.palette);
    assert.match(text, /^Frame 1 shows that .*cell.* changed to /);
    assert.match(text, /The rest of the field stayed unchanged\./);
    assert.ok(text.endsWith(`SIC completed level ${row.before.level}.`));
    const historical = examples.get(row.sequence);
    assert.deepEqual(reasoning.expected, historical.expectedClause, 'an acquired result does not rewrite Check');
    const without = reasoningFor(row, []);
    assert.equal(renderSentence(without.finding!, row.before.palette), `SIC completed level ${row.before.level}.`);
    assert.deepEqual(reasoning.why, without.why);
    assert.deepEqual(reasoning.expected, without.expected);
    assert.deepEqual(reasoningFor(row, [row.after.frames[0]]).finding, reasoning.finding,
      'the winning image alone suffices; the next level image is not evidence of the field edit');
  }
});

test('official completion cannot turn a missing, damaged or unrelated animation into a verified color change', () => {
  for (const row of endings) {
    const facts = examples.get(row.sequence).choice.facts;
    for (const frames of [[row.before.frame], [row.after.frames.at(-1)].filter((_frame, index) => row.after.frames.length > 1),
      row.after.frames.map((frame: number[][]) => {
        const altered = structuredClone(frame), [left, top] = facts.fieldBox;
        altered[top][left] = (altered[top][left] + 1) % 16;
        return altered;
      })]) {
      const finding = reasoningFor(row, frames).finding!;
      assert.equal(renderSentence(finding, row.before.palette), `SIC completed level ${row.before.level}.`,
        'the score is true, but it does not establish which physical prediction was observed');
    }
  }
});

test('the normal summary capture receives full winning frames before constructing Observed', () => {
  for (const row of endings) {
    const history = new ResolutionHistory(), sessionId = row.receipt.sessionId;
    history.observe({ sessionId, sequence: row.sequence, level: row.before.level, nextLevel: row.after.level,
      command: row.receipt.command, completed: true } as any);
    history.capture(row.receipt, planFor(examples.get(row.sequence).choice), row.before.frame, row.after.frame, row.after.frames);
    const level = history.within(sessionId).find(level => level.level === row.before.level)!;
    assert.ok(level);
    assert.deepEqual(level.timeline[0]!.reasoning?.finding, reasoningFor(row).finding);
  }
});

test('the completion comparison follows translated cells and a changed palette instead of fixed coordinates or colors', () => {
  const original = endings[0], sample = examples.get(original.sequence), [width, height] = [original.before.frame[0].length, original.before.frame.length];
  for (const [dx, dy, shift] of [[2, 3, 1], [4, 1, 5]]) {
    const move = (rows: number[][]) => Array.from({ length: height + dy }, (_, y) => Array.from({ length: width + dx }, (_, x) =>
      y >= dy && x >= dx ? (rows[y - dy][x - dx] + shift) % 16 : 0));
    const choice = structuredClone(sample.choice), facts = choice.facts;
    const moveBox = ([l, t, r, b]: number[]) => [l + dx, t + dy, r + dx, b + dy];
    facts.box = moveBox(facts.box); facts.fieldBox = moveBox(facts.fieldBox);
    facts.actual = (facts.actual + shift) % 16; facts.expected = (facts.expected + shift) % 16;
    const receipt = { ...original.receipt, fromLevel: original.receipt.fromLevel + 8 };
    const result = projectResolutionReasoning(receipt, planFor(choice), true, { before: move(original.before.frame),
      after: move(original.after.frame), frames: original.after.frames.map(move) })!;
    const text = renderSentence(result.finding!, original.before.palette);
    assert.match(text, /^Frame 1 shows that .* changed to /);
    assert.match(text, /SIC completed level 9\./);
    assert.notEqual(text, renderSentence(reasoningFor(original).finding!, original.before.palette));
    assert.ok(text.includes(`pixel (${56 + dx}, ${48 + dy})`));
  }
});
