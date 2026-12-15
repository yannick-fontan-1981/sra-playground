import { registerHooks } from 'node:module';
import { writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
if (process.env.RS_VIEW) await import('../rs10h/transferts.mjs');
else await import('../rs10g/observer.mjs');
const mode = process.env.RS_JOINT ?? 'active';
assert.ok(['active', 'without-role', 'without-C14', 'without-C07'].includes(mode));
const issued = globalThis.issuedRS,
  save = globalThis.resultRS;
const decisions = [],
  outcomes = [];
globalThis.issuedRS = (action, board, p, plan) => {
  issued(action, board, p, plan);
  if (p?.kind !== 'sic_verify_shared_arrival_configuration') return;
  if (decisions.at(-1)?.at === p.binding.observation_ref) return;
  decisions.push({
    at: p.binding.observation_ref,
    level: board.level,
    goal: p.sicLocalDecision?.objective,
    phase: p.phasePlan,
    grid: p.grid,
    actors: p.actors,
    receiver: p.receiver,
    timed: p.timed,
    strategy: p.strategy,
    series: p.passages,
    steps: p.steps.map((s) => ({
      action: s.action,
      choice: s.resolutionExplanation?.choice,
      why: s.resolutionExplanation?.why,
    })),
    refs: p.route_refs,
  });
};
globalThis.assessArrival = (b, a, p, i, physical, comparison) =>
  outcomes.push({
    at: b.observation_ref,
    after: a.observation_ref,
    proposal: p.binding.observation_ref,
    index: i,
    physical,
    comparison,
  });
globalThis.resultRS = (code) => {
  save(code);
  writeFileSync(
    process.argv[4] + '.' + code + '.group.gz',
    gzipSync(JSON.stringify({ mode, decisions, outcomes }), { level: 9 }),
    { flag: 'wx' },
  );
};
registerHooks({
  load(url, ctx, next) {
    const m = next(url, ctx);
    if (!url.endsWith('/sic/shared-arrival.ts')) return m;
    let s = String(m.source);
    const change = (key, value) => {
      assert.equal(s.split(key).length, 2);
      s = s.replace(key, value);
    };
    const anchor = 'return { events: [], ...physical,';
    change(anchor, 'globalThis.assessArrival(before,after,proposal,_index,physical,comparison);' + anchor);
    if (mode === 'without-role') change('const passages=!timed', 'const passages=false && !timed');
    if (mode.startsWith('without-C'))
      change(
        'group=jointArrival(ref,receiver,parts)',
        'group=jointArrival(ref,receiver,parts,local.passageRole&&!timed?' +
          JSON.stringify(mode.slice(8)) +
          ':undefined)',
      );
    return { ...m, source: s };
  },
});
