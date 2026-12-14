import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { appendFileSync } from 'node:fs';
import '../rs05o/native.mjs';
const ids = new Set(['C02', 'C03', 'C10', 'C20', 'C27']);
const seen = new Set();
globalThis.recordQuestion = (q) => {
  if (!ids.has(q.id)) return;
  const key = JSON.stringify(q);
  if (seen.has(key)) return;
  seen.add(key);
  appendFileSync(process.env.RS_QUESTIONS, key + '\n');
};
registerHooks({
  load(url, ctx, next) {
    const result = next(url, ctx);
    if (url.endsWith('/sic/expected-coherences.ts')) {
      const token = 'of expectedCoherences(source, facts, id)) return question;';
      assert.equal(String(result.source).split(token).length, 2);
      result.source = String(result.source).replace(
        token,
        'of expectedCoherences(source, facts, id)) { globalThis.recordQuestion(question);return question; }',
      );
    }
    return result;
  },
});
