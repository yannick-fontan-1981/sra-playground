import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const baseline = '0fb4c26e3d4e2c490146a1597366f031041fe188';
const hook = registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    const name = url.split('/').at(-1).split('?')[0];
    if (url.endsWith('/sic/observed-actor-composition.ts'))
      return {
        ...mod,
        source:
          String(mod.source) + '\nexport {decode,coverageBox,address,coverageUse,cooperativeCoverageOffer};',
      };
    if (url.endsWith('/sic/' + name + '?old')) {
      const source = execFileSync('git', ['show', baseline + ':src/sic/' + name], {
        encoding: 'utf8',
        maxBuffer: 4194304,
      });
      return {
        ...mod,
        source:
          source + (name === 'observed-actor-composition.ts' ? '\nexport {cooperativeCoverageOffer};' : ''),
      };
    }
    if (url.endsWith('/sic/expected-coherences.ts')) {
      const tag = 'const facts = relations.map';
      assert.equal(String(mod.source).split(tag).length, 2);
      return { ...mod, source: String(mod.source).replace(tag, 'if(globalThis.cut===id)return; ' + tag) };
    }
    return mod;
  },
});
const dir = '../../../../src/sic/';
export const [actor, oldActor, coverage, oldCoverage] = await Promise.all(
  [
    'observed-actor-composition.ts',
    'observed-actor-composition.ts?old',
    'controlled-coverage.ts',
    'controlled-coverage.ts?old',
  ].map((name) => import(dir + name)),
);
hook.deregister();
export const read = (f) => readFileSync(join(process.argv[2], f), 'utf8');
export const log = (f) => read(f).trim().split(/\r?\n/).map(JSON.parse);
export const save = (file, data) =>
  writeFileSync(new URL(file, import.meta.url), JSON.stringify(data, null, 2) + '\n');

const inputs = JSON.parse(read('08T/frames.json'));
const seen = log('08S/start/SS15.actions.access').filter((t) => t.kind === 'active');
assert.equal(inputs.length, 71);
assert.equal(seen.length, 70);
const old = inputs.map((t, i) => {
  // The previous or following public pose supplies the grid. Both actor
  // locations and the current controller must be read on the earlier image.
  const sample = seen.find((s) => s.o.observation_ref === t.observed) ?? seen.at(-1);
  const { h } = structuredClone(sample);
  const scene = actor.decode(t.before, h.shape, h);
  assert.ok(scene && scene.actors.length === 2);
  const peer = scene.actors.find((a) => a.ink !== scene.active.ink);
  assert.deepEqual(actor.address(peer.cell, h.shape).data, t.selection);
  const a = actor.coverageBox(h.shape, scene.active.cell),
    b = actor.coverageBox(h.shape, peer.cell);
  const layout = coverage.coverageLayout(t.before, a, b);
  const args = [t.before, t.after, a, b, t.observed ?? 'end'];
  const current = coverage.registerCoverage(...args);
  assert.deepEqual(current, oldCoverage.registerCoverage(...args));
  if (layout.blocked) assert.equal(current, undefined);
  return {
    gesture: t.gesture,
    ref: t.ref,
    blocked: layout.blocked,
    acquired: !!current,
    followedByCalibration: t.calibrate,
  };
});
export const summarize = (list) =>
  Object.fromEntries(
    Object.entries(Object.groupBy(list, (x) => x.blocked ?? 'eligible')).map(([k, v]) => [k, v.length]),
  );
console.log('previous', summarize(old), old.filter((t) => t.acquired).length);
save('historique.json', old);
