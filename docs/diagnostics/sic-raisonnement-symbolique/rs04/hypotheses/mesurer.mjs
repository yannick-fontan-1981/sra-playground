// Contrôle des crédits, des retours physiques et du préfixe protégé.
// Les coordonnées de diagnostic sont reconstruites depuis les faits observés.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { createSs11Backend } from '../../../../../src/games/sinking-star-ss11.ts';
import { publicFrameHash } from '../../../../../src/logos-engine/v6-native-observer.ts';
import { checkRun } from '../../../../../scripts/verify-sic-continuity.mjs';
const dir = process.argv[2];
const json = (f) => JSON.parse(readFileSync(dir + '/' + f, 'utf8'));
const vue = (ref) => ref.split(':frame:').at(-1);
const calcul = (tickets) =>
  createHash('sha256')
    .update(
      JSON.stringify(
        tickets.map((t) => [
          t.level,
          t.action,
          t.data,
          t.resets,
          t.actionIndex,
          vue(t.outcome.observation_ref),
          t.outcome.matched,
        ]),
      ),
    )
    .digest('hex');
export async function rejouer(run) {
  const jeu = createSs11Backend();
  let screen = jeu.dispatch({ type: 'load', code: 'SS11', level: 1 }),
    position = 0,
    local = 0;
  const images = [];
  async function ajouter(t) {
    const hash = await publicFrameHash(screen.frame);
    if (t) assert.equal(hash, vue(t.outcome.observation_ref), 'retour ' + position);
    images.push({
      n: position,
      local,
      level: t?.level ?? screen.level,
      credits: screen.levelsCompleted,
      action: t ? t.action + (t.data?.x !== undefined ? ' (' + t.data.x + ', ' + t.data.y + ')' : '') : 'Entrée',
      ok: t?.outcome.matched,
      hash,
      pixels: screen.frame
        .flat()
        .map((v) => v.toString(16))
        .join(''),
    });
  }
  await ajouter();
  for (const t of run.executedTickets) {
    assert.equal(t.resets, 0);
    assert.equal(screen.level, t.level);
    local++;
    position++;
    screen = jeu.dispatch({ type: 'action', actionId: Number(t.action.slice(6)), data: t.data });
    await ajouter(t);
    if (screen.levelsCompleted === t.level && t.level < run.finish) {
      local = 0;
      await ajouter();
    }
  }
  assert.equal(screen.levelsCompleted, run.finish);
  assert.equal(screen.level, run.finish);
  assert.equal(screen.state, 'WIN');
  return { images, palette: screen.palette.map((v) => v.toUpperCase()) };
}
export async function contrôler() {
  const résultats = [];
  let initial;
  for (const mode of ['base', 'complet', 'sans-sonde', 'pair-prioritaire', 'sans-retour']) {
    const f = 'f-' + mode + '.jsonl',
      run = json(f),
      ts = run.executedTickets;

    const avant = ts.filter((t) => t.level < 8),
      fin = ts.slice(avant.length),
      cinq = avant.filter((t) => t.level <= 5);
    const préfixe = {
      ...run,
      levels: run.levels.slice(0, 5),
      finish: 5,
      executedTickets: cinq,
      sic: cinq.length,
      issued: cinq.length,
      resets: 0,
    };
    assert.equal(checkRun(préfixe).at(-1).continued, 27);
    assert.equal(avant.length, 258);
    assert.ok(avant.every((t) => !t.resets));
    assert.deepEqual(
      avant.filter((t) => !t.outcome.matched).map((t) => t.decisionRevision),
      [14],
    );
    assert.equal(avant.filter((t) => t.level === 6 && t.actionIndex).length, 21);
    assert.equal(run.start, 1);
    assert.equal(run.initialCompleted, 0);
    assert.equal(run.cap, 240);
    assert.equal(run.issued, ts.length);
    initial ??= calcul(avant);
    assert.equal(calcul(avant), initial);
    const ok = run.levels.at(-1).won;
    const trace = mode === 'base' ? null : json(f + '.questions.json');
    const résultat = {
      mode,
      crédit: ok,
      gestes: run.levels.map((l) => l.actions),
      cumul: ts.length,
      reprises: run.resets,
      préfixe: initial,
      empreinte: calcul(fin),
      entrée: vue(fin[0].planId),
      premier: fin[0].action,
      continus: fin.filter((t) => t.actionIndex).length,
      sélections: fin.filter((t) => t.action === 'ACTION6').length,
      écarts: fin.filter((t) => !t.outcome.matched).length,
      recherches: trace?.extractions,
      sortie: vue(fin.at(-1).outcome.observation_ref),
    };
    résultats.push(résultat);

    assert.equal(avant.filter((t) => t.level === 7 && t.actionIndex).length, 29);
    if (!ok) {
      assert.equal(fin.length, 240);
      continue;
    }
    assert.equal(trace.gestes, fin.length);
    assert.equal(trace.preuve.source, fin[0].planId.slice('sic-plan:'.length));
    let n = 0,
      modèles = trace.modèles;
    résultat.tests = [];
    let ref = trace.preuve.source;
    for (const q of trace.questions) {
      assert.equal(q.source, ref);
      assert.ok(fin[n].actorPlan.evidence.includes(ref));
      n += q.choix.coût;
      const t = fin[n - 1];
      assert.equal(t.action, q.choix.action);
      ref = t.outcome.observation_ref;
      assert.equal(q.résultat.retour, ref);
      assert.ok(q.résultat.échange && q.résultat.restants.length < modèles.length);
      assert.equal(q.choix.gain, q.liens.length);
      assert.equal(q.choix.gain, q.choix.oui.length * q.choix.non.length);
      if (mode !== 'pair-prioritaire')
        assert.equal(q.choix.gain / q.choix.coût, Math.max(...q.candidats.map((c) => c.gain / c.coût)));
      modèles = q.résultat.restants;
      résultat.tests.push({ geste: n, reste: modèles.length, image: vue(ref) });
    }
    if (mode !== 'sans-sonde')
      assert.deepEqual(
        modèles.map((h) => h.id),
        ['rayon+pair'],
      );
    assert.equal(trace.décision, ref);
    assert.ok(fin[n].actorPlan.evidence.includes(ref));
    assert.equal(trace.coûtTests, n);
    assert.ok(run.resets === 0);
    for (const [i, t] of fin.entries()) {
      assert.ok(t.outcome.matched && t.outcomeCount === 1 && t.actionIndex < 16);
      if (t.actionIndex) {
        assert.equal(t.planId, fin[i - 1].planId);
        assert.equal(t.actionIndex, fin[i - 1].actionIndex + 1);
      }
    }
    assert.equal(fin.at(-1).outcome.reason, 'official_boundary');
    const preuves = (résultat.preuves = {});
    for (const k of ['échange', 'sol', 'acteurs']) {
      const r = trace.preuve[k];
      assert.ok(fin[0].actorPlan.evidence.includes(r) && avant.some((t) => t.outcome.observation_ref === r));
      preuves[k] = r.slice(r.indexOf('epoch:'));
    }
    const { images, palette } = await rejouer(run);

    résultat.état = 'WIN';
    résultat.transitions = [];
    const v = images.filter((im) => im.level === 8);
    const centre = (im, c) => im.pixels[(3 + (c >> 6) * 3) * 64 + 3 + (c % 64) * 3];
    for (const [i, q] of trace.questions.entries()) {
      const { origine, cible } = q.choix;
      const k = résultat.tests[i].geste;
      assert.equal(centre(v[k - 1], origine), centre(v[k], cible));
      assert.equal(centre(v[k - 1], cible), centre(v[k], origine));
    }
    for (const site of [trace.retenu.site, trace.retenu.pont]) {
      const pixels = json(f + '.8.json')
        .transfer.support.pattern.map((c) => palette.indexOf(c).toString(16))
        .join('');
      const appui = v.findIndex((im) => {
        const x = 2 + (site % 64) * 3,
          y = 2 + (site >> 6) * 3;
        return (
          Array.from({ length: 9 }, (_, i) => im.pixels[(y + Math.floor(i / 3)) * 64 + x + (i % 3)]).join('') ===
          pixels
        );
      });
      assert.ok(appui > 0);
      résultat.transitions.push(appui);
    }
    if (mode === 'complet' && process.argv[3])
      writeFileSync(process.argv[3], JSON.stringify(préfixe) + '\n', { flag: 'wx' });
  }
  console.log(JSON.stringify(résultats, null, 2));
}
if (process.argv[1]?.endsWith('mesurer.mjs')) await contrôler();
