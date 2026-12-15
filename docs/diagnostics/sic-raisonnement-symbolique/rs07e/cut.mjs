import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import '../rs05o/native.mjs';

// The branch is frozen for both controls. Share only when both calculations
// produce the same absence of an experiment on every invocation.
const specific = process.env.RS_WITHOUT;
assert.ok(['C02', 'C20'].includes(specific));
const cuts = [],
  summary = globalThis.experimentAudit;
globalThis.experimentAudit = () => ({ ...summary(), specific, cuts });
globalThis.commonCut = (chosen, rules, read, tied, peer) => {
  if (!chosen) return;
  const a = read(specific),
    b = read('C13');
  assert.ok(rules.includes(specific) && rules.includes('C13'), 'another reader requires separate runs');
  assert.equal(a, undefined, 'distinct fallback, split runs');
  assert.equal(b, undefined, 'other contrast, split runs');
  cuts.push({
    at: globalThis.inputAt,
    chosen: chosen.action,
    rules,
    peer: peer ?? null,
    original: tied[0],
    fallback: peer && tied.includes(peer) ? peer : tied[0],
  });
};
registerHooks({
  load(url, context, next) {
    const r = next(url, context);
    function patch(token, value) {
      assert.equal(String(r.source).split(token).length, 2);
      r.source = String(r.source).replace(token, value);
    }
    if (url.endsWith('/sic/public-input-exploration.ts'))
      patch(
        'tied => rankInputTrials(tied, peer?.edit.action, [',
        'tied => rankInputTrials((globalThis.inputAt=observation.observation_ref,tied), peer?.edit.action, [',
      );
    if (url.endsWith('/sic/input-trial-evidence.ts'))
      patch(
        'const chosen = read();',
        'const chosen = read(); if(chosen){globalThis.commonCut(chosen,reasons(chosen),read,tied,peer);return undefined;}',
      );
    return r;
  },
});
