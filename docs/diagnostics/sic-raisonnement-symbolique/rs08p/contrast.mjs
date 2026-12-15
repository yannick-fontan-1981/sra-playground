import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { registerHooks } from 'node:module';
const hook = registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    if (!url.endsWith('/sic/expected-coherences.ts')) return mod;
    const tag = 'const facts = relations.map';
    assert.ok(String(mod.source).includes(tag));
    return { ...mod, source: String(mod.source).replace(tag, 'if(globalThis.without===id)return; ' + tag) };
  },
});
const { nextMotion, admitMotion, checkMotion, recordMotion } = await import(
  '../../../../src/sic/motion-study.ts'
);
const { diagonalAperture } = await import('../../../../src/sic/visible-reflection.ts');
hook.deregister();
const load = (suffix = '', dir = '08P') =>
  readFileSync(join(process.argv[2], dir, 'start/SS15.actions' + suffix), 'utf8')
    .trim()
    .split(/\r?\n/)
    .map(JSON.parse);
const events = load().filter((e) => e.level === 4);
const old = load('', '08O').filter((e) => e.level === 4);
const base = load('.joint', '08O').at(-1);
const frames = load('.joint');
const guards = load('.transfer').filter((t) => t.kind === 'guard' && t.source.includes(':epoch:4:'));
const receipts = load('.study').filter((t) => t.kind === 'return' && t.prior.includes(':epoch:4:'));
const result = [];
for (let i = 0; i < 43; i++)
  for (const key of ['ref', 'action', 'digest', 'index', 'plan'])
    assert.deepEqual(events[i][key], old[i][key]);
for (const [i, kind] of [
  [43, 'image'],
  [44, 'turn'],
]) {
  const event = events[i],
    receipt = receipts[i],
    guard = guards[i];
  const frame = frames.find((t) => t.o.observation_ref === event.ref);
  const after = frames.find((t) => t.o.observation_ref === events[i + 1].ref);
  assert.ok(guard && frame && after);
  assert.equal(receipt.prior, event.ref);
  assert.equal(receipt.source, after.o.observation_ref);
  assert.equal(guard.source, event.ref);
  assert.equal(event.index, 0);
  assert.equal(receipt.step.corner.kind, kind);
  assert.ok(!receipt.suspended);
  const { study, o, rows, remaining } = frame;
  const c = receipt.step.corner.corner;
  assert.equal(diagonalAperture(c.pixels, study.shape.pitch, study.shape.floor), null);
  if (kind === 'image') {
    assert.deepEqual(base, frame);
    assert.notEqual(old[i].action.id, event.action.id);
    assert.equal(after.study.corner.observed, receipt.source);
    assert.equal(after.study.corner.exchange, undefined);
  } else {
    assert.equal(after.study.corner.tested, receipt.source);
    assert.equal(after.study.corner.exchange, receipt.step.actor);
    assert.ok(receipt.step.corner.refs.some((t) => t.includes(':epoch:1:')));
    assert.ok(receipt.step.corner.refs.includes(receipts[i - 1].source));
  }
  for (const ref of receipt.step.corner.refs) assert.ok(guard.refs.includes(ref));
  const original = structuredClone(study);
  const trial = await nextMotion(original, o, rows, remaining);
  assert.equal(trial?.length, 1);
  const step = trial[0];
  assert.deepEqual(step, receipt.step);
  assert.equal('ACTION' + event.action.id, step.input);
  assert.ok(admitMotion(original, step, rows));
  assert.ok(checkMotion(original, step, after.rows, false).matched);
  recordMotion(original, step, o, after.o, after.rows);
  assert.deepEqual(original.position, after.study.position);
  assert.equal(original.corner.tested, after.study.corner.tested);
  const gate = after.study.gates.find((g) => g.cell === c.gate);
  assert.equal(gate.group.open, false);
  assert.ok(!gate.group.samples.some((t) => t.active.includes(c.site)));
  const cuts = [];
  const names =
    kind === 'image'
      ? ['C24', 'C03', 'C13', 'mark', 'closed', 'outline']
      : ['C24', 'C13', 'projection', 'exchange'];
  for (const name of names) {
    const copy = structuredClone(frame);
    const link = copy.study.gates.find((g) => g.cell === c.gate);
    if (name === 'mark') link.source = '';
    if (name === 'closed') link.group.samples.pop();
    if (name === 'outline') {
      const g = copy.study.shape,
        n = step.to;
      for (const k of g.mask)
        copy.rows[g.phase[1] + (n >> 6) * g.pitch + Math.floor(k / g.pitch)][
          g.phase[0] + (n % 64) * g.pitch + (k % g.pitch)
        ] = g.floor;
    }
    if (name === 'projection') delete copy.study.reflection;
    if (name === 'exchange') copy.study.proofs[step.actor] = [];
    let alt;
    try {
      globalThis.without = name;
      alt = await nextMotion(copy.study, copy.o, copy.rows, copy.remaining);
    } finally {
      delete globalThis.without;
    }
    assert.equal(alt, undefined, name);
    cuts.push({ removed: name, reader: 'silent' });
  }
  result.push({
    gesture: i + 1,
    kind,
    source: event.ref,
    action: event.action,
    digest: event.digest,
    questions: event.questions,
    forecasts: step.forecasts,
    refs: step.corner.refs,
    after: receipt.source,
    observed: receipt.position,
    gateOpen: gate.group.open,
    cuts,
  });
}
console.log(result.map((r) => [r.gesture, r.kind, r.action.id, r.cuts.length]));
writeFileSync(new URL('contrastes.json', import.meta.url), JSON.stringify(result, null, 2) + '\n');
