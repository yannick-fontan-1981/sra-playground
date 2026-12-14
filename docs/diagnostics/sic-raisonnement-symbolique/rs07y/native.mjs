import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
if (process.env.RS_CUT === 'silence') await import('../rs07x/cut.mjs');
else await import('../rs07j/native.mjs');
const audit = globalThis.experimentAudit,
  observed = [],
  checks = { total: 0, partial: 0, rejected: 0 };
globalThis.experimentAudit = () => ({ ...audit(), observed, checks });
globalThis.compareCoverage = (offers, admissible, marker, agreement) => {
  const direct =
    offers.every((o) => o.expected === offers[0].expected) &&
    (marker !== null || offers.length === admissible.length);
  assert.equal(!!agreement, direct);
  checks.total++;
  if (agreement?.missing.length) checks.partial++;
  if (!agreement) checks.rejected++;
};
globalThis.readCorrespondence = (before, candidate, index) => {
  observed.push({ source: before.observation_ref, candidate, index });
};
registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    if (!url.endsWith('/sic/learn-correspondence.ts')) return mod;
    let src = String(mod.source);
    const at = 'return agreement ?';
    assert.equal(src.split(at).length, 2);
    src = src.replace(at, 'globalThis.compareCoverage(offers,admissible,local.marker,agreement); ' + at);
    const record = src.indexOf('record(before,');
    assert.ok(record >= 0);
    const pos = src.indexOf('{', record) + 1;
    src =
      src.slice(0, pos) +
      'globalThis.readCorrespondence(before,proposal.route?.[index]?.candidate??proposal.candidate,index);' +
      src.slice(pos);
    return { ...mod, source: src };
  },
});
