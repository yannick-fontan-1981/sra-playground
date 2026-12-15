import { read, save, loadRun } from './cadres.mjs';
import { x, sceneFrom, decide } from './lecteur.mjs';
import assert from 'node:assert/strict';
import { retainNativeJson } from '../../../../src/logos-engine/v6-native-owned.ts';

if (process.argv[2]) {
  const run = loadRun(process.argv[2]);
  const t = run.executed.find((e) => e.a.revision === 248);
  const f = run.records.filter((r) => r.kind === 'maintenance').at(-1).reason;
  const pack = (a) => {
    const { entities, provenance, unknowns, ...stamp } = a;
    const rows = Array.from({ length: 64 }, () => Array(64).fill(-1));
    for (const e of entities)
      for (const [x, y] of e.mask) rows[e.position[1] + y][e.position[0] + x] = e.palette_value;
    assert.ok(rows.every((r) => r.every((i) => i >= 0 && i < 16)));
    return { stamp, rows: rows.map((r) => r.map((c) => c.toString(16)).join('')) };
  };
  const prior = pack(t.b),
    observed = pack(t.a);
  const unpack = (p) => p.rows.map((r) => [...r].map((c) => parseInt(c, 16)));
  assert.deepEqual(unpack(prior), run.actions[246].rows);
  assert.deepEqual(run.actions[247].rows, run.actions[246].rows);
  const index = run.records.indexOf(t);
  assert.equal(run.records.slice(index + 1).find((t) => ['control', 'action'].includes(t.kind)).type, 'undo');
  save('perte', {
    summary: run.summary,
    prior,
    observed,
    action: t.action,
    relay: t.step.relay,
    opening: f.opening,
    handover: f.handover,
  });
}
const capture = read('perte');
const f = sceneFrom(read('entrees')[1]);
const { h, scene, shape } = f;
const plan = await decide(f);
assert.deepEqual(plan.line.at(-1), capture.relay);
const { prior, observed, opening, handover } = capture;
const step = { relay: plan.line.at(-1), action: capture.action },
  proof = plan.proof;
proof.opening = opening;
proof.handover = handover;
const u = proof.use;
h.goals = scene.goals;
const decode = (p) =>
  x.decode(
    p.rows.map((r) => [...r].map((c) => parseInt(c, 16))),
    shape,
    h,
  );
const before = decode(prior),
  after = decode(observed);
const loss = () => x.unplannedMaterialLoss(h, step, before, after, prior.stamp, observed.stamp);
const agreement = () => x.relayAgreement(after, h, step.relay.after, {}, 'after', step.relay);
const tile = after.tiles.get(x.decodeCell(u.boundary));
assert.equal(loss(), false);
assert.ok(agreement());
const mark = tile.gate.accent;
tile.gate.accent++;
assert.equal(loss().reason, 'material_loss');
assert.equal(agreement(), false);
tile.gate.accent = mark;
delete h.relayField.requirements;
assert.equal(loss().reason, 'material_loss');
assert.equal(agreement(), false);
h.relayField.requirements = proof;
const pose = x.relayPose(after, h);
const { recordMaintenance } = await import('../../../../src/sic/relay-maintenance.ts');
recordMaintenance(
  proof,
  step.relay,
  pose,
  prior.stamp.observation_ref,
  observed.stamp.observation_ref,
  h.relayField.gates.map((g) => after.tiles.get(x.decodeCell(g.cell)).gate),
  tile.gate,
);
assert.equal(proof.contact.result, 'support');
h.relay = [];
h.supports[x.decodeCell(u.bridge)] = after.tiles.get(x.decodeCell(u.bridge)).pixels.join(',');
await x.resumeControlledExchange(after, h, observed.stamp, f.remaining - plan.cost);
retainNativeJson(h);
assert.equal(proof.decision.decision, 'release');
assert.equal(h.relay.length, 11);
console.log('Geste 33', proof.contact.result, proof.decision.decision, h.relay.length);
