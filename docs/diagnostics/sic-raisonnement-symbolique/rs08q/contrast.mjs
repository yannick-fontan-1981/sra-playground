import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { registerHooks } from 'node:module';
const hook = registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    if (url.endsWith('/sic/observed-actor-composition.ts'))
      return { ...mod, source: String(mod.source) + '\nexport {projectedReplacement};' };
    // Same candidate, geometry, sensor inputs and budget. The local
    // comparator accepts the forecast without asking for its explanation.
    if (url.endsWith('/sic/inner-voice-projection.ts')) {
      const start = 'const swap = memory.replacement;';
      assert.equal(String(mod.source).split(start).length, 2);
      return {
        ...mod,
        source: String(mod.source).replace(
          start,
          "if(globalThis.without==='direct'&&step.projected.length===1)return [source]; " + start,
        ),
      };
    }
    if (!url.endsWith('/sic/expected-coherences.ts')) return mod;
    const tag = 'const facts = relations.map';
    assert.ok(String(mod.source).includes(tag));
    return { ...mod, source: String(mod.source).replace(tag, 'if(globalThis.without===id)return; ' + tag) };
  },
});
const { projectedReplacement } = await import('../../../../src/sic/observed-actor-composition.ts');
const { nextMotion, admitMotion, checkMotion, recordMotion } = await import(
  '../../../../src/sic/motion-study.ts'
);
hook.deregister();
const read = (game, ext, dir = '08Q/' + (game === 'SS15' ? 'rebind' : 'start')) =>
  readFileSync(join(process.argv[2], dir, game + '.actions' + ext), 'utf8')
    .trim()
    .split(/\r?\n/)
    .map(JSON.parse);
const summary = [];
for (const [game, level, gesture, reader] of [
  ['SS13', 1, 28, 'motion'],
  ['SS15', 4, 46, 'relay'],
]) {
  const [frame, chosen, guard, result] = read(game, '.reuse');
  const { h, o, rows, remaining } = frame;
  const memory = h.study.projection;
  const event = (dir) => read(game, '', dir).filter((t) => t.level === level)[gesture - 1];
  const before = event('08P/start'),
    actual = event();
  assert.equal(before.ref, o.observation_ref);
  assert.equal(actual.ref, before.ref);
  assert.equal(chosen.motion.reuse.reader, reader);
  assert.equal(guard.ref, actual.ref);
  assert.ok(guard.admitted);
  assert.deepEqual(guard.motion, chosen.motion);
  assert.equal(chosen.motion.input, 'ACTION' + actual.action.id);
  assert.equal(chosen.initial, reader === 'motion');
  assert.equal(actual.index, 0);
  assert.equal(result.b.observation_ref, actual.ref);
  assert.ok(!result.suspended);
  for (const id of ['C24', 'C20', 'C13']) assert.ok(actual.questions.includes(id));
  const refs = [
    ...new Set([
      memory.before,
      memory.after,
      memory.replacement.before,
      memory.replacement.after,
      ...memory.replacement.proofs,
    ]),
  ];
  assert.deepEqual(guard.motion.reuse.refs, refs);
  for (const ref of refs) assert.ok(guard.refs.includes(ref));
  const pick = async function (copy, question) {
    const { h, o, rows, remaining } = copy;
    globalThis.without = question;
    try {
      const proposal =
        reader === 'relay'
          ? projectedReplacement(h.study, h, o, rows, remaining)
          : await nextMotion(h.study, o, rows, remaining);
      return proposal?.[0];
    } finally {
      delete globalThis.without;
    }
  };
  const sample = structuredClone(frame);
  const full = await pick(sample);
  assert.deepEqual(full, guard.motion);
  assert.ok(admitMotion(sample.h.study, full, rows));
  assert.ok(checkMotion(sample.h.study, full, result.rows, false).matched);
  recordMotion(sample.h.study, full, o, result.a, result.rows);
  assert.deepEqual(sample.h.study.position, result.position);
  assert.equal(sample.h.study.reflection, result.a.observation_ref);
  const direct = await pick(structuredClone(frame), 'direct');
  assert.equal(direct.input, full.input);
  assert.deepEqual(direct.forecasts, full.forecasts);
  const cuts = [];
  // Withdraw one public witness across all its roles, keeping the image
  // and the independently observed route unchanged.
  for (const ref of refs) {
    const copy = structuredClone(frame);
    const mem = copy.h.study.projection;
    for (const event of [mem, mem.replacement]) {
      if (event.before === ref) event.before = '';
      if (event.after === ref) event.after = '';
    }
    mem.replacement.proofs = mem.replacement.proofs.map((t) => (t === ref ? '' : t));
    const alternative = await pick(copy);
    assert.equal(alternative, undefined);
    cuts.push({ removed: ref, choice: null });
  }
  for (const name of [
    'C20',
    'C24',
    'C13',
    'projection-return',
    'swap-return',
    'prior-role',
    'rule',
    'projection-only',
  ]) {
    const copy = structuredClone(frame);
    const m = copy.h.study,
      mem = m.projection;
    if (name === 'projection-return') mem.after = '';
    if (name === 'swap-return') mem.replacement.after = '';
    if (name === 'prior-role') mem.replacement.proofs = [];
    if (name === 'rule') mem.rule.needs[0].pattern[0] = 'other';
    if (name === 'projection-only') delete mem.replacement;
    const alt = await pick(copy, name);
    if (name === 'projection-only' && reader === 'motion') {
      assert.equal(alt.input, full.input);
      assert.equal(alt.reuse, undefined);
    } else assert.equal(alt, undefined, name);
    cuts.push({ removed: name, choice: alt?.input ?? null });
  }
  if (reader === 'relay') {
    const prior = read(game, '.reuse', '08Q/start');
    assert.equal(prior[1].motion, undefined);
    assert.deepEqual(prior[0], frame);
    assert.notDeepEqual(h.shape.inks, h.study.inks);
    assert.notDeepEqual(before.action, actual.action);
    for (const name of ['reorder', 'ambiguous', 'missing-pivot', 'foreign-proof', 'altered-mark']) {
      const copy = structuredClone(frame),
        shape = copy.h.shape,
        m = copy.h.study;
      if (name === 'reorder') shape.inks.reverse();
      if (name === 'ambiguous') shape.inks[0] = shape.inks[1];
      if (name === 'missing-pivot') delete m.corner;
      if (name === 'foreign-proof') m.proofs[m.corner.exchange] = ['different'];
      if (name === 'altered-mark') {
        const n = m.projection.from;
        copy.rows[shape.phase[1] + (n >> 6) * shape.pitch][shape.phase[0] + (n % 64) * shape.pitch] =
          shape.floor;
      }
      const alt = await pick(copy);
      if (name === 'reorder') assert.deepEqual(alt, full);
      else assert.equal(alt, undefined, name);
      cuts.push({ removed: name, choice: alt?.input ?? null });
    }
    assert.equal(sample.h.study.gates.find((g) => g.cell === mGate(h)).group.open, false);
  } else assert.deepEqual(before.action, actual.action);
  summary.push({
    game,
    level,
    gesture,
    reader,
    ref: actual.ref,
    previous: before.action,
    direct: direct.input,
    action: actual.action,
    questions: actual.questions,
    refs,
    memory,
    forecasts: full.forecasts,
    observed: result.a.observation_ref,
    position: result.position,
    cuts,
  });
  console.log({ game, gesture, reader, cuts: cuts.length });
}
const structure = (entry) => ({
  goal: entry.memory.rule.goal,
  needs: entry.memory.rule.needs.map((t) => t.pattern),
});
assert.deepEqual(structure(summary[0]), structure(summary[1]));
assert.notEqual(summary[0].memory.subject, summary[1].memory.subject);
assert.equal(summary[0].memory.subject, summary[1].memory.replacement.subject);
function mGate(h) {
  return h.study.corner.gate;
}
writeFileSync(new URL('contrastes.json', import.meta.url), JSON.stringify(summary, null, 2) + '\n');
