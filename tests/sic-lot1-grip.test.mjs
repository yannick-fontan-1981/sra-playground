import test from 'node:test';
import assert from 'node:assert/strict';
import { createReadStream } from 'node:fs';
import { createGunzip } from 'node:zlib';
import { gripReading } from '../src/sic/grip-reading.ts';
import { geometricComponents } from '../src/logos-engine/v6-native-observer.ts';
import { isReasoningClause, hasBoundWording, renderSentence } from '../src/sic/reasoning-english.ts';

// Read just the two commands from the already verified native capture.
async function nativePair() {
  const start = '{"kind":"action","sequence":195,', end = ',{"kind":"action","sequence":197,';
  const file = 'public/sic-lot-1-review/campaign-2/DC22-source-proof.json.gz';
  const stream = createReadStream(file).pipe(createGunzip()).setEncoding('utf8');
  let data = '';
  for await (const part of stream) {
    data += part;
    const i = data.indexOf(start), j = data.indexOf(end);
    if (i < 0) data = data.slice(-start.length);
    else if (j > i) return JSON.parse('[' + data.slice(i, j) + ']');
  }
  assert.fail('Incomplete native pair');
}

function read(choice, command, before, after) {
  const plan = gripReading(choice, command, before), observed = gripReading(choice, command, before, after);
  assert.deepEqual(Object.keys(plan).sort(), ['expectation', 'reason']);
  assert.deepEqual(Object.keys(observed), ['result']);
  return Object.fromEntries(Object.entries({ ...plan, ...observed }).map(([key, clause]) => {
    assert.ok(isReasoningClause(clause) && hasBoundWording(clause));
    return [key, renderSentence(clause)];
  }));
}

test('DC22 L5 distinguishes a changed outline from the first verified transport', async () => {
  const [a, b] = await nativePair();
  assert.equal(a.level, 5);
  assert.equal(a.receipt.nativeCheck.observationRef, b.choice.capturedAt.observationRef);
  assert.deepEqual(a.publicAfter.frame, b.publicBefore.frame);
  assert.equal(b.receipt.nativeCheck.reason, 'tool_and_support_translation_confirmed');
  const first = read(a.choice, a.command, a.publicBefore.frame, a.publicAfter.frame);
  assert.match(first.reason, /aligns with the handle.*pixel \(53, 36\)/);
  assert.match(first.expectation, /closes around the handle.*same shift/);
  assert.match(first.result, /changed its shape.*stayed in place.*grip remains unconfirmed/);
  const second = read(b.choice, b.command, b.publicBefore.frame, b.publicAfter.frame);
  assert.match(second.reason, /pixel \(45, 30\).*no recorded effect/);
  assert.match(second.expectation, /same shift.*grip remains unconfirmed if/);
  assert.match(second.result, /pixel \(15, 14\).*pixel \(21, 11\).*leftward shift of 4 pixels.*confirms the grip/);
  assert.equal(gripReading(a.choice, a.command, a.publicBefore.frame, b.publicAfter.frame), undefined);
  assert.equal(gripReading(b.choice, b.command, b.publicBefore.frame, a.publicAfter.frame), undefined);
});

function synthetic(x, y, ink, dx, dy) {
  const frame = (closed, u = 0, v = 0, detached = false) => {
    const rows = Array.from({ length: 30 }, () => Array(40).fill(0));
    for (let i = 0; i < 6; i++) {
      for (let j = 0; j < 5; j++) {
        if (j === 0 || i === 0 || i === 5 || closed && j === 4 && (i === 1 || i === 4))
          rows[y + i + v][x + j + u] = ink;
        if (j !== 0 || i === 2 || i === 3)
          rows[y + i + (detached ? 0 : v)][x + j + 4 + (detached ? 0 : u)] = ink + 1;
      }
    }
    for (const i of [25, 26]) for (const j of [20, 21]) rows[i][j] = ink + 2;
    return rows;
  };
  const before = frame(false), closed = frame(true), moved = frame(true, dx, dy);
  const shape = geometricComponents(before).find(p => p.color === ink + 1);
  const latch = [32, 1, 32, 1], button = [34, y, 34, y];
  const model = {
    layout: { field: [0, 0, 29, 29], pitch: 2, toolInk: ink, handleInk: ink + 1, actorInk: ink + 2,
      mouth: { axis: 0, high: true }, handleArea: shape.area, supportMask: shape.mask, latch, buttons: [button] },
    graph: {}, vectors: {}, stableActor: true, gripTests: [], grip: 'open',
  };
  const input = (criterion, step, state) => [
    { criterion, capturedAt: { observationRef: 'board' }, evidence: ['board'],
      facts: { kind: 'carried', operation: step.kind, step, model: state } },
    { id: 6, data: { x: step.point[0], y: step.point[1] } },
  ];
  const testGrip = input('remote.test_aligned_grip', { kind: 'grip', point: [32, 1] }, model);
  const move = input('remote.measure_tool_control', { kind: 'button', point: [34, y], index: 0, probe: true },
    { ...model, gripTests: [[x, y].join(',')], grip: 'pending', heldOrigin: [x, y] });
  return { testGrip, move, before, closed, moved, detached: frame(true, dx, dy, true) };
}

test('two new board positions, colors, click sites and directions preserve the evidence boundary', () => {
  for (const [x, y, ink, u, v, direction] of [[5, 5, 2, -2, 0, 'leftward'], [12, 11, 6, 0, -3, 'upward']]) {
    const { testGrip, move, before, closed, moved, detached } = synthetic(x, y, ink, u, v);
    assert.match(read(...testGrip, before, closed).result, /remains unconfirmed/);
    const next = read(...move, closed, moved);
    assert.ok(next.result.includes(direction + ' shift of ' + Math.abs(u || v) + ' pixels'));
    assert.ok(next.reason.includes('pixel (35, ' + (y + 1) + ')'));
    assert.equal(gripReading(...move, closed, detached), undefined);
    assert.equal(gripReading(...move, closed, closed), undefined);
    assert.equal(gripReading(...testGrip, before, before), undefined);
  }
});

test('ambiguous cursor, changed footprint, wrong control and missing evidence fail closed', () => {
  const { move, closed, moved } = synthetic(5, 5, 2, -2, 0);
  const ambiguous = structuredClone(moved);
  for (const i of [22, 23]) for (const j of [20, 21]) ambiguous[i][j] = 4;
  assert.equal(gripReading(...move, closed, ambiguous), undefined);
  moved[5][3] = 0;
  assert.equal(gripReading(...move, closed, moved), undefined);
  const [choice, command] = move;
  assert.equal(gripReading(choice, { id: 6, data: { x: 1, y: 2 } }, closed), undefined);
  assert.equal(gripReading({ ...choice, evidence: [] }, command, closed), undefined);
  assert.equal(gripReading({ ...choice, criterion: 'unknown' }, command, closed), undefined);
});
