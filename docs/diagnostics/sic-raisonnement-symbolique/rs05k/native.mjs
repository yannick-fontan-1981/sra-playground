import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { world } from '../rs05j/rooms.mjs';
import { peers } from './peers.mjs';
const peerTest = process.argv.includes('--peers');
globalThis.world = peerTest ? peers : world;
// Reuse the browser transport harness, including ticket and settlement checks.
// Instrumentation only records the native proposal that actually ran.
const hook = registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (url.endsWith('/rs05f/native.mjs'))
      r.source = String(r.source)
        .replace('room(code, ...config)', 'globalThis.world(code, ...config)')
        .replace("solver: 'sic'", "solver: 'sic', ...globalThis.engine")
        .replace("assert.equal(actual.family, 'sic_compare_conditional_effects');", 'continue;');
    if (url.endsWith('/logos-engine/v6-native-runtime.ts'))
      r.source = String(r.source).replace(
        "this.note({ kind: 'actual_outcome', family: prefix.family.id,",
        "globalThis.ticket(prefix.proposal,before,after,()=>this.inspectRelations());this.note({ kind: 'actual_outcome', family: prefix.family.id,",
      );
    return r;
  },
});
const { run } = await import('../rs05f/native.mjs');
hook.deregister();
for (const variant of [false, true]) {
  for (const mode of peerTest ? ['peers'] : ['refuted', 'normal', 'ambiguous']) {
    let original;
    for (const policy of mode === 'refuted' || peerTest ? ['legacy', 'observe', 'active'] : ['active']) {
      const seen = [];
      let inspect;
      globalThis.engine = policy === 'legacy' ? {} : { relationMode: policy };
      globalThis.ticket = (p, b, a, read) => {
        inspect = read;
        seen.push({
          at: b.observation_ref,
          after: a.observation_ref,
          action: p.actions[0],
          refs: p.question.hypothesis_refs,
          source: p.relationSource,
          defer: p.relationDeferral,
        });
      };
      const r = await run('TEST', [variant, mode], { control: false, cap: 4 });
      const path = r.steps.map((t) => t.xy);
      assert.deepEqual(
        path,
        seen.map(({ action: { data } }) => [data.x, data.y]),
      );
      const report = inspect();
      console.log(
        JSON.stringify({
          variant,
          mode,
          policy,
          path,
          credits: r.credits,
          postponed: report?.postponed,
          results: report?.receipts.map((t) => t.result),
        }),
      );
      if (peerTest) {
        assert.equal(r.credits, 1);
        if (policy === 'legacy') original = path;
        if (policy === 'observe') assert.deepEqual(path, original);
        if (policy === 'active') {
          assert.equal(report.receipts[0].domain, 'peers');
          assert.deepEqual(path[0], original[0]);
          assert.equal(seen[1].source, seen[0].after);
          assert.ok(seen[1].refs.includes(seen[0].at));
          assert.ok(path.length < original.length);
        }
        continue;
      }
      if (policy === 'legacy') {
        original = path;
        assert.deepEqual(path[1], path[2]);
        continue;
      }
      if (mode === 'ambiguous') {
        assert.equal(report.receipts.length, 0);
        continue;
      }
      assert.equal(report.receipts[0].result, mode === 'normal' ? 'confirmed' : 'contradicted');
      if (policy === 'observe') {
        assert.deepEqual(path, original);
        assert.equal(report.postponed, 0);
        continue;
      }
      assert.equal(seen[1].source, seen[0].after);
      assert.ok([seen[0].at, seen[0].after].every((ref) => seen[1].refs.includes(ref)));
      if (mode === 'normal') {
        assert.equal(r.credits, 1);
        assert.equal(path.length, 3);
        assert.equal(report.receipts[1].result, 'credit');
      }
      if (mode === 'refuted') {
        assert.deepEqual(path.slice(0, 2), original.slice(0, 2));
        assert.notDeepEqual(path[1], path[2]);
        assert.equal(seen[2].defer, 'ACTION6:' + path[1].join(','));
        assert.ok(seen[2].refs.includes(seen[1].at));
        assert.equal(report.postponed, 1);
      }
    }
  }
}
