import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
if (process.env.SIC_REPLAY_CHILD === '1') {
  const log = { roles: [], proposed: [], executed: [] };
  globalThis.auditJ = log;
  globalThis.roleJ = (owner, prior, command, b, a, role) =>
    log.roles.push({
      owner,
      prior,
      command,
      b: b.observation_ref,
      a: a.observation_ref,
      level: b.level_epoch,
      credit: a.levels_completed > b.levels_completed,
      role,
    });
  globalThis.compareJ = (fn, role, tied, targets) => {
    const probe = fn(role, tied, targets);
    if (role) {
      const test = (r) => fn(r, tied, targets)?.action ?? tied[0];
      log.proposed.push({
        role,
        tied,
        probe,
        targets: tied.map((k) => [k, targets.get(k)?.box]),
        withdraw: {
          prior: test(undefined),
          shift: test({ ...role, shift: undefined }),
          credit: test({ ...role, evidence: role.ref }),
        },
      });
    }
    return probe;
  };
  globalThis.sentJ = (p, b, a) => {
    if (p.roleTest)
      log.executed.push({
        test: p.roleTest,
        b: b.observation_ref,
        a: a.observation_ref,
        command: p.actions[0],
        credit: a.levels_completed > b.levels_completed,
      });
  };
  registerHooks({
    load(url, ctx, next) {
      const r = next(url, ctx);
      const change = (t, u) => {
        const s = String(r.source);
        assert.equal(s.split(t).length, 2, t);
        r.source = s.replace(t, u);
      };
      if (url.endsWith('/sic/functional-memory.ts')) {
        const t = 'this.role=observeRole(prior?this.role:undefined,command,before,after,rows,next);';
        change(t, t + 'globalThis.roleJ(owner,prior,command,before,after,this.role);');
      }
      if (url.endsWith('/sic/public-input-exploration.ts'))
        change(
          'compareVisibleRole(memory?.role, tied, candidates)',
          'globalThis.compareJ(compareVisibleRole,memory?.role,tied,candidates)',
        );
      if (url.endsWith('/logos-engine/v6-native-runtime.ts')) {
        const t = "this.note({ kind: 'actual_outcome', family: prefix.family.id,";
        change(t, 'globalThis.sentJ(prefix.proposal,before,after);' + t);
      }
      if (url.endsWith('/scripts/check-sic-chronological.mjs'))
        change(
          'return {code,target,mode,parallelWorkers,recoveries,',
          'return {auditJ:globalThis.auditJ,code,target,mode,parallelWorkers,recoveries,',
        );
      return r;
    },
  });
}
