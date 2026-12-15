import assert from 'node:assert/strict';
import { entry } from './presentation.mjs';
import { x } from '../rs09d/lecteur.mjs';
import { save } from './source.mjs';
const { measureNativeObservation, publicFrameHash } = await import(
  '../../../../src/logos-engine/v6-native-observer.ts'
);
const decisions = [];
for (const v of [0, 1, 2]) {
  const view = entry(v);
  const { rows, o } = view;
  const stamp = o.observation_ref.split(':epoch:')[0];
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
    stamp,
  );
  for (const rule of [null, 'C13', 'C20', 'C23', 'C24']) {
    globalThis.injectTransfer = view.memory;
    const family = x.createObservedActorComposition();
    delete globalThis.injectTransfer;
    globalThis.withdrawRule = rule;
    try {
      const p = await family.propose(obs, rows, {}, view.remaining);
      const legal = !!p && family.before(p, 0, { frame_rows: rows }, obs).admitted;
      decisions.push({
        v,
        rule,
        ref: obs.observation_ref,
        legal,
        action: p?.steps[0]?.action ?? null,
        offer: p?.offer.kind ?? null,
      });
    } finally {
      delete globalThis.withdrawRule;
    }
  }
  const pool = decisions.filter((c) => c.v === v);
  assert.ok(pool[0].legal && pool[0].action.action_ref === 'ACTION6');
  console.log(
    v,
    pool.map((s) => [s.rule, s.legal, s.action?.action_ref, s.offer]),
  );
}
save('retraits', decisions);
