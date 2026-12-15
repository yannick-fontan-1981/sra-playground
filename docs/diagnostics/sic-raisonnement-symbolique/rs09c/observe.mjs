// Observe the native benchmark with the public game bridge and original level budgets.
import '../rs08d/native.mjs';
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { appendFileSync, readFileSync } from 'node:fs';
import { loadLegacy } from '../rs05r/dispatch.mjs';

const caps = JSON.parse(readFileSync(new URL('../rs05b/reference.json', import.meta.url)));
const code = process.argv[4];
const log = process.env.RS_PROGRESS;
assert.ok(log && caps[code]);
globalThis.rsLegacy = loadLegacy;
globalThis.rsBudgets = caps[code].map(([, , actions, activeTimeMs]) => ({ actions, activeTimeMs }));
globalThis.jointObservation = (kind, data) =>
  appendFileSync(log + '.joint', JSON.stringify({ kind, ...data }) + '\n');
registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    if (
      !url.endsWith('/rs05k3/levels.mjs') &&
      !url.includes('/sic/') &&
      !url.endsWith('/logos-engine/v6-feedback-sequences-finite.ts')
    )
      return mod;
    let s = String(mod.source).replaceAll('\r', '');
    const edit = (key, val) => {
      assert.equal(s.split(key).length, 2, key);
      s = s.replace(key, val);
    };
    const before = (key, prefix) => edit(key, prefix + '\n' + key);
    if (url.endsWith('/rs05k3/levels.mjs')) {
      edit(
        "assert.ok(['SS10','SS11','SS12','SS13','SS14','SS15','PRSM'].includes(code));",
        'assert.ok(globalThis.rsBudgets.length);',
      );
      edit("code==='SS10'?160:code==='PRSM'?150:240", 'Math.max(...globalThis.rsBudgets.map(b=>b.actions))');
      edit(
        "createGameDispatcher(async()=>{throw Error('unexpected backend')})",
        'createGameDispatcher(globalThis.rsLegacy)',
      );
      edit('actionsPerLevel:cap,', 'actionsPerLevel:cap,levelBudgets:globalThis.rsBudgets,');
      edit('target,cap,workers:1', 'target,cap,budgets:globalThis.rsBudgets,workers:1');
      before(
        'stamp(tickets,[ticket.observationRef,',
        "globalThis.jointObservation('action',{ref:ticket.observationRef,level,action,rows:board.frame,plan,refs:s.proposal?.route_refs,decision:s.proposal?.sicSituationCard?.joint});",
      );
    } else if (url.endsWith('/sic/motion-bank.ts')) {
      before('const state = m.position.state,', "globalThis.jointObservation('bank',{ref:m.latest});");
    } else if (url.endsWith('/sic/display-coupling.ts')) {
      before(
        'const choice = chooseCascade(',
        "globalThis.jointObservation('cascade',{ref,layout,local,current,remaining,rows});",
      );
    } else if (url.endsWith('/logos-engine/v6-feedback-sequences-finite.ts')) {
      before(
        'const legal = candidates.filter(',
        "globalThis.jointObservation('answers',{ref:_observation.observation_ref,alphabet,length,prefixValues,history,revealed,repeatable,budget,configuration,candidates,laws});",
      );
    } else return mod;
    return { ...mod, source: s };
  },
});
