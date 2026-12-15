import assert from 'node:assert/strict';
import { appendFileSync } from 'node:fs';
import { registerHooks } from 'node:module';

// Record the proposal before the public command is applied. The hook never
// modifies the snapshot, the solver state or the sequence of commands.
globalThis.readDecision = (code, order, level, index, p, solver) => {
  if (index !== 0 || !p?.lineage || !p?.repair) return;
  const { known, level: epoch } = solver.families.find((f) => f.id === p.kind).state();
  appendFileSync(
    process.env.RS_WINDOW + '.' + code,
    JSON.stringify({
      order,
      level,
      at: p.binding.observation_ref,
      command: p.actions[0],
      length: p.actions.length,
      target: p.repair.point,
      value: p.repair.before,
      expected: p.repair.expected,
      trials: epoch === p.binding.level_epoch ? known.filter((t) => t.before === p.repair.before) : [],
      lineage: p.lineage,
      proof: p.route_refs,
      strategy: p.sicLocalDecision.strategy,
    }) + '\n',
  );
};
registerHooks({
  load(url, context, next) {
    const mod = next(url, context);
    if (!url.endsWith('/scripts/check-sic-chronological.mjs')) return mod;
    const source = String(mod.source),
      tag = 'const previous=board; board=await game(';
    assert.equal(source.split(tag).length, 2);
    return {
      ...mod,
      source: source.replace(
        tag,
        'globalThis.readDecision(code,effects.length+1,board.level,series.get(plan?.id)-1,agent.snapshot.proposal,solver);' +
          tag,
      ),
    };
  },
});
