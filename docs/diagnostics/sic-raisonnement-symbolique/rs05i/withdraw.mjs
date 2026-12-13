// Supplementary entire trajectories. No shadow proposals are executed in the 111-game audit.
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
const off = process.env.WITHOUT;
assert.ok(['C13', 'C08', 'C25', 'C02', 'C20'].includes(off));
if (process.env.SIC_REPLAY_CHILD === '1')
  registerHooks({
    load(url, ctx, next) {
      const r = next(url, ctx);
      const edit = (key, replacement) => {
        const s = String(r.source);
        assert.equal(s.split(key).length, 2);
        r.source = s.replace(key, replacement);
      };
      if (off === 'C13') {
        if (url.endsWith('/sic/coherence-probe.ts'))
          edit('  const results = [];', '  return []; const results = [];');
        if (url.endsWith('/sic/conditional-experiment.ts'))
          edit("reversible ? 'reversible' : 'adaptive'", "'fixed'");
      }
      if (off === 'C20' && url.endsWith('/sic/coherence-probe.ts'))
        edit(
          '  const { before,ref,control } = change.response;',
          '  return; const { before,ref,control } = change.response;',
        );
      if (off === 'C02' && url.endsWith('/sic/series-effect.ts'))
        edit('const tests=discriminatingTests(tied,forecasts);', 'return; const tests=[];');
      if (['C08', 'C25'].includes(off) && url.endsWith('/sic/visible-relations.ts'))
        edit(
          'premises: { C25: persistence, C08: dependency }',
          'premises: { C25: persistence, C08: dependency, ' + off + ':false }',
        );
      if (url.endsWith('/scripts/check-sic-chronological.mjs'))
        edit(
          'return {code,target,mode,parallelWorkers,recoveries,',
          'return {withdrawn:process.env.WITHOUT,code,target,mode,parallelWorkers,recoveries,',
        );
      return r;
    },
  });
