// Run once as observer. Then suppress cross-family reuse on just one
// decision, measured by the number of already executed commands.
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
if (process.env.SIC_REPLAY_CHILD === '1') {
  const order = Number(process.env.VETO_ORDER ?? 0),
    vetoes = [];
  let issued = 0;
  globalThis.vetoes = vetoes;
  globalThis.maskScope = () => issued + 1 === order;
  globalThis.refusal = (family, observation, transfers) =>
    vetoes.push({
      order: issued + 1,
      family,
      at: observation.observation_ref,
      level: observation.level_epoch,
      skipped: transfers.length,
      first: transfers[0],
    });
  globalThis.countIssued = () => issued++;
  registerHooks({
    load(url, ctx, next) {
      const r = next(url, ctx);
      const edit = (key, text) => {
        const s = String(r.source);
        assert.equal(s.split(key).length, 2);
        r.source = s.replace(key, text);
      };
      if (url.endsWith('/sic/learn-scope-effects.ts')) {
        edit(
          'while (choice && shared?.tests.length && !choice.mode) {',
          'while (choice && !globalThis.maskScope() && shared?.tests.length && !choice.mode) {',
        );
        edit(
          'if (!choice && transfers.length) {',
          'if (!choice && transfers.length) {globalThis.refusal(family,observation,transfers);',
        );
      }
      if (url.endsWith('/logos-engine/v6-native-runtime.ts'))
        edit(
          "this.note({ kind: 'actual_outcome', family: prefix.family.id,",
          "globalThis.countIssued();this.note({ kind: 'actual_outcome', family: prefix.family.id,",
        );
      if (url.endsWith('/scripts/check-sic-chronological.mjs'))
        edit(
          'return {code,target,mode,parallelWorkers,recoveries,',
          'return {vetoes:globalThis.vetoes,mask:Number(process.env.VETO_ORDER??0),code,target,mode,parallelWorkers,recoveries,',
        );
      return r;
    },
  });
}
