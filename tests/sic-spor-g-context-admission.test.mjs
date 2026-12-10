import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { sporEditorialGuard } from '../scripts/build-sic-spor-editorial-catalogue.mjs';
import { matchesReviewedFacts } from '../scripts/sic-choice-rationale-review.mjs';

const proof = JSON.parse(gunzipSync(readFileSync(new URL(
  '../docs/diagnostics/sic-choice-rationale-109/spor-g-editorial-source-proof.json.gz', import.meta.url))));
const contextualFacts = ['batchContext', 'previousTurn', 'previousExclusion'];

test('retained SPOR G compartment guards preserve the absence of later continuation evidence', () => {
  for (const action of proof.examples.filter(action => action.choice.criterion.startsWith('compartment.'))) {
    const { criterion, facts } = action.choice;
    const guard = sporEditorialGuard(criterion, facts);
    assert.equal(matchesReviewedFacts(facts, guard), true);
    for (const name of contextualFacts) {
      assert.ok(guard.all.some(part => part.path === name && part.exists === false));
      const changed = { ...facts, [name]: { observation: 'later-unreviewed-evidence' } };
      assert.equal(matchesReviewedFacts(changed, guard), false,
        `Action ${action.sequence}: a G guard cannot qualify ${name}`);
      assert.throws(() => sporEditorialGuard(criterion, changed), /separate source-bound editorial review/);
    }
  }
});

test('the G continuation boundary does not whitelist positions, pigments or operation numbers', () => {
  const choice = proof.examples.find(action => action.sequence === 96).choice;
  const guard = sporEditorialGuard(choice.criterion, choice.facts);
  const translated = structuredClone(choice.facts);
  translated.selected.box = [40, 10, 45, 21];
  translated.selected.point = [42, 15];
  translated.selected.contents[0][0] = 9;
  translated.point = [42, 15];
  assert.equal(matchesReviewedFacts(translated, guard), true);
  assert.ok(guard.all.every(part => !/^(?:game|sequence|level)$/.test(part.path)));
});
