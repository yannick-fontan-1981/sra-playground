import { registerHooks } from 'node:module';
import { writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import '../rs10g/observer.mjs';
const mode = process.env.RS_SUPPORT ?? 'ordinary';
assert.ok(['ordinary', 'C25', 'C08', 'gap'].includes(mode));
const trials = [];
const issued = globalThis.issuedRS;
globalThis.issuedRS = (command, board, proposal, plan) => {
  issued(command, board, proposal, plan);
  const p = proposal?.discoveryFollowUp;
  const study = p?.choice?.pressure;
  if (study)
    trials.push({
      at: proposal.binding.observation_ref,
      command,
      trial: study.kind,
      id: p.id,
      role: study.role,
      roleRefs: study.roleRefs,
      returnRefs: study.returnRefs,
      review: study.information,
      phase: proposal.phasePlan?.steps[0]?.question,
    });
};
const result = globalThis.resultRS;
globalThis.resultRS = (code) => {
  result(code);
  writeFileSync(process.argv[4] + '.' + code + '.trials', JSON.stringify({ mode, trials, checks }), {
    flag: 'wx',
  });
};
const checks = [];
// Only change the premises available during the purchase comparison.
// Leave the probe, the available commands, P09 and all returns untouched.
globalThis.supportStudy = (compare, input) => {
  const original = compare(input);
  const reduced = structuredClone(input);
  if (mode === 'C25')
    reduced.release.question.evidence = reduced.release.question.evidence.filter(
      (f) => f.terms[0] !== 'indiceLien',
    );
  if (mode === 'C08')
    for (const link of reduced.dependencies)
      link.evidence = link.evidence.filter((f) => f.terms[0] !== 'variable');
  if (mode === 'gap') {
    const uses = original?.window.uses ?? [];
    if (uses.length > 1) reduced.route.steps[uses[0]].held = [];
  }
  const actual = mode === 'ordinary' ? original : compare(reduced);
  checks.push({ input, original, actual });
  return actual;
};
registerHooks({
  load(url, ctx, next) {
    const m = next(url, ctx);
    if (!url.endsWith('/sic/pressure-group-transfer.ts')) return m;
    const s = String(m.source),
      hook = 'const reason = compareSupport({';
    assert.equal(s.split(hook).length, 2);
    return { ...m, source: s.replace(hook, 'const reason = globalThis.supportStudy(compareSupport,{') };
  },
});
