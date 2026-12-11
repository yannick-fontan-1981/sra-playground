// Offline only. Input: result.jsonl.audit.jsonl extracted from the SIC candidate of lot 05.
import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';
import assert from 'node:assert/strict';
import { recordingTargetInputs, eligibleTargets } from '../src/sic/recording-targets.ts';

const orders = [null, ['hold_contact', 'measure_shift'], ['measure_shift', 'hold_contact']];
const positions = targets => targets.map(t => JSON.stringify(t.position)).sort();
const match = (a, b) => JSON.stringify(a) === JSON.stringify(b);
let possible = orders.slice(), emitted;
const log = [], past = new Map();
const source = '162f8ff85dab1dc49d22f42ab1d46203680b9d22';
function mask(history) {
  const { scene, path, paths, preparation, preparations, lane, lanePreparation, transferPlan, pending, pendingPulse } = history;
  return { scene, path, paths, preparation, preparations, lane, lanePreparation, transferPlan, pending, pendingPulse };
}
function teacher(f) {
  const c = f.contactChoice;
  const full = [{ position: f.destination }, ...c.alternatives];
  assert.equal(full.length, c.considered, 'Incomplete teaching set');
  assert.equal(new Set(positions(full)).size, full.length);
  return positions(full);
}
for await (const line of createInterface({ input: createReadStream(process.argv[2]), crlfDelay: Infinity })) {
  const row = JSON.parse(line);
  if (row.kind !== 'action') continue;
  assert.equal(row.sourceSha, source);
  assert.equal(row.code, 'G50T');
  const { level, sequence } = row;
  if (level > 5) break;
  const choice = row.summary?.choice;
  if (level !== 3 && level !== 5) continue;
  assert.equal(choice.capturedAt.sequence, sequence - 1);
  const { observationRef } = choice.capturedAt;
  past.set(observationRef, sequence - 1);
  const f = choice.facts;
  // Scope markers only. Mask the selected node, contact alternatives, command
  // and route in history, even though the summary was written after selection.
  if (f.kind !== 'recorded' || f.retained !== false) continue;
  const input = recordingTargetInputs(mask(f.history));
  if (!input) continue;
  assert.equal(input.status, 'ready');
  for (const p of input.measured) assert.ok(past.get(p.ref) < sequence, 'Unseen source observation');
  if (level === 5) {
    assert.equal(possible.length, 1);
    emitted ??= structuredClone(possible[0]);
  }
  const predictions = possible.map(order => positions(eligibleTargets(input.targets, order)));
  const prediction = predictions[0];
  // Only now unmask the selected set and check the teacher's provenance.
  assert.deepEqual(f, row.rawChoice.facts);
  assert.deepEqual(f, row.decision.resolutionEvidence.choice.facts);
  const label = teacher(f);
  const oldOrder = possible[0];
  if (level === 3) possible = possible.filter((_, i) => match(predictions[i], label));
  assert.ok(possible.length, 'Orders refuted');
  log.push({ sequence, stage: level === 3 ? 'fit' : 'frozen', input, oldOrder, prediction, label,
    error: !match(prediction, label), remaining: possible.length });
}
assert.ok(emitted && log.some(x => x.stage === 'frozen'), 'Insufficient examples');
const reconstruction = log.filter(x => !match(positions(eligibleTargets(x.input.targets, emitted)), x.label));
console.error(JSON.stringify({ source, artifact: 16487189501, orders, log, emitted,
  finalErrors: reconstruction.map(x => x.sequence) }, null, 2));
assert.equal(reconstruction.length, 0, 'Substitution mismatch');
process.stdout.write('export const recordingPriority = ' + JSON.stringify(emitted) + ' as const;\n');
