// Intervene on a detached set of actual same-session receipts. The first tile
// is already lit, so its no-op and the second tile's edit are both available.
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { supportGraph } from '../../../../src/sic/inner-voice-support.ts';
crypto.randomUUID = () => '98d555fa-6cf9-42fc-b483-9225bfc834d9';
let mode, cut, inspect;
globalThis.auditPrevious = (engine, event) => {
  if (!event || cut || !engine.priorPeers) return event;
  const history = structuredClone([...engine.proofs.history.entries()]);
  const roots = history.map(([before, r]) => ({
    id: before,
    kind: 'transition',
    matched: true,
    readable: true,
    aliases: [JSON.stringify([before, r.after])],
  }));
  const used = history.find(
    ([before, r]) => before === event.before && r.after === event.after && r.command === event.command,
  );
  const foreign = history.find(([before]) => before !== event.before);
  assert.ok(used && foreign);
  const graph = supportGraph(event.after, roots, [
    { claim: 'current', rule: 'recent-intervention', version: '1', all: [used[0]] },
  ]);
  const chosen = mode === 'alien' ? foreign[0] : mode === 'source' ? used[0] : 'unseen';
  const masked = mode === 'full' ? graph : graph.withdraw(chosen);
  const evaluated = masked ?? graph;
  const retained = evaluated.provenance('current').ids;
  cut = {
    size: roots.length,
    removed: !!masked && mode !== 'full',
    used: used[1].order,
    foreign: foreign[1].order,
    at: event.after,
    retained,
    foreignPresent: evaluated.explain(foreign[0]).status === 'supported',
  };
  if (!retained.length) return;
  return event;
};
globalThis.readNative = (fn) => {
  inspect = fn;
};
const hook = registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    const replace = (key, value) => {
      const s = String(r.source);
      assert.equal(s.split(key).length, 2, key);
      r.source = s.replace(key, value);
    };
    if (url.endsWith('/rs05k/peers.mjs')) replace('[unlit, lit, lit, unlit]', '[lit, unlit, lit, unlit]');
    if (url.endsWith('/rs05f/native.mjs')) {
      replace('room(code, ...config)', 'globalThis.scene(code,...config)');
      replace("solver: 'sic'", "solver:'sic',relationMode:'active'");
      replace("assert.equal(actual.family, 'sic_compare_conditional_effects');", 'continue;');
    }
    if (url.endsWith('/logos-engine/v6-native-runtime.ts'))
      replace(
        'this.relations?.release(this.observation,proposal,family.id,index,this.actions+1);',
        'globalThis.readNative(()=>this.inspectRelations());this.relations?.release(this.observation,proposal,family.id,index,this.actions+1);',
      );
    if (url.endsWith('/sic/relation-engine.ts'))
      replace(
        'const event = this.event?.after === ref ? this.event : undefined;',
        'const event = globalThis.auditPrevious(this,this.event?.after === ref ? this.event : undefined);',
      );
    return r;
  },
});
globalThis.scene = (await import('../rs05k/peers.mjs')).peers;
const { run } = await import('../rs05f/native.mjs');
hook.deregister();
const results = [];
for (mode of ['full', 'alien', 'absent', 'source']) {
  cut = inspect = undefined;
  const r = await run('TEST', [false], { control: false, cap: 6 });
  const path = r.steps.map((t) => t.xy);
  assert.equal(r.credits, 1);
  assert.ok(cut);
  const proofs = inspect().proofs;
  assert.equal(cut.removed, mode === 'source' || mode === 'alien');
  assert.equal(cut.foreignPresent, mode !== 'alien');
  assert.equal(cut.retained.length, mode === 'source' ? 0 : 1);
  results.push({
    mode,
    cut,
    path,
    applications: proofs.flatMap((p) => p.experiments.filter((e) => e.attributed).map((e) => e.action)),
  });
}
const [base, alien, absent, source] = results;
for (const r of results) {
  assert.equal(r.cut.at, base.cut.at);
  assert.deepEqual(r.path.slice(0, base.cut.used), base.path.slice(0, base.cut.used));
}
for (const r of [alien, absent]) {
  assert.deepEqual(r.path, base.path);
  assert.deepEqual(r.applications, base.applications);
  assert.deepEqual(r.cut.retained, base.cut.retained);
}
assert.notDeepEqual(source.path[base.cut.used], base.path[base.cut.used]);
console.log(JSON.stringify(results, null, 2));
