import assert from 'node:assert/strict';
import { read, save } from './cadres.mjs';
import { x, review, sceneFrom, decide } from './lecteur.mjs';
const { assessMaintenance, chooseContinuation } = await import(
  '../../../../src/sic/inner-voice-maintenance.ts'
);
const { retainNativeJson } = await import('../../../../src/logos-engine/v6-native-owned.ts');
const { relayGateClosed } = await import('../../../../src/sic/observed-relay-plan.ts');
const { handoverObserved, explainHandover } = await import('../../../../src/sic/inner-voice-passage.ts');
const frames = read('entrees');
const audit = [];
const changes = (z) => ({
  'accès mesuré': () => delete z.memory.gateReaction,
  'échange observé': () => delete Object.values(z.h.roles).find((r) => r.transpose).transpose,
  'identité vérifiée': () => delete z.memory.verifiedRoster,
  'action de reflet': () => delete z.memory.triggerEvidence,
  substrat: () => delete z.memory.support.evidence,
  direction: () => z.h.directions.pop(),
  'couleur du milieu': () => (z.memory.support.medium = z.o.palette[z.shape.backing]),
  'commande ambiguë': () => {
    const [key, t] = [...z.scene.tiles].find(([, t]) => t.uniform && t.passable);
    t.plate = true;
    t.plateAccent = [...z.scene.tiles.values()].find((t) => t.gate).gate.accent;
    z.scene.plates.push(key);
  },
});
function simulateActivation(h, plan) {
  // Controlled return in the model. This does not run a game or count as a credit.
  const proof = structuredClone(plan.proof),
    u = proof.use;
  const last = plan.line.at(-1);
  const expose = { open: false, accent: u.trial.mark };
  const observed = {
    ...last.after,
    loads: last.after.loads.filter((n) => n !== u.boundary),
    supports: [...last.after.supports, u.bridge].sort((a, b) => a - b),
  };
  const field = h.relayField;
  const m = {
    ...proof.motion,
    floor: new Set(field.floor),
    water: new Set(field.water),
    plate: field.plate,
    arms: field.arms,
    goals: field.goals,
    gates: [...field.gates, { cell: u.boundary, control: u.trial.site, closedWhenPressed: true }],
    activeActor: last.actor,
  };
  const verdict = (actual, gate) => review.contactResult(u, last, actual, gate);
  assert.equal(verdict(observed, expose), 'support');
  assert.equal(verdict(last.after, null), 'inert');
  assert.equal(verdict(observed, null), 'unexplained');
  assert.equal(verdict(observed, { ...expose, accent: expose.accent + 1 }), 'unexplained');
  assert.equal(verdict({ ...observed, supports: last.after.supports }, expose), 'unexplained');
  assert.equal(verdict({ ...observed, loads: last.after.loads }, expose), 'unexplained');
  const hand = plan.line.find(
    (t) => t.before.actors[u.holder] === u.control && t.after.loads.includes(u.control),
  );
  const substitution = explainHandover('observed', [u.control], hand);
  assert.equal(substitution.length, 1);
  assert.ok(handoverObserved(substitution, hand.after));
  assert.equal(handoverObserved(substitution, { ...hand.after, actors: hand.before.actors }), false);
  assert.equal(handoverObserved(substitution, { ...hand.after, loads: hand.before.loads }), false);
  for (const [i, t] of plan.line.entries()) {
    const final = last === t;
    const pose = final ? observed : t.after;
    const outputs = field.gates.map((g) => ({ open: !relayGateClosed(g, pose, field.plate) }));
    review.recordMaintenance(proof, t, pose, String(i), String(i + 1), outputs, final ? expose : undefined);
  }
  assert.ok(proof.opening && proof.handover.result);
  const at = proof.contact.ref;
  assert.equal(proof.contact.result, 'support');
  assert.equal(review.judgeRelease(m, observed, proof, 'different'), undefined);
  assert.equal(
    review.judgeRelease(m, observed, { ...proof, contact: { ref: at, result: 'inert' } }, at),
    undefined,
  );
  for (const [result, decision] of [
    [false, 'unresolved'],
    [null, 'unresolved'],
  ]) {
    const wrong = structuredClone(proof);
    review.recordMaintenance(
      wrong,
      hand,
      hand.after,
      'before',
      'test',
      result === false ? [{ open: true }, { open: false }] : [{ open: true }, null],
    );
    assert.equal(wrong.handover.result, result);
    assert.equal(review.judgeRelease(m, observed, wrong, at).verdict.decision, decision);
  }
  return { proof, m, observed, at };
}

async function testContinuation(plan, z) {
  const { proof, m, observed, at } = simulateActivation(z.h, plan);
  const r = await review.continueMaintenance(m, observed, proof, at, 240 - plan.cost);
  assert.ok(r);
  retainNativeJson(proof);
  retainNativeJson(r.route);
  assert.equal(proof.selected, 'release');
  const reading = proof.reading;
  const policies = {};
  for (const [name, cut] of Object.entries({
    complet: {},
    sansOuverture: { source: reading.dependency },
    sansRelève: { source: reading.takeover },
    sansRetour: { source: reading.at },
    sansJugement: { judgment: false },
    témoin: { source: 'other' },
  })) {
    const a = assessMaintenance(reading, cut);
    policies[name] = a.decision;
    assert.equal(a.decision, ['complet', 'témoin'].includes(name) ? 'release' : 'unresolved');
    assert.deepEqual(chooseContinuation(r.alternatives, a).plan, r.route);
  }
  const direct = chooseContinuation(r.alternatives);
  assert.deepEqual(direct.plan, r.route);
  for (const id of ['C25', 'C27', 'C28']) {
    globalThis.withdrawRule = id;
    try {
      assert.equal(review.judgeRelease(m, observed, proof, at).verdict.decision, 'unresolved');
    } finally {
      delete globalThis.withdrawRule;
    }
  }
  const u = proof.use,
    release = r.route.find((t) => !t.after.loads.includes(u.control));
  const bad = structuredClone(proof);
  review.recordMaintenance(bad, release, release.before, 'a', 'b', [{ open: true }]);
  assert.equal(bad.release.result, 'contradicted');
  assert.equal(bad.release.reopen, true);
  return {
    suite: direct.cost,
    directIdentique: true,
    recherches: proof.comparisons,
    avis: policies,
    relevé: u,
    questions: r.rules,
    contradiction: bad.release,
  };
}
for (const [index, frame] of frames.entries()) {
  const record = { niveau: frame.o.level_epoch, variantes: [], retraits: [], prémisses: [] };
  let first;
  for (const variant of [0, 1, 2]) {
    const z = sceneFrom(frame, variant),
      plan = await decide(z);
    assert.ok(plan);
    retainNativeJson(z.h.relayField);
    retainNativeJson(plan.line);
    first ??= plan;
    assert.equal(plan.cost, first.cost);
    if (index === 1) {
      for (const key of [
        'control',
        'secured',
        'outstanding',
        'pivot',
        'substitute',
        'boundary',
        'bridge',
        'releasedAt',
      ])
        assert.equal(plan.proof.use[key], z.cell(first.proof.use[key]));
      assert.equal(plan.proof.use.trial.site, z.cell(first.proof.use.trial.site));
    } else {
      const tasks = first.proof.branch.tasks.map((t) => z.cell(t.site));
      assert.deepEqual(new Set(plan.proof.branch.tasks.map((t) => t.site)), new Set(tasks));
      assert.equal(plan.line[0].action, z.action(first.line[0].action));
      assert.deepEqual(plan.line[0].projected, first.line[0].projected.map(z.cell));
    }
    const e = { variant, coût: plan.cost, premier: plan.line[0].action, questions: plan.proof.rules };
    if (index === 1) e.continuation = await testContinuation(plan, z);
    else e.affectations = plan.proof.branch.assignments;
    record.variantes.push(e);
  }
  for (const id of first.proof.rules) {
    const masked = await decide(sceneFrom(frame), id);
    assert.equal(masked, undefined, id);
    record.retraits.push(id);
  }
  const control = await decide(sceneFrom(frame), 'C02');
  assert.deepEqual(control.line, first.line);
  for (const key of Object.keys(changes(sceneFrom(frame)))) {
    const z = sceneFrom(frame);
    changes(z)[key]();
    assert.equal(await decide(z), undefined, key);
    record.prémisses.push(key);
  }
  if (!index) {
    const z = sceneFrom(frame);
    for (const t of z.scene.tiles.values()) t.preview = false;
    assert.equal(await decide(z), undefined);
    record.prémisses.push('projection visible');
  }
  audit.push(record);
  console.log(
    record.niveau,
    record.variantes.map((t) => t.coût + (t.continuation?.suite ?? 0)),
    record.retraits.length,
    record.prémisses.length,
  );
}
if (process.argv.includes('--collect')) save('contrastes', audit);
else assert.deepEqual(audit, read('contrastes'));
