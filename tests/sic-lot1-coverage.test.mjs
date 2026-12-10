import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { decisiveCoverage } from '../scripts/sic-lot1-coverage.mjs';

const root = new URL('../docs/diagnostics/sic-clarity-lot-1/', import.meta.url);
const verified = JSON.parse(readFileSync(new URL('cross-check-07-08/verified.json', root), 'utf8'));

for (const { game, sourceSha, coverage: [covered, total], score } of verified) {
  test(game + ' reproduces the archived decisive coverage without replay', () => {
    const path = 'native-' + sourceSha.slice(0, 8) + '/' + game + '-source-proof.json.gz';
    const proof = JSON.parse(gunzipSync(readFileSync(new URL(path, root))));
    assert.equal(proof.sourceSha, sourceSha);
    assert.deepEqual(decisiveCoverage(proof), { covered, total, score });
    if (game === 'SS04') {
      // The command and the reset share sequence 130. Losing either link must count once.
      const reset = proof.recoveryExamples[0];
      const command = proof.examples.find(a => a.sequence === reset.sequence);
      command.machineChecks.evidenceAvailableBeforeCommand = false;
      assert.deepEqual(decisiveCoverage(proof), { covered: 61, total: 75, score: 4.1 });
      reset.phrases.result = null;
      assert.deepEqual(decisiveCoverage(proof), { covered: 60, total: 75, score: 4 });
    }
  });
}
