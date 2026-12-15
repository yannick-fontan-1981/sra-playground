import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { read } from './archive.mjs';
const h = registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    if (!url.endsWith('/sic/expected-coherences.ts')) return mod;
    const source = String(mod.source),
      key = 'if (!rule.needs.every';
    assert.equal(source.split(key).length, 2);
    return { ...mod, source: source.replace(key, "if(globalThis.no17&&rule.id==='C17')continue;" + key) };
  },
});
const { observeRestoration } = await import('../../../../src/sic/observed-restoration.ts');
const { checkRestoration, checkWitness, mayUseTest } = await import(
  '../../../../src/sic/inner-voice-restoration.ts'
);
h.deregister();
const [r, s] = read('parcours'),
  old = read('avant');
assert.equal(r.revision, s.revision);
for (const t of [r, s]) {
  assert.deepEqual(
    [t.target, t.parallelWorkers, t.reason, t.mode, t.recoveries],
    [6, 1, 'target_levels_completed', 'sic', { reset: 0, undo: 0 }],
  );
  assert.deepEqual(t.current, t.prior);
  assert.equal(t.commands.length, t.actions);
  assert.equal(new Set(t.observations.map((x) => x.order)).size, t.observations.length);
  let memory;
  for (const q of t.observations) {
    assert.ok(q.same);
    assert.equal(q.input, t.commands[q.order - 1]);
    assert.ok(q.before.observation_ref.includes(':revision:' + q.order + ':'));
    assert.ok(q.after.observation_ref.includes(':revision:' + (q.order + 1) + ':'));
    memory = observeRestoration(memory, q.before, q.input, q.after);
    assert.deepEqual(
      [memory?.proposal?.action, memory?.check, memory?.ready?.plan.witness, memory?.receipt],
      [q.opposite, q.check, q.ready, q.receipt],
    );
  }
  globalThis.no17 = true;
  let masked;
  for (const q of t.observations) {
    masked = observeRestoration(masked, q.before, q.input, q.after);
    assert.equal(masked, undefined);
  }
  globalThis.no17 = false;
}
assert.deepEqual([r.code, r.actions, r.observations.length], ['REGN', 132, 126]);
const get = (n) => r.observations.find((q) => q.order === n);
assert.deepEqual(
  r.commands,
  old.steps.map((t) => 'ACTION' + t.action),
);
assert.equal(r.observations.filter((q) => q.opposite).length, 108);
assert.deepEqual(
  r.observations.filter((q) => q.check).map((q) => q.order),
  old.returns.filter((t) => !old.steps[t.inverse - 1].credit).map((t) => t.inverse),
);
assert.deepEqual(
  r.observations.filter((q) => q.ready).map((q) => q.order),
  [4, 5, 6, 82, 85, 86],
);
assert.deepEqual(
  r.observations.filter((q) => q.receipt?.status === 'restored').map((q) => q.order),
  [5, 6, 86],
);
assert.deepEqual(
  r.observations.filter((q) => q.receipt?.status === 'untested').map((q) => q.order),
  [7, 83, 87],
);
assert.deepEqual(
  r.observations.filter((q) => q.trial).map((q) => q.order),
  [67, 68],
);
const a = get(67),
  b = get(68),
  trial = a.trial.restore;
const scene = (o) => ({ scene: o.frame_hash + '|' + [...o.available_action_refs].sort().join(',') });
assert.equal(a.before.frame_hash, get(22).before.frame_hash);
assert.equal(a.after.frame_hash, get(22).after.frame_hash);
assert.equal(b.after.frame_hash, get(23).after.frame_hash);
assert.equal(get(31).before.frame_hash, get(31).after.frame_hash);
assert.equal(b.input, get(31).input);
assert.equal(trial.proof, String(get(22).order + 1));
assert.deepEqual([trial.required, trial.effect], [scene(get(22).after), scene(get(23).after)]);
assert.deepEqual(
  checkRestoration(trial, a.before.observation_ref, a.input, a.after.observation_ref, scene(a.after), true),
  a.trial.restoration,
);
const ready = { plan: trial, at: b.trial.bound };
assert.equal(a.trial.pending, 'confirmB');
assert.ok(mayUseTest(ready, b.before.observation_ref, scene(b.before), [b.input]));
assert.ok(!mayUseTest(ready, b.before.observation_ref, scene(get(31).before), [b.input]));
assert.ok(!mayUseTest(ready, b.before.observation_ref, scene(b.before), [a.input]));
assert.deepEqual(
  checkWitness(ready, b.before.observation_ref, b.input, b.after.observation_ref, scene(b.after)),
  b.trial.restoration,
);
assert.deepEqual(
  [a.trial.restoration.status, b.trial.restoration.status, b.check.status],
  ['ready', 'restored', 'incompatible'],
);

assert.deepEqual([s.code, s.actions, s.observations.length, s.transport.length], ['SKBN', 109, 103, 109]);
assert.equal(s.observations.filter((t) => t.opposite).length, 103);
const trials = s.transport.filter((t) => t.test);
assert.deepEqual(
  trials.map((t) => t.order),
  [24, 73, 89],
);
assert.deepEqual(
  s.observations.filter((t) => t.check).map((t) => t.order),
  [24, 73, 89],
);
const roles = ([actor, loads]) => ({
  actor: actor.join(','),
  bodies: JSON.stringify(loads.map((x) => x.join(',')).sort()),
});
for (const t of trials) {
  const prior = s.transport[t.order - 2],
    reading = s.observations.find((q) => q.order === t.order);
  assert.deepEqual(
    [t.test.source, t.test.proof, t.test.witness, t.test.action, t.test.required],
    [prior.after, prior.at, prior.input, t.input, roles(t.prior)],
  );
  assert.equal(t.at, reading.before.observation_ref);
  assert.equal(t.after, reading.after.observation_ref);
  assert.equal(reading.check.status, t.check.status);
  assert.deepEqual(checkRestoration(t.test, t.at, t.input, t.after, roles(t.arrangement), true), t.check);
  assert.equal(t.check.status, 'incompatible');
  assert.deepEqual(t.check.changed, ['bodies']);
  assert.deepEqual(t.reverse, { origin: t.test.proof, actor: true, bodies: false });
}
assert.notEqual(s.transport[87].owner, s.transport[88].owner);
console.log({
  levels: 12,
  actions: r.actions + s.actions,
  opposed: r.observations.filter((t) => t.check).length,
  positive: r.observations.filter((q) => q.receipt?.status === 'restored').length,
  partial: trials.length,
});
