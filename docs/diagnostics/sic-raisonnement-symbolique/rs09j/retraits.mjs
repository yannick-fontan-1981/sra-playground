import assert from 'node:assert/strict';
import { inspect } from '../rs09i/variantes.mjs';
import { entry } from '../rs09i/presentation.mjs';
import { x } from '../rs09d/lecteur.mjs';
import { save } from '../rs09i/source.mjs';
const { measureNativeObservation, publicFrameHash } = await import(
  '../../../../src/logos-engine/v6-native-observer.ts'
);
async function candidate(v, id) {
  const view = entry(v),
    { rows, o } = view;
  const obs = await measureNativeObservation(
    {
      frame_rows: rows,
      frame_hash: await publicFrameHash(rows),
      palette: o.palette,
      level: o.level_epoch,
      levels_completed: o.levels_completed,
      state: o.state,
      available_action_refs: o.available_action_refs,
    },
    o.revision,
    o.observation_ref.split(':epoch:')[0],
  );
  globalThis.injectTransfer = view.memory;
  const family = x.createObservedActorComposition();
  delete globalThis.injectTransfer;
  globalThis.withdrawRule = id;
  try {
    const p = await family.propose(obs, rows, {}, view.remaining);
    const admitted = !!p && family.before(p, 0, { frame_rows: rows }, obs).admitted;
    return { id, admitted, action: p?.actions[0], role: p?.offer.kind, rules: p?.phasePlan?.steps[0].rules };
  } finally {
    delete globalThis.withdrawRule;
  }
}
const trials = [];
for (const v of [0, 1, 2]) {
  const base = await inspect(v),
    without = await inspect(v, 'C19');
  assert.deepEqual(base.instructions, without.instructions);
  assert.deepEqual(base.choices, without.choices);
  assert.equal(base.cost, 38);
  assert.equal(base.cost, without.cost);
  assert.deepEqual(without.replacements, []);
  assert.deepEqual(
    base.replacements.map((t) => [t.receipt.active, t.receipt.maintained]),
    [
      [false, false],
      [true, true],
    ],
  );
  const choices = [];
  for (const id of [null, 'C19', 'C13', 'C20', 'C23', 'C24']) choices.push(await candidate(v, id));
  const [intact, cut, ...rivals] = choices;
  assert.ok(intact.admitted && cut.admitted);
  assert.ok(intact.rules.includes('C19') && !cut.rules.includes('C19'));
  assert.deepEqual(intact.action, cut.action);
  assert.equal(intact.role, cut.role);
  for (const alt of rivals) {
    assert.ok(alt.admitted);
    assert.notDeepEqual(alt.action, intact.action);
  }
  trials.push({ v, cost: base.cost, sameRoute: true, replacements: base.replacements, choices });
  console.log(
    v,
    choices.map((t) => [t.id, t.action.action_ref]),
    base.cost,
  );
}
save('../rs09j/retraits', trials);
