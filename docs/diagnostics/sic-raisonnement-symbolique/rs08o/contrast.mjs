import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { join } from 'node:path';
const hook = registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    if (!url.endsWith('/sic/expected-coherences.ts')) return mod;
    const needle = 'const facts = relations.map';
    assert.ok(String(mod.source).includes(needle));
    return {
      ...mod,
      source: String(mod.source).replace(needle, 'if(globalThis.cutQuestion===id)return; ' + needle),
    };
  },
});
const { nextMotion } = await import('../../../../src/sic/motion-study.ts');
const { explainJointCondition: explain } = await import('../../../../src/sic/inner-voice-joint-condition.ts');
hook.deregister();
const lines = (name, ext = '') =>
  readFileSync(join(process.argv[2], '08O/start', name + '.actions' + ext), 'utf8')
    .trim()
    .split(/\r?\n/)
    .map(JSON.parse);
const circuit = lines('SS10', '.joint').at(-1),
  commands = lines('SS10').filter((t) => t.level === 2);
const teacher = explain(
  'circuit',
  Array.from({ length: circuit.plates }, (_, i) => i),
  circuit.checks,
);
assert.equal(teacher.status, 'supported');
assert.equal(teacher.required.length, 1);
assert.ok(teacher.schema);
for (const ref of teacher.required[0].refs) assert.ok(commands.some((t) => t.ref === ref));
const frames = lines('SS15', '.joint'),
  actions = lines('SS15').filter((t) => t.level === 4),
  guards = lines('SS15', '.transfer').filter((t) => t.kind === 'guard');
const samples = [];
const effects = {};
for (const frame of frames) {
  const { o, rows, remaining, study } = frame;
  const index = actions.findIndex((t) => t.ref === o.observation_ref);
  assert.ok(index >= 0);
  const number = index + 1,
    action = actions[index];
  const gate = study.gates[0],
    group = gate.group;
  assert.deepEqual(
    group.proofs,
    group.samples.map((t) => t.ref),
  );
  assert.ok(group.proofs.every((ref) => actions.slice(0, number).some((t) => t.ref === ref)));
  const target = explain(String(gate.cell), group.sites, group.samples, teacher.schema);
  const local = explain(String(gate.cell), group.sites, group.samples);
  assert.equal(target.status, local.status);
  assert.deepEqual(target.required, local.required);
  if (number === 7) {
    assert.equal(local.status, 'verified');
    assert.equal(local.required.length, 2);
    for (const proof of local.required) {
      for (const ref of proof.refs)
        assert.ok(
          !explain(String(gate.cell), group.sites, group.samples, teacher.schema, [ref]).required.some(
            (p) => p.role === proof.role,
          ) ||
            (group.samples.filter((t) => t.gate === 'open').length > 1 && ref === group.samples[0].ref),
        );
    }
    for (const t of teacher.schema.needs)
      assert.equal(
        explain(String(gate.cell), group.sites, group.samples, teacher.schema, [t.source]).required.length,
        0,
      );
  }
  if (number === 44) {
    const second = study.gates[1].group;
    assert.equal(second.live.length, 4);
    assert.equal(explain('other', second.sites, second.samples, teacher.schema).required.length, 0);
  }
  if ([1, 2, 7, 11, 44].includes(number))
    samples.push({ number, status: target.status, roles: target.required });
  const ids = action.questions.filter((id) => ['C13', 'C28', 'C07'].includes(id));
  if (!ids.length) continue;
  const pick = async (copy, cut) => {
    globalThis.cutQuestion = cut;
    try {
      const s = (await nextMotion(copy, o, rows, remaining))?.[0];
      if (s) return [s.input, s.actor, s.to];
    } finally {
      delete globalThis.cutQuestion;
    }
  };
  const normal = await pick(structuredClone(study));
  if (!normal) {
    assert.equal(number, 44);
    continue;
  }
  assert.equal(normal[0], 'ACTION' + action.action.id);
  assert.equal(action.index, 0);
  const guard = guards.find((g) => g.source === action.ref);
  assert.ok(guard);
  for (const t of local.required) for (const ref of t.refs) assert.ok(guard.refs.includes(ref));
  if (number === 7) ids.push('omitFirst', 'omitSecond', 'removeRedundantOpening');
  for (const id of ids) {
    const copy = structuredClone(study);
    const remove = { omitFirst: 1, omitSecond: 3, removeRedundantOpening: 0 }[id];
    if (remove !== undefined) copy.gates[0].group.samples.splice(remove, 1);
    const other = await pick(copy, id);
    const result = (effects[id] ??= { tested: [], silent: [], switched: [] });
    result.tested.push(number);
    if (!other) result.silent.push(number);
    else if (JSON.stringify(other) !== JSON.stringify(normal))
      result.switched.push({ number, normal, other });
  }
}
assert.ok(samples.some((t) => t.number === 44));
const result = { circuit, teacher, samples, effects };
console.log(JSON.stringify(effects));
writeFileSync(new URL('contrastes.json', import.meta.url), JSON.stringify(result, null, 2) + '\n');
