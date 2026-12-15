// Remove one cited receipt at the point P25 evaluates the outcome.
// All actions, observed changes and other approaches remain available.
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { appendFileSync } from 'node:fs';
const file = process.env.RS_WINDOW;
globalThis.cutOrigin = (args, judge) => {
  const [test, , , proof, before, after, index] = args;
  if (!test) return judge(...args);
  const active = judge(...args);
  const excluded = test.supports[0];
  assert.ok(proof.includes(excluded));
  const shadow = [...args];
  shadow[3] = proof.filter((r) => r !== excluded);
  const impaired = judge(...shadow);
  assert.equal(impaired, undefined);
  appendFileSync(
    file + '.cuts',
    JSON.stringify({
      before: before.observation_ref,
      after: after.observation_ref,
      index,
      excluded,
      event: test.question.event,
      preferred: active?.unique ?? null,
    }) + '\n',
  );
  return impaired;
};
registerHooks({
  load(url, c, n) {
    const m = n(url, c);
    if (!url.endsWith('/sic/inner-voice-delayed-effect.ts')) return m;
    const tag = 'export function settleDelay(';
    let source = String(m.source);
    assert.equal(source.split(tag).length, 2);
    source =
      source.replace(tag, 'function fullDelay(') +
      '\nexport function settleDelay(...args){return globalThis.cutOrigin(args,fullDelay);}\n';
    return { ...m, source };
  },
});
