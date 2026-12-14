import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
if (process.env.RS_CUT === 'prediction') await import('../rs07u/native.mjs');
else await import('../rs06s/native.mjs');
const audit = globalThis.experimentAudit,
  events = [];
globalThis.experimentAudit = () => ({ ...audit(), events });
globalThis.captureLabeled = (kind, family, before, proof) =>
  events.push({ kind, family, ref: before.observation_ref, proof });
registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    if (!url.endsWith('/sic/labeled-sequence.ts')) return mod;
    let source = String(mod.source);
    function add(token, body) {
      assert.equal(source.split(token).length, 2);
      source = source.replace(token, token + body);
    }
    add('const seen = inspected;', " if(seen)globalThis.captureLabeled('seen',family,before,seen.ref);");
    add(
      'controls: seen.controls, progress: { ...progress, observationRef: after.observation_ref } };',
      "globalThis.captureLabeled('receipt',family,before,receipt);",
    );
    add(
      'record(before, after, _command, first, second, proposal, _index, frames = []) {',
      "globalThis.captureLabeled('executed',family,before,{recommendation:proposal.recommendation,evidence:proposal.bundle_template.evidence,action:proposal.actions[0]});",
    );
    return { ...mod, source };
  },
});
