import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { world } from './rooms.mjs';
let decisions = [];
globalThis.rs05jWorld = world;
globalThis.rs05jReceipt = (p, i, b, a) => {
  decisions.push({
    key: p.actions[i].data,
    role: p.dependence,
    proof: p.question?.hypothesis_refs,
    before: b.observation_ref,
    after: a.observation_ref,
    level: b.level_epoch,
    credit: a.levels_completed > b.levels_completed,
  });
};
const hook = registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (url.endsWith('/rs05f/native.mjs'))
      r.source = String(r.source)
        .replace('room(code, ...config)', 'globalThis.rs05jWorld(code, ...config)')
        .replace("assert.equal(actual.family, 'sic_compare_conditional_effects');", 'continue;');
    if (url.endsWith('/logos-engine/v6-native-runtime.ts'))
      r.source = String(r.source).replace(
        "this.note({ kind: 'actual_outcome', family: prefix.family.id,",
        "globalThis.rs05jReceipt(prefix.proposal,prefix.index,before,after);this.note({ kind: 'actual_outcome', family: prefix.family.id,",
      );
    if (url.endsWith('/sic/selective-dependence.ts'))
      r.source = String(r.source).replace('if (!fact ||', 'if (globalThis.noTransfer || !fact ||');
    return r;
  },
});
const { run } = await import('../rs05f/native.mjs');
hook.deregister();
for (const variant of [false, true]) {
  for (const mode of ['normal', 'disabled', 'ambiguous', 'refuted']) {
    decisions = [];
    globalThis.noTransfer = mode === 'disabled';
    const r = await run('TEST', [variant, mode], { control: false, cap: 10 });
    const used = decisions.filter((d) => d.role);
    console.log(
      variant,
      mode,
      r.credits,
      decisions.map((d) => [d.key.x, d.key.y, !!d.role]),
    );
    assert.deepEqual(
      decisions.map((d) => [d.key.x, d.key.y]),
      r.steps.map((s) => s.xy),
    );
    if (mode === 'disabled' || mode === 'ambiguous') {
      assert.equal(used.length, 0);
      continue;
    }
    const d = used[0];
    assert.ok(d);
    const prior = decisions[decisions.indexOf(d) - 1];
    assert.equal(d.role.fact.before, prior.before);
    assert.equal(d.role.fact.after, prior.after);
    assert.equal(d.before, prior.after);
    assert.ok(d.proof.includes(prior.before) && d.proof.includes(prior.after));
    assert.equal(d.role.action, 'ACTION6:' + d.key.x + ',' + d.key.y);
    assert.deepEqual(d.role.relations, ['C08', 'C25', 'C13']);
    if (mode === 'normal') {
      assert.equal(r.credits, 1);
      assert.equal(used.length, 2);
    }
    if (mode === 'refuted') {
      assert.equal(d.credit, false);
      assert.equal(used.length, 1);
    }
  }
}
