// Frozen solver, different colours, spacing, size and locations. Intervene
// only on the source of the proposed trial, never on the board or its goals.
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { withdraw } from '../../../../src/sic/inner-voice-proofs.ts';
crypto.randomUUID = () => '98d555fa-6cf9-42fc-b483-9225bfc834d9';
let mode, inspect, root, hits;
globalThis.maskObservation = (event) => {
  if (!event) return event;
  root ??= event;
  const foreign = { before: root.after, after: root.before };
  const kept = mode === 'full' ? [event] : withdraw([event], mode === 'root' ? root : foreign);
  if (!kept.length) hits++;
  return kept[0];
};
globalThis.keepReport = (fn) => {
  inspect = fn;
};
const hook = registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    function edit(k, v) {
      const s = String(r.source);
      assert.equal(s.split(k).length, 2, k);
      r.source = s.replace(k, v);
    }
    if (url.endsWith('/rs05k/peers.mjs')) {
      edit('[13, 11] : [2, 4]', '[8, 3] : [10, 6]');
      edit(
        '[27, 5 + 14 * i, 7, 9] : [6 + 14 * i, 16, 9, 7]',
        '[17, 8 + 12 * i, 9, 7] : [9 + 12 * i, 37, 7, 9]',
      );
    }
    if (url.endsWith('/rs05f/native.mjs')) {
      edit('room(code, ...config)', 'globalThis.newRoom(code,...config)');
      edit("solver: 'sic'", "solver: 'sic', relationMode:'active'");
      edit("assert.equal(actual.family, 'sic_compare_conditional_effects');", 'continue;');
    }
    if (url.endsWith('/logos-engine/v6-native-runtime.ts'))
      edit(
        'this.relations?.release(this.observation,proposal,family.id,index,this.actions+1);',
        'globalThis.keepReport(()=>this.inspectRelations());this.relations?.release(this.observation,proposal,family.id,index,this.actions+1);',
      );
    if (url.endsWith('/sic/relation-engine.ts'))
      edit(
        'const event = this.event?.after === ref ? this.event : undefined;',
        'const event = globalThis.maskObservation(this.event?.after === ref ? this.event : undefined);',
      );
    return r;
  },
});
globalThis.newRoom = (await import('../rs05k/peers.mjs')).peers;
const { run } = await import('../rs05f/native.mjs');
hook.deregister();
const comparisons = [];
for (const vertical of [false, true]) {
  const runs = [];
  for (mode of ['full', 'foreign', 'root']) {
    inspect = root = undefined;
    hits = 0;
    const r = await run('TEST', [vertical], { control: false, cap: 5 });
    const path = r.steps.map((s) => s.xy);
    const proofs = inspect().proofs;
    assert.equal(r.credits, 1);
    if (mode !== 'root') {
      assert.equal(hits, 0);
      assert.equal(proofs[0].dependencies[0].from, 1);
      assert.equal(proofs[0].experiments[0].attributed, true);
      assert.equal(proofs[0].effects[0].verdict, 'credit');
    } else {
      assert.equal(hits, 1);
      assert.ok(!proofs.some((p) => p.order === 2));
    }
    runs.push({ mode, path, hits, root });
  }
  const [full, control, without] = runs;
  assert.deepEqual(control.path, full.path);
  assert.deepEqual(full.root, without.root);
  assert.deepEqual(full.path[0], without.path[0]);
  assert.notDeepEqual(full.path[1], without.path[1]);
  assert.ok(full.path.length < without.path.length);
  comparisons.push({ vertical, runs });
}
console.log(JSON.stringify(comparisons, null, 2));
