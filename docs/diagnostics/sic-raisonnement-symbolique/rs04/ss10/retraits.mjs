// Contre-épreuves du choix à la première vue. Ce test s'arrête avant exécution.
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { createSs10Backend } from '../../../../../src/games/sinking-star-ss10.ts';
import { measureNativeObservation, publicFrameHash } from '../../../../../src/logos-engine/v6-native-observer.ts';
import { choisir } from './hypotheses.mjs';
import { raccorder } from './construction.mjs';

const { transfer, source } = JSON.parse(readFileSync(process.argv[2]));
const screen = createSs10Backend().dispatch({ type: 'load', code: 'SS10', level: 8 });
const rows = screen.frame,
  hash = await publicFrameHash(rows);
assert.ok(source.endsWith(':frame:' + hash));
const o = await measureNativeObservation(
  {
    frame_rows: rows,
    frame_hash: hash,
    level: 8,
    levels_completed: 7,
    state: 'NOT_FINISHED',
    palette: screen.palette.map((v) => v.toUpperCase()),
    available_action_refs: transfer.interface.split(','),
  },
  1,
  'retraits',
);
let scène;
const hook = registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    function edit(a, b) {
      assert.equal(String(r.source).split(a).length, 2);
      r.source = String(r.source).replace(a, b);
    }
    if (url.endsWith('/sic/observed-actor-composition.ts')) {
      raccorder(edit, 'complet', () => {});
      edit('globalThis.construction({', 'globalThis.intercepter({');
    }
    if (url.endsWith('/hypotheses.mjs?geometrie')) {
      edit(
        'const essayer = (liste, attentes) => {',
        'const essayer = () => true; const inutilisé = (liste, attentes) => {',
      );
      edit('const choix = avis.propose.keep.map((k) => tests[k]);', 'const choix = tests.filter(Boolean);');
      edit('const avis = review({', 'const avis = {}; const sansAvis = false && review({');
    }
    return r;
  },
});
try {
  const { createObservedActorComposition } = await import('../../../../../src/sic/observed-actor-composition.ts');
  // Le décodeur est le même. Le test s'arrête avant la recherche physique.
  globalThis.intercepter = ({ scene, shape, memory, o, encode, toAxis }) => {
    const floor = new Set(),
      water = new Set(),
      loads = [];
    const medium = o.palette.indexOf(memory.support.medium),
      glyph = memory.support.subject.map((c) => o.palette.indexOf(c)).join();
    for (const [c, t] of scene.tiles) {
      if (t.uniform && t.pixels[0] === shape.backing) continue;
      if (t.uniform && t.pixels[0] === medium) {
        water.add(encode(c));
        continue;
      }
      floor.add(encode(c));
      if (t.pixels.join() === glyph) loads.push(encode(c));
    }
    const actors = scene.actors
      .slice()
      .sort(
        (a, b) =>
          Number(!!memory.roles[o.palette[b.ink]].verifiedPush) -
          Number(!!memory.roles[o.palette[a.ink]].verifiedPush),
      )
      .map((a) => encode(a.cell));
    scène = [
      { floor, water, goals: scene.goals.map(encode) },
      { actors, loads },
    ];
  };
  const family = createObservedActorComposition();
  family.restore({ transfer });
  await family.propose(o, rows, {}, 160);
  const preuve = {
    source,
    effet: transfer.support.evidence,
    poussée: Object.values(transfer.roles).find((r) => r.verifiedPush).verifiedPush,
    traction: Object.values(transfer.roles).find((r) => r.pull).pull,
  };
  const t = { ...preuve },
    ordre = choisir(...scène, t);
  assert.ok(ordre && t.avis.propose.keep.length === 1);
  for (const omettre of ['mesuré', 'transformation', 'produit', 'requiert', 'manque']) {
    assert.equal(choisir(...scène, { ...preuve }, { omettre }), undefined);
  }
  for (const role of ['effet', 'poussée', 'traction'])
    assert.equal(choisir(...scène, { ...preuve, [role]: undefined }), undefined);
  const h = t.règles.find((h) => h.id === 'C28' && h.roles.X === 'sol@' + ordre[0]);
  const opposition = { cle: h.cle, instant: 1, ref: 'objection simulée' };
  assert.equal(choisir(...scène, { ...preuve }, { memoire: [opposition] }), undefined);
  assert.deepEqual(choisir(...scène, { ...preuve }, { memoire: [{ ...opposition, instant: 2 }] }), ordre);
  const témoin = await import('./hypotheses.mjs?geometrie');
  const sans = { ...preuve };
  assert.deepEqual(témoin.choisir(...scène, sans), ordre);
  assert.equal(sans.règles.length, 0);
  assert.deepEqual(sans.avis, {});
  console.log({
    hash,
    ordre,
    indicesRetirés: 5,
    preuvesRetirées: 3,
    objection: true,
    équivalenceGéométrique: true,
  });
} finally {
  hook.deregister();
  delete globalThis.intercepter;
  delete globalThis.construction;
}
