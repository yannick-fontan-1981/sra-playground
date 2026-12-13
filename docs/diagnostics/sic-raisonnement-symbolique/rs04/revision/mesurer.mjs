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
    if (screen.levelsCompleted === t.level && screen.level <= run.finish) {
      local = 0;
      await ajouter();
    }
  }
  assert.equal(screen.levelsCompleted, run.finish);
  assert.equal(screen.level, run.finish + 1);
  return { images, palette: screen.palette.map((v) => v.toUpperCase()) };
}
export async function contrôler() {
  const résultats = [];
  let initial, sonde, solution;
  for (const mode of ['base', 'complet', 'libre', 'sans-révision', 'sans-réaffectation']) {
    const f = mode === 'base' ? 'e-base.jsonl' : 'e-v2-' + mode + '.jsonl',
      run = json(f),
      ts = run.executedTickets;

    const avant = ts.filter((t) => t.level < 7),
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
    assert.equal(avant.length, 214);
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
    const trace = mode === 'base' ? null : json(f + '.revision.json');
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

    if (trace) {
      assert.equal(trace.source, fin[0].planId.slice('sic-plan:'.length));
      assert.equal(trace.après.source, fin[trace.sonde - 1].outcome.observation_ref);
      sonde ??= calcul(fin.slice(0, trace.sonde));
      assert.equal(calcul(fin.slice(0, trace.sonde)), sonde);
      résultat.comparaison = {
        sonde: trace.sonde,
        empreinte: sonde,
        après: trace.après.journal,
        actionSuivante: fin[trace.sonde].action,
      };
    }
    if (!ok) {
      assert.equal(fin.length, 240);
      continue;
    }
    solution ??= calcul(fin);
    assert.equal(trace.gestes, fin.length);
    for (const [i, t] of fin.entries()) {
      assert.ok(t.outcome.matched && t.outcomeCount === 1 && t.actionIndex < 16);
      if (t.actionIndex) {
        assert.equal(t.planId, fin[i - 1].planId);
        assert.equal(t.actionIndex, fin[i - 1].actionIndex + 1);
      }
    }
    assert.equal(fin.at(-1).outcome.reason, 'official_boundary');
    const preuves = (résultat.preuves = {});
    for (const k of ['échange', 'liaison', 'sol', 'reflet', 'acteurs']) {
      const r = trace.preuve[k];
      assert.ok(fin[0].actorPlan.evidence.includes(r) && avant.some((t) => t.outcome.observation_ref === r));
      preuves[k] = r.slice(r.indexOf('epoch:'));
    }
    const { images, palette } = await rejouer(run);

    const { transfer } = json(f + '.7.json');
    const [pitch, mask] = JSON.parse(transfer.motif);
    const commande = Number(trace.avant.commande.split('@')[1]);
    const marque = transfer.support.pattern.map((c) => palette.indexOf(c).toString(16)).join('');
    const charge = Object.values(transfer.roles).find((r) => r.transpose).transpose.pattern;
    const visibles = images.filter((v) => v.level === 7 && v.credits === 6);
    function lire(im, c) {
      const x = 2 + pitch * (c % 64),
        y = 2 + pitch * (c >> 6);
      return Array.from(
        { length: pitch * pitch },
        (_, i) => im.pixels[(y + Math.floor(i / pitch)) * 64 + x + (i % pitch)],
      ).join('');
    }
    const tenue = (im) => mask.every((i) => lire(im, commande)[i] === charge[i].toString(16));
    const contact = visibles.findIndex(tenue);
    const perte = visibles.findIndex((im, i) => i > contact && !tenue(im));
    const appui = visibles.findIndex((im) => lire(im, trace.p.appui) === marque);
    const pont = visibles.findIndex((im) => lire(im, trace.p.pont) === marque);
    assert.ok(contact > 0 && contact < pont && pont < perte);
    assert.equal(pont, trace.sonde);
    assert.equal(perte, appui);
    assert.equal(visibles[perte].action, transfer.trigger);
    const états = trace.après.retrait.fermetures.map((c) => [0, contact, perte].map((i) => lire(visibles[i], c)));
    assert.ok(états.every(([a, b, c]) => a === c && b !== a));
    assert.ok(fin[trace.sonde].actorPlan.evidence.includes(trace.après.source));
    résultat.terrain = { contact, pont, perte, appui, états };
    if (mode === 'complet' && process.argv[3])
      writeFileSync(process.argv[3], JSON.stringify(préfixe) + '\n', { flag: 'wx' });
  }
  assert.ok(solution);
  console.log(JSON.stringify(résultats, null, 2));
}
if (process.argv[1]?.endsWith('mesurer.mjs')) await contrôler();
