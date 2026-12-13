// Depuis la racine, hors du chemin de décision. Relecture indépendante des deux bras.
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const [nouveau, référence, sortie, ...filtre] = process.argv.slice(2);
const sha = '54799140039b2036292cba94839f8081b1d8f0b5';
assert.equal(readFileSync(join(nouveau, 'sha.txt'), 'utf8').trim(), sha);
const lire = (f) => JSON.parse(readFileSync(f, 'utf8'));
const dossier = 'docs/diagnostics/sic-raisonnement-symbolique';
const anciens = lire(dossier + '/rs04/transferts-ss12-25/bilan.json');
const connus = lire(dossier + '/rs05/bilan.json').filter((t) => t.mode === 'complet');
const charger = (p) => import(pathToFileURL(resolve(p)).href);
const { publicFrameHash } = await charger('src/logos-engine/v6-native-observer.ts');
const somme = (v) => createHash('sha256').update(JSON.stringify(v)).digest('hex');
const empreinte = (ref) => ref.split(':frame:').at(-1);
const jeux = filtre.length ? filtre : anciens.map((x) => x.code);
if (!filtre.length)
  assert.deepEqual(
    jeux,
    Array.from({ length: 14 }, (_, i) => 'SS' + (i + 12)),
  );
async function rejouer(code, après) {
  const suffixe = code.slice(2);
  const jeu = (await charger('src/games/sinking-star-ss' + suffixe + '.ts'))['createSs' + suffixe + 'Backend']();
  let b = jeu.dispatch({ type: 'load', code, level: 1 });
  const fichier = après ? join(nouveau, code + '.jsonl') : join(référence, code + '-F.jsonl');
  const r = lire(fichier),
    trace = après ? lire(fichier + '.rs05.json') : null;
  if (après) assert.equal(trace.mode, 'complet');
  const décisions = new Map(trace?.retours.map((n) => [n.retour, n]) ?? []);
  const tickets = r.executedTickets;
  assert.deepEqual(
    [r.code, r.solver, r.start, r.initialCompleted, r.finish, r.cap, r.parallelWorkers, r.initial],
    [code, 'sic', 1, 0, b.levelCount, 240, 1, somme(b.frame)],
  );
  assert.equal(tickets.length, r.sic);
  assert.equal(tickets.length, r.issued);
  let pos = 0,
    reprises = 0,
    crédits = 0,
    interventions = 0;
  const séquence = [],
    niveaux = [],
    détail = [];
  for (const [j, l] of r.levels.entries()) {
    const début = pos;
    let directs = 0,
      continus = 0;
    const stratégies = {};
    assert.equal(l.level, j + 1);
    assert.equal(l.level, b.level);
    assert.ok(l.actions > 0 && l.actions <= 240);
    for (let k = 0; k < l.actions; k++) {
      const t = tickets[pos];
      while (reprises < t.resets) {
        b = jeu.dispatch({ type: 'reset' });
        reprises++;
      }
      assert.equal(t.resets, reprises);
      assert.equal(t.level, b.level);
      assert.equal(t.level, l.level);
      assert.equal(t.outcomeCount, 1);
      assert.equal(t.actionIndex, t.planId === tickets[pos - 1]?.planId ? tickets[pos - 1].actionIndex + 1 : 0);
      const clôture = t.planId !== tickets[pos + 1]?.planId;
      assert.equal(t.sealCount, Number(clôture));
      if (clôture) assert.equal(t.sealed, t.actionIndex + 1);
      assert.ok(t.actionIndex < 16);
      if (t.actionIndex) continus++;
      const s = t.actorPlan?.strategy ?? t.outcome.family;
      stratégies[s] = (stratégies[s] ?? 0) + 1;
      const avant = b;
      const id = Number(t.action.slice(6));
      b = jeu.dispatch({ type: 'action', actionId: id, data: t.data ?? {} });
      const hash = await publicFrameHash(b.frame);
      assert.equal(hash, empreinte(t.outcome.observation_ref), code + ' ' + (pos + 1));
      const décision = décisions.get(t.outcome.observation_ref);
      if (décision) {
        assert.equal(empreinte(décision.entrée), await publicFrameHash(avant.frame));
        assert.equal(décision.step.action.action_ref, t.action);
        assert.equal(décision.crédit, b.levelsCompleted > avant.levelsCompleted);
        directs++;
        interventions++;
      }
      séquence.push([t.action, t.data?.x, t.data?.y, t.resets, hash]);
      détail.push([
        t.level,
        id,
        t.data?.x ?? null,
        t.data?.y ?? null,
        t.resets,
        hash,
        t.outcome.matched,
        t.actionIndex,
      ]);
      pos++;
    }
    if (l.won) crédits++;
    else {
      assert.equal(l.actions, 240);
      assert.equal(j, r.levels.length - 1);
    }
    assert.equal(b.levelsCompleted, crédits);
    assert.equal(l.state, b.state);
    niveaux.push({
      niveau: l.level,
      crédit: l.won,
      gestes: l.actions,
      continus,
      directs,
      empreinte: somme(séquence.slice(début)),
      dernièreImage: séquence.at(-1).at(-1),
      stratégies,
    });
  }
  assert.equal(interventions, décisions.size);
  assert.equal(pos, tickets.length);
  assert.equal(r.resets, reprises);
  assert.ok(niveaux.length === r.finish || !niveaux.at(-1).crédit);
  if (!après) assert.equal(somme(détail), anciens.find((x) => x.code === code).F.empreinte);
  const connu = connus.find((t) => t.code === code);
  if (après && connu) assert.equal(niveaux[0].empreinte, connu.empreinte);
  return { séquence, bilan: { crédits, gestes: pos, reprises, interventions, niveaux, empreinte: somme(détail) } };
}
const résultats = [];
for (const code of jeux) {
  const a = await rejouer(code, false),
    b = await rejouer(code, true);
  const rang = Array.from({ length: Math.max(a.séquence.length, b.séquence.length) }, (_, i) => i).find(
    (i) => JSON.stringify(a.séquence[i]) !== JSON.stringify(b.séquence[i]),
  );
  const x = {
    code,
    L1déjàMesuré: connus.some((t) => t.code === code),
    F: a.bilan,
    RS05: b.bilan,
    écart: b.bilan.crédits - a.bilan.crédits,
    premierÉcart: rang === undefined ? null : rang + 1,
  };
  résultats.push(x);
  console.log(
    code,
    x.F.crédits,
    x.RS05.crédits,
    x.RS05.niveaux.map((n) => [n.gestes, n.directs]),
    x.premierÉcart,
  );
}
writeFileSync(sortie, JSON.stringify({ sha, résultats }, null, 2) + '\n');
