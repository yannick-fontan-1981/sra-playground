import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const dir = process.argv[2];
const log = (tag, ext) =>
  readFileSync(join(dir, '08' + tag, tag === 'X' ? 'final' : 'start', 'SS15.actions' + ext), 'utf8')
    .trim()
    .split(/\r?\n/)
    .map(JSON.parse);

const records = log('X', '.passage'),
  prior = log('W', ''),
  events = log('X', '');
let cut;
globalThis.omit = () => cut;
const loader = registerHooks({
  load(url, c, next) {
    const mod = next(url, c);
    if (url.endsWith('/sic/observed-actor-composition.ts'))
      return { ...mod, source: mod.source + '\nexport {decode};' };
    if (url.endsWith('/sic/motion-study.ts'))
      return { ...mod, source: mod.source + '\nexport {modelFor,issueMotion};' };
    if (url.endsWith('/sic/expected-coherences.ts')) {
      const source = String(mod.source),
        marker = 'const facts = relations.map';
      assert.equal(source.split(marker).length, 2);
      return { ...mod, source: source.replace(marker, 'if(globalThis.omit()===id)return; ' + marker) };
    }
    return mod;
  },
});
const { decode } = await import('../../../../src/sic/observed-actor-composition.ts');
const { preserveMotion, transferMotion } = await import('../../../../src/sic/motion-transfer.ts');
const engine = await import('../../../../src/sic/motion-study.ts');
const { findRelayPlan } = await import('../../../../src/sic/observed-relay-plan.ts');
const { weighted } = await import('../../../../src/sic/pressure-hypotheses.ts');
loader.deregister();
const { study: m, b, a, rows: screen } = records.find((t) => t.kind === 'effect' && t.b.revision === 299);
const memory = preserveMotion(m, b, a);
const scene = decode(screen, m.shape, { plates: [], supports: {}, gates: {}, goals: [], switches: {} });
const transfer = (mem = memory) => transferMotion(mem, scene, m.shape, a);
const study = transfer();
assert.equal(memory.subjects.proofs.length, 3);
assert.deepEqual(study.position.state.subjects, [325, 329]);
const cuts = ['C24', 'C08', 'C23'];
for (const x of cuts) {
  cut = x;
  assert.equal(transfer(), undefined, x);
}
cut = undefined;
for (const [i] of memory.subjects.proofs.entries()) {
  const reduced = structuredClone(memory);
  reduced.subjects.proofs.splice(i, 1);
  assert.equal(transfer(reduced), undefined);
}
const decisions = records.filter((t) => t.kind === 'decision' && t.o.level_epoch === 5);
const at = (gesture) => decisions.find((t) => t.o.revision === 299 + gesture);
const first = at(1);
assert.deepEqual(study.position, first.study.position);
assert.deepEqual(study.rebound, first.study.rebound);
assert.deepEqual(first.sequence, await engine.nextMotion(study, a, screen, 240));
assert.deepEqual(events[299].action, prior[299].action);
assert.notDeepEqual(events[300].action, prior[300].action);
const probes = [];
for (const gesture of [2, 4]) {
  const d = at(gesture),
    t = d.sequence[0];
  assert.equal(d.sequence.length, 1);
  assert.equal(t.pressure.peers.length, 1);
  cut = 'C13';
  assert.equal(await engine.nextMotion(structuredClone(d.study), d.o, d.rows, d.remaining), undefined);
  cut = undefined;
  probes.push({
    gesture,
    action: t.input,
    site: t.pressure.site,
    cell: t.pressure.cell,
    other: t.pressure.peers[0].cell,
  });
}
const d = at(2),
  test = d.sequence[0];
const contradiction = structuredClone(d.study);
engine.recordMotion(contradiction, test, d.o, { ...d.o, observation_ref: 'synthetic:stationary' }, d.rows);
assert.ok(contradiction.suspended);
assert.deepEqual(
  contradiction.subjectMemory.proofs.map((t) => t.kind),
  ['exchange', 'disappearance'],
);
assert.deepEqual(contradiction.directions, d.study.directions);
const answer = {
  source: a.observation_ref,
  cuts,
  proofs: memory.subjects.proofs,
  first: events[299].action,
  oldSecond: prior[300].action,
  second: events[300].action,
  probes,
  stationary: contradiction.subjectMemory.proofs.map((t) => t.kind),
};
console.log(answer.second, probes);

// At the first confirmed opening all four input combinations have been
// observed. Use a direct table of these returns for each gate in turn.
const compared = [];
for (const d of decisions.filter((t) => t.o.revision >= 306)) {
  const s = d.study,
    model = engine.modelFor(
      s,
      s.candidates.map((t) => t[0]),
    );
  model.guidingControls = model.gates.map((g) => g.control);
  for (const g of model.gates) {
    const group = s.gates.find((t) => t.cell === g.cell).group;
    if (!group) continue;
    const table = new Map(group.samples.map((x) => [x.active.join(), x.gate === 'open']));
    assert.equal(table.size, 2 ** group.sites.length);
    g.opensWhen = (p) => table.get(group.sites.filter((n) => weighted(p, n)).join());
  }
  const route = await findRelayPlan(model, s.position.state, {
    maxNodes: 48000,
    singleStep: true,
    yieldControl: async () => {},
  });
  assert.ok(route?.length);
  const direct = engine.issueMotion(s, d.o, d.rows, d.remaining, model, route);
  const compact = (seq) => seq.map((t) => [t.actor, t.input, t.to]);
  assert.deepEqual(compact(direct), compact(d.sequence));
  compared.push({
    gesture: d.o.revision - 299,
    source: d.o.observation_ref,
    common: compact(d.sequence),
    direct: compact(direct),
  });
}
assert.equal(compared.flatMap((t) => t.direct).length, events.filter((t) => t.level === 5).length - 6);
writeFileSync(
  new URL('contrastes.json', import.meta.url),
  JSON.stringify({ ...answer, compared }, null, 2) + '\n',
);
console.log(compared.length, compared.flatMap((t) => t.direct).length);
