import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
if (process.env.SIC_REPLAY_CHILD === '1') {
  const off = process.env.SIC_J_OFF || '';
  assert.ok(['', 'all', 'C08', 'C25', 'C13'].includes(off));
  globalThis.trials = [];
  globalThis.returns = [];

  globalThis.trial = (p, i, order, b, a) => {
    if (i || !p.dependence) return;
    const t = p.dependence;
    const { action_ref: key, data } = p.actions[0];
    assert.equal(t.action, key === 'ACTION6' ? key + ':' + data.x + ',' + data.y : key);
    assert.ok(p.question.hypothesis_refs.includes(t.fact.before));
    assert.ok(p.question.hypothesis_refs.includes(t.fact.after));
    assert.equal(t.fact.after, b.observation_ref);
    globalThis.trials.push({
      order,
      level: b.level_epoch,
      command: p.actions[0],
      credit: a.levels_completed > b.levels_completed,
      ref: b.observation_ref,
      returned: a.observation_ref,
      ...t,
    });
  };
  registerHooks({
    load(url, ctx, next) {
      const r = next(url, ctx);
      function edit(key, value) {
        const s = String(r.source);
        assert.equal(s.split(key).length, 2, key);
        r.source = s.replace(key, value);
      }
      if (url.endsWith('/sic/selective-dependence.ts') && off === 'all')
        edit(
          'export function testPersistence(',
          'export function testPersistence(..._){return;}function hidden(',
        );
      if (url.endsWith('/sic/selective-dependence.ts')) {
        if (off === 'C08') edit('C08: fact.axis', 'C08: false && fact.axis');
        if (off === 'C25') edit('fact.after === ref', 'false && fact.after === ref');
        if (off === 'C13')
          edit("model: 'coupled', outcome: 'changed'", "model: 'coupled', outcome: 'stable'");
        edit(
          'return verdict.verdicts;',
          'globalThis.returns.push({ref:trial.fact.after,actual,edited,verdicts:verdict.verdicts});return verdict.verdicts;',
        );
      }
      if (url.endsWith('/logos-engine/v6-native-runtime.ts'))
        edit(
          "this.note({ kind: 'actual_outcome', family: prefix.family.id,",
          "globalThis.trial(prefix.proposal,prefix.index,this.actions,before,after);this.note({ kind: 'actual_outcome', family: prefix.family.id,",
        );
      if (url.endsWith('/scripts/check-sic-chronological.mjs'))
        edit(
          'return {code,target,mode,parallelWorkers,recoveries,',
          'return {trials:globalThis.trials,returns:globalThis.returns,off:process.env.SIC_J_OFF,code,target,mode,parallelWorkers,recoveries,',
        );
      return r;
    },
  });
}
