import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { registerHooks } from 'node:module';
import { test } from 'node:test';
import { gunzipSync } from 'node:zlib';
import { physicalReturn } from '../src/sic/physical-returns/index.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';

const archive = new URL('../docs/diagnostics/sic-clarity-integration/lot-1-observed/', import.meta.url);
const native = new URL('../src/sic/physical-returns/', import.meta.url);
const readers = ['branch','pull','exchange','contact','quota','encounter'];

// Reuse all counterexamples and transfers without editing the frozen experiments.
// Redirect only these six relative imports while loading their 36 test cases.
const redirects = new Map(readers.map(name => [
  new URL(name + '-return.test.mjs', archive).href,
  './' + name + '-return.ts',
]));
const redirected = new Set();
const hook = registerHooks({
  resolve(specifier, context, next) {
    if (redirects.get(context.parentURL) !== specifier) return next(specifier, context);
    redirected.add(specifier);
    return next(new URL(specifier, native).href, context);
  },
});
try {
  for (const path of redirects.keys()) await import(path);
} finally {
  hook.deregister();
}
assert.equal(redirected.size, readers.length);

const digest = data => createHash('sha256').update(data).digest('hex');
const report = JSON.parse(readFileSync(new URL('archived-comparisons.json', archive), 'utf8'));
for (const {game, sourceSha, proofSha256, rows} of report.games) {
  test(game + ' | the native adapter binds its command, observation and report', () => {
    const url = new URL('../../sic-clarity-lot-1/native-' + sourceSha.slice(0,8) + '/' + game + '-source-proof.json.gz', archive);
    const zip = readFileSync(url);
    assert.equal(digest(zip), proofSha256);
    const {examples} = JSON.parse(gunzipSync(zip));
    for (const expected of rows) {
      const {sequence, id} = expected;
      const x = examples[sequence - 1], previous = examples[sequence - 2];
      const {choice, command, publicBefore: before, publicAfter: after} = x;
      const earlier = previous && { start: previous.publicBefore, end: previous.publicAfter };
      const result = physicalReturn(choice, command, before, after, earlier);
      if (expected.proposed === null) {
        assert.equal(result, undefined, id);
        continue;
      }
      assert.ok(result, id);
      assert.equal(resolutionSentence(result.clause), expected.proposed, id);
      assert.equal(digest(JSON.stringify(result.facts)), expected.measuredFactsSha256, id);
      assert.equal(digest(JSON.stringify(result.clause)), expected.clauseSha256, id);
      assert.equal(physicalReturn({ ...choice, criterion: 'unknown' }, command, before, after), undefined, id);
      assert.equal(physicalReturn({ ...choice, facts: {} }, command, before, after), undefined, id);
      assert.equal(physicalReturn(choice, { ...command, id: command.id + 1 }, before, after), undefined, id);
      assert.equal(physicalReturn(choice, command, before, { ...after, frames: [] }), undefined, id);
      if (expected.contactObservation) {
        const local = physicalReturn(choice, command, before, after);
        assert.ok(local, id);
        assert.equal(local.facts.vacated, undefined, id);
      }
    }
  });
}
