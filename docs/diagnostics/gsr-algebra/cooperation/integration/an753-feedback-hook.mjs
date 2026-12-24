// Negative control loaded only for the anonymous process by the offline assay.
// Leave proposals, the pilot's own feedback and skill self-observation intact.
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

const arm = new URL(import.meta.url).searchParams.get('arm');
if (process.send && arm) {
  const guard = { cut: 'false', win: 'won', transitions: '!won', sham: 'true' }[arm];
  assert(guard);
  registerHooks({
    load(url, context, next) {
      const result = next(url, context);
      if (!url.endsWith('/src/gsa/composition.mjs')) return result;
      const source = String(result.source);
      const line = 'for (const s of observed) s.observe?.(b, vote.action, next, won);';
      assert.equal(source.split(line).length, 2);
      process.stderr.write('feedback-guard=' + arm + '\n');
      return { ...result, source: source.replace(line, 'if (' + guard + ') ' + line) };
    },
  });
}
