import assert from 'node:assert/strict';
import { read, save } from './source.mjs';
import { x } from '../rs09d/lecteur.mjs';
const { readSignal, receiveSignal, continueSignal } = await import(
  '../../../../src/sic/relay-coincidence.ts'
);
import { entry } from './presentation.mjs';
async function prepare(c, omit) {
  globalThis.withdrawRule = omit;
  try {
    return await x.prepareSharedMark(c.scene, c.shape, c.h, c.o, c.rows, c.remaining);
  } finally {
    delete globalThis.withdrawRule;
  }
}
export async function inspect(v, omit) {
  const c = entry(v);
  const { test: h, decoded: s, bound: shape } = await prepare(c, omit);
  const f = h.relayField,
    j = f.requirements;
  const offer = await x.relayOffer(s, h, c.o, c.remaining);
  const initial = x.relayPose(s, h);
  const base = {
    floor: new Set(f.floor),
    water: new Set(f.water),
    goals: f.goals,
    arms: f.arms,
    controls: [],
    capacity: [],
    gates: [],
    plate: null,
    trigger: '',
    nearestReflection: true,
  };
  const { signal } = j,
    changed = signal.initial.map((n, i) => (i === Math.floor(signal.initial.length / 2) ? n : signal.rim));
  const instructions = [],
    decisions = [],
    questions = [];
  const first = shape.inks.indexOf(s.active.ink);
  let n = 0,
    active = first,
    pose = initial,
    missingTest = false;
  const walk = (line) => {
    for (const step of line) {
      assert.deepEqual(step.before, pose);
      n += 1 + Number(step.actor !== active);
      active = step.actor;
      instructions.push([active, step.action]);
      const z = step.after,
        targets = signal.sites.every((p) => z.loads.includes(p) || z.actors.includes(p));
      const out = z.actors.includes(signal.output) ? undefined : targets ? changed : signal.initial;
      const take = (reason, p, after = 'after/' + n) =>
        receiveSignal(reason, step, p, 'before/' + n, after, step.after);
      if (targets && !j.changed) {
        const absent = structuredClone(j),
          still = structuredClone(j);
        assert.equal(take(absent, undefined), false);
        assert.equal(absent.revision.remaining.length, 2);
        assert.equal(take(still, signal.initial), false);
        assert.deepEqual(still.revision.remaining, ['unchanged']);
        assert.equal(take(structuredClone(j), out, 'before/' + n), false);
        assert.equal(take(structuredClone(j), out, j.source), false);
        missingTest = true;
      }
      assert.equal(take(j, out), true);
      pose = z;
    }
  };
  walk(h.relay);
  assert.ok(missingTest && j.changed && j.held);
  assert.equal(j.remainingTables, 4);
  const more = (state, reason = j) =>
    continueSignal(reason, base, state, active, 'after/' + n, c.remaining - n);
  assert.equal(await more({ ...pose, loads: pose.loads.slice(1) }), undefined);
  assert.equal(await more(pose, { ...j, held: undefined }), undefined);
  assert.equal(await more(pose, { ...j, operator: { ...j.operator, trigger: '' } }), undefined);
  for (const id of ['C28', 'C14']) {
    globalThis.withdrawRule = id;
    assert.equal(await more(pose), undefined);
    delete globalThis.withdrawRule;
    const result = await more(pose);
    assert.equal(result.question.id, id);
    questions.push(id);
    decisions.push(n);
    walk(result.route);
  }
  assert.ok(f.goals.every((g) => pose.actors.includes(g)));
  assert.equal(new Set(j.crossings.map((t) => t.actor)).size, shape.inks.length);
  return {
    v,
    single: c.shape.inks.length,
    actors: shape.inks.length,
    signal,
    rules: j.rules,
    replacements: j.replacements,
    choices: j.choices,
    revision: j.revision,
    cost: n,
    first: offer.steps[0].action,
    tests: j.tests,
    decisions,
    questions,
    changes: j.observations,
    remaining: j.remainingTables,
    crossings: j.crossings,
    instructions,
  };
}
if (import.meta.main) {
  const withheld = [];
  for (const id of ['C13', 'C20', 'C23', 'C24']) {
    const ctx = entry();
    assert.equal(await prepare(ctx, id), undefined, id);
    withheld.push(id);
  }
  const changes = {
    missingRole: ({ h }) => (h.transfer.motionRoles.members[0].proofs = []),
    roster: ({ h }) => delete h.transfer.verifiedRoster,
    target: ({ h }) => (h.transfer.goalColor = '?'),
    trigger: ({ h }) => delete h.transfer.triggerEvidence,
    interface: ({ h }) => (h.transfer.motionRoles.commands = '?'),
    direction: ({ h }) => (h.transfer.motionRoles.directions[1] = h.transfer.motionRoles.directions[0]),
    wrongCargo: ({ h }) => (h.transfer.motionRoles.pattern = '?'),
    absent: ({ scene }) => {
      for (const [k, t] of scene.tiles) if (t.plate) scene.tiles.delete(k);
    },
    budget: (c) => (c.remaining = 5),
  };
  for (const [name, change] of Object.entries(changes)) {
    const c = entry();
    change(c);
    assert.equal(await prepare(c), undefined, name);
    withheld.push(name);
  }
  const original = await inspect(0);
  const variants = [];
  for (const v of [1, 2]) {
    const c = entry(v),
      r = await inspect(v);
    assert.deepEqual(
      r.signal.sites,
      original.signal.sites.map(c.cell).sort((a, b) => a - b),
    );
    assert.equal(r.signal.output, c.cell(original.signal.output));
    assert.equal(r.cost, original.cost);
    variants.push({
      ...r,
      equivalent:
        JSON.stringify(r.instructions) ===
        JSON.stringify(original.instructions.map(([i, a]) => [i, c.action(a)])),
    });
  }
  const duplicate = entry();
  const symbol = duplicate.scene.tiles.get(x.decodeCell(original.signal.output));
  duplicate.scene.tiles.set('other', structuredClone(symbol));
  assert.equal(await prepare(duplicate), undefined);
  withheld.push('ambiguousOutput');
  if (process.argv.includes('--save')) save('variantes', { original, variants, withheld });
  console.log(
    original.cost,
    variants.map((r) => [r.cost, r.equivalent]),
    withheld.length,
  );
}
