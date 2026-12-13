import { supposer } from '../supposer.mjs';
import { review } from '../../../../../src/sic/inner-voice-common.ts';
import { relaySingleSteps } from '../../../../../src/sic/observed-relay-plan.ts';
import { coût } from '../revision/chercher.mjs';
import { distance } from '../ss11/arbitrer.mjs';

// Généraliser le témoin d'échange sur deux dimensions encore ouvertes.
// La portée est partagée entre les catégories dans cet espace de modèles.
export function générer(m, s) {
  const modèles = [];
  for (const portée of ['contact', 'sol', ...(m.water.size ? ['rayon'] : [])]) {
    for (const pair of s.actors.length > 1 ? [false, true] : [false]) {
      modèles.push({ id: portée + (pair ? '+pair' : '+charge'), portée, pair });
    }
  }
  return modèles;
}
const prédit = (h, t) =>
  (!t.pair || h.pair) && (h.portée === 'rayon' || (h.portée === 'sol' && !t.traverse) || t.distance === 1);
export function départager(m, s, modèles, source, mode) {
  const z = m.exchanges.findIndex(Boolean);
  const file = [{ q: s, path: [] }],
    vus = new Set([s.actors[z]]),
    candidats = [];
  // Les préfixes d'approche ont la même prédiction dans toutes les théories.
  for (const { q, path } of file) {
    for (const pas of relaySingleSteps(m, q)) {
      if (pas.actor !== z) continue;
      const a = q.actors[z],
        b = pas.after.actors[z],
        pair = q.actors.includes(b),
        charge = q.loads.includes(b);
      const line = [...path, pas];
      if (!pair && !charge) {
        if (!vus.has(b)) {
          vus.add(b);
          file.push({ q: pas.after, path: line });
        }
        continue;
      }
      const d = distance(a, b),
        axe = (b - a) / d;
      const test = {
        origine: a,
        cible: b,
        pair,
        distance: d,
        traverse: Array.from({ length: d - 1 }, (_, i) => a + (i + 1) * axe).some((c) => m.water.has(c)),
        action: pas.action,
        coût: coût(line, m.activeActor),
      };
      const oui = modèles.filter((h) => prédit(h, test)).map((h) => h.id),
        non = modèles.filter((h) => !prédit(h, test)).map((h) => h.id);
      const gain = oui.length * non.length;
      candidats.push({ test: { ...test, oui, non, gain }, line });
    }
  }
  const utiles = candidats.filter((c) => c.test.gain);
  const score = (t) => (mode === 'pair-prioritaire' ? Number(t.pair) : t.gain / t.coût);
  utiles.sort(
    (a, b) => score(b.test) - score(a.test) || a.test.coût - b.test.coût || b.test.distance - a.test.distance,
  );
  const choisi = utiles[0];
  if (!choisi) return;
  const { test, line } = choisi;
  const intervention = JSON.stringify([test.origine, test.action, test.cible]);
  const faits = [
    ...test.oui.map((id) => ['prévoit', id, intervention, 'échange']),
    ...test.non.map((id) => ['prévoit', id, intervention, 'sans-échange']),
    ['disponible', intervention],
  ];
  const liens = supposer(
    faits.map((fait) => ({ fait, ref: source, contexte: source, instant: 1 })),
    { contexte: source, instant: 1 },
  ).filter(
    (h) =>
      h.id === 'C13' && h.attendu[0] === 'départage' && h.statut === 'possible' && test.oui.includes(h.attendu[1]),
  );
  if (liens.length !== test.gain) return;
  return {
    line,
    question: { source, candidats: candidats.map((c) => c.test), choix: test, liens: liens.map((h) => h.attendu) },
  };
}

export function trancher(modèles, question, retour, échange) {
  const test = question.choix;
  const premises = {
    source: !!question.source,
    retour: !!retour && retour !== question.source,
    contraste: question.liens.length > 0,
  };
  const avis = review({
    premises,
    claims: modèles.map((h) => ({
      id: h.id,
      needs: Object.keys(premises),
      tested: échange !== null,
      witness: échange === null ? null : prédit(h, test) === échange,
    })),
    goal: modèles[0].id,
    boundary: true,
    handled: false,
  });
  const restants = modèles.filter((h) => avis.propose.keep.includes(h.id));
  return { retour, échange, verdicts: avis.verdicts, restants };
}
