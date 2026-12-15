import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { appendFileSync } from 'node:fs';
const [file, mode] = process.argv.slice(2);
const firstOnly = process.argv[4] === 'first';
const priced = mode !== 'contrast';
globalThis.measure = (item) => appendFileSync(file + '.checks', JSON.stringify(item) + '\n');
registerHooks({
  load(url, context, next) {
    const r = next(url, context);
    if (firstOnly && url.endsWith('/sic/control-questions.ts')) {
      // Reproduce the initial reader which stopped after C01.
      const token = "return expectationFor('C08', source, ...facts);";
      assert.equal(String(r.source).split(token).length, 2);
      r.source = String(r.source)
        .replace('import { expectationFor }', 'import { expectedCoherences, expectationFor }')
        .replace(
          token,
          "for(const q of expectedCoherences(source,facts.map(terms=>({source,terms}))))return q.id==='C08'?q:undefined;",
        );
    }
    if (url.endsWith('/rs05h/run.mjs') || url.endsWith('/sic/frame-contact-trial.ts')) {
      const run = url.endsWith('run.mjs');
      const token = run ? 'pressure: pressure?.kind,' : 'const changed = prior.gate !== measured.gate';
      assert.equal(String(r.source).split(token).length, 2);
      r.source = String(r.source).replace(
        token,
        run
          ? token + ' dependencies:pressure?.dependencies, releases:pressure?.releases,'
          : 'globalThis.measure({at:before.observation_ref,index,prior,measured});' + token,
      );
    }
    return r;
  },
});
process.argv.splice(2, 2, file, priced ? mode : 'full', '2', 'SS10');
if (priced) await import('../rs05h/run.mjs');
else await import('../rs05h/contrast.mjs');
