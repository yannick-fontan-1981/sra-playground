import '../rs06w/native.mjs';
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';

const reports = [],
  audit = globalThis.experimentAudit;
globalThis.experimentAudit = () => ({ ...audit(), reports });
globalThis.reportResponse = (before, p, review) => {
  if (!p.responseTests.length) return;
  reports.push({ source: before.observation_ref, move: p.move, tests: p.responseTests, review });
};
registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (!url.endsWith('/sic/observed-rail-transfers.ts')) return r;
    const source = String(r.source);
    const token = 'const confirmed = !!observed && matches(observed, proposal.projection);';
    assert.equal(source.split(token).length, 2);
    return {
      ...r,
      source: source.replace(token, 'globalThis.reportResponse(before,proposal,responses);' + token),
    };
  },
});
