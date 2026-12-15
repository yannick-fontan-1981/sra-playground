// Rebuild a public planning view from the prior pilot's retained evidence.
// This stops before executing a command. It is not a run from L1.
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';
import {
  publicFrameHash,
  measureNativeObservation,
} from '../../../../src/logos-engine/v6-native-observer.ts';
import { brancher } from '../rs04/ss11/sondes.mjs';
import { reconnaître } from '../rs04/ss11/adaptateur.mjs';
import { arbitrer } from '../rs04/ss11/arbitrer.mjs';
const [code, file] = process.argv.slice(2);
assert.ok(['SS10', 'SS11'].includes(code));
const { transfer, source } = JSON.parse(readFileSync(file));
const level = code === 'SS10' ? 8 : 6;
const host = createGameDispatcher(async () => {
  throw Error('No remote');
});
const s = await host.dispatch({ type: 'load', code, level });
const rows = s.frame,
  hash = await publicFrameHash(rows);
assert.ok(source.endsWith(':frame:' + hash));
const o = await measureNativeObservation(
  {
    frame_rows: rows,
    frame_hash: hash,
    level,
    levels_completed: level - 1,
    state: s.state,
    palette: s.palette.map((c) => c.toUpperCase()),
    available_action_refs: transfer.interface.split(','),
  },
  1,
  'projection',
);
let scene;
const hook = registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    function edit(a, b) {
      const v = String(r.source);
      assert.equal(v.split(a).length, 2, a);
      r.source = v.replace(a, b);
    }
    if (code === 'SS11') brancher(url, edit);
    if (code === 'SS10' && url.endsWith('/ss10/construction.mjs'))
      edit(
        'const line = chercher(m, start, order, remaining, trace);',
        'return globalThis.captureView(m,start,order);',
      );
    if (url.endsWith('/sic/observed-actor-composition.ts')) raccorder(edit, 'complet', () => {});
    return r;
  },
});
const { raccorder } = await import('../rs04/ss10/construction.mjs');
globalThis.captureView = (m, start, order) => {
  scene = { m, start, order };
};
globalThis.arbitre = (input) => {
  const { m, start, preuve } = reconnaître(input);
  const { plans } = arbitrer(m, start, preuve);
  assert.ok(plans.length);
  scene = { m, start, plans };
};
try {
  const { createObservedActorComposition } = await import(
    '../../../../src/sic/observed-actor-composition.ts'
  );
  const family = createObservedActorComposition();
  family.restore({ transfer });
  await family.propose(o, rows, {}, code === 'SS10' ? 160 : 240);
  assert.ok(scene);
  console.log(
    JSON.stringify(
      { source, hash, ...scene },
      (_, v) => (v instanceof Set ? { set: [...v] } : v instanceof Map ? { map: [...v] } : v),
      null,
    ),
  );
} finally {
  hook.deregister();
}
