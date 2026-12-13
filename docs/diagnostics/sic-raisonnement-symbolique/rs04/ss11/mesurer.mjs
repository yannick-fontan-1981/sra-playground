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
  let initial, échec;
  for (const mode of ['base', 'neutre', 'isolé', 'complet']) {
    const f = 'd-' + mode + '.jsonl',
      run = json(f),
      ts = run.executedTickets;
    const avant = ts.filter((t) => t.level < 6),
      fin = ts.slice(avant.length);
    const préfixe = {
      ...run,
      levels: run.levels.slice(0, 5),
      finish: 5,
      executedTickets: avant,
      sic: avant.length,
      issued: avant.length,
      resets: 0,
    };
    const contrat = checkRun(préfixe);
    assert.equal(contrat.at(-1).continued, 27);
    assert.equal(avant.length, 180);
    assert.equal(run.start, 1);
    assert.equal(run.initialCompleted, 0);
    assert.equal(run.cap, 240);
    assert.equal(run.issued, ts.length);
    initial ??= calcul(avant);
    assert.equal(calcul(avant), initial);
    const ok = run.levels.at(-1).won;
    const traces = mode === 'base' ? [] : json(f + '.arbitrage.json');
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
      recherches: traces.map((t) => t.extractions),
      sortie: vue(fin.at(-1).outcome.observation_ref),
    };
    résultats.push(résultat);
    assert.equal(ok, ['complet', 'isolé'].includes(mode));
    if (!ok) {
      assert.equal(fin.length, 240);
      échec ??= calcul(fin);
      assert.equal(calcul(fin), échec);
      continue;
    }
    const [trace] = traces;
    assert.equal(trace.gestes, fin.length);
    assert.equal(trace.source, fin[0].planId.slice('sic-plan:'.length));
    assert.equal(traces.length, 1);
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
    const { transfer } = json(f + '.6.json');
    const [pitch, mask] = JSON.parse(transfer.motif);
    const [commande, porte] = trace.règles
      .find((x) => x.type === 'C08')
      .prémisses.slice(0, 2)
      .map((r) => Number(r[1].split('@')[1]));
    const marque = transfer.support.pattern.map((c) => palette.indexOf(c).toString(16)).join('');
    const charge = Object.values(transfer.roles).find((r) => r.transpose).transpose.pattern;
    const visibles = images.filter((v) => v.level === 6 && v.credits === 5);
    const ancre = (im) => {
      const cellules = [];
      for (let y = 0; y < 64; y++)
        for (let x = 0; x < 64; x++)
          if (im.pixels[y * 64 + x] === trace.preuve.teinte.toString(16)) cellules.push([x, y]);
      const centre = cellules.find(
        ([x, y]) =>
          im.pixels[y * 64 + x - 1] === im.pixels[y * 64 + x + 1] &&
          im.pixels[y * 64 + x - 64] === im.pixels[y * 64 + x + 64],
      );
      assert.ok(centre);
      return [centre[0] - pitch * (commande % 64), centre[1] - pitch * (commande >> 6)];
    };
    const [ox, oy] = ancre(visibles[0]);
    function lire(im, c) {
      const x = ox + pitch * (c % 64) - Math.floor(pitch / 2),
        y = oy + pitch * (c >> 6) - Math.floor(pitch / 2);
      return Array.from(
        { length: pitch * pitch },
        (_, i) => im.pixels[(y + Math.floor(i / pitch)) * 64 + x + (i % pitch)],
      ).join('');
    }
    const mouvement = (im) => mask.every((i) => lire(im, commande)[i] === charge[i].toString(16));
    const ouvert = (im) =>
      lire(im, porte)[Math.floor((pitch * pitch) / 2)] !==
      lire(visibles[0], porte)[Math.floor((pitch * pitch) / 2)];
    const site = Number(trace.retenus[0].find((v) => v.startsWith('appui@')).split('@')[1]);
    const pressions = visibles.filter((im, i) => i && mouvement(im) && !mouvement(visibles[i - 1]));
    const appui = visibles.find((im) => lire(im, site) === marque);
    assert.ok(pressions.length && appui && pressions.every(ouvert));
    résultat.contacts = pressions.map((im) => im.local);
    résultat.appui = appui.local;
    résultat.reflets = visibles.filter((im) => im.action === transfer.trigger).map((im) => im.local);
    if (mode === 'complet') {
      assert.ok(visibles.slice(pressions[0].local).every(mouvement));
      assert.ok(trace.tests.every((t) => t.verdict !== 'confirmed' || t.retrait.every((x) => !x.relié)));
      résultat.tests = trace.tests;
      if (process.argv[3]) writeFileSync(process.argv[3], JSON.stringify(préfixe) + '\n', { flag: 'wx' });
    }
  }
  console.log(JSON.stringify(résultats, null, 2));
}
if (process.argv[1]?.endsWith('mesurer.mjs')) await contrôler();
