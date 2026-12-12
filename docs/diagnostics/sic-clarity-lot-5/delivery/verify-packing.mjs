// Node 24. Pass the directory extracted from the GitHub Actions artifact 16597257789.
// Recompute the two signed readings from the same public frames. This check neither
// changes the production module on disk nor issues any game command.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createReadStream, readFileSync, realpathSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { pathToFileURL } from 'node:url';
import { evidenceOf, variants } from '../../../../scripts/build-sic-exact-field-reviews.mjs';
import { captureChoiceRationale } from '../../../../src/sic/choice-rationale.ts';
import { previewPlacementClarityChoice } from '../../../../src/sic/preview-placement-clarity.ts';
import { exactFieldDigest, explanationPresentation } from '../../../../src/sic/resolution-explanation-migration.ts';
import signatures from '../../../../src/sic/exact-field-reviews.json' with { type: 'json' };
import equivalents from '../../../../src/sic/exact-field-lot5-revalidations.json' with { type: 'json' };
import { V6_DEFAULT_ACTIONS_PER_LEVEL } from '../../../../src/runtime/v6-agent-protocol.ts';

const directory = process.argv[2];
assert.ok(directory, 'Usage: node verify-packing.mjs <extracted artifact 16597257789>');
const report = readFileSync(join(directory, 'run.jsonl'));
assert.equal(createHash('sha256').update(report).digest('hex'),
  'da5304b5b6ac8f6a0d3b4084e2f2f3c7307ffa5ccc24c015ecf73b998a2a0b71');
const run = report.toString().trim().split('\n').map(line => JSON.parse(line)).find(r => r.code === 'KATA');
assert.deepEqual([run.startLevel, run.levels, run.actions, run.sourceDirty], [1, 6, 144, false]);
const last = run.levelStats.at(-1);
assert.deepEqual([last.level, last.actions, last.budget.actions, last.budget.activeTimeMs, last.won],
  [6, 41, 50, 16000, true]);
assert.ok(last.scoredMs <= last.budget.activeTimeMs);
const stream = createReadStream(join(directory, 'run.jsonl.audit.jsonl'));
const digest = createHash('sha256');
stream.on('data', bytes => digest.update(bytes));
const rows = new Map();
for await (const line of createInterface({ input: stream, crlfDelay: Infinity })) {
  if (!line.includes('"code":"KATA"')) continue;
  const row = JSON.parse(line);
  if (row.code !== 'KATA' || row.kind !== 'action') continue;
  assert.equal(row.sourceSha, run.sourceSha);
  assert.equal(row.sequence, rows.size + 1);
  assert.equal(row.summary.action, row.sequence);
  assert.deepEqual(row.summary.choice, row.decision.resolutionEvidence.choice);
  rows.set(row.sequence, { step: row.summary, before: row.publicBefore });
}
assert.equal(digest.digest('hex'), '288c281030e20c4daf6b9af8d5636c270afee3a8430094c629a934a121e16f89');
assert.equal(rows.size, run.actions);

// Export the original private functions only in this process and only from the
// isolated module URL. No source transformation other than adding two exports.
const source = pathToFileURL(realpathSync(new URL('../../../../src/sic/preview-placement.ts', import.meta.url)));
source.search = '?verify-packing';
const hook = registerHooks({
  load(url, context, next) {
    if (url !== source.href) return next(url, context);
    return { format: 'module-typescript', shortCircuit: true,
      source: readFileSync(source, 'utf8') + '\nexport { prepare, measureEffect };\n' };
  }
});
const { prepare, measureEffect } = await import(source.href).finally(() => hook.deregister());

const { step: first, before } = rows.get(104);
assert.deepEqual(first.decisionBoard.rows, before.frame);
const retained = first.choice.facts.retainedControls.evidence;
const inputs = before.availableActionIds.filter(id => id >= 1 && id <= 5)
  .map(id => ({ action_ref: 'ACTION' + id, data: {} }));
const controls = Object.fromEntries(inputs.map(({ action_ref }) => [action_ref, null]));
for (let n = 1; n < 104; n++) {
  const here = rows.get(n).step.choice, next = rows.get(n + 1).step.choice;
  const refs = [here.capturedAt.observationRef, next.capturedAt.observationRef];
  if (!refs.every(ref => retained.includes(ref))) continue;
  const effect = measureEffect(here.facts.currentPose, next.facts.currentPose, refs);
  if (effect) controls[here.facts.input] = effect;
}
assert.deepEqual([...new Set(Object.values(controls).flatMap(c => c.evidence))], retained);
const transferred = [99, 100, 101, 102, 103].map(n => rows.get(n).step.reasoning.evidenceRef);
const current = first.choice.capturedAt.observationRef;
assert.equal(transferred.at(-1), current);
assert.deepEqual([...new Set([current, ...transferred, ...retained])], first.choice.evidence);
const solve = budget => prepare(before.frame, first.choice.capturedAt.level, inputs, budget,
  { completed: before.levelsCompleted, controls, evidence: transferred }, undefined);
const original = await solve(last.budget.actions);
const ordinary = await solve(V6_DEFAULT_ACTIONS_PER_LEVEL);
assert.deepEqual(original.packingChoice, first.choice.facts.packing);
assert.deepEqual(original.packingChoice.costs, [45, 41, 49, 50, 50]);
assert.deepEqual(ordinary.packingChoice.costs, [45, 51, 41, 49, 50, 50, 58, 58]);
assert.equal(ordinary.packingChoice.selectedCost, last.actions);
const comparable = structuredClone(ordinary);
comparable.packingChoice.costs = original.packingChoice.costs;
assert.deepEqual(comparable, original);

const known = new Set(), actions = new Map(), signed = new Set(), changed = [];
for (const [n, { step, before }] of rows) {
  const { choice } = step;
  actions.set(n, choice.capturedAt.level);
  evidenceOf(step, known, actions);
  if (n < 104) continue;
  assert.deepEqual(choice.facts.packing, original.packingChoice);
  const derive = facts => captureChoiceRationale(previewPlacementClarityChoice(facts, choice.evidence),
    choice.capturedAt, choice.continuation);
  assert.equal(JSON.stringify(derive(choice.facts)), JSON.stringify(choice));
  const facts = structuredClone(choice.facts);
  facts.packing.costs = ordinary.packingChoice.costs;
  const alt = derive(facts);
  assert.deepEqual(alt.evidence, choice.evidence);
  assert.deepEqual(alt.expected, choice.expected);
  if (n !== 104) assert.deepEqual(alt.clause, choice.clause);
  for (const field of ['reason', 'expectation', 'result']) {
    const prior = signatures.KATA[field][n - 1];
    const input = variants(step, run.code, before.palette, known, field).find(v => exactFieldDigest(v) === prior);
    assert.ok(input, 'Missing native signature A' + n + ' ' + field);
    const updated = { ...input, choice: alt, clause: n === 104 && field === 'reason' ? alt.clause : input.clause };
    const key = exactFieldDigest(updated);
    assert.ok(key && key !== prior);
    assert.equal(equivalents[prior], key);
    const a = explanationPresentation(input), b = explanationPresentation(updated);
    assert.equal(a.variant, 'exact-' + prior);
    assert.equal(b.variant, 'exact-' + key);
    assert.equal(b.status, 'composed_qualified');
    assert.notEqual(b.text, input.legacy);
    if (a.text !== b.text) {
      changed.push([n, field]);
      assert.equal(b.text, a.text.replace('compared 5 compatible partitions', 'compared 8 compatible partitions'));
    }
    // Missing evidence or an altered cost must invalidate the second signature.
    const missing = new Set(known);
    missing.delete(alt.evidence[0]);
    assert.equal(exactFieldDigest({ ...updated, knownEvidence: missing }), undefined);
    const tampered = structuredClone(alt);
    tampered.facts.packing.costs[1]++;
    assert.notEqual(explanationPresentation({ ...updated, choice: tampered }).status, 'composed_qualified');
    signed.add(prior);
    signed.add(key);
  }
}
assert.deepEqual(changed, [[104, 'reason']]);
assert.equal(signed.size, 246);
console.log(JSON.stringify({ game: run.code, source: run.sourceSha, nativeCap: last.budget.actions,
  runCap: V6_DEFAULT_ACTIONS_PER_LEVEL, nativeCosts: original.packingChoice.costs,
  runCosts: ordinary.packingChoice.costs, selected: ordinary.packingChoice.selectedCost,
  verifiedPairs: signed.size / 2, changed }));
