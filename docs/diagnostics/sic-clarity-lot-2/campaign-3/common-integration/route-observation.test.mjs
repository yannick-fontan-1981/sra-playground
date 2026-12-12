import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { isReasoningClause, renderSentence } from '../../../../../src/sic/reasoning-english.ts';
import { routeObservation } from '../../../../../src/sic/route-observation.ts';

const load = file => JSON.parse(readFileSync(new URL('../../' + file, import.meta.url)));
const relay = load('sele-field-review-eac52f90.json').rows;
const queues = load('recr-actions-review.json').actions;
const palette = JSON.parse(readFileSync(new URL('../../../../../tests/fixtures/sic-dnoi-field-candidate-f.json', import.meta.url))).renderPalette;
const hash = board => createHash('sha256').update(JSON.stringify(board)).digest('hex').slice(0,16);
const ref = (n, rows, level) => 'lab:epoch:' + level + ':revision:' + n + ':frame:' + hash(rows);

// Actual decisions, synthetic returns. Never treat this as a replay or an admission.
function bind(row, proof, won = false) {
  const before = Array.from({ length: 64 }, () => Array(64).fill(0));
  const active = structuredClone(before), [x, y] = row.decisionFacts?.goal.point ?? [12, 12];
  active[y][x] = 7;
  const after = won ? before.map(line => line.map(() => 4)) : active;
  const frames = [before, active, structuredClone(active), after];
  const choice = { criterion: row.criterion, facts: structuredClone(row.decisionFacts ?? row.facts),
    capturedAt: { sequence: 17, level: 2, observationRef: ref(8, before, 2) } };
  proof.beforeRef = choice.capturedAt.observationRef;
  proof.afterRef = ref(9, after, won ? 3 : 2);
  if (proof.schema === 'sic.queue-observation.v1' && won) proof.frameDigest = hash(active);
  const receipt = { sessionId: 'lab', sequence: 18, fromLevel: 2, toLevel: won ? 3 : 2, frameCount: frames.length,
    command: row.command.id, ...(row.command.id === 6 ? { clickPosition: [row.command.data.x, row.command.data.y] } : {}),
    nativeCheck: { family: row.family, observationFacts: proof, observationRef: proof.afterRef, boardFingerprint: hash(after),
      matched: true, reason: won ? 'official_boundary' : row.check?.reason ?? row.receiptNativeCheck.reason } };
  const run = () => routeObservation(receipt, { family: row.family, resolutionEvidence: { choice } }, won, { before, after, frames });
  return { receipt, choice, proof, run, before, after, frames };
}
function read(example) {
  const ast = example.run();
  assert.ok(isReasoningClause(ast));
  return renderSentence(ast, palette);
}
function setting(n, direction = null, recognized = false) {
  const row = relay[n - 1], f = row.decisionFacts;
  return bind(row, { schema: 'sic.relay-observation.v1', slot: f.slot, body: f.route.legs[1].body.ref,
    direction, recognized, phase: recognized ? f.calibration.angles.at(-1).phase : 'changed' });
}
test('A switch, an unrecognized pattern and the measured direction are distinct', () => {
  assert.match(read(setting(44)), /selection moved from the relay at pixel \(19, 29\) to the relay at pixel \(45, 29\).*heading remains unknown/i);
  assert.match(read(setting(45)), /relay at pixel \(45, 29\) changed its appearance.*heading remains unknown/i);
  assert.match(read(setting(46, 0, true)), /measured heading.*points toward the receiver at pixel \(45, 9\)/i);
  const example = setting(45);
  example.proof.phase = example.choice.facts.phase;
  assert.equal(example.run(), undefined);
  const wrong = setting(44);
  wrong.proof.body = wrong.choice.facts.bindings[0];
  assert.equal(wrong.run(), undefined);
  const projected = setting(43, 4);
  projected.proof.body = projected.choice.facts.bindings[0];
  assert.match(read(projected), /predicts that this relay points toward/i);
});
function launch(n, observed) {
  const row = relay[n - 1];
  return bind(row, { schema: 'sic.relay-launch.v1', frame: 1, launched: 0, observed,
    total: row.decisionFacts.route.legs.length }, true);
}
test('A partial trace stays partial and the receiver must change before the next scene', () => {
  assert.match(read(launch(82, 2)), /frame 2.*2 of 4 planned relay legs.*SIC completed level 2/);
  assert.match(read(launch(117, 5)), /all 5 planned relay legs/);
  for (const mutate of [e => e.proof.observed++, e => e.proof.launched = 1,
    e => e.frames[2] = e.before, e => e.frames[2] = e.after, e => e.proof.beforeRef += '0']) {
    const example = launch(117, 5);
    mutate(example);
    assert.equal(example.run(), undefined);
  }
});
function encounter(row) {
  const f = row.facts, c = f.clarity;
  const pieces = (types, side) => types.map(type => [type, c.lineup.find(item => item.type === type)[side]]);
  return bind(row, { schema: 'sic.queue-observation.v1', frame: f.final ? 1 : null,
    room: f.forecast?.room ?? c.room, quota: f.forecast?.quota ?? null, phase: f.forecast?.phase,
    queue: pieces(f.forecast?.queue ?? c.finalTypes, 'controlledInk'),
    enemy: pieces(f.forecast?.enemy ?? [], 'opposingInk') }, f.final);
}
test('Order, duplicates, allowance and the opposing line are all preserved', () => {
  const candidates = queues.filter(row => row.criterion.startsWith('encounters.clarity_'));
  assert.equal(candidates.length, 38);
  for (const row of candidates) assert.match(read(encounter(row)), /from front to back/);
  assert.match(read(encounter(queues[0])), /cyan and cyan.*1 reinforcement/);
  assert.match(read(encounter(queues[1])), /purple piece appeared at the back.*cyan, cyan, and purple.*orange and orange/);
  assert.match(read(encounter(queues[2])), /Frame 2 shows that the opposing queue was empty.*purple.*matches the forecast.*SIC completed level 2/);
});
test('Stale, contradicted, reordered, recolored or unrecorded evidence is rejected', () => {
  for (const mutate of [e => e.proof.queue.reverse(), e => e.proof.enemy[0][1]++, e => e.proof.quota = 2,
    e => e.receipt.nativeCheck.matched = false, e => e.receipt.clickPosition[0]++, e => e.receipt.sequence++,
    e => e.receipt.nativeCheck.observationFacts = undefined, e => e.after[1][1]++]) {
    const example = encounter(queues[1]);
    mutate(example);
    assert.equal(example.run(), undefined);
  }
  const winner = encounter(queues[2]);
  winner.frames[1] = winner.after;
  assert.equal(winner.run(), undefined);
});
