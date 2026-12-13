// Le banc transforme uniquement l'interface publique. Aucune loi du jeu n'est modifiée.
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { créer, journal } from './pilote.mjs';
import { réviser } from './voix.mjs';
import { createSs15Backend } from '../../../../src/games/sinking-star-ss15.ts';
import { measureNativeObservation, publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
const hook = registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (url.endsWith('/sic/observed-actor-composition.ts')) {
      const point = 'let scene=decode(rows,shape,h);';
      assert.equal(String(r.source).split(point).length, 2);
      r.source = String(r.source).replace(point, point + 'return {scene,shape};');
    }
    return r;
  },
});
const { createObservedActorComposition } = await import('../../../../src/sic/observed-actor-composition.ts');
hook.deregister();
async function observer(b, rows, n, id) {
  const frame_hash = await publicFrameHash(rows);
  return measureNativeObservation(
    {
      frame_rows: rows,
      frame_hash,
      level: b.level,
      levels_completed: b.levelsCompleted,
      state: b.state,
      palette: b.palette,
      available_action_refs: b.availableActionIds.map((n) => 'ACTION' + n),
    },
    n,
    id,
  );
}
async function variante(nom, h, v, coin, décalage, interfaceJeu) {
  const game = createSs15Backend(),
    trace = journal(),
    agent = créer('complet', trace);
  let b = game.dispatch({ type: 'load', code: 'SS15', level: 1 });
  const o = await observer(b, b.frame, 1, 'initial');
  const { scene, shape } = await createObservedActorComposition().propose(o, b.frame, {}, 240);
  const X = (x) => (h ? b.frame[0].length - 1 - x : x),
    Y = (y) => (v ? b.frame.length - 1 - y : y);
  function transformer() {
    const { pitch, phase, mask } = shape;
    const vue = b.frame.map((row) => [...row]);
    for (let y = phase[1]; y + pitch <= vue.length; y += pitch)
      for (let x = phase[0]; x + pitch <= vue[0].length; x += pitch) {
        const lit = (k) => b.frame[y + Math.floor(k / pitch)][x + (k % pitch)];
        // Permutation des pixels dans toutes les cellules, objets et fonds compris.
        for (const [u, w] of [
          [3, coin],
          [5, 8 - coin],
        ]) {
          vue[y + Math.floor(u / pitch)][x + (u % pitch)] = lit(w);
          vue[y + Math.floor(w / pitch)][x + (w % pitch)] = lit(u);
        }
      }
    return vue.map((row, y) => row.map((_, x) => (vue[Y(y)][X(x)] + décalage) % b.palette.length));
  }
  let rows = transformer(),
    avant = await observer(b, rows, 1, nom);
  const lecture = await createObservedActorComposition().propose(avant, rows, {}, 240);
  assert.ok(lecture?.scene);
  assert.notDeepEqual(lecture.shape.mask, shape.mask);
  agent.init(lecture.scene, lecture.shape, avant, rows);
  const gestes = [];
  while (gestes.length < 240 && agent.actif) {
    const proposition = agent.prochain(avant, rows, 240 - gestes.length);
    if (!proposition) break;
    for (const step of proposition.steps) {
      assert.ok(agent.garde(step, rows));
      const data = {};
      if (step.cible) {
        const [x, y] = step.cible.split(',').map(Number),
          { phase, pitch } = lecture.shape;
        data.x = X(phase[0] + pitch * x + (pitch - 1) / 2);
        data.y = Y(phase[1] + pitch * y + (pitch - 1) / 2);
      }
      const actionId = step.cible ? 6 : interfaceJeu[step.commande];
      b = game.dispatch({ type: 'action', actionId, data });
      rows = transformer();
      const après = await observer(b, rows, gestes.length + 2, nom);
      const verdict = agent.après(step, rows, après, avant);
      agent.enregistrer(step, rows, après, avant);
      gestes.push({ actionId, data, hash: après.frame_hash, verdict: verdict.reason });
      avant = après;
      if (verdict.seal_prefix) break;
    }
  }
  return {
    nom,
    masque: lecture.shape.mask,
    décalage,
    h,
    v,
    interfaceJeu,
    crédit: b.levelsCompleted,
    gestes: gestes.length,
    réorientations: trace.retours.filter((r) => r.réorientation).length,
    preuves: trace.retours
      .filter((r) => r.step.contraste)
      .map((r) => ({ retour: r.retour, retenus: r.avis?.retenus })),
    tickets: gestes,
  };
}
const cas = [
  await variante('horizontal', true, false, 0, 3, [1, 2, 4, 3, 5]),
  await variante('vertical', false, true, 2, 5, [1, 2, 3, 4, 5]),
];
const hypothèses = { liaison: 'mouvement', indépendant: 'immobile' };
const ambigu = réviser(hypothèses, undefined, 'a', 'b');
assert.deepEqual(ambigu.suspendus, Object.keys(hypothèses));
const contredit = réviser(hypothèses, 'immobile', 'a', 'b');
assert.deepEqual(contredit.retenus, ['indépendant']);
const nonDiscriminant = réviser({ a: 'même', b: 'même' }, 'même', 'a', 'b');
assert.equal(nonDiscriminant.retenus.length, 2);
console.log(JSON.stringify({ cas, ambigu, contredit, nonDiscriminant }, null, 2));
