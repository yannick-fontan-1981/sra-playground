// Standalone factual oracle for a frozen replay. No SIC imports, replay or admissions.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { Readable } from 'node:stream';
import { createGunzip } from 'node:zlib';

const root = process.argv[2];
assert(root, 'Usage: node observed.mjs <unpacked artifact 16408142183>');
const sha = '8216c070312c77c6eb4ed8a8881638178767f7b7';
const hash = value => createHash('sha256').update(Buffer.isBuffer(value) ? value : JSON.stringify(value)).digest('hex');
const [events, review] = await Promise.all(['SNAR/native.jsonl.audit-events.jsonl.gz', 'review-rows.json']
  .map(path => readFile(join(root, path))));
assert.equal(hash(events), '07258ae0a8a74f9302304f04dee79a94b72723f65d6a393d38c38de740e5d57f');
assert.equal(hash(review), '2cede3a54b264e04b02317a3139888046d3a74da49cf7e3ef8a766b9ff57dc03');

// From, intended crossing, actual final position, pulses, obstacle at crossing, newly opened doors, check.
const expected = new Map([
  [103, [[5,7], [5,6], [5,7], [3,3], [false,true], [], false]],
  [104, [[5,7], [5,6], [5,7], [3,2], [true,true], [[6,7]], null]],
  [105, [[5,7], [6,7], [6,7], [2,2], [false,false], [], true]],
  [106, [[6,7], [7,7], [7,7], [2,2], [false,false], [], true]],
  [114, [[11,5], [11,6], [11,5], [0,0], [true,false], [], null]],
  [115, [[11,5], [11,6], [11,6], [0,0], [false,false], [], true]],
]);
const rows = new Map(JSON.parse(review).filter(r => r.game === 'SNAR' && expected.has(r.sequence))
  .map(r => [r.sequence, r]));
const samples = new Map();
for await (const line of createInterface({ input: Readable.from(events).pipe(createGunzip()), crlfDelay: Infinity })) {
  const e = JSON.parse(line);
  if (!expected.has(e.sequence) || !['executed', 'acquired'].includes(e.kind)) continue;
  assert.deepEqual([e.sourceSha, e.code, e.level], [sha, 'SNAR', 5]);
  const pair = samples.get(e.sequence) ?? [];
  assert.equal(pair.length, e.kind === 'executed' ? 0 : 1);
  pair.push(e);
  samples.set(e.sequence, pair);
}
assert.deepEqual([...samples.keys()], [...expected.keys()]);

// Only the measured pre-action grid and the two public frames are used to locate objects.
function measure(g, frame, target) {
  const actors = [], closed = [];
  let blocked = false;
  for (let i = 0; i < g.size; ++i) {
    const col = i % g.columns, row = Math.floor(i / g.columns);
    const x = g.box[0] + col * g.pitch, y = g.box[1] + row * g.pitch;
    const enemy = frame[y][x] === g.enemy;
    if (!enemy && i !== g.goal && g.actorPixels.every(([dx,dy]) => frame[y+dy][x+dx] === g.actor))
      actors.push([col,row]);
    if (col === target[0] && row === target[1]) blocked = enemy;
    const door = g.mechanisms.doors[i];
    if (door !== undefined && frame.slice(y+1, y+g.pitch-1).some(r => r[x] !== door || r[x+g.pitch-1] !== door))
      closed.push(i);
  }
  assert.equal(actors.length, 1);
  return { piece: actors[0], pulses: g.charges.filter(([x,y]) => frame[y][x] === g.enemy).length, blocked, closed };
}

function verify(n, [e, a]) {
  const r = rows.get(n), f = e.rawChoice.facts, g = e.availableDecision.proposal.local.grid;
  const receipt = a.receipt, check = receipt.nativeCheck;
  assert.deepEqual([r.sourceSha, r.level, e.sequence, a.sequence, receipt.sequence], [sha, 5, n, n, n], 'receipt identity');
  assert.deepEqual([receipt.sessionId, receipt.command, e.command], [e.sessionId, e.command.id, r.command]);
  assert.deepEqual(f.target, r.facts.target, 'planned crossing');
  assert.equal(hash(f), r.factsSha256);
  assert(e.rawChoice.evidence.every(ref => e.knownEvidence.includes(ref)));
  assert.deepEqual([hash(e.before.frame), hash(e.after.frame)], [r.proof.beforeSha256, r.proof.afterSha256], 'frame pair');
  assert.equal(e.decisionRef, r.decisionRef);
  assert.equal(check.observationRef, e.sessionId + ':epoch:5:revision:' + (n+1) + ':frame:' + hash(e.after.frame).slice(0,16));
  assert.deepEqual([check.matched, check.reason], [r.check.matched, r.check.reason]);
  const before = measure(g, e.before.frame, f.target), after = measure(g, e.after.frame, f.target);
  assert.deepEqual([before.piece, before.pulses], [f.from, f.charges]);
  const opened = before.closed.filter(i => !after.closed.includes(i)).map(i => [i % g.columns, Math.floor(i / g.columns)]);
  const facts = [before.piece, f.target, after.piece, [before.pulses, after.pulses],
    [before.blocked, after.blocked], opened, check.matched];
  assert.deepEqual(facts, expected.get(n), 'physical outcome');
  return { action: n, from: before.piece, intended: f.target, reached: after.piece,
    pulses: facts[3], obstacleAtTarget: facts[4], opened, check: check.matched,
    inherited: r.inherited.observed, alternatives: r.composed.observed };
}

const compared = [...samples].map(([n, pair]) => verify(n, pair));
for (const [n, other] of [[104,114], [105,106]]) {
  const [e, a] = samples.get(n), [foreign, foreignReturn] = samples.get(other);
  assert.throws(() => verify(n, [e, foreignReturn]), /receipt identity/);
  assert.throws(() => verify(n, [{ ...e, after: foreign.after }, a]), /frame pair/);
  const swapped = structuredClone(e);
  swapped.rawChoice.facts.target = foreign.rawChoice.facts.target;
  assert.throws(() => verify(n, [swapped, a]), /planned crossing/);
}
// Independently of file hashes, the same position and the same wait do not establish an opening.
const [wait] = samples.get(104), grid = wait.availableDecision.proposal.local.grid;
const closed = measure(grid, wait.before.frame, wait.rawChoice.facts.target);
const opened = measure(grid, wait.after.frame, wait.rawChoice.facts.target);
assert.deepEqual(closed.piece, opened.piece);
assert.deepEqual([closed.closed, opened.closed], [[111], []]);
assert.deepEqual([closed.pulses, opened.pulses], [3, 2]);
console.log(JSON.stringify({ sourceSha: sha, verified: compared.length, rejectedSwaps: 6, compared }, null, 2));
