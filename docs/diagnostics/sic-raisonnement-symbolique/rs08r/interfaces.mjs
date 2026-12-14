import { registerHooks } from 'node:module';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const baseline = '9eda5138287771ba9023cae2190e40c5fef8c3c8';
const revision = 'e190a0fae4bfd11a9fba0fe2fa9c5202412071bf';
const hook = registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    if (url.endsWith('/sic/coherence-probe.ts?previous'))
      return {
        ...mod,
        source: execFileSync('git', ['show', baseline + ':src/sic/coherence-probe.ts'], { encoding: 'utf8' }),
      };
    if (url.endsWith('/sic/expected-coherences.ts')) {
      const tag = 'const facts = relations.map';
      assert.equal(String(mod.source).split(tag).length, 2);
      return { ...mod, source: String(mod.source).replace(tag, 'if(globalThis.mask===id)return; ' + tag) };
    }
    return mod;
  },
});
const probe = '../../../../src/sic/coherence-probe.ts';
const now = await import(probe),
  old = await import(probe + '?previous');
hook.deregister();
const lines = (f) => readFileSync(join(process.argv[2], f), 'utf8').trim().split(/\r?\n/).map(JSON.parse);
const file = '08R/start/UPST.jsonl';
const [run] = lines(file),
  [prior] = lines('07D/UPST.jsonl'),
  data = lines(file + '.ports');
assert.equal(run.parallelWorkers, 1);
assert.equal(run.authority, 18);
assert.equal(run.levels, 1);
assert.equal(run.actions, 18);
assert.deepEqual(run.recoveries, { reset: 0, undo: 0 });
assert.deepEqual(run.effects, prior.effects);
assert.deepEqual(run.series, prior.series);
const level = run.levelStats[0];
assert.equal(level.prefixHash, prior.levelStats[0].prefixHash);
assert.deepEqual(level.budget, prior.levelStats[0].budget);
assert.ok(level.won && level.activeMs <= level.budget.activeTimeMs);
assert.equal(data.length, 6);
const rules = ['C20', 'C24', 'C13'];
function pick(scene, reader = now, mask) {
  const { tied, targets, graph, source, change } = scene;
  globalThis.mask = mask;
  try {
    return reader.compareProbeClasses(tied, new Map(targets), graph, source, change)?.action ?? null;
  } finally {
    delete globalThis.mask;
  }
}
// Independent direct comparator with the same point, rectangle and uniqueness
// information. It keeps the old order and guards on the measured change.
function direct(scene) {
  const s = structuredClone(scene);
  const hits = (a, b) => {
    const [x, y] = a.split(':')[1].split(',').map(Number);
    return x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3];
  };
  if (!hits(s.change.action, s.change.response.box)) return null;
  const map = new Map(s.targets);
  for (const action of s.tied) {
    const t = map.get(action),
      c = old.visibleControl(t);
    if (!c) continue;
    const regions = new Set(
      s.targets.flatMap(([, v]) => {
        const o = old.visibleControl(v);
        return o && o.width === c.width && o.height === c.height && o.ink === c.ink && hits(action, v.box)
          ? [String(v.box)]
          : [];
      }),
    );
    if (!regions.has(String(t.box)) || regions.size !== 1) map.delete(action);
  }
  s.targets = [...map];
  return pick(s, old);
}
for (const rule of rules) {
  assert.deepEqual(run.relations.impact.counts[rule], {
    read: 2,
    proposed: 2,
    executed: 2,
    compared: 2,
    decisive: 2,
  });
}
const trials = [];
for (const i of [0, 3]) {
  const [offer, ticket, result] = data.slice(i, i + 3);
  assert.deepEqual([offer.kind, ticket.kind, result.kind], ['offer', 'ticket', 'result']);
  const { trial, bound } = ticket,
    n = ticket.ticket.order,
    a = trial.action;
  const actual = run.relations.proofs.find((p) => p.revision === n);
  assert.deepEqual(actual.inputTrial, trial);
  assert.deepEqual(actual.dependencies, bound);
  assert.equal(bound.length, 1);
  assert.equal(bound[0].from, n - 1);
  assert.deepEqual(trial.rules, rules);
  assert.equal(actual.at, result.ref);
  assert.equal(actual.after, result.after);
  assert.equal(offer.change.evidence, actual.at);
  assert.equal(offer.learned.before, bound[0].source.before);
  assert.equal(offer.learned.after, bound[0].source.after);
  assert.equal(a, result.action);
  const [key, { x, y }] = run.effects[n - 1];
  assert.equal(a, 'ACTION' + key + ':' + x + ',' + y);
  assert.ok(result.changed && result.local);
  assert.deepEqual(result.local.box, new Map(offer.targets).get(a).box);
  assert.equal(pick(offer), a);
  assert.equal(pick(offer, old), a);
  assert.equal(direct(offer), a);
  const cuts = [];
  for (const mask of rules) {
    assert.equal(pick(offer, now, mask), null);
    assert.equal(trial.without[mask], trial.original);
    cuts.push({ mask, reader: null, alternative: trial.without[mask] });
  }
  for (const mask of ['before', 'after']) {
    const changed = structuredClone(offer);
    if (mask === 'before') changed.change.response.ref = '';
    else {
      changed.change.evidence = '';
      for (const e of changed.graph[changed.change.response.before])
        if (e.action === changed.change.action) e.evidence = '';
    }
    assert.equal(pick(changed), null);
    cuts.push({ mask, reader: null });
  }
  const traps = [];
  for (const edit of ['miss', 'overlap']) {
    const scene = structuredClone(offer),
      target = new Map(scene.targets).get(a);
    const b = target.box;
    if (edit === 'miss') {
      b[0] += 3;
      b[2] += 3;
    } else {
      const alt = structuredClone(target);
      const axis = b[0] === b[2] ? 1 : 0;
      alt.box[axis]--;
      alt.box[axis + 2]--;
      scene.targets.push(['another-region', alt]);
    }
    const previous = pick(scene, old),
      shared = pick(scene),
      informed = direct(scene);
    assert.equal(previous, a);
    assert.notEqual(shared, a);
    assert.equal(shared, informed);
    traps.push({ edit, previous, shared, informed });
  }
  trials.push({ n, learned: offer.learned, trial, result, cuts, traps });
}
assert.equal(trials[0].result.after, trials[1].trial.at);
assert.deepEqual(trials[0].result.local, data[3].change.response);
const summary = {
  code: run.code,
  revision,
  baseline: '07D',
  credit: run.levels,
  level: level.level,
  actions: level.actions,
  cap: level.budget.actions,
  elapsedMs: level.ms,
  series: run.series,
  prefixHash: level.prefixHash,
  trials,
};
writeFileSync(new URL('interfaces.json', import.meta.url), JSON.stringify(summary, null, 2) + '\n');
console.log(trials.map((t) => [t.n, t.trial.action, t.cuts.length, JSON.stringify(t.traps)]));
