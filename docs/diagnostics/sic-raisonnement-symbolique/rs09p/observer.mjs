import { registerHooks } from 'node:module';
import { appendFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const view = (o) => ({
  observation_ref: o.observation_ref,
  frame_hash: o.frame_hash,
  available_action_refs: o.available_action_refs,
  level_epoch: o.level_epoch,
});
const dump = (suffix, d) => appendFileSync(process.env.RS_RETURN + '.' + suffix, JSON.stringify(d) + '\n');
globalThis.observeTrial = (b, a, cmd, m, x, result) => {
  const { returnTest } = m;
  const { proposal, check, ready, receipt } = returnTest ?? {};
  dump('responses', {
    order: b.revision,
    level: b.levels_completed + 1,
    same: b.level_epoch === a.level_epoch && b.levels_completed === a.levels_completed && b.state === a.state,
    before: view(b),
    after: view(a),
    input: cmd.action_ref,
    opposite: proposal?.action,
    check,
    receipt,
    ready: ready?.plan.witness,
    ...(x?.restoreTest || result?.restoration
      ? {
          trial: {
            phase: x.phase,
            rule: x.rule,
            refs: x.refs,
            restore: x.restoreTest,
            bound: x.readyTest?.at,
            result: result.result,
            restoration: result.restoration,
            pending: m.pending?.phase,
          },
        }
      : {}),
  });
};
globalThis.observeCargo = (proposal, index, before, after, prior, transition) => {
  const test = proposal.returnTest;
  const questions = proposal.interactions.filter((q) => q.id === 'C17');
  dump('occupancy', {
    order: before.revision,
    level: before.levels_completed + 1,
    index,
    owner: proposal.kind,
    at: before.observation_ref,
    after: after.observation_ref,
    input: proposal.actions[index].action_ref,
    ...(index === 0 ? { opposite: questions[0]?.probe[1] } : {}),
    ...(test && index === 0
      ? {
          test,
          prior: prior?.from,
          arrangement: transition?.to,
          reverse: transition?.reverse,
          check: transition?.check,
        }
      : {}),
    ...(transition?.receipt ? { receipt: transition.receipt } : {}),
  });
};
registerHooks({
  load(url, ctx, next) {
    const m = next(url, ctx),
      s = String(m.source);
    const entry = url.endsWith('/sic/test-prepared-effects.ts')
      ? [
          'const result=recordExperiment(m, b, a, cmd, rows, next, x);',
          'globalThis.observeTrial(b,a,cmd,m,x,result);',
        ]
      : url.endsWith('/sic/transport-contact.ts')
        ? [
            'return { matched, seal_prefix: !matched || index + 1 >= proposal.route.length',
            'globalThis.observeCargo(proposal,index,before,after,prior,transition);',
          ]
        : undefined;
    if (!entry) return m;
    const [line, call] = entry;
    assert.equal(s.split(line).length, 2);
    return { ...m, source: s.replace(line, line.startsWith('const') ? line + call : call + line) };
  },
});
