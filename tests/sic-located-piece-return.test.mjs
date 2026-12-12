import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { gunzipSync } from 'node:zlib';
import { locatedPieceReturn } from '../src/sic/located-piece-return.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const proof = JSON.parse(gunzipSync(readFileSync(new URL(
  '../docs/diagnostics/sic-clarity-lot-1/native-0ebd49b4/KLOT-source-proof.json.gz', import.meta.url))));
const read = row => locatedPieceReturn(row.choice, row.command.id, row.publicBefore.frame, row.publicAfter.frame);
const english = n => renderSentence(read(proof.examples[n - 1]).clause);

test('complete masks distinguish stationary probes, useful moves, detours and partial insertion', () => {
  const examples = proof.examples.filter(row => !row.officialCompletion);
  assert.equal(examples.length, 94);
  for (const row of examples) {
    const result = read(row);
    assert.ok(result, 'A' + row.sequence);
    assert.deepEqual(result.facts.prior, row.choice.facts.before);
    assert.notEqual(renderSentence(result.clause), row.legacy.result);
    if (row.choice.facts.kind === 'probe') {
      const { tested, compatible } = result.facts;
      assert.ok(row.legacy.result.includes('from ' + tested + ' to ' + compatible + '.'));
    }
  }
  assert.match(english(1), /new highlight marked the piece with 2 cells at row 4, column 2\. All pieces stayed in place/);
  assert.match(english(2), /stayed in place after Up\. 18 of 24 hypotheses/);
  assert.match(english(5), /freed the cell at row 4, column 2 for the piece at row 5, column 1/);
  assert.match(english(21), /to row 5, column 2\. 2 of 6 hypotheses predicted this result\. The piece did not reach the planned position at row 4, column 3/);
  for (const n of [62, 80, 99]) {
    assert.match(english(n), /2 of 3 cells are in the opening\. 1 cell remains on the board\. The piece needs 1 downward move/);
  }
});

test('a prediction, partial highlight, or mismatched command cannot stand in for the return', () => {
  const select = structuredClone(proof.examples[0]);
  const { origin: [ox, oy], q } = select.choice.facts.scene.geometry;
  const [x, y] = select.choice.facts.from;
  select.publicAfter.frame[oy + y * q][ox + x * q] = select.publicBefore.frame[oy + y * q][ox + x * q];
  assert.equal(read(select), undefined);
  const move = structuredClone(proof.examples[4]);
  assert.equal(read({ ...move, publicAfter: move.publicBefore }), undefined);
  assert.equal(read({ ...move, command: { id: select.command.id } }), undefined);
  move.choice.facts.dependency.cell = move.choice.facts.to;
  assert.equal(read(move), undefined);
  const probe = structuredClone(proof.examples[1]);
  probe.choice.facts.variants.pop();
  assert.equal(read(probe), undefined);
});

function transfer(mask, start, direction, command, color) {
  const q = 6, origin = [3, 4], width = 5, height = 4;
  const before = [start, [4, 0], [4, 3]];
  const projected = [[start[0] + direction[0], start[1] + direction[1]], before[1], before[2]];
  const bodies = before.map((position, i) => ({ position, color: color + i, key: String(color + i),
    mask: i ? [[0, 0]] : mask }));
  const scene = { geometry: { q, origin, size: [width, height] }, bodies,
    receptacle: { key: bodies[1].key, mask: [[0, 0]], position: [4, height] } };
  const paint = poses => {
    const rows = Array.from({ length: 40 }, () => Array(40).fill(0));
    for (const [i, body] of bodies.entries()) for (const [dx, dy] of body.mask) {
      const [x, y] = poses[i];
      for (let a = 1; a < q - 1; a++) for (let b = 1; b < q - 1; b++) {
        rows[origin[1] + (y + dy) * q + b][origin[0] + (x + dx) * q + a] = body.color;
      }
    }
    return { frame: rows };
  };
  const choice = { criterion: 'masked-pieces.route-vacancy-and-control-test.v1', facts: {
    scene, kind: 'move', movingIndex: 0, from: start, to: projected[0], before, stepIndex: 0,
    command: 'ACTION' + command, variants: [projected], route: [[0, direction, projected]]
  } };
  return { choice, command: { id: command }, publicBefore: paint(before), publicAfter: paint(projected) };
}

test('two new masks and commands bind the stated location to a filled cell, including a hollow corner', () => {
  const vertical = transfer([[0, 0], [0, 1]], [0, 1], [1, 0], 4, 3);
  const elbow = transfer([[0, 1], [1, 0], [1, 1]], [2, 1], [0, -1], 1, 8);
  assert.match(renderSentence(read(vertical).clause), /from row 2, column 1 to the planned position at row 2, column 2/);
  assert.match(renderSentence(read(elbow).clause), /from row 3, column 3 to the planned position at row 2, column 3/);
  const { origin: [ox, oy], q } = vertical.choice.facts.scene.geometry;
  for (let i = 1; i < q - 1; i++) for (let j = 1; j < q - 1; j++) {
    vertical.publicAfter.frame[oy + q + i][ox + q + j] = i <= 2 ? 0 : 3;
  }
  assert.equal(read(vertical), undefined, 'an evenly split inset cannot prove the position');
  elbow.choice.facts.scene.bodies[1].color = elbow.choice.facts.scene.bodies[0].color;
  assert.equal(read(elbow), undefined, 'the same fill cannot identify two distinct masks');
});
