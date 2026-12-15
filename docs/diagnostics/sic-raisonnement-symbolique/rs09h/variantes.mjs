import assert from 'node:assert/strict';
import { read, save } from './source.mjs';
import { sceneFrom, decide, x } from '../rs09d/lecteur.mjs';
const { checkConstruction } = await import('../../../../src/sic/relay-construction.ts');
const { missingFloorForPair } = await import('../../../../src/sic/inner-voice-passage.ts');
const { relaySuffix } = await import('../../../../src/sic/relay-requirements.ts');
const { reachableDeposits, constructionOrders } = await import(
  '../../../../src/sic/relay-construction-order.ts'
);
const frame = read('entree');
const entry = (variant = 0) =>
  sceneFrom(frame, variant, ({ memory, stamp, glyph, color, transform, action }) => {
    const direction = (d) => {
      const [a, b] = transform(0, 0);
      const [p, q] = transform(...d.axis);
      return { action: action(d.action), axis: [p - a, q - b], evidence: stamp(d.evidence) };
    };
    for (const d of memory.directions) d.axis = direction(d).axis;
    for (const r of Object.values(memory.roles)) {
      if (r.controls) r.controls = r.controls.map(direction);
      if (r.verifiedPush) r.verifiedPush = stamp(r.verifiedPush);
      if (r.pull) r.pull = stamp(r.pull);
      if (r.effects)
        r.effects = Object.fromEntries(
          Object.entries(r.effects).map(([k, v]) => [k.startsWith('ACTION') ? action(k) : k, stamp(v)]),
        );
    }
    memory.support.subject = glyph(memory.support.subject).map(color);
  });
const prepare = (ctx, omit) => decide(ctx, omit, x.prepareSeparatedAccess);
function inspect(plan, ctx) {
  assert.ok(plan);
  const { proof, line, cost } = plan,
    f = ctx.h.relayField;
  const { steps, projected, visited, alternatives, tried, partial, receipts } = proof.construction;
  assert.equal(cost, proof.gestures);
  assert.equal(receipts.length, 0);
  assert.ok(f.goals.every((g) => line.at(-1).after.actors.includes(g)));
  const seen = structuredClone(proof);
  const effects = [];
  let n = 0,
    active = ctx.shape.inks.indexOf(ctx.scene.active.ink);
  for (const t of line) {
    n += 1 + Number(t.actor !== active);
    active = t.actor;
    const test = (state, b = 'b/' + n, a = 'a/' + n) =>
      checkConstruction(structuredClone(seen), t, state, b, a);
    if (t.after.supports.length > t.before.supports.length) {
      assert.equal(test(t.before), false);
      assert.equal(test({ ...t.after, loads: t.before.loads }), false);
      assert.equal(test({ ...t.after, supports: [-1, ...t.before.supports] }), false);
      assert.equal(test(t.after, 'old', 'old'), false);
      assert.equal(test(undefined), false);
      effects.push(n);
    }
    assert.equal(checkConstruction(seen, t, t.after, 'b/' + n, 'a/' + n), true);
  }
  assert.equal(seen.construction.receipts.length, steps.length);
  return {
    cost,
    deposits: steps.map((s) => s.site),
    effects,
    visited,
    alternatives,
    tried,
    partial,
    expanded: proof.expanded,
    projected,
    selected: cost - line.length,
    actions: line.map((t) => [t.actor, t.action]),
  };
}

const original = entry(),
  plan = await prepare(original),
  base = inspect(plan, original);
const variants = [];
for (const v of [1, 2]) {
  const ctx = entry(v),
    alt = inspect(await prepare(ctx), ctx);
  assert.deepEqual(alt.deposits, base.deposits.map(ctx.cell));
  const mapped = base.actions.map(([i, a]) => [i, ctx.action(a)]);
  variants.push({
    ...alt,
    equivalent:
      mapped.every(([i, a], j) => alt.actions[j]?.[0] === i && alt.actions[j][1] === a) &&
      mapped.length === alt.actions.length,
  });
}

const withheld = [];
for (const id of ['C04', 'C21', 'C28']) {
  const s = entry();
  assert.equal(await prepare(s, id), undefined);
  withheld.push(id);
}
for (const [label, modify] of Object.entries({
  medium: ({ memory: m }) => (m.support.medium = '?'),
  imprint: ({ memory: m }) => m.support.pattern.pop(),
  source: ({ memory: m }) => delete m.support.evidence,
  load: ({ memory: m }) => (m.support.subject[0] = '?'),
  roster: ({ memory: m }) => delete m.verifiedRoster,
  target: ({ memory: m }) => (m.goalColor = '?'),
  push: ({ h, shape }) => delete h.roles[shape.inks[0]].verifiedPush,
  pull: ({ h, shape }) => delete h.roles[shape.inks[1]].pull,
  ambiguous: ({ h, shape }) => (h.roles[shape.inks[0]].pull = 'other'),
  direction: ({ h, shape }) => (h.roles[shape.inks[0]].controls[0].evidence = ''),
  budget: (c) => (c.remaining = 150),
})) {
  const c = entry();
  modify(c);
  assert.equal(await prepare(c), undefined, label);
  withheld.push(label);
}

const f = original.h.relayField,
  s = plan.line[0].before;
const m = {
  floor: new Set(f.floor),
  water: new Set(f.water),
  goals: f.goals,
  arms: [],
  gates: [],
  plate: null,
  trigger: '',
  activeActor: original.shape.inks.indexOf(original.scene.active.ink),
  allowIntermediatePeerPush: true,
  controls: original.shape.inks.map((i) =>
    [1, -1, 64, -64].map((axis) => {
      const dir = original.h.roles[i].controls.find((d) => d.axis[0] + 64 * d.axis[1] === axis);
      return { axis, action: dir.action };
    }),
  ),
  capacity: original.shape.inks.map((i) => (original.h.roles[i].verifiedPush ? s.loads.length + 1 : 0)),
  pull: original.shape.inks.map((i) => !!original.h.roles[i].pull),
};
const builder = m.capacity.findIndex((n) => n > 0);
const origin = s.actors[builder],
  proof = plan.proof.construction.proof;
const relaxations = [];
const stages = base.deposits;
for (const [i, site] of stages.entries()) {
  const removed = new Set(m.water);
  removed.delete(site);
  const test = await constructionOrders({ ...m, water: removed }, s, proof);
  const grounds = new Set([...m.floor, ...stages.slice(0, i)]);
  const offers = reachableDeposits(m, s.loads, grounds, origin);
  const before = missingFloorForPair(grounds, m.water, origin, m.goals);
  grounds.add(site);
  const after = missingFloorForPair(grounds, m.water, origin, m.goals);
  const next = stages[i + 1];
  const newlyReachable =
    next !== undefined && !offers.has(next) && reachableDeposits(m, s.loads, grounds, origin).has(next);
  relaxations.push({
    site,
    before,
    after,
    options: offers.size,
    next: next ?? null,
    newlyReachable,
    without: { alternatives: test.proposals.length, visited: test.visited, truncated: test.truncated },
  });
}
const cache = new Map();
const byWalk = await relaySuffix(m, s, frame.remaining, {
  rank: (z) => {
    const key = z.supports.join(',');
    if (!cache.has(key))
      cache.set(key, missingFloorForPair(new Set([...m.floor, ...z.supports]), m.water, origin, m.goals));
    return cache.get(key);
  },
  nodes: 24000,
  width: 128,
});
const { path, ...control } = byWalk;
save('variantes', { base, variants, withheld, relaxations, control });
console.log(
  base.cost,
  variants.map((t) => [t.cost, t.equivalent]),
  withheld.length,
  relaxations.map((t) => [t.before, t.after, t.newlyReachable, t.without.alternatives]),
  control,
);
