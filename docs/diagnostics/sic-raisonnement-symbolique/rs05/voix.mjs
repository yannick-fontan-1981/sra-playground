import { supposer } from '../rs04/supposer.mjs';
import { review } from '../../../../src/sic/inner-voice-common.ts';
import { axes, prévoir, pose } from './terrain.mjs';
const déduire = (faits, source) =>
  supposer(
    faits.map((fait) => ({ fait, ref: source, instant: 1, contexte: source })),
    { contexte: source, instant: 1 },
  );
export function activation(m, s, candidats, source, exclus, mode) {
  const faits = m.buts.map((b) => ['critère', 'occupation', String(b)]);
  const objectif = déduire(faits, source).some((h) => h.id === 'C14');
  const essais = [];
  for (const [i, rôles] of candidats.entries())
    for (const d of axes) {
      const test = i + '/' + d,
        coût = i === s.actif ? 1 : 2;
      if (exclus.has([s.corps, s.charges, i, d].join('|'))) continue;
      const faits = [['disponible', test]],
        prévisions = {};
      for (const h of rôles) {
        const t = prévoir(m, s, i, d, h);
        prévisions[h] = pose(t);
        faits.push(['prévoit', h, test, pose(t)]);
        for (const x of t.charges)
          if (!s.charges.includes(x) && m.eau.has(x) && axes.filter((a) => m.sol.has(x + a)).length >= 2) {
            const lien = 'appui@' + x;
            faits.push(['produit', test, lien], ['requiert', 'traverser@' + x, lien], ['manque', lien]);
          }
      }
      const liens = déduire(faits, source);
      const paires = liens
        .filter((h) => h.id === 'C13' && h.roles.H < h.roles.K)
        .map((h) => [h.roles.H, h.roles.K]);
      if (!paires.length) continue;
      const accès = liens.filter((h) => h.id === 'C28' && h.attendu[0] === 'admisAprès').map((h) => h.roles.X);
      const score = mode === 'sans-bca' ? 1 / coût : (paires.length * (1 + accès.length * rôles.length)) / coût;
      essais.push({ i, d, coût, score, paires, accès, prévisions });
    }
  essais.sort((a, b) => b.score - a.score);
  return { source, objectif, essais };
}
export function réviser(prévisions, observé, source, retour) {
  const claims = Object.entries(prévisions).map(([id, val]) => ({
    id,
    needs: ['source', 'retour', 'lecture'],
    tested: !!observé,
    witness: val === observé,
  }));
  const avis = review({
    premises: { source: !!source, retour: !!retour && retour !== source, lecture: !!observé },
    claims,
    goal: claims[0].id,
    boundary: true,
    handled: false,
  });
  return { verdicts: avis.verdicts, retenus: avis.propose.keep, suspendus: avis.propose.suspend };
}
