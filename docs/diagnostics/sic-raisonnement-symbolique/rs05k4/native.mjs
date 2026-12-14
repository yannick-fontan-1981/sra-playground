// Run with --import. Both public readers are available on every board.
// There is no plan, archived scene, seed or code in the controller input.
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { brancher } from '../rs04/ss11/sondes.mjs';
import { estimer } from '../rs04/ss11/chercher.mjs';
import { relaySingleSteps } from '../../../../src/sic/observed-relay-plan.ts';
import { viableSuffix } from '../../../../src/sic/inner-voice-viability.ts';
const audit = [];
const removed = process.env.NO_VIABILITY === '1';
globalThis.solveProjection = (m, start, remaining, order, plans) => {
  const staged = !!order;
  if (removed || (!staged && !plans?.length)) return;
  const stats = {};
  const rank = staged
    ? prepare(m, start, order, remaining, stats)
    : (z) => Math.min(...plans.map((p) => estimer(m, z, p)));
  const report = viableSuffix(
    { z: start, i: m.activeActor },
    {
      key: ({ z, i }) => JSON.stringify([z.actors, z.reflectors, z.loads, z.supports, z.subjects, i]),
      goal: ({ z }) => m.goals.every((g) => z.actors.includes(g)),
      rank: ({ z, i }) => rank(z, i),
      expand: function* ({ z, i }) {
        for (const t of relaySingleSteps(m, z)) {
          if (
            staged &&
            t.after.supports.length > z.supports.length &&
            !t.after.supports.includes(order[z.supports.length])
          )
            continue;
          yield { after: { z: t.after, i: t.actor }, cost: 1 + Number(i !== t.actor), command: t };
        }
      },
    },
    { gestures: remaining, nodes: 50000, width: staged ? 128 : 192 },
  );
  const { path, ...summary } = report;
  audit.push({ staged, remaining, preparation: stats.projections ?? 0, ...summary });
  return report.status === 'witness' ? path.map((e) => e.command) : undefined;
};
globalThis.viabilityAudit = () => ({ removed, audit });
const hook = registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    function edit(a, b) {
      const s = String(r.source);
      assert.equal(s.split(a).length, 2, a);
      r.source = s.replace(a, b);
    }
    brancher(url, edit);
    if (url.endsWith('/ss10/recherche.mjs')) edit('trace.extractions = 0;', 'return rank;');
    if (url.endsWith('/ss10/construction.mjs')) {
      edit('roster.colors.length !== 2', 'roster?.colors.length !== 2');
      edit(
        'const line = chercher(m, start, order, remaining, trace);',
        'const line=globalThis.solveProjection(m,start,remaining,order);',
      );
    }
    if (url.endsWith('/ss11/adaptateur.mjs'))
      edit(
        'const line = chercher(m, start, plans, input.remaining, trace);',
        'const line=globalThis.solveProjection(m,start,input.remaining,undefined,plans);',
      );
    if (url.endsWith('/sic/observed-actor-composition.ts')) raccorder(edit, 'complet', () => {});
    if (url.endsWith('/scripts/check-sic-chronological.mjs')) {
      edit('return {code,target,mode,parallelWorkers,recoveries,',
        'return {viability:globalThis.viabilityAudit(),code,target,mode,parallelWorkers,recoveries,');
    }
    if (url.endsWith('/rs05k3/levels.mjs')) {
      if (process.env.EXTRA_TEN === '1')
        edit("['SS10','PRSM'].includes(code)?150:240", "code==='SS10'?160:code==='PRSM'?150:240");
      edit(
        'const record={code,mode,revision,harness,',
        'const record={viability:globalThis.viabilityAudit(),code,mode,revision,harness,',
      );
    }
    return r;
  },
});
const { chercher: prepare } = await import('../rs04/ss10/recherche.mjs');
const { raccorder } = await import('../rs04/ss10/construction.mjs');
const { proposer } = await import('../rs04/ss11/adaptateur.mjs');
globalThis.arbitre = (input) => proposer(input, 'complet', () => {});
