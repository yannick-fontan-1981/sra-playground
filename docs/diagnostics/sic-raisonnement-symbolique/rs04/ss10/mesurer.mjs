// Relecture indépendante du moteur de proposition, aucune trace ne sert à la décision.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { checkRun } from '../../../../../scripts/verify-sic-continuity.mjs';
import { createSs10Backend } from '../../../../../src/games/sinking-star-ss10.ts';
import { publicFrameHash } from '../../../../../src/logos-engine/v6-native-observer.ts';
const dir = process.argv[2],
  json = (f) => JSON.parse(readFileSync(dir + '/' + f, 'utf8'));
const empreinte = (x) => createHash('sha256').update(JSON.stringify(x)).digest('hex');
const vue = (ref) => ref.split(':frame:').at(-1);
const ticket = (t) => [t.level, t.resets, t.action, t.data, vue(t.outcome.observation_ref), t.outcome.matched];
const bras = ['c-publié', 'c-pilote', 'c-publié160', 'c-pilote160', 'c-sans-bca160', 'c-sans-iv160', 'finalc'];
const résultats = [];
let base, préfixe;
for (const nom of bras) {
  const fichier = nom + '.jsonl',
    run = json(fichier),
    ts = run.executedTickets;
  const avant = ts.filter((t) => t.level < 8),
    fin = ts.slice(avant.length);
  const initial = {
    ...run,
    finish: 7,
    levels: run.levels.slice(0, 7),
    sic: avant.length,
    issued: avant.length,
    executedTickets: avant,
  };
  const garde = checkRun(initial);
  assert.equal(garde.at(-1).continued, 59);
  assert.equal(avant.length, 462);
  assert.equal(run.start, 1);
  assert.equal(run.initialCompleted, 0);
  assert.equal(ts.length, run.issued);
  assert.ok(fin.every((t) => t.level === 8 && t.resets === 1));
  const hash = empreinte(avant.map(ticket));
  if (nom === 'c-pilote160') {
    préfixe = hash;
    base = fin.map(ticket);
  }
  if (préfixe) assert.equal(hash, préfixe);
  const trace = existsSync(dir + '/' + fichier + '.preuves.json') ? json(fichier + '.preuves.json')[0] : null;
  if (trace) {
    assert.equal(vue(trace.source), vue(fin[0].planId));
    if (nom !== 'finalc') assert.deepEqual(fin.map(ticket), base);
  }
  const ok = nom === 'finalc';
  assert.equal(run.levels[7].won, ok);
  const résultat = {
    nom,
    plafond: run.cap,
    gestes: run.levels.map((l) => l.actions),
    crédit: run.levels[7].won,
    cumul: ts.length,
    préfixe: hash,
    vue: vue(fin[0].planId),
    premier: fin[0].action,
    empreinte: empreinte(fin.map(ticket)),
    motif: fin[0].actorPlan.strategy,
    extractions: trace?.extractions,
    projections: trace?.projections,
    ensembles: trace?.sousEnsembles,
    candidats: trace?.candidats?.length,
    compatibles: trace?.avis?.propose.keep.length,
    ordre: trace?.ordre,
  };
  résultats.push(résultat);
  if (!ok) continue;
  assert.equal(fin.length, trace.gestes);
  assert.ok(
    [trace.effet, trace.poussée, trace.traction].every(
      (r) => fin[0].actorPlan.evidence.includes(r) && avant.some((t) => t.outcome.observation_ref === r),
    ),
  );
  assert.equal(fin.at(-1).outcome.reason, 'official_boundary');
  for (const [i, t] of fin.entries()) {
    assert.ok(t.outcome.matched && t.outcomeCount === 1 && t.actionIndex < 16);
    if (t.actionIndex) {
      assert.equal(t.planId, fin[i - 1].planId);
      assert.equal(t.actionIndex, fin[i - 1].actionIndex + 1);
    }
  }
  résultat.continus = fin.filter((t) => t.actionIndex > 0).length;
  résultat.sélections = fin.filter((t) => t.action === 'ACTION6').length;
  résultat.témoins = [trace.effet, trace.poussée, trace.traction].map((r) => r.slice(r.indexOf('epoch:')));
  // Valider les vues et les appuis apparus, sans rejouer le décideur.
  const jeu = createSs10Backend();
  let écran = jeu.dispatch({ type: 'load', code: 'SS10', level: 1 }),
    reprises = 0;
  const { transfer } = json(fichier + '.8.json');
  const [pitch] = JSON.parse(transfer.motif);
  const motif = transfer.support.pattern.map((c) => écran.palette.map((v) => v.toUpperCase()).indexOf(c));
  const sites = new Set(),
    appuis = [];
  for (const [i, t] of ts.entries()) {
    if (t.resets !== reprises) {
      assert.equal(t.resets, ++reprises);
      écran = jeu.dispatch({ type: 'reset' });
    }
    assert.equal(écran.level, t.level);
    écran = jeu.dispatch({ type: 'action', actionId: Number(t.action.slice(6)), data: t.data });
    assert.equal(await publicFrameHash(écran.frame), vue(t.outcome.observation_ref), 'retour ' + (i + 1));
    if (t.level !== 8 || écran.levelsCompleted !== 7) continue;
    for (let y = 0; y <= 64 - pitch; y++)
      for (let x = 0; x <= 64 - pitch; x++) {
        if (
          motif.every((v, j) => écran.frame[y + Math.floor(j / pitch)][x + (j % pitch)] === v) &&
          !sites.has(x + 64 * y)
        ) {
          sites.add(x + 64 * y);
          appuis.push({ geste: i - avant.length + 1, pixel: [x, y], retour: vue(t.outcome.observation_ref) });
        }
      }
  }
  assert.equal(écran.levelsCompleted, 8);
  assert.equal(appuis.length, trace.ordre.length);
  résultat.appuis = appuis;
  résultat.crédits = écran.levelsCompleted;
  if (process.argv[3]) writeFileSync(process.argv[3], JSON.stringify(initial) + '\n', { flag: 'wx' });
}
const ss11 = json('finalc11.jsonl');
const mesures = checkRun(ss11);
assert.equal(mesures.at(-1).continued, 27);
console.log(
  JSON.stringify(
    {
      ss10: résultats,
      ss11: {
        gestes: ss11.levels.map((l) => l.actions),
        continus: mesures.at(-1).continued,
        empreinte: empreinte(ss11.executedTickets.map(ticket)),
      },
    },
    null,
    2,
  ),
);
