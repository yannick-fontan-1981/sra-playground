// This hook only reads the native receipt as it passes the learning boundary.
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { appendFileSync } from 'node:fs';
import '../rs10a/observer.mjs';
const file = process.env.RS_WINDOW;
const stamp = ({ observation_ref, level_epoch, revision, levels_completed, state }) => ({
  observation_ref,
  level_epoch,
  revision,
  levels_completed,
  state,
});
const seen = new Set();
globalThis.captureDelay = (family) => {
  const record = family.record;
  family.record = function (...args) {
    const [b, a, issued, first, second, p, i] = args;
    const key = [family.id, b.observation_ref, i, a.observation_ref].join('/');
    if (seen.has(key)) return record.apply(this, args);
    seen.add(key);
    const initial = family.state();
    const receipt = record.apply(this, args);
    const {
      kind,
      actions,
      local,
      choice,
      choiceFacts,
      route,
      delay,
      delays,
      phasePlan,
      route_refs,
      binding,
      needId,
    } = p;
    const raw = {
      before: stamp(b),
      after: stamp(a),
      issued,
      index: i,
      initial,
      proposal: {
        kind,
        actions,
        local,
        choice,
        choiceFacts,
        route,
        delay,
        delays,
        phasePlan,
        route_refs,
        binding,
        needId,
      },
      final: family.state(),
      completion: receipt.resolutionCompletion ?? null,
    };
    appendFileSync(file + '.records', JSON.stringify(raw) + '\n');
    return receipt;
  };
  return family;
};
globalThis.captureAdjudication = (args, result) => {
  const [test, , question, , b, a, index] = args;
  if (test)
    appendFileSync(
      file + '.reviews',
      JSON.stringify({
        source: b.observation_ref,
        after: a.observation_ref,
        index,
        question,
        verdict: result ?? null,
      }) + '\n',
    );
};
registerHooks({
  load(url, c, n) {
    const m = n(url, c);
    let source = String(m.source);
    const family = url.endsWith('/sic/crossing-rows.ts')
      ? 'createSicVerifyCrossingRows'
      : url.endsWith('/sic/arrange-turn-posts.ts')
        ? 'createSicArrangeTurnPosts'
        : null;
    const name = family ?? (url.endsWith('/sic/inner-voice-delayed-effect.ts') ? 'settleDelay' : null);
    if (!name) return m;
    const tag = 'export function ' + name + '(';
    assert.equal(source.split(tag).length, 2);
    const body = family
      ? 'return globalThis.captureDelay(result)'
      : 'globalThis.captureAdjudication(args,result);return result';
    source =
      source.replace(tag, 'function real_' + name + '(') +
      '\nexport function ' +
      name +
      '(...args){const result=real_' +
      name +
      '(...args);' +
      body +
      ';}\n';
    return { ...m, source };
  },
});
