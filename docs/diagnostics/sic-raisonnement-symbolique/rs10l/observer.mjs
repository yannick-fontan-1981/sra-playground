import { registerHooks } from 'node:module';
import { writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
if (process.env.RS_VIEW) await import('../rs10h/transferts.mjs');
else await import('../rs10g/observer.mjs');
const mode = process.env.RS_READ ?? 'active';
assert.ok(['active', 'without-preference', 'without-transfer', 'without-both'].includes(mode));
const issued = globalThis.issuedRS,
  save = globalThis.resultRS;
let assessments = [],
  decisions = [],
  returns = [];
globalThis.issuedRS = (action, board, p, plan) => {
  issued(action, board, p, plan);
  if (p?.readingProof)
    decisions.push({
      at: p.binding.observation_ref,
      level: board.level,
      trial: p.trial,
      proof: p.readingProof,
      prior: p.prior,
      study: p.study,
      preference: p.preference,
      why: p.steps[0].resolutionExplanation.why,
      primary: p.steps[0].resolutionExplanation.primaryEvidence,
      evidence: p.route_refs,
      action,
    });
};
globalThis.addMeasure = (source, reports, role) => assessments.push({ source, reports, role });
globalThis.seenReading = (p, status, review) =>
  returns.push({ at: p.binding?.observation_ref, status, review });
globalThis.resultRS = (code) => {
  save(code);
  writeFileSync(
    process.argv[4] + '.' + code + '.readings',
    JSON.stringify({ mode, decisions, returns, assessments }),
    {
      flag: 'wx',
    },
  );
  assessments = [];
  decisions = [];
  returns = [];
};
registerHooks({
  load(url, ctx, next) {
    const m = next(url, ctx);
    if (!url.endsWith('/sic/measure-and-match.ts')) return m;
    let s = String(m.source);
    const update = (from, to) => {
      assert.equal(s.split(from).length, 2);
      s = s.replace(from, to);
    };
    const anchor = 'const {status,review}=learn(b,a,first,second,p);';
    update(anchor, anchor + 'globalThis.seenReading(p,status,review);');
    const anchor2 = 'if(reviseLinkedSource && mask!==';
    update(anchor2, 'globalThis.addMeasure(study.source,reports,role);' + anchor2);
    if (mode === 'without-preference' || mode === 'without-both')
      update('const tie=avoidRepeat(', 'const tie=false && avoidRepeat(');
    if (mode === 'without-transfer' || mode === 'without-both')
      update('const recalled=candidate && bindAccess(', 'const recalled=undefined && bindAccess(');
    return { ...m, source: s };
  },
});
