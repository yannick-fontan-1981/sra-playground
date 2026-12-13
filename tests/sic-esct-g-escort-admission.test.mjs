import test from 'node:test';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, symlinkSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { compileReviewRegistry } from '../scripts/build-sic-choice-rationale-registry.mjs';
import { projectNativeEditorialProof } from '../scripts/project-sic-native-editorial-admission.mjs';
import { observedRouteChoiceRationale } from '../src/sic/choice-observed-route-rationale.ts';
import { choiceReasonClause } from '../src/sic/choice-rationale.ts';
import { explanationPresentation } from '../src/sic/resolution-explanation-migration.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const directory = 'docs/diagnostics/sic-choice-rationale-109';
const read = name => readFileSync(join(root, directory, name));
const proof = JSON.parse(gunzipSync(read('esct-g-editorial-source-proof.json.gz')));
const comparisons = JSON.parse(read('esct-g-editorial-comparisons.json'));
const frozen = JSON.parse(read('review-esct-candidate-g.json'));
const catalogue = JSON.parse(read('review-esct.json'));

test('each reviewed G escort identifies its actual mark and a changed or missing mark does not inherit admission', () => {
  // The retained G projection is replayed below. Only these producers changed
  // since G. Require the active catalogue to identify their actual source bytes.
  const shared = new Set(['src/sic/choice-rationale.ts', 'src/sic/reasoning-english.ts', 'src/sic/resolution-reasoning.ts', 'src/logos-engine/v6-native-runtime.ts', 'src/sic/resolution-language-en.ts',
    'src/sic/native-resolution.ts', 'src/logos-engine/v6-native-types.ts']);
  const sourceFingerprints = frozen.sourceFingerprints.map(row => shared.has(row.path)
    ? { ...row, sha256: createHash('sha256').update(readFileSync(join(root, row.path))).digest('hex') }
    : row);
  assert.deepEqual(catalogue, { ...frozen, sourceFingerprints });
  const isolated = mkdtempSync(join(tmpdir(), 'sic-esct-g-review-'));
  try {
    mkdirSync(join(isolated, directory), { recursive: true });
    for (const name of ['src', 'scripts', 'tests']) symlinkSync(join(root, name), join(isolated, name), 'dir');
    for (const name of ['esct-g-editorial-comparisons.json', 'esct-g-editorial-source-proof.json.gz'])
      symlinkSync(join(root, directory, name), join(isolated, directory, name));
    // A temporary slot exercises the real gate without activating a catalogue.
    writeFileSync(join(isolated, directory, 'review-root.json'), JSON.stringify(catalogue));
    const actionExamples = {};
    for (const action of proof.examples) (actionExamples[action.choice.criterion] ??= [])
      .push({ ...action, game: 'ESCT', sourceSha: proof.sourceSha });
    const registry = compileReviewRegistry(isolated, { actionExamples });
    const projection = projectNativeEditorialProof(proof, comparisons, registry.criteria);
    assert.deepEqual(projection.counts, {
      reason: { composed_qualified: 39, prewritten: 79, absent: 0 },
      expectation: { composed_qualified: 101, prewritten: 17, absent: 0 },
      result: { composed_qualified: 89, prewritten: 29, absent: 0 },
    });
    assert.deepEqual(projection.acceptedButNotAdmitted, []);
    const escorts = proof.examples.filter(action => action.choice.criterion === 'route_intervention.escort_approach');
    assert.equal(escorts.length, 20);
    for (const action of escorts) {
      const facts = action.choice.facts, row = Math.floor(facts.before.cue / facts.grid.width) + 1,
        column = facts.before.cue % facts.grid.width + 1;
      assert.ok(row <= facts.grid.height && column <= facts.grid.width);
      assert.ok(action.phrases.reason.includes(`at row ${row}, column ${column} indicates the next position`));
      assert.ok(Number(action.legacy.reason.match(/at row (\d+)/)[1]) > facts.grid.height,
        'the old phrase labels a pixel anchor as a board row');
      const input = { field: 'reason', choice: action.choice, clause: choiceReasonClause(action.choice),
        knownEvidence: new Set(action.choice.evidence), criteria: registry.criteria,
        legacy: action.legacy.reason, palette: action.palette };
      assert.equal(explanationPresentation(input).status, 'composed_qualified');
      assert.equal(explanationPresentation({ ...input, knownEvidence: new Set() }).status, 'prewritten');
      for (const changedCue of [null, 0]) {
        const changedFacts = structuredClone(facts);
        changedFacts.before.cue = changedCue;
        changedFacts.selected.carrier = changedCue;
        const changed = observedRouteChoiceRationale(changedFacts, action.choice.evidence);
        const choice = { ...action.choice, ...changed };
        assert.equal(explanationPresentation({ ...input, choice, clause: choiceReasonClause(choice) }).status,
          'prewritten', `ESCT:${action.sequence}: a new mark cannot borrow exact wording approval`);
      }
    }
    const release = proof.examples.find(action => action.sequence === 85);
    const releaseReason = projection.rows.find(row => row.sequence === 85 && row.channel === 'reason');
    assert.equal(releaseReason.status, 'prewritten');
    assert.equal(releaseReason.text, release.legacy.reason,
      'the ambiguous mark/piece location must retain the clearer inherited release cue');
    for (const channel of ['expectation', 'result']) {
      const row = projection.rows.find(row => row.sequence === 85 && row.channel === channel);
      assert.equal(row.status, 'composed_qualified', 'a refused Why does not revoke its independent companions');
      assert.equal(row.text, release.phrases[channel]);
    }
    for (const sequence of [40, 81, 82, 83, 85, 115]) assert.equal(projection.rows
      .find(row => row.sequence === sequence && row.channel === 'reason').status, 'prewritten');
  } finally { rmSync(isolated, { recursive: true, force: true }); }
});
