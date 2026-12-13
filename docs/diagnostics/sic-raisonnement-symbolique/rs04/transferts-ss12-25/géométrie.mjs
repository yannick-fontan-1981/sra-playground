// Contrôle hors partie, sans émission de geste. On prête à l'adaptateur
// la mémoire de SS11 à l'entrée de L8 et on examine les seules grilles initiales.
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { reconnaître as lireF } from '../hypotheses/observer.mjs';
import { pistes } from '../hypotheses/relier.mjs';
import { reconnaître as lireD } from '../ss11/adaptateur.mjs';
import { relations } from '../revision/chercher.mjs';
import { measureNativeObservation, publicFrameHash } from '../../../../../src/logos-engine/v6-native-observer.ts';
const mémoire = JSON.parse(readFileSync(process.argv[2])).transfer;
const hook = registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (url.endsWith('/sic/observed-actor-composition.ts')) {
      const a = '      let scene=decode(rows,shape,h);';
      assert.equal(String(r.source).split(a).length, 2);
      r.source = String(r.source).replace(
        a,
        a +
          ' return scene?globalThis.sonder({scene,shape,memory:h.transfer,o,encode,toAxis,reflectors:relayReflectors(scene)}):null;',
      );
    }
    return r;
  },
});
globalThis.sonder = (input) => {
  const { scene, reflectors, encode } = input;
  const d = lireD(input),
    e = lireD(input, true),
    f = lireF(input);
  return {
    mêmesCouleurs: mémoire.verifiedRoster.colors.every((c) =>
      scene.actors.some((a) => input.o.palette[a.ink] === c),
    ),
    acteurs: scene.actors.length,
    buts: scene.goals.length,
    commandes: scene.plates.length,
    miroirs: reflectors.length,
    admissibleD: !!d,
    admissibleE: !!e,
    admissibleF: !!f,
    pistesE: e
      ? relations(
          e.m,
          e.start,
          scene.plates.map(encode).filter((p) => p !== e.m.plate),
        ).length
      : 0,
    pistesF: f ? pistes(f.m, f.start).length : 0,
  };
};
const fiches = [];
try {
  const { createObservedActorComposition } = await import('../../../../../src/sic/observed-actor-composition.ts');
  for (let i = 11; i <= 25; i++) {
    const code = 'SS' + i;
    const modules = await import('../../../../../src/games/sinking-star-ss' + i + '.ts');
    const game = modules['createSs' + i + 'Backend']();
    for (let level = i === 11 ? 6 : 1; level <= 8; level++) {
      const start = game.dispatch({ type: 'load', code, level });
      assert.equal(start.level, level);
      const rows = start.frame;
      const hash = await publicFrameHash(rows);
      const packet = {
        frame_rows: rows,
        frame_hash: hash,
        level,
        levels_completed: 0,
        state: start.state,
        palette: start.palette.map((c) => c.toUpperCase()),
        available_action_refs: start.availableActionIds.map((n) => 'ACTION' + n),
      };
      const o = await measureNativeObservation(packet, 1, 'projection-' + code);
      const family = createObservedActorComposition();
      family.restore({ transfer: structuredClone(mémoire) });
      const résultat = await family.propose(o, rows, {}, 240);
      if (i === 11) assert.ok([résultat?.admissibleD, résultat?.pistesE, résultat?.pistesF][level - 6]);
      fiches.push({ code, level, hash, ...(résultat ?? { illisible: true }) });
    }
  }
  console.log(JSON.stringify(fiches));
} finally {
  hook.deregister();
  delete globalThis.sonder;
}
